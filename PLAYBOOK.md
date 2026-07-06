# THE PLAY STORE ASO PLAYBOOK
### Complete operating system for organic install growth on Google Play — $0 stack, LLM-operated

**Version 1.0 · July 2026 · Works for any app category**

This is the single source of truth. An LLM agent with shell access, this repo, and the owner's input documents can run the entire ASO function: plan → execute → monitor → analyze → conclude → re-plan. Everything here derives from verified research (Google official documentation + adversarially-checked industry sources, June–July 2026) and uses only free tooling: the bundled `aso-tool` CLI, Play Console, and official free Google APIs.

## THE MANDATE — what this system promises, and nothing else

Every action in this playbook serves exactly three goals. If a proposed action doesn't serve one of them, don't do it.

1. **COVERAGE — more relevant reach.** Rank on more keywords, higher, in more locales → more store listing visitors. Measured by: keywords ranked / in top 10 / in top 3, average position, listing visitors.
2. **CONVERSION — more of those visitors install.** Better icon, screenshots, copy, rating presentation, intent-matched listings. Measured by: CVR per traffic source, experiment win rate.
3. **RELEVANCE — the right users, never junk.** Traffic that retains. No high-volume irrelevant keywords, no incentivized installs, no dark patterns to inflate numbers — junk traffic doesn't just waste effort, it actively suppresses rankings through Play's quality loop. Measured by: keyword-level retention direction, uninstall trend, rating stability. **Relevance is the constraint on the other two:** coverage and conversion gains only count if they hold under this filter.

Everything else that determines organic installs — product quality, vitals, retention, competitor moves, algorithm changes, featuring decisions, brand strength — is **monitor & escalate**: the system detects, provides evidence, and alerts the owner. It does not pretend metadata can fix them, and goals (data/goals.json) must be negotiated within this boundary.

---

# PART 0 — SETUP (plug and play)

## 0.1 Required inputs — the agent MUST collect these at the very beginning

**Before doing anything else, the agent asks the owner for both inputs. Neither may be skipped, guessed, or deferred** — the whole keyword system inherits its relevance judgments from the PRD, and all tracking derives from the competitor list.

