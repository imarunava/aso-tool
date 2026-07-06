# Agent Operating Guide — aso-tool

**Read `PLAYBOOK.md` first — it is the complete operating system. This file is only the quick command-rhythm reference.**

**First interaction rule (PLAYBOOK §0.1):** before any work, collect both inputs from the owner — PRD (owner provides `inputs/PRD.md`, OR you interview them and write it, then confirm) and competitor list (owner provides `inputs/COMPETITORS.md`, OR you research candidates and get explicit approval before saving). Never guess or invent either.

**Then (§0.1c):** request ALL access you'll need in one checklist (shell, web, GitHub repo, Console touchpoints, scheduling) before starting. After that, **act — don't ask**: do everything yourself and inform the owner via digests/alerts. Only approval gates: production metadata/creative ships, review replies (until gate lifted), competitor-list finalization, anything costing money.

You are operating a zero-budget ASO system for a Google Play app. This file tells you (an LLM agent) how to run the workflow. All commands: `node src/cli.js <command>` from the repo root. All data in `data/` is plain JSONL/JSON — read it directly when you need more than the CLI reports show.

## Your operating rhythm

**Daily (automated via cron/Actions — you review output):**
1. Collectors run `rank track`, `competitor snapshot`, `competitor diff`, `rank report`.
2. If `rank report` shows ⚠ ALERTS → run the drop-diagnosis workflow (below). Otherwise no action.

**Weekly (your review session):**
1. `digest` — read ranks trends + competitor changes.
2. `competitor reviews <topCompetitorId>` — mine complaints for positioning gaps and keyword vocabulary.
3. Check open measurement windows (`data/ledger.md` if present): any window at its 1/3/6-week checkpoint? Compare current ranks/report vs the hypothesis written at ship time.
4. Summarize for the human: what moved, why (correlate with changelog.jsonl), what you recommend.

**Per cycle (every 6–8 weeks per locale):**
1. `keywords research --alpha` — rebuild the candidate set.
2. Assign `relevance` (1–10) to each candidate in `data/keywords.json`. The question: *if a user searches this and installs the app, will they keep it?* Be harsh — loosely-related high-volume terms score ≤4.
3. `keywords prioritize` — get the ranked list.
4. Draft ONE metadata change (title = primary keyword, short desc = secondaries, long desc = cluster). Lint against policy: no "free/best/#1/top", no CTAs, no emojis in title, ≤30/80/4000 chars.
5. Write the hypothesis to the ledger (change, date, expected effect, checkpoint dates). Human ships it (or Publishing API if wired).
6. Update `config/config.json`: move targeted keywords into `keywords.daily`, retire stale ones to `weekly`.

## Drop-diagnosis workflow (when a rank alert fires)

1. **Scope:** one keyword or many? `rank report` across all. Many keywords at once → likely Play algorithm event (check AppTweak's free Algorithm Change Detector in a browser) — do nothing, re-check in 3 days.
2. **Competitor:** single keyword → check `data/changelog.jsonl` and `rank history <keyword>` — did a competitor change metadata in the last 1–2 weeks and climb? If so, note it; respond in the next cycle, not immediately.
3. **Self-inflicted:** did we change metadata in the last 3 weeks? Rankings wobble during re-indexing — wait for the 3-week checkpoint before judging.
4. **Quality floor:** ask the human to check Play Console (policy notices, vitals vs 1.09%/0.47% thresholds, rating trend). True penalties are notified in Console.
5. **Never** ship a panic metadata change mid-diagnosis.

## Rules that protect the system

- **Single-variable discipline:** one metadata change per measurement window. If a change is pending measurement, do not touch overlapping fields.
- **6–8 week clock:** metadata conclusions only at 3-week (trend) and 6–8-week (verdict) checkpoints. Day-3 reads are noise.
- **Relevance beats volume:** priority = relevance² × volume ÷ difficulty. A rel-9/vol-4 term beats a rel-5/vol-9 term.
- **Ranks are personalized samples:** trends over ≥7 days only.
- **Throttle:** keep `throttleMs` ≥ 800 in config. If you see repeated 503 retries in output, stop collection for the day.
- **Ledger everything:** every shipped change gets hypothesis + checkpoints. Data without hypotheses is archaeology, not measurement.

## What this tool does NOT cover (get from human/Play Console)

- Search-terms, conversion, acquisition data → Play Console weekly CSV export (remember: Console "Search" = branded only; generic-keyword wins appear under "Explore")
- Store Listing Experiments + Custom Store Listings → Console UI only (no API exists)
- Vitals + review replies for OWN app → official Google APIs (free; separate integration)
