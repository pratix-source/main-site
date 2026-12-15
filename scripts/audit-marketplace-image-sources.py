#!/usr/bin/env python3
"""Audit official marketplace image-rule pages and report changes for human review."""
from __future__ import annotations

import argparse
import concurrent.futures
import datetime as dt
import difflib
import hashlib
import html
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
import sys
import time
import urllib.error
import urllib.request

SKIP_TAGS = {"script", "style", "noscript", "svg", "header", "footer", "nav", "aside"}
DIMENSION_RE = re.compile(
    r"(?i)(?:\b\d[\d,. ]{0,7}\s*(?:px|pixels?|pixel)\b|\b\d{2,5}\s*[×x:]\s*\d{2,5}\b|\b\d{1,3}\s*:\s*\d{1,3}\b)"
)
RULE_RE = re.compile(
    r"(?i)minimum|maximum|recommended|recommend|at least|no more than|longest side|shortest side|aspect ratio|zoom|file size|background|resolution|pixel|dimension|image size|file format|must|required|accepted|supported|not allowed|prohibited|reject|watermark|crop|upload limit"
)
SPEC_RE = re.compile(r"(?i)image|photo|picture|file|pixel|resolution|ratio|background|zoom|upload|product|format|dimension")
SHELL_RE = re.compile(r"(?i)security measure|verify you are human|unusual activity|captcha|sign in to continue|log in to continue|enable javascript|checking your browser|access denied")


