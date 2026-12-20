#!/usr/bin/env python3
"""Scan official marketplace fee pages and refresh data/marketplace-fees.yml.

Used by .github/workflows/monthly-marketplace-fees-refresh.yml (1st of each month)
and runnable locally:  python3 scripts/refresh-marketplace-rates.py --render auto

Behaviour
- For every market in data/marketplace-fees.yml the official `source` page is fetched
  (plain HTTP first; JavaScript-rendered pages with `--render auto|always` via Playwright).
- `pattern` (and optional `fixed_pattern`) is matched against the page text. The first
  capture group must be the commission percent (Turkish comma decimals are accepted).
- A detected value is applied only when `auto_update: true`, it stays inside
  [min, max] and moves by at most `max_change` points. Anything else is reported.
- Unreachable, blocked or JavaScript-only pages keep the current value and are marked
  so a human can review them. The tool always ships the last reviewed numbers.
- The YAML file is rewritten in a stable format; `reports/marketplace-fees-refresh.md`
  summarises the run.

Exit codes: 0 = finished (changed or not), 2 = the YAML could not be parsed/validated.
"""
from __future__ import annotations

import argparse
import datetime as dt
import gzip
import html
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
YAML_PATH = ROOT / "data" / "marketplace-fees.yml"
REPORT_PATH = ROOT / "reports" / "marketplace-fees-refresh.md"
USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/124.0 Safari/537.36 PratixRateBot/1.0"
)
WALL_RE = re.compile(
    r"(?i)verify you are human|access denied|just a moment|captcha|are you a robot|request blocked|"
    r"enable javascript|checking your browser|unusual activity|bot detection"
)
NUMBER_FIELDS = {"commission", "fixed", "min", "max", "max_change", "review_interval_days", "version"}
BOOL_FIELDS = {"auto_update"}
MARKET_KEY_ORDER = [
    "id", "label", "commission", "fixed", "currency", "auto_update", "source", "pattern",
    "fixed_pattern", "min", "max", "updated", "last_scan", "status", "note",
]
TOP_KEY_ORDER = ["version", "updated", "max_change", "review_interval_days", "markets"]
def read_header(text: str) -> str:
    """Leading comment block of the YAML file; it is preserved on every rewrite."""
    lines = text.splitlines()
    header = []
    for line in lines:
        if line.strip() and not line.lstrip().startswith("#"):
            break
        header.append(line)
    while header and not header[-1].strip():
        header.pop()
    return "\n".join(header) + "\n" if header else ""


HEADER = read_header(YAML_PATH.read_text(encoding="utf-8")) if YAML_PATH.exists() else ""


# ---------------------------------------------------------------- YAML subset
def parse_scalar(raw: str):
    value = raw.strip()
    if not value:
        return ""
    if value.startswith("'"):
        return value[1:-1].replace("''", "'")
    if value.startswith('"'):
        return json.loads(value)
    if value == "true":
        return True
    if value == "false":
        return False
    if re.fullmatch(r"-?\d+(?:\.\d+)?", value):
        return float(value) if "." in value else int(value)
    return value


def parse_yaml(text: str) -> dict:
    data: dict = {"markets": []}
    current = None
    in_markets = False
    for number, raw in enumerate(text.splitlines(), 1):
        line = raw.rstrip()
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        if "\t" in line:
            raise SystemExit(f"marketplace-fees.yml:{number}: tabs are not allowed")
        item = re.match(r"^\s{2,}- ([A-Za-z_][A-Za-z0-9_]*):\s?(.*)$", line)
        pair = re.match(r"^(\s*)([A-Za-z_][A-Za-z0-9_]*):\s?(.*)$", line)
        if item:
            if not in_markets:
                raise SystemExit(f"marketplace-fees.yml:{number}: list item outside markets:")
            current = {item.group(1): parse_scalar(item.group(2))}
            data["markets"].append(current)
            continue
        if not pair:
            raise SystemExit(f"marketplace-fees.yml:{number}: unsupported syntax: {line.strip()}")
        indent, key, value = pair.groups()
        if not indent:
            in_markets = False
            current = None
            if key == "markets":
                if value.strip():
                    raise SystemExit(f"marketplace-fees.yml:{number}: markets must be a list")
                in_markets = True
                continue
            data[key] = parse_scalar(value)
            continue
        if not current:
            raise SystemExit(f"marketplace-fees.yml:{number}: nested mapping without list item")
        if key in current:
            raise SystemExit(f"marketplace-fees.yml:{number}: duplicate key {key}")
        current[key] = parse_scalar(value)
    return data


def format_scalar(value) -> str:
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, (int, float)):
        return repr(value)
    text = "" if value is None else str(value)
    if text == "":
        return "''"
    if re.fullmatch(r"-?\d+(?:\.\d+)?", text) and text not in {"true", "false"}:
        return text
    return "'" + text.replace("'", "''") + "'"


