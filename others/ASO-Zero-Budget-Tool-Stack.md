# $0 ASO Tool Stack — Free Solutions + Build Plan (LLM-Operable)
**Companion to the ASO Deep Research Report · Verified July 7, 2026**

Goal: replace every paid-tool capability with either a free existing solution or something we build that an LLM agent (Claude or any other) can call directly. Verdict up front: **all 5 paid-tool cases are coverable at $0.** Three need building (cheap builds on existing open-source blocks); two are mostly free-existing. The trade-offs are volume-estimate precision and scraping ToS risk — both manageable.

---

## 1. The foundation: what's officially free and API-accessible

These are Google's own free APIs for **your apps** — the system's trusted data layer. All service-account driven, fully automatable.

| API | Gives you | Limits |
|---|---|---|
| **Play Developer API — Reviews** | List reviews + reply programmatically | Last 7 days only; text-comment reviews only; reply ≤350 chars; 200 GET/hr, 2,000 replies/day |
| **Play Developer Reporting API** | Android vitals: crash rate, ANR, LMK, slow starts + **auto-detected anomalies endpoint** | 10 qps; vitals only — no acquisition data |
| **Play Console → GCS bulk export** | Monthly CSVs: full review history, ratings (daily, per-country), installs/uninstalls (by country/device/version), crashes | ~3–7 day lag; UTF-16 files; GCS free tier is far more than enough |
| **Publishing API (edits)** | **Update title, short/long description, screenshots, icon per locale programmatically** | Full metadata deployment is scriptable end-to-end |

**Cannot be automated (Console UI only — verified):** Store Listing Experiments, Custom Store Listings, and acquisition/conversion/search-terms reports (manual CSV export only). These stay as human-in-the-loop steps: the agent prepares variants and instructions; a person clicks. ~15 min/week per app.

---

## 2. The five paid-tool cases → free replacements

### Case 1: Keyword volume & difficulty estimates → **BUILD** (on open-source blocks)
No free source gives true Play search volume — paid tools estimate it too. We build a proxy scorer:

- **Building blocks:** `google-play-scraper` (Node, community-maintained, working as of 2026) exposes `suggest()` (Play autocomplete, 5 completions/term), `search()` (top 250 results), `app()` (installs, ratings histogram), `similar()`, `list()` (top charts). The `aso` npm package (facundoolano) already implements **keyword difficulty and traffic scores** on top of these — old but functional; we vendor and patch it.
- **Volume proxy (what paid tools roughly do):** score = autocomplete presence/position (recursive suggest-expansion a–z builds the keyword tree) + install-weighted competition of ranking apps + Google Trends direction. Not absolute volume — a **relative priority score**, which is all the KWO loop needs.
- **Calibration:** spot-check monthly against free-tier data (ASOMobile free: 20 keywords; MobileAction free account; AppFollow free API) to keep the proxy honest.
- **Supplementary:** Google Keyword Planner via Google Ads API (free, setup-heavy, web volume not Play volume — directional); official Google Trends API is in closed alpha (announced Jul 2025) — apply now, don't depend on it.

### Case 2: Rank tracking at scale → **BUILD** (trivial)
- Cron job: for each tracked keyword × country, call `search(term, {country, lang})`, record our apps' + competitors' positions to SQLite/CSV. Position history, deltas, and drop alerts fall out of a 100-line script.
- Throttle a few requests/sec with caching (the library has built-in `throttle`); heavy bursts → ~1-hour IP bans. Hundreds of keywords × several countries daily is comfortably feasible.
- Fallback/verification lane: SerpApi free tier (100 searches/mo, Google Play engines — they carry the scraping liability) and Apify free $5/mo credit.
- Remember the research finding: ranks are personalized samples — track trends, not absolute positions.

### Case 3: Competitor intelligence → **BUILD** (same scraper, different loop)
- **Metadata-change timelines:** daily `app()` snapshot of each competitor (title, descriptions, screenshots URLs, version, ratings histogram, installs bracket) → diff against yesterday → changelog. This replicates the paid "competitor update timeline" feature exactly.
- **Download estimates:** Play publicly shows install brackets + `minInstalls`/real install floor via the scraper; bracket-crossing dates give growth-rate estimates. Coarser than Sensor Tower, sufficient for prioritization.
- **Competitor keyword mining:** extract keywords from competitor metadata (the `aso` package does this) + check which of our tracked keywords they rank on (from Case 2 data).
- **Competitor reviews:** `reviews()` works on ANY app — mine competitor complaints for positioning gaps (a thing even paid tools do poorly; an LLM does it well).

### Case 4: Review management at scale → **FREE (official) + LLM**
- Official Reviews API: poll new reviews (7-day window is fine for a daily loop), LLM drafts replies (≤350 chars), post via API — 2,000 replies/day quota dwarfs any need. Full history from GCS CSVs for theme mining.
- Sentiment/theme tagging: the LLM itself does this better than paid tools' classifiers; Gemini API free tier is a fallback for bulk batch tagging.
- Note Google's caveat: it discourages low-quality automated replies — the standard is human-quality, review-specific responses (which is exactly what an LLM produces; keep a human approval gate initially).

