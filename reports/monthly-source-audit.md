# Monthly official-source audit

Scanned: 2027-01-01 14:28 UTC

This report detects public-page text/access changes only. It does not decide whether product copy, rates, rules, or generated output should change. Verify the linked source and make any production change manually.

## llms.txt proposal

Source: https://llmstxt.org/

HTTP: 200; text chars: 12705

```diff
--- previous public text
+++ current public text
@@ -23,6 +23,7 @@
 Next steps
 View as Markdown
 LLM-optimized
+llms.txt
 The /llms.txt file, v2.1
 A proposal to standardise on using an
 /llms.txt
@@ -54,19 +55,21 @@
 /llms.txt
 markdown file to websites to provide LLM-friendly content. The file can be placed at the site root, or at any path within it, covering the pages under that path. This file offers brief background information, guidance, and links to detailed markdown files.
 llms.txt markdown is human and LLM readable, but is also in a precise format allowing fixed processing methods (i.e. classical programming techniques such as parsers and regex).
-We furthermore propose that pages with information that agents might need provide a clean markdown version of those pages at the same URL as the original page, either with
-.md
-appended (
-page.md
-) or with the extension replaced by
+We also propose providing a clean markdown version of each page that agents might need. For
+/docs/page.html
+, either append
 .md
 (
-page.md
-). (URLs without file names should append
-index.md
+/docs/page.html.md
+) or replace the extension (
+/docs/page.md
+). For a URL without a file name, such as
+/docs/
+, use
+/docs/index.html.md
 or
-index.md
-instead.)
+/docs/index.md
+.
 To help clients find these files, we recommend using standard link relations:
 rel="alternate" type="text/markdown"
 points to the markdown version of a page, and
```

## OpenAI crawler documentation

Source: https://platform.openai.com/docs/bots

HTTP: 200; text chars: 18307

```diff
--- previous public text
+++ current public text
@@ -141,12 +141,6 @@
 Legacy APIs
 Migrate from Agent Builder
 Migrate from Evals
-Fine-tuning
-Optimization cycle
-Supervised fine-tuning
-Vision fine-tuning
-Best practices
-Graders
 Assistants API
 Migration guide
 Model catalog
@@ -166,7 +160,6 @@
 Frontend prompting
 Reasoning
 Reasoning models
-Reasoning best practices
 Images
 Images and vision
 Image input cost calculator
@@ -187,9 +180,14 @@
 Quickstart
 Architecture
 Configuring Agents
+Prebuilt agents
+Code review agent
+CI diagnosis agent
+Security review agent
 Sessions
 Run and continue sessions
 Events and items
+Outcomes
 Memory and history
 Manage sessions
 Scheduled automations
@@ -303,6 +301,12 @@
 Evaluation
 Evaluation best practices
 Promptfoo
+Get started
+OpenAI-hosted setup
+Targets
+Evals
+Red team scans
+Findings and reports
 Cost and throughput
 Cost optimization
 Prompt caching
@@ -325,6 +329,7 @@
 Your data
 Data residency
 Private Safety Processing
+OpenAI Researcher API
 Permissions
 Infrastructure and access
 Terraform provider
@@ -388,6 +393,7 @@
 Add events to your MCP server (optional)
 Extensions
 Authenticate users
+Managed authorization
 Build skills
 Package your plugin
 Examples
@@ -547,6 +553,7 @@
 Meet dots
 Getting started
 Messaging
+Meetings
 Tasks and memory
 Computers and apps
 Controls
@@ -632,6 +639,8 @@
 Improving the threat model
 Notifications
 FAQ
+Daybreak Red Team
+Quickstart
 Codex Security plugin
 Quickstart
 Run a security scan
@@ -787,16 +796,17 @@
 Showcase
 All posts
 Recent
+How to make your 3D worlds sound better
+Web-based agent collaboration with dots
 Building a photorealistic browser game with GPT-6.3 Astra
 Evaluating and tuning GPT-Live conversations with Audio Understanding
 Production monitoring with Codex
-Building security review into your SDLC with Codex Security
-How I stay in the flow with Ultrafast
 Topics
 General
 API
 Apps SDK
 Audio
```

## Review checklist

- Open each changed official source and verify its meaning and effective date.
- Distinguish legal requirements, specifications, recommendations, and feature eligibility.
- Do not merge a generated rule or copy change without a human decision and the repository test suite.