def dump_yaml(data: dict) -> str:
    lines = [HEADER.rstrip("\n")]
    for key in TOP_KEY_ORDER:
        if key == "markets" or key not in data:
            continue
        lines.append(f"{key}: {format_scalar(data[key])}")
    lines.append("markets:")
    for market in data["markets"]:
        keys = [k for k in MARKET_KEY_ORDER if k in market] + [k for k in market if k not in MARKET_KEY_ORDER]
        first = keys[0]
        lines.append(f"  - {first}: {format_scalar(market[first])}")
        for key in keys[1:]:
            lines.append(f"    {key}: {format_scalar(market[key])}")
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------- fetching
def http_text(url: str, timeout: int = 25) -> tuple[int | None, str]:
    request = urllib.request.Request(url, headers={
        "User-Agent": USER_AGENT,
        "Accept": "text/html,application/xhtml+xml",
        "Accept-Language": "en-US,en;q=0.8",
        "Accept-Encoding": "gzip",
    })
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            raw = response.read()
            if response.headers.get("Content-Encoding") == "gzip":
                raw = gzip.decompress(raw)
            charset = response.headers.get_content_charset() or "utf-8"
            body = raw.decode(charset, "ignore")
            body = re.sub(r"(?is)<(script|style|noscript)[^>]*>.*?</\1>", " ", body)
            body = html.unescape(re.sub(r"<[^>]+>", " ", body))
            return response.status, re.sub(r"\s+", " ", body)
    except urllib.error.HTTPError as error:
        return error.code, ""
    except Exception:  # network errors, timeouts, DNS
        return None, ""


def rendered_texts(urls: list[str], timeout_ms: int = 45000) -> dict[str, tuple[int | None, str]]:
    """Render pages with Chromium (Playwright). Returns {} when Playwright is unavailable."""
    try:
        from playwright.sync_api import sync_playwright
    except Exception:
        return {}
    results: dict[str, tuple[int | None, str]] = {}
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(args=["--disable-blink-features=AutomationControlled"])
        context = browser.new_context(user_agent=USER_AGENT, locale="en-US", viewport={"width": 1366, "height": 900})
        for url in urls:
            page = context.new_page()
            try:
                response = page.goto(url, timeout=timeout_ms, wait_until="domcontentloaded")
                page.wait_for_timeout(4500)
                text = page.evaluate("document.body ? document.body.innerText : ''") or ""
                results[url] = (response.status if response else None, re.sub(r"\s+", " ", text))
            except Exception:
                results[url] = (None, "")
            finally:
                page.close()
        browser.close()
    return results


def to_number(text: str) -> float:
    value = text.replace(" ", "")
    if "," in value and "." not in value:
        value = value.replace(",", ".")
    elif "," in value and "." in value:
        value = value.replace(",", "")
    return float(value)


def round_money(value: float) -> float | int:
    rounded = round(value, 2)
    return int(rounded) if float(rounded).is_integer() else rounded