### Case 5: Alerting → **BUILD** (thin layer over 1–4)
- Daily scheduled run computes deltas: rank drops > threshold, competitor metadata diffs, review-volume/sentiment spikes, vitals anomalies (Google's **anomalies endpoint does this detection for us**), rating drops. Output → Slack/email/summary message.
- Plus the free AppTweak **Algorithm Change Detector** (web) checked weekly to distinguish "our problem" vs. "Play-wide volatility."

---

## 3. Architecture: making it LLM-operable

Build it as an **MCP server** (or a CLI toolbox) so Claude — or any agent — can call tools directly. Recommended shape:

```
aso-stack/
├── mcp-server/            # exposes tools to the LLM
│   ├── keyword_research    → suggest-tree expansion, scoring (Case 1)
│   ├── rank_check / rank_history / rank_alerts        (Case 2)
│   ├── competitor_snapshot / competitor_diff / competitor_reviews (Case 3)
│   ├── reviews_fetch / review_reply / review_themes   (Case 4)
│   ├── vitals_metrics / vitals_anomalies              (official API)
│   ├── listing_get / listing_update                   (Publishing API — metadata deploys)
│   └── console_export_ingest                          (parse manually-exported acquisition CSVs)
├── collectors/            # cron jobs writing to the store (daily/hourly)
├── store/                 # SQLite: ranks, snapshots, reviews, changelog, experiment ledger
└── config/                # apps, competitors, tracked keywords per country
```

- **Data store:** SQLite is enough for years of this data; every metadata change is logged in a **change ledger** (date, hypothesis, expected effect, checkpoint results) — the measurement discipline from the research report.
- **Scheduling:** cron / GitHub Actions free tier / any always-on free compute; collectors run on their own clock, the LLM reads fresh data whenever engaged.
- **LLM roles on top of the tools:** keyword prioritization and clustering, metadata drafting (policy-linted against the banned-words list), review replies, competitor-review gap analysis, weekly digest writing, drop-diagnosis reasoning — the judgment layer paid tools never had.
- **Human-in-the-loop (unavoidable, by design):** launching Store Listing Experiments and CSLs in Console; exporting acquisition CSVs weekly; approving metadata deploys and (initially) review replies.

## 4. Risks and honest gaps

1. **Scraping ToS:** all competitor/keyword/rank data relies on unofficial scraping, which violates Play ToS. Real-world consequence is IP blocking, not account action — but run collectors on infrastructure disconnected from your developer account (separate IPs/machines, never your Play Console credentials), throttle, and cache. SerpApi/Apify free tiers shift liability for critical checks.
2. **Parser fragility:** the scraper breaks when Google changes Play's internals; community patches follow within days-weeks. Design collectors to fail loudly, and treat gaps in data as expected.
3. **Volume precision:** our keyword scores are relative, not absolute. Fine for prioritization; don't present them as market sizing.
4. **No experiments/CSL API:** conversion testing stays semi-manual. This is true for paid tools too — nobody can automate Play experiments.
5. **Acquisition data lag:** search-terms/CVR data requires manual weekly export; and per the research report, Console "Search" = branded only — the ingestion tool should label traffic accordingly.

## 5. Build order (effort estimate for the playbook)

1. **Week 1 — Official layer** (zero risk, highest trust): service account, Reviews + Reporting APIs, GCS export ingestion, Publishing API read. *~2–3 days of build.*
2. **Week 1–2 — Scraper layer:** rank tracker + competitor snapshot/diff collectors + SQLite store. *~2–3 days.*
3. **Week 2 — Keyword engine:** suggest-tree expansion + vendored `aso` scoring + Trends/Planner supplements. *~2 days.*
4. **Week 3 — MCP server + alerting digest:** wrap everything as tools, wire the daily/weekly digests. *~2–3 days.*
5. **Ongoing:** free-tier calibration accounts (ASOMobile, AppFollow, appfigures Starter, SerpApi), monthly sanity checks.

Total: roughly **2–3 weeks of part-time build** to replace ~$150–300/mo of tooling per the earlier pricing research — with an LLM judgment layer no paid tool includes.

---

### Sources (key)
Official: developers.google.com/android-publisher/reply-to-reviews · developers.google.com/play/developer/reporting (+ /limits, /metricset-intro) · support.google.com/googleplay/android-developer/answer/6135870 (GCS export) · developers.google.com/android-publisher/edits (+ api-ref/rest/v3/edits.listings) · developers.google.com/search/blog/2025/07/trends-api
Open-source: github.com/facundoolano/google-play-scraper · github.com/facundoolano/aso · github.com/facundoolano/google-play-api · pypi.org/project/google-play-scraper
Free tiers: support.appfollow.io (free plan + API) · appfigures.com/platform/pricing · asomobile.net/en/free-tools · serpapi.com/google-play-api · apify.com · apptweak.com/en/free-tools/algorithm-change-detector
