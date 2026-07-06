# aso-tool — Zero-Budget Google Play ASO Toolbox

Rank tracking, competitor tracking, and keyword research for Google Play at $0, designed to be **operated by any LLM agent** (Claude, GPT, Gemini — anything that can run shell commands). See `AGENTS.md` for the agent operating guide.

Built on the community-maintained [google-play-scraper](https://github.com/facundoolano/google-play-scraper). No API keys, no accounts, no cost.

## Quick start

```bash
npm install
# edit config/config.json — set your appId, competitors, countries, keywords, seeds
node src/cli.js rank track          # collect today's ranks
node src/cli.js competitor snapshot # snapshot you + competitors
node src/cli.js rank report         # trends + alerts
node src/cli.js                     # full command help
```

## Commands

| Command | What it does | Cadence |
|---|---|---|
| `rank track [--set daily\|weekly\|all]` | Record positions for all configured keywords × countries | Daily (daily set), Weekly (weekly set) |
| `rank report [--days 7]` | Latest ranks vs trailing median + drop/new-entry alerts | Read after each track |
| `rank history <keyword>` | One keyword's position over time | On demand |
| `competitor snapshot` | Capture metadata state of you + competitors | Daily |
| `competitor diff` | What changed since previous snapshot (title, descriptions, icon, version, rating, install bracket) → changelog | Daily, after snapshot |
| `competitor reviews [appId]` | Recent reviews for theme/complaint mining | Weekly |
| `competitor similar` | Play's "similar apps" graph for your app | Monthly |
| `keywords suggest <seed> [--alpha]` | Autocomplete expansion tree with volume proxy | Per cycle |
| `keywords research [--max 60]` | Full pipeline: expand all seeds → volume proxy → difficulty → `data/keywords.json` | Per 6–8 week cycle |
| `keywords prioritize` | Priority = relevance² × volume ÷ difficulty (after relevance assigned) | Per cycle |
| `digest` | Combined weekly summary | Weekly |

## How scoring works (honest limits)

- **Volume proxy (1–10):** derived from Play autocomplete — depth and position at which a keyword appears in suggestion trees. Play publishes no real search volume; nobody has it, paid tools estimate too. Use for *relative* prioritization only.
- **Difficulty (1–10):** median installs of the top-5 ranking apps (log scale) + how many top-10 titles contain the exact keyword.
- **Relevance (1–10):** deliberately NOT computed — it's a judgment call: *"if a user searches this and installs, will they keep the app?"* Assign it in `data/keywords.json` (an LLM does this well), then run `keywords prioritize`.
- **Ranks are personalized samples.** Judge 7-day trends, never single-day moves.

## Data layout (append-only JSONL — git-friendly, LLM-readable)

```
data/ranks.jsonl       one row per keyword×country×day: your + competitors' positions, top-10 appIds
data/snapshots.jsonl   one row per app×day: metadata state (title, desc hashes, rating, installs, version…)
data/changelog.jsonl   detected competitor changes with field-level before/after
data/keywords.json     latest research: candidates with volume proxy, difficulty, relevance, priority
```

## Scheduling at $0

**GitHub Actions (recommended):** push this repo to a private GitHub repo — `.github/workflows/aso-collect.yml` runs the daily collection at 05:30 UTC and the weekly sweep Mondays, committing data back to the repo. Free tier is far more than enough (~5 min/day). Bonus: runner IPs are disconnected from your Play developer account.

**Local cron:** `30 5 * * * cd /path/to/aso-tool && npm run daily`

## Config

`config/config.json` (ships with a demo app — replace):

- `app.appId` — your package name
- `competitors` — 5–8 direct competitor package names
- `countries` — priority countries (each multiplies daily calls)
- `keywords.daily` — ~20–30 priority keywords (metadata targets, brand, head-term sensors, measurement-window terms)
- `keywords.weekly` — backlog (100–200 fine)
- `seeds` — root terms for autocomplete expansion
- `throttleMs` — delay between Play requests (800ms default; don't go below 400)
- `alerts.rankDrop` — positions vs 7d median that trigger an alert (default 5)

## Caveats

- Scraping Play violates Google ToS. Consequence in practice is IP rate-limiting (the client retries with backoff). Run collectors on infra separate from your Play Console account (GitHub Actions does this naturally). Keep throttle ≥800ms for daily volumes.
- The scraper breaks when Google changes Play internals; community patches usually land within days. Collectors fail loudly — a missed day is expected occasionally.
- This tool covers competitor/market data. Your own app's ground truth (search terms, conversion, vitals, review replies) comes free from Play Console + official Google APIs — see the Zero-Budget Tool Stack doc.