# ---------------------------------------------------------------- main
def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--render", choices=["auto", "never", "always"], default="auto",
                        help="auto: render with Playwright when the plain page has no matching text (default)")
    parser.add_argument("--only", action="append", default=[], help="limit the scan to these market ids")
    parser.add_argument("--dry-run", action="store_true", help="scan and report without writing files")
    parser.add_argument("--check", action="store_true", help="only parse and validate the YAML, no network")
    parser.add_argument("--date", help="override today's date (YYYY-MM-DD) for tests")
    args = parser.parse_args()

    data = parse_yaml(YAML_PATH.read_text(encoding="utf-8"))
    markets = [m for m in data["markets"] if not args.only or m["id"] in args.only]
    if not markets:
        raise SystemExit("no markets to scan")
    if args.check:
        print(f"marketplace-fees.yml parsed: {len(markets)} markets")
        return 0

    today = args.date or dt.date.today().isoformat()
    max_change = float(data.get("max_change", 5))
    interval = int(data.get("review_interval_days", 120))

    fetched: dict[str, tuple[int | None, str]] = {}
    for url in sorted({m["source"] for m in markets if m.get("source")}):
        status, text = http_text(url)
        fetched[url] = (status, text)

    def needs_render(market) -> bool:
        if args.render == "always":
            return True
        if args.render == "never":
            return False
        status, text = fetched[market["source"]]
        return status is None or status >= 400 or len(text) < 400 or not re.search(market["pattern"], text)

    to_render = [m["source"] for m in markets if m.get("source") and needs_render(m)]
    if to_render:
        rendered = rendered_texts(sorted(set(to_render)))
        for url, (status, text) in rendered.items():
            old_status, old_text = fetched.get(url, (None, ""))
            if len(text) > len(old_text):
                fetched[url] = (status, text)
            elif status and not old_status:
                fetched[url] = (status, old_text)

    results = []
    changed_any = False
    for market in markets:
        market["last_scan"] = today
        record = {"id": market["id"], "action": "", "detail": ""}
        results.append(record)
        source = market.get("source")
        if not source:
            market["status"] = "watch"
            record.update(action="no-source", detail="No official source configured; value kept.")
            continue
        status, text = fetched.get(source, (None, ""))
        if status is None:
            market["status"] = "unreachable"
            record.update(action="kept", detail="Source could not be reached; value kept.")
            continue
        if status >= 400:
            market["status"] = "blocked"
            record.update(action="kept", detail=f"Source answered HTTP {status} (bot protection?); value kept.")
            continue
        match = re.search(market.get("pattern", ""), text) if market.get("pattern") else None
        if not match:
            market["status"] = "pattern-missing"
            record.update(action="kept", detail="Official page loaded but the fee pattern was not found (page layout changed?).")
            continue
        try:
            detected = to_number(match.group(1))
        except ValueError:
            market["status"] = "pattern-missing"
            record.update(action="kept", detail=f"Captured text is not a number: {match.group(1)!r}.")
            continue
        record["detail"] = f"Detected {detected:g}%."
        low, high = market.get("min"), market.get("max")
        if low is not None and detected < float(low) or high is not None and detected > float(high):
            market["status"] = "out-of-range"
            record.update(action="kept", detail=f"Detected {detected:g}% is outside the allowed {low}-{high} range; value kept for review.")
            continue
        if not market.get("auto_update", False):
            market["status"] = "watch"
            record.update(action="report-only", detail=f"Detected {detected:g}% on the official page (auto_update is off).")
            continue
        current = float(market.get("commission", 0))
        if abs(detected - current) < 0.001:
            market["status"] = "ok"
            record.update(action="unchanged", detail=f"Official value {detected:g}% matches the preset.")
            continue
        if abs(detected - current) > max_change:
            market["status"] = "out-of-range"
            record.update(action="kept", detail=f"Change from {current:g}% to {detected:g}% is larger than max_change ({max_change:g}); value kept for review.")
            continue
        market["commission"] = round_money(detected)
        if market.get("fixed_pattern"):
            fixed_match = re.search(market["fixed_pattern"], text)
            if fixed_match:
                try:
                    market["fixed"] = round_money(to_number(fixed_match.group(1)))
                except ValueError:
                    pass
        market["updated"] = today
        market["status"] = "changed"
        data["updated"] = today
        changed_any = True
        record.update(action="updated", detail=f"{current:g}% -> {detected:g}% applied from the official page.")

    review = [r for r in results if r["action"] in {"kept", "report-only"} and r["id"] in {m["id"] for m in markets}]
    stale = []
    for market in markets:
        updated = market.get("updated") or today
        try:
            age = (dt.date.fromisoformat(today) - dt.date.fromisoformat(str(updated))).days
        except ValueError:
            age = 0
        if age > interval:
            stale.append((market["id"], age))

    report = render_report(today, results, stale, interval)
    if not args.dry_run:
        REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
        REPORT_PATH.write_text(report, encoding="utf-8")
        YAML_PATH.write_text(dump_yaml(data), encoding="utf-8")
    print(report)
    summary_path = os.environ.get("GITHUB_STEP_SUMMARY")
    if summary_path:
        with open(summary_path, "a", encoding="utf-8") as handle:
            handle.write(report)
    output_path = os.environ.get("GITHUB_OUTPUT")
    if output_path:
        with open(output_path, "a", encoding="utf-8") as handle:
            handle.write(f"changed={'true' if changed_any and not args.dry_run else 'false'}\n")
            handle.write(f"review={'true' if review or stale else 'false'}\n")
    return 0


def render_report(today: str, results: list[dict], stale: list[tuple[str, int]], interval: int) -> str:
    lines = [f"# Marketplace fee refresh - {today}", ""]
    updated = [r for r in results if r["action"] == "updated"]
    unchanged = [r for r in results if r["action"] == "unchanged"]
    review = [r for r in results if r["action"] in {"kept", "report-only", "no-source"}]
    lines.append(f"- Presets updated from official pages: **{len(updated)}**")
    lines.append(f"- Confirmed without change: **{len(unchanged)}**")
    lines.append(f"- Need a human look: **{len(review) + len(stale)}**")
    lines.append("")
    lines.append("| Market | Result | Detail |")
    lines.append("| --- | --- | --- |")
    for r in results:
        lines.append(f"| `{r['id']}` | {r['action']} | {r['detail'].replace('|', '/')} |")
    if stale:
        lines.append("")
        lines.append(f"## Stale presets (not refreshed in {interval} days)")
        for market_id, age in stale:
            lines.append(f"- `{market_id}`: last confirmed {age} days ago - please check the official fee page.")
    lines.append("")
    lines.append("Category-based marketplaces (Trendyol, Hepsiburada, n11, Etsy, Mercado Libre, TikTok Shop, Amazon) do not publish a single fee on a machine-readable page, so their presets stay as reviewed reference values.")
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    sys.exit(main())