class VisibleText(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.hidden = 0
        self.parts: list[str] = []
        self.title = ""
        self.in_title = False

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag in SKIP_TAGS:
            self.hidden += 1
        if tag == "title":
            self.in_title = True

    def handle_endtag(self, tag: str) -> None:
        if tag == "title":
            self.in_title = False
        if tag in SKIP_TAGS and self.hidden:
            self.hidden -= 1
        if tag in {"p", "div", "li", "tr", "h1", "h2", "h3", "br", "section", "article"}:
            self.parts.append("\n")

    def handle_data(self, data: str) -> None:
        clean = " ".join(data.split())
        if not clean:
            return
        if self.in_title:
            self.title += clean + " "
        if not self.hidden:
            self.parts.append(clean)


def clean_text(raw: bytes, content_type: str) -> tuple[str, str]:
    decoded = raw.decode("utf-8", errors="replace")
    if "html" in content_type.lower() or re.search(r"<\s*(?:html|body|main|article)\b", decoded[:10000], re.I):
        parser = VisibleText()
        try:
            parser.feed(decoded)
            return "\n".join(part.strip() for part in parser.parts if part.strip()), " ".join(parser.title.split())
        except Exception:
            pass
    return "\n".join(line.strip() for line in html.unescape(decoded).splitlines() if line.strip()), ""


def evidence_snippets(text: str, limit: int = 12) -> list[str]:
    lines = [re.sub(r"\s+", " ", line).strip() for line in text.splitlines()]
    lines = [line for line in lines if len(line) >= 8]
    scored: list[tuple[int, str]] = []
    for i, line in enumerate(lines):
        if DIMENSION_RE.search(line) or (RULE_RE.search(line) and SPEC_RE.search(line)):
            score = 3 if DIMENSION_RE.search(line) else 1
            snippet = line
            if len(snippet) < 55 and i + 1 < len(lines):
                snippet += " " + lines[i + 1]
            scored.append((score, snippet[:360]))
    seen: set[str] = set()
    result: list[str] = []
    for _, text in sorted(scored, key=lambda item: -item[0]):
        key = text.lower()
        if key not in seen:
            seen.add(key)
            result.append(text)
        if len(result) >= limit:
            break
    return result


def fetch_source(url: str, profile_ids: list[str]) -> dict:
    headers = {
        "User-Agent": "PratixMarketplaceImageAudit/1.0 (+https://pratix.io; monthly policy-source monitoring)",
        "Accept": "text/html,application/xhtml+xml,application/json,application/pdf,text/plain,*/*;q=0.7",
    }
    last_error = ""
    for attempt in range(3):
        request = urllib.request.Request(url, headers=headers)
        try:
            with urllib.request.urlopen(request, timeout=25) as response:
                content_type = response.headers.get("Content-Type", "")
                raw = response.read(4_000_001)
                truncated = len(raw) > 4_000_000
                raw = raw[:4_000_000]
                final_url = response.geturl()
                status = response.status
            text, title = clean_text(raw, content_type)
            # A browser-only PDF or JS shell is still fingerprinted, but is not
            # misrepresented as having readable image-rule text.
            snippets = evidence_snippets(text)
            readable = len(text) >= 120 and not SHELL_RE.search((title + "\n" + text)[:8000])
            fingerprint_source = (content_type.split(";")[0] + "\n" + "\n".join(snippets if readable else ["unreadable-source-shell"])).encode("utf-8")
            return {
                "url": url,
                "profiles": profile_ids,
                "status": status,
                "final_url": final_url,
                "content_type": content_type.split(";")[0],
                "title": title[:240],
                "sha256": hashlib.sha256(fingerprint_source).hexdigest(),
                "text_chars": len(text),
                "readable": readable,
                "truncated": truncated,
                "snippets": snippets,
                "error": "",
            }
        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            last_error = f"{type(exc).__name__}: {exc}"
            if attempt < 2:
                time.sleep(1.5 * (attempt + 1))
    return {
        "url": url,
        "profiles": profile_ids,
        "status": None,
        "final_url": "",
        "content_type": "",
        "title": "",
        "sha256": "",
        "text_chars": 0,
        "readable": False,
        "truncated": False,
        "snippets": [],
        "error": last_error or "Fetch failed",
    }


def load_sources(profile_path: Path) -> list[dict]:
    profiles = json.loads(profile_path.read_text(encoding="utf-8"))
    grouped: dict[str, list[str]] = {}
    for profile in profiles:
        url = profile.get("url", "").strip()
        if url.startswith("https://"):
            grouped.setdefault(url, []).append(profile["id"])
    return [{"url": url, "profiles": ids} for url, ids in sorted(grouped.items())]


def write_report(path: Path, now: dt.datetime, changes: list[tuple[dict | None, dict]], failed: list[dict]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    lines = [
        "# Monthly marketplace image-source audit",
        "",
        f"Scanned: {now.strftime('%Y-%m-%d %H:%M UTC')}",
        "",
        "This report flags official-source content changes for review. It does not change marketplace presets automatically. Verify each source statement, update `data/marketplace-image-profiles.json` when warranted, then merge this pull request to publish the reviewed changes.",
        "",
    ]
    if changes:
        lines += ["## Changed or newly observed sources", ""]
        for before, after in changes:
            ids = ", ".join(f"`{item}`" for item in after["profiles"])
            lines += [f"### {ids}", "", f"Source: [{after['url']}]({after['url']})", ""]
            if before is None:
                lines.append("No baseline existed in the previous audit; this is the initial observation.")
            elif not after.get("readable"):
                lines.append("The source no longer returns readable public image-rule text. This is an access-state change, not evidence that a measurement changed.")
                if before and before.get("snippets"):
                    lines += ["", "Last readable evidence:"]
                    lines += [f"- {snippet}" for snippet in before["snippets"]]
                if after.get("error"):
                    lines.append(f"Fetch detail: {after['error']}")
            else:
                old = "\n".join(before.get("snippets", [])) if before else ""
                new = "\n".join(after.get("snippets", []))
                diff = list(difflib.unified_diff(old.splitlines(), new.splitlines(), fromfile="previous evidence snippets", tofile="current evidence snippets", lineterm=""))
                lines.append("Extracted image-rule evidence changed. Compare the official source and the snippets below before changing any profile.")
                if diff:
                    lines += ["", "```diff", *diff[:80], "```"]
            if after.get("title"):
                lines += ["", f"Page title: {after['title']}"]
            lines.append(f"HTTP: {after.get('status') or 'unavailable'} · readable text: {after.get('text_chars', 0)} characters" + (" · truncated" if after.get("truncated") else ""))
            if after.get("snippets"):
                lines += ["", "Current measurement/rule snippets:"]
                lines += [f"- {snippet}" for snippet in after["snippets"]]
            elif not after.get("error"):
                lines += ["", "No measurement/rule snippets were extracted. The page may require JavaScript or seller login."]
            lines.append("")
    else:
        lines += ["## No source-content changes detected", "", "All readable official pages matched the saved baseline.", ""]
    if failed:
        lines += ["## Sources requiring access review", ""]
        for item in failed:
            lines.append(f"- `{', '.join(item['profiles'])}` — [{item['url']}]({item['url']}): {item['error'] or 'page returned little readable text'}")
        lines.append("")
    lines += ["## Review checklist", "", "- Open the linked official page and verify whether the change affects a pixel limit, recommendation, zoom threshold, aspect ratio, file format/size, or main-image rule.", "- Preserve distinctions between mandatory requirements, recommendations, API field values, legacy guidance, and Pratix working canvases.", "- Update only affected profile fields; keep unverified values manual.", "- Run `npm test` before merging profile changes.", ""]
    path.write_text("\n".join(lines), encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--profiles", default="data/marketplace-image-profiles.json")
    parser.add_argument("--state", default="data/marketplace-image-source-state.json")
    parser.add_argument("--report", default="reports/monthly-marketplace-image-audit.md")
    parser.add_argument("--initialize-baseline", action="store_true", help="save the current source state without reporting every URL as changed")
    args = parser.parse_args()
    profile_path, state_path, report_path = map(Path, (args.profiles, args.state, args.report))
    sources = load_sources(profile_path)
    if not sources:
        raise SystemExit("No HTTPS source URLs found in profile data.")
    previous = {}
    if state_path.exists():
        previous = json.loads(state_path.read_text(encoding="utf-8")).get("sources", {})
    elif args.initialize_baseline:
        previous = None
    current: dict[str, dict] = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        futures = [pool.submit(fetch_source, source["url"], source["profiles"]) for source in sources]
        for future in concurrent.futures.as_completed(futures):
            item = future.result()
            current[item["url"]] = item
    changes: list[tuple[dict | None, dict]] = []
    failures = []
    for url, item in sorted(current.items()):
        before = previous.get(url) if previous is not None else item
        if before is None:
            changed = True
        elif item.get("readable") != before.get("readable") or bool(item.get("error")) != bool(before.get("error")):
            changed = True
        elif item.get("readable"):
            changed = item.get("sha256") != before.get("sha256")
        else:
            changed = False  # Ignore changes inside an unreadable login/security shell.
        if changed:
            changes.append((before, item))
        if item.get("error") or not item.get("readable"):
            failures.append(item)
    now = dt.datetime.now(dt.timezone.utc).replace(microsecond=0)
    state = {"schema_version": 1, "last_scanned_utc": now.isoformat(), "sources": current}
    state_path.parent.mkdir(parents=True, exist_ok=True)
    state_path.write_text(json.dumps(state, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    changed = bool(changes) and not (args.initialize_baseline and previous is None)
    if changed or (args.initialize_baseline and failures):
        write_report(report_path, now, changes, failures)
    output = f"changed={'true' if changed else 'false'}"
    output_path = os.environ.get("GITHUB_OUTPUT")
    if output_path:
        with open(output_path, "a", encoding="utf-8") as stream:
            stream.write(output + "\n")
    print(f"Audited {len(sources)} unique official source URLs for {sum(len(s['profiles']) for s in sources)} profiles.")
    if args.initialize_baseline and previous is None:
        print("Saved initial source baseline; no pull request was requested.")
    print(f"Changed or new sources: {len(changes)}; sources requiring access review: {len(failures)}; {output}.")
    if changed:
        print(f"Review report: {report_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