**Input 1 — PRD (`inputs/PRD.md`).** Offer the owner two paths:
- **(a) Owner provides it:** drop an existing PRD/product doc into `inputs/PRD.md` (template: `inputs/PRD-TEMPLATE.md`). The agent reads it and asks follow-ups only for gaps.
- **(b) Agent fills it via interview:** the agent walks the owner through the template section by section (package name, job-to-be-done, features in user language, audiences and the words they'd search, differentiators, priority countries, monetization, constraints, current state) and **writes `inputs/PRD.md` itself**, then shows it to the owner for confirmation before proceeding.

The agent extracts from the final PRD: appId, what the app does and for whom, core features and use cases, differentiators, target countries/languages, monetization, stage, and constraints (regulated category, brand rules, banned words).

**Input 2 — Competitor list (`inputs/COMPETITORS.md`).** Offer the owner two options:
- **(a) Owner supplies the list:** 4–8 direct competitor package names (same job-to-be-done, not just same category) via the template (`inputs/COMPETITORS-TEMPLATE.md`).
- **(b) Agent researches candidates:** using the PRD, the agent finds candidates itself — `keywords suggest` on core terms → `rank track`-style searches for who ranks on the top intent keywords, `competitor similar` (Play's own association graph, once appId is known), plus web search. It presents a candidate table (name, appId, install bracket, rating, one-line "why direct competitor") and **gets explicit owner approval before writing any competitor into `inputs/COMPETITORS.md`**. Owner can strike/add entries; only the approved list is saved.

Either way, the agent verifies every appId resolves on Play before the list is final. If the owner is unresponsive on any required detail: **stop and wait — do not invent inputs.**

## 0.1c Prerequisites & access (ask ONCE, right after the inputs, before any work)

With PRD and competitor list confirmed, the agent presents the owner a single access checklist and requests everything it needs up front — no drip-feeding permission requests mid-work:

1. **Shell/file access** to this repo (run the CLI, read/write `data/` and `inputs/`)
2. **Web search/fetch** (competitor research, policy checks, algorithm-event verification)
3. **Private GitHub repo** (owner creates; agent provides the push/workflow instructions) — for the automated collectors
4. **Play Console touchpoints** (owner keeps credentials; agent never needs them): weekly conversion CSV export into `inputs/console-exports/`, and executing prepared Console actions
5. **Scheduling permission** (local cron or Actions) for daily/weekly runs
6. **Slack webhook (strongly recommended):** owner creates an Incoming Webhook and puts the URL in `.env` locally (`SLACK_WEBHOOK_URL`, see `.env.example`) and as a GitHub Actions Secret. All updates flow there: rank alerts, weekly digests with goal progress, and failures with reasons. Without it, updates only reach whoever reads the logs.
7. **Environment-specific settings confirmed as user input, never assumed:** priority countries, languages, throttle, alert thresholds — all in `config/config.json`; secrets (webhook, future API credentials) only in `.env`/CI secrets, never in git.
8. **Later, optional (Part 13):** a Play service account for the official Reviews/Reporting/Publishing APIs (`GOOGLE_APPLICATION_CREDENTIALS` in `.env`) — ask only when that phase starts

**Operating principle — act, don't ask:** once access is granted, the agent does everything it can by itself and *informs* the owner (via the weekly digest and alert notes) rather than asking permission per action. The only standing approval gates: shipping metadata/creatives to production, posting review replies (until the owner lifts the gate), finalizing the competitor list, and anything that would cost money (which should be nothing — flag it if it ever comes up). Everything else — collecting, scoring, drafting, diagnosing, re-planning — proceeds autonomously.

## 0.2 Setup sequence (agent-executed, ~1 hour)

1. **Collect the inputs per §0.1** (ask first — provide-or-interview for the PRD; provide-or-research-and-approve for competitors). Ask clarifying questions if: target countries unclear, audience ambiguous, no differentiator stated, or competitor list has <4 entries.
1b. **Request all access per §0.1c** (one checklist, one ask). From here on: act autonomously, inform the owner, and only stop at the standing approval gates.
2. **Verify every appId exists:** `node src/cli.js competitor snapshot` — fix any ✗ before continuing.
3. **Generate `config/config.json`** from the inputs: appId, competitors, countries (max 3–5 priority), seeds (8–12 root terms derived from PRD features/use-cases/audience language), initial daily keyword set (see §4.2 buckets — best guesses now, refined in Cycle 1), weekly backlog.
4. **Baseline collection:** `rank track --set all`, `competitor snapshot`, `competitor similar`, `competitor reviews` for own app + top 2 competitors. This is Day-0 data — the before-picture for everything.
5. **Initialize the ledger:** create `data/ledger.md` from the template in §15.1, with a Day-0 baseline entry.
6. **Deploy collectors:** owner pushes repo to a **private GitHub repo** — `.github/workflows/aso-collect.yml` starts daily collection automatically. Verify the first scheduled run succeeded.
7. **Request from the owner (one-time Play Console items, ~15 min):**
   - Weekly manual export routine: Play Console → Store performance → Conversion analysis → Export (drop CSVs in `inputs/console-exports/`)
   - Current Android vitals status (crash %, ANR %) and rating by country
   - Retention benchmarks vs peers (Console peer comparison screenshot is fine)
8. **Run the Foundation Audit (Part 3).** Its verdict decides where Cycle 1 starts.
9. **Set goals and get the plan approved (mandatory before Cycle 1):**
   - From the audit baseline + the owner's stated goal and timeline (from the PRD/conversation), the agent drafts a **plan**: target numbers per KPI, timeline, and which levers (Part 8 slots) will get there.
   - Owner approves → agent writes **`data/goals.json`** (shape: `node src/cli.js kpi goals` prints it) with baseline, target, and deadline per KPI: weekly organic installs, keywords in top 10, average position, rating, CVR.
   - Record the Day-0 KPI snapshot: `aso kpi record --installs N --visitors N --cvr X` (Console numbers from the owner; rank/rating KPIs auto-computed).
   - From now on, **every weekly digest reports progress vs. this plan** (`kpi progress`: baseline → current → target, on track / behind / regressing vs. elapsed timeline). Goals are re-negotiated with the owner only at quarterly reviews — not silently.

## 0.3 What the owner does vs. what the agent does

| Owner (human) | Agent (LLM) |
|---|---|
| Provides PRD + competitor list; answers clarifying questions | Everything analytical: research, scoring, drafting, monitoring, diagnosis, reporting |
| Pushes repo to GitHub; approves metadata before shipping | Generates config, runs/reads collectors, maintains ledger |
| Console UI actions: ships metadata, launches experiments & CSLs, exports CSVs weekly | Prepares exact variants, experiment specs, and step-by-step Console instructions |
| Checks vitals/policy notices when asked | Flags when to check, interprets results |

Console actions can't be automated (no API exists for experiments/CSLs/acquisition data — verified). Budget ~15–30 min/week of owner time. Everything else is the agent.

---

# PART 1 — HOW GOOGLE PLAY RANKING WORKS (the model behind every decision)

**Ranking = relevance × quality.** Google's official factor groups: query relevance, app-experience quality, editorial value, ads, overall Play UX — weighted differently per surface. Keywords get you *considered*; retained installs, ratings, and technical quality decide whether you *stay*.

**The three loops the system feeds:**
1. **Relevance loop** — metadata/semantic coverage (title, short desc, long desc — all indexed; Google matches synonyms/intent clusters, not just exact strings; apps keep ranking for removed keywords for weeks).
2. **Quality loop** — hard floors and continuous signals: crash <1.09%, ANR <0.47% (28-day, user-perceived — breaching officially reduces discoverability), ratings (recency-weighted, per-country; 4.0 is a conversion cliff and gates featuring — ~85% of featured apps are 4.0+), retention/uninstalls per keyword.
3. **AI-surface loop** (2025–26): Gemini reads your metadata, reviews, and website. "Ask Play" chat on listings, AI review summaries ("Users are saying"), Guided Search refinements, AI answers above organic for broad queries. Write metadata a machine can quote accurately: plain language, "what it does + for whom," consistent across listing/reviews/website.

**Key structural facts that drive tactics:**
- Play search results show **icon + title + rating only** for most generic queries → icon is the dominant pre-tap conversion asset; screenshots work on the listing page.
- **Console "Search" traffic = branded searches only** (since Feb 2023, verified current). Generic-keyword wins appear under **"Explore."** Never misread this.
- Indexing physics: changes start moving in days, stabilize in **3–8 weeks**. This clock is not compressible — it's the only place the system waits.
- Per-query engagement matters: a keyword that brings users who uninstall poisons your rank on *everything* (keyword-level retention is the modern KPI).

---

# PART 2 — THE TOOL (bundled `aso-tool` CLI)

All market/competitor data comes from the bundled CLI (built on the community Play scraper — $0, no keys). Own-app ground truth comes from Play Console (+ official APIs, Part 13).

| Command | Purpose | Cadence |
|---|---|---|
| `rank track [--set daily\|weekly\|all]` | Record keyword positions (you + competitors) | Daily (auto) / weekly sweep |
| `rank report [--days 7]` | Trends vs trailing median + drop alerts | Daily read |
| `rank history <keyword>` | Single-keyword timeline | Diagnosis |
| `competitor snapshot` | Metadata state capture | Daily (auto) |
| `competitor diff` | Field-level change detection → changelog | Daily (auto) |
| `competitor reviews [appId]` | Recent-review mining | Weekly |
| `competitor similar` | Play's association graph for your app | Monthly |
| `keywords suggest <seed> [--alpha]` | Autocomplete tree + volume proxy | Per cycle |
| `keywords research [--alpha]` | Full pipeline → `data/keywords.json` | Per cycle |
| `keywords prioritize` | relevance² × volume ÷ difficulty ranking | Per cycle |
| `kpi record [--installs --visitors --cvr]` | Weekly KPI snapshot (rank/rating auto + Console numbers) | Weekly, after Console export |
| `kpi progress` | Baseline → current → target vs timeline, on/off track | Weekly digest + on demand |
| `kpi goals` | Show the owner-approved goals | On demand |
| `digest` | Combined weekly summary incl. goal progress | Weekly |

Data (append-only, agent-readable): `data/ranks.jsonl`, `data/snapshots.jsonl`, `data/changelog.jsonl`, `data/keywords.json`, `data/kpis.jsonl` (weekly KPI history — the reporting backbone), `data/goals.json` (owner-approved targets), `data/ledger.md`, `data/failures.jsonl` (every failure with command + reason — the incident log), `data/notifications.jsonl` (everything sent/attempted to Slack).

**Notifications:** with `SLACK_WEBHOOK_URL` set, the tool pushes automatically — 🚨 rank alerts (from `rank report`), 📊 weekly digests (alerts + goal progress), ❌ failures with reasons (any command error, empty collections, and GitHub Actions workflow failures with a link to logs). Everything is also logged locally regardless.

Honest limits: volume scores are autocomplete-derived proxies (relative only — real Play volume doesn't exist anywhere); ranks are personalized samples (trends ≥7 days only); the scraper occasionally breaks until community patches land (missed days are expected; collectors fail loudly). Keep `throttleMs ≥ 800`.

---

# PART 3 — FOUNDATION AUDIT (gates — run at setup and quarterly)

Order matters: **a breached floor makes all other ASO work pointless.**

| Gate | Threshold | If breached |
|---|---|---|
| **Vitals** | Crash <1.09%, ANR <0.47% (28d, user-perceived); <8% per device model | STOP metadata work. This IS the ASO priority — escalate to engineering; discoverability is being suppressed right now |
| **Rating** | ≥4.0 in priority countries (cliff below) | Review-response program + in-app review prompt BEFORE metadata work (Part 7); ratings are recency-weighted — recovery is possible in ~1–3 months |
| **Retention** | Not far below Console peer benchmarks (rough panels: D1 ~21–26%, D30 ~3–7%) | Flag to owner: ASO amplifies a working product; targeting more traffic at a leaky funnel also poisons keyword-retention signals |
| **Policy lint** | No banned words (see §5.3), no stuffing, char limits respected | Fix in the first metadata ship |
| **Category check** | Correct category for the winnable chart? | One-time strategic decision with owner |

Also record at audit: baseline ranks (Day-0 collection), CVR vs peers per traffic source, review themes (top 5 complaints/praises — these become copy and roadmap input), competitor posture (from snapshots: who wins which keywords, their creative patterns).

**Category strategy call** (from PRD category, drives effort allocation):
- **Search-driven** (utilities, tools, finance, niche apps): keyword system is primary; creatives secondary.
- **Browse-driven** (games, entertainment): creatives/LiveOps/featuring primary; keywords cover generic discovery terms.
- **Brand/network-driven** (social): reviews/ratings + brand-term defense primary; ASO amplifies, can't create network effects.

---

# PART 4 — THE KEYWORD SYSTEM

## 4.1 Scoring
Every candidate gets three scores:
- **Relevance (1–10, agent-judged from PRD):** *"If a user searches this and installs, will they KEEP the app?"* Be harsh: loosely-related high-volume terms ≤4. The PRD is the rubric — features it doesn't have = low relevance no matter the volume.
- **Volume proxy (1–10, tool-computed):** autocomplete depth/position. Relative only.
- **Difficulty (1–10, tool-computed):** installs of top-5 ranking apps + title-match saturation.

**Priority = relevance² × volume ÷ difficulty.** Relevance is squared on purpose: a rel-9/vol-4 term beats a rel-5/vol-9 term. High-volume irrelevant keywords are the classic self-inflicted wound (they rank, convert badly, and the uninstalls suppress everything).

## 4.2 The daily tracking set (~25 keywords per priority country)
1. **Metadata targets (~10):** what's deliberately in title/short description now. A drop here = act this week.
2. **Brand terms (2–3):** app name + misspellings. Always #1; anything else is urgent.
3. **Head-term sensors (5–8):** biggest category terms even if you rank poorly — your seismograph. All shift at once = Play algorithm event (not your problem); one shifts = competitor moved.
4. **Measurement-window terms (~5, rotating):** whatever the last change targeted, tracked for its 6–8 week window, then graduated or dropped.

Everything else (100–200 backlog, long-tail, off-season terms) = weekly sweep. Re-pick the daily set every cycle. Cap at ~30 — beyond that you're monitoring things you won't act on.

## 4.3 Primary/secondary decision + the ladder strategy
- **Primary (1–2):** highest-priority terms you can *realistically win* → title.
- **Secondary (5–8):** next tier → short description.
- **Cluster (rest):** variants, long-tail, semantic neighbors → long description, 3–5 natural mentions each.

**The ladder (the strategy over cycles):**
1. Start long-tail where top-10 is achievable fast (difficulty low, relevance high). Top-10 on small terms beats #80 on big ones.
2. Ranking + retained installs build semantic-cluster authority.
3. Each cycle, graduate: promote the next-harder term to primary/secondary; demote won terms to the long description (they keep ranking — semantic matching persists).
4. Primaries change only for cause: won (graduate), lost 2–3 cycles (step down), market shifted, or product shifted. A primary surviving 2–3 cycles is healthy. Title = highest weight = highest risk = change least (quarterly at most).

**Best free relevance source:** review mining — yours and competitors' (`competitor reviews`). The exact phrases users write are the highest-relevance keywords that exist.

---

# PART 5 — METADATA RULES

## 5.1 Field placement
| Field | Limit | Role |
|---|---|---|
| Title | 30 chars | Brand + primary keyword. Highest index weight. Changed least |
| Short description | 80 chars | Secondaries + value proposition in one sharp sentence. Indexed 2nd + above-the-fold conversion copy |
| Long description | 4,000 chars | Semantic cluster coverage. First ~167 chars carry the pitch (visible pre-"read more" AND parsed by Gemini). Structure like a webpage: short paragraphs, bullets, feature subheads |
| Developer name | — | Indexed (small weight); a relevant word is free |
| IAP / promotional-content titles | 30 chars | Indexed — free keyword surface almost nobody uses |

## 5.2 Writing rules (Gemini-era)
Plain, specific, quotable: "Track daily habits with streaks, reminders and widgets" beats "Unleash your best self." Each priority keyword 3–5 natural mentions with variants — no density targets, no stuffing. Consistency across listing ↔ review themes ↔ website (Ask Play reads all three).

## 5.3 Policy lint (run before EVERY ship — violations block publishing or trigger takedowns)
- Title ≤30 chars; no emojis, ALL-CAPS (non-brand), repeated special characters
- Banned in title/icon/developer name: "free", "best", "#1", "top", "sale", "discount", "download now", "install now" + any performance/promo/CTA language (enforcement reported extending into short descriptions)
- No repetitive/unrelated keyword lists anywhere; no competitor brand names
- Regulated categories (finance, health): check current category policy before shipping — deadlines change (e.g., 2025 personal-loan metadata rules)

---

# PART 6 — CONVERSION TRACK (parallel to keywords, own 2-week clock)

## 6.1 Store Listing Experiments (Console, free)
- Testable: icon, feature graphic, screenshots, video, short + full description. **Title is NOT testable** (de facto title tests via CSLs).
- Settings: metric = **retained first-time installers**; confidence = **95%** where traffic allows (90% ≈ 1-in-10 false positives); ≥7 full days; 1 default-language + up to 5 localized experiments concurrently.
- Discipline: one element per test; stable paid-traffic mix during test; re-validate after applying winners (novelty effects are real); don't test seasonal creatives before the season.
- **Test order (Play-specific ROI):** icon first (only creative visible in search results; winning tests move CVR 5–15%) → first-3 screenshots (benefit-led overlays, legible at thumbnail) → feature graphic/video → descriptions.

## 6.2 Custom Store Listings (up to 50 — most under-used lever)
- **Keyword-intent listings:** Google suggests search terms that already bring you traffic; tailor a listing per intent group.
- **Geo-holdouts (the free incrementality method):** ship a change to some countries via CSL, hold matched countries back, compare CVR trajectories — this is how metadata hypotheses run in parallel (§8).
- **Win-back listings:** target lapsed users (uninstalled/inactive >28 days) with a "what's new" listing.
- CSLs are not auto-translated; a country lives on only one CSL at a time.

---

# PART 7 — RATINGS & REVIEWS OPS

- **Reply SLA:** negatives (≤3★) within 24h, everything substantive within a week. Replies work: users update by +0.7★ on average after a good reply (Google's own stat); ~6x likelier to revise upward. Agent drafts (≤350 chars, specific, non-templated), owner approves initially, then auto-post via the official Reviews API (Part 13).
- **In-app review prompt (official API):** trigger at natural success moments (task completed, streak hit, level cleared) — never mid-task, never after a crash. No pre-screening by sentiment (= review gating, banned), no "rate us 5 stars" priming, no incentives (banned + FTC exposure). The quota is invisible and roughly monthly per user — don't spam calls.
- **Theme mining (weekly):** recurring complaint themes are (a) what the AI review summary will tell every prospective user, (b) conversion copy input, (c) product roadmap signal. Track theme counts over time; a rising theme is an early quality-loop warning.
- Ratings are per-country: a 3.8 in one priority market needs a country-targeted fix (often localization or a local-market bug), not a global panic.

---

# PART 8 — THE AGILE OPERATING MODEL

**Execution is instant (LLM does it in hours). The only waiting is for data to mature.** So: never serial, always parallel — many measurement windows open at once, each measuring exactly one change.

## 8.1 Parallel measurement slots (run simultaneously)
| Slot | What runs there | Verdict time |
|---|---|---|
| Main listing metadata | 1 single-variable change per locale | 3wk trend / 6–8wk verdict |
| Main-listing experiment | 1 creative test (icon → screenshots → …) | ~1–2 weeks each |
| Localized experiments (×5) | Creative/text tests per locale | ~1–2 weeks each |
| CSL geo-splits (×2–3) | Metadata hypotheses across matched country groups | 3–6 weeks |
| LiveOps events | Offers/events (if eligible) | Per event |

One 8-week period resolves 6–10 hypotheses instead of 1. **Single-variable integrity per slot is non-negotiable** — a fast agent changing five things at once measures confounded garbage in all slots.

## 8.2 The calendars
**Daily (automated + agent review, minutes):** collectors run; read `rank report`; alerts → drop-diagnosis SOP (Part 10); review triage.
**Weekly (agent sprint):** `digest`; competitor diffs + review themes; checkpoint every open window (1/3/6-week reads); conclude any experiment ≥7 days at confidence; ship next experiment from queue; owner does the Console CSV export → `kpi record` with those numbers → `kpi progress` vs the approved plan; write the weekly summary (template §15.3). If a KPI reads "behind" for 3+ consecutive weeks, escalate in the digest with a proposed plan adjustment — don't wait for the quarterly review.
**Per cycle (6–8 weeks/locale):** conclude the metadata window against its ledger hypothesis (§9.3); re-run `keywords research`; re-assign relevance; `keywords prioritize`; draft next single change; policy-lint; hypothesis to ledger; owner ships; rotate the daily tracking set.
**Monthly:** peer benchmark review (owner exports); `competitor similar`; seasonal look-ahead 4–6 weeks out (seasonal terms → short/long desc 2–3 weeks pre-peak, revert 2–3 weeks post; never displace core title keywords).
**Quarterly:** full re-audit (Part 3); competitor set refresh; ladder review; category/algorithm landscape check.

## 8.3 Expansion levers (layer in as cycles accumulate)
- **Cycle 2–3 — Localization wave 1 (MVL):** translate metadata + screenshot overlays for 3–5 test locales (native keyword research per locale — never translate English keywords). Measure; invest in full localization where movement justifies. Standard Android organic set: BR, IN, ID, MX, TR, VN + JP, KR, DE, FR. Localization is the most reliable route to >50% growth.
- **Cycle 3–4 — LiveOps/Promotional Content** (if quality bar met): Google-published effects are the strongest documented organic lever (2x+ Explore acquisitions during featuring windows; median +106% event uplift). Frequent quality events are themselves a positive signal to Play.
- **Ongoing:** IAP-title keywords; pre-registration (new apps/games) for day-1 velocity.

---

# PART 9 — MEASUREMENT & CONCLUSION RULES

## 9.1 Data sources and their traps
- `data/ranks.jsonl` — trends only (≥7 days); personalized samples.
- Console conversion/acquisition CSVs (owner exports weekly → `inputs/console-exports/`) — **"Search" = branded only; generic-keyword wins appear under "Explore."** Acquisitions = new users (deduped), Pacific Time, last ~7 days restate upward — exclude them from reads.
- Experiments — Console reports its own confidence intervals; trust those over eyeballing.
- Keyword-level install attribution does not exist on Play. Infer: rank movement + listing-visitor velocity + source-level installs + retention direction.

## 9.2 Checkpoint schedule (every ledger entry gets these)
- **1 week:** indexed? early movement? NO conclusions.
- **3 weeks:** real trend. Rankings stabilizing.
- **6–8 weeks:** verdict against the written hypothesis.

## 9.3 Conclusion decision rules
| Outcome | Read | Action |
|---|---|---|
| Rank ↑ + retained installs ↑ | Won | Keep; graduate the ladder next cycle |
| Rank ↑ but CVR/retention ↓ | Wrong traffic | Drop the keyword regardless of rank — it's poisoning the quality loop |
| Rank flat/↓ after 8 weeks | Difficulty misjudged | Step down to longer-tail variant |
| Algorithm event or seasonality mid-window | Contaminated | Extend one cycle; do NOT churn metadata |

Log every verdict in the ledger. After 4–5 cycles the ledger knows this app's response patterns better than any external tool could.

---

# PART 10 — RANKING-DROP DIAGNOSIS SOP (alert-triggered)

1. **Scope:** one keyword or many? Many at once (incl. head-term sensors) → Play algorithm event: verify via free volatility checkers (e.g., AppTweak's free Algorithm Change Detector page), do nothing, re-check in 3 days.
2. **Competitor:** single keyword → `rank history` + `data/changelog.jsonl`: did a tracked competitor change metadata recently and climb? Note it; respond next cycle, not today.
3. **Self-inflicted:** own change in the last 3 weeks? Re-indexing wobble — wait for the 3-week checkpoint.
4. **Quality floor:** owner checks Console — policy notices (real penalties are notified), vitals vs thresholds, rating trend, review spike (`competitor reviews` on own app for sudden 1★ waves).
5. **Never ship a panic change mid-diagnosis.** One clean fix after root cause, through the normal ledger process.

---

# PART 11 — CATEGORY ADAPTATIONS

| Category | Lead with | Watch for | Seasonal notes |
|---|---|---|---|
| Games | Creatives, LiveOps, pre-registration, featuring | High volatility; browse-heavy; strategy-genre CVR is naturally low | Event-driven; test during events |
| Utilities/Tools | Keyword ladder (high-intent functional queries) | Long-tail is the entry; intent match > polish | Low seasonality |
| Finance | Trust: rating, Data Safety, badges, compliance | Policy deadlines; branded search dominates | Tax season |
| Social | Brand defense, reviews, retention | ASO amplifies, can't create network effects | Low |
| Health & Fitness | Seasonal calendar + creatives | Habit retention feeds quality loop | Jan 1 (~+46% installs) + March peak |
| Shopping | LiveOps offers, seasonal creatives | Event windows are the year | Black Friday→Cyber Monday (~+25%), Dec |
| Dating | Reviews + retention (highest uninstall ~65%/30d) | Quality loop is the binding constraint | "Dating Sunday" (early Jan)–Valentine's |

---

# PART 12 — REALISTIC EXPECTATIONS & ANTI-PATTERNS

**Expectations (calibrated from verified case data, vendor-bias haircut applied):** first measurable movement 3–4 weeks; single-lever wins +5–20%; compounding multi-window program +20–50% organic in 3–6 months; +50–100%+ requires localization at scale. Cycle 1 often looks flat — that's the indexing lag plus learning, not failure. ASO amplifies apps that convert and retain; it does not rescue poor products.

**Anti-patterns (each one broke real programs):**
- Metadata churn faster than the 6–8-week clock → permanent measurement blindness
- Chasing high-volume irrelevant keywords → uninstall poison
- Multi-variable changes → confounded windows
- Reading Console "Search" as generic-keyword performance
- Concluding experiments early / at 90% confidence and never re-validating
- Buying installs/reviews, incentivized ratings, review gating → chart filtering, removal risk, FTC penalties
- Copying competitor metadata or using their brand names
- Panic changes during algorithm events
- Ignoring vitals/rating floors while polishing keywords

---

# PART 13 — OFFICIAL GOOGLE API LAYER (next build, all free)

For the agent's own-app data (trusted, ToS-clean, service-account auth — owner creates in Play Console):
1. **Reviews API** — poll new reviews (7-day window), post replies (≤350 chars, 2,000/day quota). Enables the full review-ops loop end-to-end.
2. **Reporting API** — vitals metrics + Google's own **anomaly detection endpoint** (free regression alerts on crash/ANR).
3. **GCS bulk export** — full review/ratings/install history CSVs (monthly files, UTF-16), backfills everything beyond API windows.
4. **Publishing API** — programmatic metadata deploys (title/descriptions/screenshots per locale) once owner trust is established; turns "owner ships" into "owner approves."

Not automatable by anyone (Console UI only): experiments, CSLs, acquisition reports.

---

# PART 14 — MAKING IT PLUG-AND-PLAY (the product plan)

To onboard any new app, the complete kit is this repo. Target flow:
1. Owner clones repo → fills `inputs/PRD.md` + `inputs/COMPETITORS.md` from templates
2. Owner points any LLM agent at the repo: *"Read PLAYBOOK.md and set up"*
3. Agent runs Part 0: validates inputs → generates config → baseline → ledger → audit → Cycle 1 plan
4. Owner pushes to private GitHub → collectors self-start → weekly rhythm begins

Roadmap to harden it: an `aso setup` command that validates input docs and scaffolds config interactively; an `aso checkpoint` command that auto-compares current data against open ledger windows; Part 13 API integration; a Slack/email hook on the digest. Everything stays $0.

---

# PART 15 — TEMPLATES

## 15.1 Ledger entry (`data/ledger.md`)
```
## [YYYY-MM-DD] <Change ID> — <one-line description>
Slot: main-metadata | experiment | CSL-geo | localization | liveops
Change: <exactly what shipped, field by field>
Hypothesis: <expected effect, on which metrics, by when>
Baseline: <ranks / CVR / visitors at ship time>
Checkpoints: 1wk [YYYY-MM-DD] · 3wk [date] · verdict [date]
--- (filled at checkpoints)
1wk: <indexed? movement?>
3wk: <trend>
Verdict: WON | WRONG-TRAFFIC | NO-RANK | CONTAMINATED — <evidence>
Action: <graduate / drop / step down / extend>
```

## 15.2 Experiment spec (agent → owner, per test)
```
Test: <element> | Variants: control + <n> (attached/described)
Metric: retained first-time installers | Confidence: 95% | Min run: 7 days
Rationale: <why this element now, expected lift>
Console steps: Grow users → Store listing experiments → <exact clicks>
```

## 15.3 Weekly digest (agent → owner)
```
WEEK OF <date> — <app>
Goal progress: <each KPI: baseline → current → target, on/off track> (from kpi progress)
Ranks: <top movements, daily set> | Alerts: <n, handled how>
Open windows: <each: age, next checkpoint, early read>
Competitors: <changes detected + assessment>
Reviews: <new themes, rating trend, replies posted/queued>
Actions needed from you: <console ships, exports, approvals — or "none">
Next week: <what the agent will do>
```

---

*This playbook + the bundled tool + the owner's PRD and competitor list = the complete suite. No paid tools required. Assumptions worth re-verifying annually: policy word lists, vitals thresholds, experiment mechanics, and how Gemini surfaces attribute traffic — Google moves.*
