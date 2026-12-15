#!/usr/bin/env python3
"""Fetch public authoritative references and report changes for human review only."""
import difflib, hashlib, html.parser, json, os, pathlib, urllib.error, urllib.request, datetime

SOURCES = [{'name': 'llms.txt proposal', 'url': 'https://llmstxt.org/'}, {'name': 'Google robots.txt guidance', 'url': 'https://developers.google.com/search/docs/crawling-indexing/robots/intro'}, {'name': 'OpenAI crawler documentation', 'url': 'https://platform.openai.com/docs/bots'}]
STATE = pathlib.Path("data/monthly-source-audit-state.json")
REPORT = pathlib.Path("reports/monthly-source-audit.md")
class TextExtractor(html.parser.HTMLParser):
    def __init__(self): super().__init__(); self.parts=[]; self.hidden=0
    def handle_starttag(self, tag, attrs):
        if tag in ("script","style","noscript","svg"): self.hidden+=1
    def handle_endtag(self, tag):
        if tag in ("script","style","noscript","svg") and self.hidden: self.hidden-=1
    def handle_data(self, data):
        if not self.hidden and data.strip(): self.parts.append(" ".join(data.split()))
def fetch(source):
    req=urllib.request.Request(source["url"], headers={"User-Agent":"Pratix-Source-Audit/1.0 (monthly public-source change review)"})
    try:
        with urllib.request.urlopen(req, timeout=25) as r:
            raw=r.read(2_000_000).decode("utf-8", errors="replace")
            p=TextExtractor(); p.feed(raw); text="\n".join(p.parts)[:100000]
            return {**source,"status":r.status,"text":text,"sha256":hashlib.sha256(text.encode()).hexdigest(),"error":""}
    except Exception as e:
        return {**source,"status":None,"text":"","sha256":"","error":f"{type(e).__name__}: {e}"}
def main():
    old=json.loads(STATE.read_text()).get("sources",{}) if STATE.exists() else {}
    now={s["url"]:fetch(s) for s in SOURCES}
    changes=[]
    for url,item in now.items():
        before=old.get(url)
        if before is None or before.get("sha256")!=item["sha256"] or bool(before.get("error"))!=bool(item["error"]): changes.append((before,item))
    STATE.parent.mkdir(parents=True,exist_ok=True); REPORT.parent.mkdir(parents=True,exist_ok=True)
    STATE.write_text(json.dumps({"sources":now},ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    lines=["# Monthly official-source audit", "", f"Scanned: {datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d %H:%M UTC')}", "", "This report detects public-page text/access changes only. It does not decide whether product copy, rates, rules, or generated output should change. Verify the linked source and make any production change manually.", ""]
    if changes:
        for before,after in changes:
            lines += [f"## {after['name']}", "", f"Source: {after['url']}", "", f"HTTP: {after['status'] or 'unavailable'}; text chars: {len(after['text'])}"]
            if after['error']: lines += [f"", f"Access error: {after['error']}"]
            elif before and before.get('text'):
                diff=list(difflib.unified_diff(before['text'].splitlines(),after['text'].splitlines(),fromfile='previous public text',tofile='current public text',lineterm=''))
                if diff: lines += ["", "```diff", *diff[:100], "```"]
            else: lines += ["", "No readable baseline was available; treat this as an initial observation, not a verified rule change."]
            lines.append("")
    else: lines += ["## No content or access changes detected", "", "All monitored sources match the previous readable snapshots.", ""]
    lines += ["## Review checklist", "", "- Open each changed official source and verify its meaning and effective date.", "- Distinguish legal requirements, specifications, recommendations, and feature eligibility.", "- Do not merge a generated rule or copy change without a human decision and the repository test suite.", ""]
    REPORT.write_text("\n".join(lines),encoding="utf-8")
    changed=bool(changes)
    with open(os.environ.get("GITHUB_OUTPUT","/dev/null"),"a") as out: out.write(f"changed={'true' if changed else 'false'}\n")
if __name__=='__main__': main()
