# Google Play ASO — Deep Research Report
### Foundation for building a full-time "Expert ASO Specialist" system (plan → execute → monitor → analyze → iterate)

**Research date:** July 7, 2026 · **Scope:** Google Play only, any app category · **Method:** 5 parallel research streams (60+ searches, ~150 sourced claims), followed by adversarial verification of the 10 most load-bearing claims against primary sources (8 fully confirmed, 2 corrected — corrections incorporated below).

**Confidence labels:** 🟢 Official (Google documentation/announcement, verified) · 🟡 Industry consensus (multiple independent ASO vendors/practitioners agree; not Google-confirmed) · 🔴 Weak (single-source, dated, or vendor-biased — use directionally only)

---

## Executive summary

1. **Google Play ranking is a two-sided equation: relevance × quality.** Google officially ranks apps on relevance to the query, app quality (vitals, ratings, engagement), editorial value, ads, and overall user experience — weighted differently per surface. Keywords get you considered; retention, ratings, and technical quality decide whether you stay ranked. An ASO system that only manipulates metadata will plateau; the durable lever is retained installs. 🟢
2. **The 2025–26 disruption is the AI layer.** Gemini now sits between users and organic results: "Ask Play" chat on listings (announced I/O 2026, official), AI review summaries (rolled out late 2025), Guided Search refinements (since Sept 2025), and AI-composed answers for broad queries that push classic organic results down. Metadata is no longer just an index target — it is source material Gemini reads, along with your reviews and even your website. Semantic clarity ("what the app does, for whom") now beats keyword-stuffing tricks decisively. 🟢/🟡
3. **Measurement has a structural trap.** Since Feb 20, 2023, Play Console's "Search" traffic source counts only *branded/navigational* searches; generic keyword searches ("racing game") are bucketed under "Explore." Verified as still current in July 2026. Any system that reads "Search installs" as generic-keyword ASO performance will misattribute results. 🟢
4. **The floor conditions are non-negotiable.** Crash rate ≥1.09% or ANR ≥0.47% (28-day, user-perceived) makes an app "less discoverable" — an official, hard threshold. Rating below ~4.0 is a conversion cliff and gates featuring (~85% of featured apps are 4.0+). No metadata work overcomes a breached floor. 🟢
5. **Realistic magnitudes:** single-lever wins (one good creative test, one metadata cycle) move conversion/installs +5–20%; sustained multi-lever programs +20–50% in 3–6 months; +50–100%+ almost always requires localization at scale. All published effect sizes come from vendors/agencies with survivorship bias — apply a haircut. 🟡
6. **Cadence is slower than people expect.** Play re-indexing takes days to start and ~3–8 weeks to stabilize; the expert consensus is one metadata iteration per locale every 6–8 weeks, experiments run ≥7 days, and programs evaluated over quarters. A system that changes metadata weekly never gets a clean read and can destabilize rankings. 🟡
7. **Free tooling covers ~80% of the loop.** Play Console (experiments, peer benchmarks, search-terms data, vitals) plus autocomplete mining and manual competitor analysis run the whole cycle; paid tools (from ~$10/mo to enterprise) add scale: keyword volume estimates, competitor intelligence, rank tracking across hundreds of keywords × countries, and alerting.

---

## 1. How Google Play discovery actually works (2026)

### 1.1 The official ranking model
Google's canonical statement ("App Discovery and Ranking," Play Console Help) lists five factor groups, weighted differently per surface: **user relevance** (query/context match, including synonyms), **quality of the app experience**, **editorial value**, **ads**, and **overall Play user experience**. Top Charts are heavily popularity-driven; search results heavily relevance-driven. 🟢 [G1]

For search specifically, Google: (a) infers query intent (navigational vs. category); (b) matches apps using title, description, category "and other signals"; (c) for broad queries, additionally weighs app quality and *how users respond to results for that query* — i.e., query-level engagement/CTR-and-post-install behavior feeds ranking per keyword. 🟢 [G1]

Results are **personalized** (install history, device, country, language); a narrow-audience app surfaces prominently only when Google is confident the user wants it. Consequence: there is no single "true rank" — every rank observation is a sample. 🟢 [G1]

### 1.2 Where keywords are indexed
| Field | Limit | Indexed | Practical weight |
|---|---|---|---|
| Title | 30 chars | Yes | Highest per-keyword weight 🟡 |
| Short description | 80 chars | Yes | Second; also the primary above-the-fold conversion copy 🟡 |
| Long description | 4,000 chars | Yes (entire field — no hidden keyword field on Play) | Lowest per-keyword weight, largest semantic surface 🟡 |
| Developer name | — | Yes (small effect) 🟡 | Editable anytime |
| In-app product / promotional-content titles | 30 chars each | Reported yes 🟡 | Under-used free surface |
| Review text / developer replies | — | Reported influence on keyword association 🔴 | Unconfirmed; single-vendor claims |

Google matches **semantically** (synonyms confirmed officially; deeper NLP/embedding behavior industry-inferred): exact-match presence matters less than on iOS, and apps keep ranking for *removed* keywords for weeks after a change (Phiture attributes this to skip-gram-style analysis). Optimize for intent clusters, not isolated strings. 🟢/🟡 [G1, P1, A1]

Keyword density in the long description: the legacy "2–3%" rule is fading; current guidance (Phiture, AppTweak, 2025–26) is each priority keyword ~3–5 natural mentions, front-loaded in the first ~167 visible characters and section headers, with semantic variants. Hard-percentage targets are heuristics, never Google-confirmed. 🟡 [P1, A1]

### 1.3 Explore, Similar apps, charts, featuring
- **Explore** = browsing surfaces (homepage clusters, categories, Top Charts, Similar apps) *plus, since Feb 2023, generic keyword searches* (see §4.1). 🟢 [G2]
- **Similar apps** placement is algorithmic and undisclosed — believed driven by metadata similarity, category, and co-install patterns; it drives meaningful traffic and is now tracked by ASO tools. 🟡
- **Featuring/editorial** (Editors' Choice, collections, hero banners) is manually curated on app-experience quality, novelty, design, breadth of appeal. Ratings gate it in practice: ~85% of featured Play apps are rated 4.0+, peaking 4.2–4.6 (AppTweak panel). 🟢/🟡 [G1, A2]
- **Traffic mix:** no current official split exists. Dated references: 2017 Google-linked data put organic search at ~69% of non-game installs; Sensor Tower (2018) found 88% of Play *game* downloads come from combined search+browse. Treat any precise 2026 split as unknown; measure per-app in Play Console. 🔴

### 1.4 Quality signals as ranking inputs
- **Android vitals hard thresholds (verified current, July 2026):** ≥1.09% of daily users experiencing user-perceived crashes, or ≥0.47% experiencing ANRs (28-day window) → app is "likely to be less discoverable." Per-device: ≥8% of a device model's DAU → reduced discoverability on those devices, possible warning banner on the listing. 🟢 [G3]
- **Retained installs are the currency:** Google's own experiments tool defaults to optimizing *retained first-time installers*, and Google confirms engagement/ratings/reviews inform ranking. Vendors consistently observe uninstall spikes (e.g., after incentivized-install bursts) suppressing keyword ranks for weeks. 🟢/🟡 [G4, A1]
- **Ratings are per-country and recency-weighted** (official since 2021; per-form-factor since 2022). Old ratings decay; a good current version can outrun a rough history. 🟢 [G5]
- Install velocity/consistency and update freshness are treated as ranking factors by all major vendors; popularity is officially confirmed only for charts. 🟡

### 1.5 What changed 2024–2026 (chronological)
- **Metadata policy (since Sept 2021, enforced through present):** 30-char titles; no emojis/ALL-CAPS/special chars; banned in title, icon, developer name: "free," "best," "#1," "top," "sale," "download now" and other performance/promo/CTA language. Community reports enforcement extending to short descriptions. 🟢 [G6]
- **Nov 2023 → Dec 2024:** new *personal* developer accounts (created after Nov 13, 2023) must run a closed test with testers opted in **continuously for 14 days** before applying for production; requirement cut from 20 to **12 testers** in Dec 2024. 🟢 (verified) [G7]
- **Jul–Aug 2024:** "minimum functionality" quality bar banned low-content apps. Combined with verification rules, the Play catalog fell **~47% (≈3.4M → ≈1.8M apps)** from start of 2024 to April 2025 (Appfigures via TechCrunch; verified). Less junk competition; higher baseline quality expectations. 🟢 [T1]
- **2024:** Curated spaces (interest hubs: comics/Japan, cricket/India, football/Brazil) — new non-search discovery surfaces. 🟢
- **Sept–Nov 2025:** AI revamp — **Guided Search** (AI sub-category refinements for broad queries; *predates I/O 2026*, corrected in verification), **Gemini review summaries** ("Users are saying") on listings. 🟢 [T2]
- **I/O 2026 (May, official):** **"Ask Play"** — Gemini chat on store listings answering pre-install questions from the listing *and the app's own website* (web content now feeds Play discovery); the **Gemini app can recommend and install apps directly**, bypassing the store; Play Shorts (video feed) US rollout; new Play Console "reach" metrics and traffic-source downstream-impact breakdowns (these *add* metrics — the Feb 2023 search/explore attribution rule still stands, verified). Analyst observation (not Google's claim): for broad conversational queries, AI blocks can push classic organic results several screens down. 🟢/🟡 [G8, Y1]
- **Ongoing:** LiveOps/Promotional Content — Google-published data: participants saw ~+5% 28-day active users and +4% revenue (2022 beta); apps submitting quality promotional content with featuring requests see **2x+ Explore acquisitions** during featuring windows; among events with statistically significant uplift, median +106% (Google analysis of ~6,000 events, Nov 2023–Jan 2024). Google explicitly calls frequent quality promotional content "an important signal." 🟢 (verified) [G9]

**Design implication for the system:** treat the algorithm as three loops the system must feed simultaneously — a *relevance loop* (metadata/semantic coverage), a *quality loop* (vitals, ratings, retention — mostly outside marketing's direct control, so the system must monitor and escalate to product/engineering), and an *AI-surface loop* (review themes, website content, plain-language "what/for whom" copy that Gemini can quote).

---

## 2. Practice areas — what an expert actually does

### 2.1 Keyword research (the KWO cycle)
The reference framework is Phiture's four-phase loop, explicitly designed as a repeating cadence: **Research → Prioritize → Target → Measure.** 🟡 [P1]

- **Research:** seed keywords from features/use-cases/audience language → expand via Play autocomplete mining (real user queries, roughly popularity-ordered), competitor metadata and ranked-keyword analysis, review mining (the vocabulary users actually use), Google Trends/Keyword Planner (directional web demand only — Play has **no public search-volume API**; all Play volume figures anywhere are model estimates). 🟡
- **Prioritize:** score volume × relevance ÷ difficulty, with **relevance weighted above volume** — a high-volume keyword that attracts users who bounce/uninstall hurts you via the quality loop. New/small apps start long-tail and graduate to head terms as ranking authority builds. Shortlist ~10 targets per cycle. 🟡
- **Target:** most important phrase in title; next tier in short description; cluster coverage + variants in long description; leftover surfaces (developer name, IAP titles, promotional-content titles). Never competitor brand names (policy violation). 🟡/🟢
- **Measure:** ranks, listing visitors ("visitor velocity"), acquisitions, and — the headline 2025–26 KPI — **keyword-level retention** (are installs from this term retained?). Evaluate at multiple checkpoints over 3–8 weeks; don't react to single-day drops. 🟡

### 2.2 Metadata
- Title: brand + one primary keyword/phrase, ≤30 chars, policy-clean. Highest-weight field = highest-risk change; alter it least often. 🟡
- Short description (80 chars): dual-duty — indexed second-strongest AND the above-the-fold conversion sentence. Main keyword + sharp value proposition. 🟡
- Long description: structure like a web page (short paragraphs, bullets, feature subheads — Google indexes it like one); first ~167 chars carry the value proposition (visible pre-"read more" and parsed by Gemini); semantic clusters over density. 🟡

### 2.3 Creative assets
Key structural fact: **Play search results show icon + title + rating (+ downloads) only** for most generic queries — screenshots typically render only for strong brand matches. So on Play the **icon is the dominant pre-tap conversion asset**; screenshots/feature graphic/video work on the listing page itself. (Opposite emphasis vs. iOS.) 🟡 [Y2]

- Icon: simple silhouette, high contrast on light and dark store themes, minimal text, distinct from top-5 competitors at thumbnail size. Single highest-leverage creative test; typical winning tests move CVR 5–15%. 🟡
- Screenshots: 2–8 per device type; first 1–3 do the work (most users never scroll past); benefit-led text overlays legible at thumbnail size; portrait for apps, landscape acceptable for games/media; localized overlays. Specs: each side 320–3,840 px, 16:9/9:16. 🟢 (specs) [G10]
- Feature graphic (1024×500, required): serves as video thumbnail, featuring/collection asset, and expanded-search asset — required for featuring and video eligibility. 🟢
- Video: YouTube-hosted, public/unlisted, embedding on, ads/monetization off; value in the first 5–10 s, designed for sound-off; may autoplay muted. 🟢/🟡

### 2.4 Store Listing Experiments (free, native A/B)
- Testable: icon, feature graphic, screenshots, video, short + full description. **Not testable: title.** (Nuance: default-language experiments test graphics only; text tests require localized experiments.) 🟢 (verified) [G11]
- Configurable since the 2022 revamp: target metric (first-time vs. **retained** installers — use retained), minimum detectable effect, confidence (choose **95%** where traffic allows; the historical 90% default ≈ 1-in-10 false positives), audience split; up to 3 variants + control; 1 default-language experiment + up to 5 localized concurrently. 🟢 [P2]
- Discipline: one element per test; ≥7 days covering full weekly cycles; stable paid-traffic mix during the test; beware novelty effects and post-application non-reproduction (re-validate after applying winners); AppTweak's A/B/B design (duplicate variant) flags false positives cheaply. 🟡 [A3]

### 2.5 Custom Store Listings (CSLs) — the most under-used lever
Up to **50 per app**, targeting: country/region, **Google-suggested search keywords** (terms Google knows drive you traffic — with Gemini-drafted description help), Google Ads campaign, unique inbound URL, and user state (pre-registration; lapsed users who uninstalled/went inactive >28 days). Customizable: name, icon, all creatives, descriptions. Not auto-translated. 🟢 (verified) [G12]
Strategic uses: keyword-intent-matched conversion pages; country-level rollouts as **quasi-holdout experiments** (change some countries, hold others — the free incrementality method); de facto title testing (title isn't A/B-testable, but CSLs can vary the name by segment); win-back listings for lapsed users. 🟡 [P3]

### 2.6 Ratings & reviews
- Displayed rating is recency-weighted, per-country, per-form-factor. 🟢
- **In-App Review API rules:** no pre-prompt sentiment screening (= review gating, banned), no "will you give 5 stars?" priming, no CTA buttons triggering it (quota may silently suppress the dialog — undisclosed, roughly ≥1 month per user); prompt at natural completion moments. 🟢 [G13]
- **Replies work:** Google's own stat — users who update after a developer reply raise ratings **+0.7 stars on average** (I/O 2019 figure — label it as dated); academic work found users ~6x likelier to revise upward after a response; documented program: 3.2→4.4 stars with +27% installs over 3 months of systematic response. 🟢/🟡 [G14]
- **Banned:** incentivized ratings/reviews/installs (money/goods for reviews), review gating. Consequences: review removal, chart filtering, app removal. US legal overlay: FTC Consumer Review Rule (Oct 2024) — civil penalties up to ~$53k per fake-review violation. 🟢/🟡
- **AI review summaries** now surface common themes verbatim on the listing — recurring complaint themes become permanent listing copy until fixed. Review-theme mining is now conversion work, not just support work. 🟢

### 2.7 Localization
- Play supports ~77 listing locales; Google may auto-translate your default listing where you haven't localized (CSLs excluded). 🟢
- **Minimum Viable Localization:** translate metadata + screenshot overlays only, for 3–5 test locales; invest in full in-app localization where ranking/conversion movement justifies it. Native keyword research per locale beats translating English keywords (the classic +767% case was native-research-driven — old but directionally valid). 🟡
- Standard expansion set for Android organic scale: Brazil, India, Indonesia, Mexico, Turkey, Vietnam + Japan, Korea, Germany, France. English-tolerant with localized listing: India, Vietnam, Malaysia. Full-localization-sensitive: Japan, Korea, Germany, France, Brazil. 🟡
- Verified case: Coin Splash, 4 languages → **+101% global installs in 40 days** (agency-reported). Localization is the most reliable route to >50% organic growth. 🟡/🔴

### 2.8 LiveOps / Promotional Content & seasonality
- Eligibility gated by quality bar (vitals, ratings, policy standing). Google's algorithm picks which users see events. Effect sizes in §1.5 — among the strongest officially documented organic levers. 🟢
- Seasonal playbook: plan 4–6 weeks ahead from historical seasonality; ship seasonal keywords/creatives 2–3 weeks pre-peak (indexing lag); seasonal terms go in short/long description — never displace core title keywords; revert 2–3 weeks post-window. Don't A/B test seasonal creatives *before* the season (users lack context) — test during, or apply directly and run pre/post. 🟡 [A4]

---

## 3. Category distinctions

| Category | Discovery pattern | What dominates | Distinct levers / notes |
|---|---|---|---|
| **Games** | Browse/Explore-heavy; generic discovery queries ("offline games") | Creatives (icon, video, gameplay screenshots); fast test cadence | Pre-registration (day-1 velocity), LiveOps (+3.6% revenue / +5.1% DAU official), featuring; highest ranking volatility; strategy games lowest CVR (~6.6%) |
| **Utilities/Tools** | Search-heavy, high-intent functional queries ("pdf scanner") | Keyword coverage in title/short desc | Intent match beats creative polish; conversion from search naturally high; long-tail is the entry point |
| **Finance** | Branded + high-trust search | Trust signals | Data Safety section, Verified/Government/MASA badges, compliance deadlines (e.g., May 2025 personal-loan policy); ratings cliff hits hardest; very high CVR when branded (Auto & Vehicles-like pattern) |
| **Social** | Brand/network-driven; hard cold-start | Ratings, review themes, retention | ASO amplifies but can't create network effects; keyword surface small |
| **Health & Fitness** | Strong seasonality (Jan 1 ~+46% installs; second March peak) | Seasonal calendar + creatives | New Year/summer cycles; habit-retention feeds quality loop |
| **Shopping/E-comm** | Event-driven (early Dec ~+25%) | Seasonal LiveOps + offers | Black Friday→Cyber Monday ramp; promotional content offers surface in store |
| **Dating** | Seasonal ("Dating Sunday" Jan) + highest uninstall (~65%/30d) | Review management, retention | Uninstall pressure makes quality loop the binding constraint |

Benchmarks to calibrate against (AppTweak 2025 US panel, verified as their data): blended Play listing CVR average **16.15%**; range Auto & Vehicles 62.3% → Games-Strategy 6.6%. Search traffic converts far higher than Explore (rule of thumb 20–30%+ vs. single digits — practitioner heuristic, no official per-source benchmark). Retention panels (vendor, directional): D1 ~21–26%, D7 ~11–13%, D30 ~3–7% cross-industry, Android skewing lower; ~50% of Android apps uninstalled within 30 days. Use **Play Console peer benchmarks** (median/25th/75th, ≥100-app peer groups, plus custom 8–12-app peer groups for vitals/ratings) as the authoritative per-app reference instead of any published table. 🟡/🟢

---

## 4. Measurement & analytics

### 4.1 The attribution trap (most important measurement fact)
Since **Feb 20, 2023** — verified still current July 2026: Play Console "Google Play search" = visits from searches for **your app's name or closely associated brand**. Generic/category searches AND autocomplete-suggestion clicks count as **"Explore."** 🟢 [G2]
Consequences for the system: generic-keyword ASO wins show up as *Explore* growth; "Search" trends track brand strength; blended CVR comparisons are misleading (branded search converts far higher). I/O 2026 added reach metrics and downstream traffic-source breakdowns but did **not** change this classification; how Ask Play/Gemini installs will be attributed is not yet documented — watch this.

### 4.2 What Play Console gives you (all free)
- Store performance: traffic-source table with country, language, listing, install state, **search term**, and UTM breakdowns. Search-terms report limits: only under the (branded) Search source, long tail hidden in an "Other" bucket, no per-country segmentation. 🟢
- Conversion analysis: visitors → acquisitions → CVR by source/listing/country/language; acquisitions = deduplicated new users (not installs), reported in Pacific Time; recent days restate upward — treat the last ~7 days as incomplete. **No API for the modern acquisition reports** — CSV export is manual. 🟢
- Peer benchmarks (§3), lifecycle reports (pre-registration, opens, re-acquisition of lapsed users), vitals dashboards, experiments. 🟢

### 4.3 Rank tracking
Rankings are personalized; every observation is a sample. Free methods: device search + incognito web checks with `gl=`/`hl=` URL parameters, autocomplete mining, Play Console search-terms as ground truth for terms already converting. DIY scraping (google-play-scraper npm/PyPI) works but violates Play ToS/robots.txt, gets rate-limited/IP-banned, and the main npm library is no longer actively maintained — acceptable for occasional internal snapshots, not as production infrastructure. Paid trackers run depersonalized geo-distributed crawls daily; their volume scores are model estimates — use for relative comparison only. 🟡

### 4.4 Measuring uplift honestly
- **Pre/post protocol:** snapshot ranks + visitor/acquisition baselines before any change; single-variable changes; compare matched windows (same weekdays, control for seasonality); checkpoints at 1, 3, and 6–8 weeks. 🟡
- **Geo-holdouts via CSLs:** roll changes to a subset of countries, hold matched countries back, compare CVR trajectories — the free incrementality method. 🟡 [P3]
- **Counterfactual forecasting:** fit a time-series model to pre-change data, compare forecast vs. actuals (AppTweak productizes this; replicable free with Prophet-class models on exported Console data). 🟡
- **Paid-organic interplay:** paid installs likely help organic indirectly via velocity *if retained* (2025 academic work found complementarity; practitioners report 20–40% branded-search cannibalization; Google confirms nothing). Low-quality/incentivized installs backfire through the quality loop. Track organic-installs-per-paid-install as a ratio over time. 🟡

---

## 5. Tooling

### 5.1 Free stack (covers the full loop)
| Job | Free tool | Notes |
|---|---|---|
| Ground-truth search terms, CVR, benchmarks, vitals | **Play Console** | First-party data no paid tool has; manual CSV export |
| A/B testing | **Store Listing Experiments** | Native, statistically managed |
| Segmented listings / geo-holdouts / keyword pages | **Custom Store Listings** | Up to 50, with Google-suggested keywords |
| Keyword ideation | Play autocomplete, Google Trends, Keyword Planner, competitor listings read manually, review mining | Web volume ≠ Play volume — directional only |
| Rank spot-checks | Incognito + `gl/hl` URL params | Sample, not truth |
| Reviews at small scale | Play Console reply UI + In-App Review API | |
| Free tiers | ASOMobile (20 kw, 2 apps, forever), AppFollow (2 apps, 20 kw, API 100 req/day), appfigures Starter, Checkaso free | Verified July 2026 |

### 5.2 Paid options (separate consideration, prices verified July 7, 2026 where noted)
| Tool | Entry price | What it genuinely adds |
|---|---|---|
| appfigures | $9.99/mo; real ASO tier (Optimize, 500 kw) $149.99/mo ✔fetched | Cheapest credible rank tracking |
| MobileAction | $15/mo Lite; Pro $239/mo ✔fetched | Organic-downloads-per-keyword at Pro tier |
| Checkaso | ~$24/mo (aggregator-sourced) | Budget ASO analytics + free tier |
| ASOMobile | $59/mo Indie; Max $229/mo ✔fetched | Strong free tier→paid path; visibility score |
| App Radar (SplitMetrics) | $69/mo; Growth $169/mo ✔fetched | AI review replies/automation at Growth |
| AppTweak | $79/mo Essential; Grow $299/mo ✔fetched | Best-regarded data: Chance/Difficulty scores, competitor install estimates, CSL Explorer, incrementality analysis, algorithm-change detector (free tool) |
| AppFollow | ~$179/mo Essential | Review management/workflow automation (Zendesk/Slack) |
| Sensor Tower (absorbed data.ai) | No public pricing; ~$25–74k/yr typical | Market/competitor intelligence at scale — portfolio/enterprise only |
| SplitMetrics Optimize / agencies | Sales-priced | Off-store creative testing |

**What actually requires payment:** keyword volume/difficulty estimates at scale, competitor download/revenue estimates, rank tracking across hundreds of keywords × countries with history + alerting, competitor metadata-change timelines, review automation at scale. Practitioner threshold: ~$79/mo-class tools become rational around ~$2k+/mo app revenue or when managing a portfolio; "a free tool checked weekly beats a $166/mo tool you forget to log into." 🟡

---

## 6. Operating cadence of an expert (the system's clock)

| Frequency | Activities |
|---|---|
| **Daily** (or ≥weekly) | Rank checks on active target keywords with movement alerts; review triage (respond to negatives <24h); vitals glance; experiment health check |
| **Weekly** | Competitor surveillance (metadata diffs, rating trends, chart moves); review-theme rollup; traffic-source and CVR trend review (excluding last ~7 restating days); experiment decisions (only after ≥7 full days) |
| **Per cycle (6–8 weeks per locale)** | One metadata iteration through the KWO loop: measure last cycle → re-prioritize backlog → ship next single-variable change. Google keeps ranking removed keywords for weeks — judge at 3–8 week checkpoints, not day 3 |
| **Monthly** | Peer-benchmark comparison; localization performance review; seasonal calendar look-ahead (4–6 weeks out); refresh competitor set |
| **Quarterly** | Full ASO audit (metadata, creatives, ratings, vitals, locale coverage); strategy reassessment; category/algorithm landscape review (Play ships volatility events — e.g., the June 2025 global keyword-relevance re-weighting) |

**Ranking-drop diagnosis workflow** (synthesis of practitioner consensus): 1) Play Console policy/violation notices (true penalties are notified) → 2) vitals vs. thresholds → 3) drop scope: all keywords (algorithm event — check volatility trackers like AppTweak's free Algorithm Change Detector) vs. single keyword (competitor moved) → 4) own recent changes → 5) seasonality. Never re-change metadata in panic mid-diagnosis. 🟡

**Failure modes & myths (each verified against policy/practice):**
- Keyword stuffing is a *policy violation* (repetitive/unrelated keywords), not just diminishing returns — enforcement since Sept 2021. 🟢
- Banned words ("free," "best," "#1," CTAs) in title/icon/developer name block publishing. 🟢
- Metadata churn: updating faster than the ~6–8-week indexation window destroys measurement and can destabilize rank. 🟡
- Title changes: highest-weight field, so highest-risk — change least often; de facto test via CSLs first. 🟡
- Rankings-only tunnel vision: a keyword driving unretained installs hurts via the quality loop; conversion and keyword retention are co-equal goals (the ASO Stack's core premise). 🟡
- Experiment misreads: 90% confidence ≈ 1-in-10 false positives; early stopping and unstable traffic mix compound it. 🟡
- Bought installs/reviews: chart filtering, removal risk, FTC penalties; incentivized bursts then poison the quality loop via uninstalls. 🟢
- Review gating (sentiment pre-screening): banned outright. 🟢
- Copying competitor metadata/brand names: policy violation + wrong for your semantic profile. 🟢/🟡

---

## 7. Evidence base — what actually moves installs

| Lever | Documented effect | Timeline | Quality of evidence |
|---|---|---|---|
| Creative tests (icon/screenshots) | +5–16% CVR per winning test (compounding across tests) | 1–2 weeks per test | 🟡 multiple independents; losing tests unpublished |
| Metadata/keyword cycles | +18–47% search installs (Headspace +18%; Himalaya +47% US Play) | per 6–8-week cycle; 3+ cycles for compounding | 🟡 agency-reported |
| Localization | +38–128% in-country; Coin Splash +101% global in 40 days | 40 days–6 months | 🟡/🔴 vendor-reported, some dated |
| Review-response program | +0.7★ avg on updated ratings (Google); 3.2→4.4★ with +27% installs / 3 mo | 1–3 months | 🟢 stat / 🟡 case |
| LiveOps + featuring | 2x+ Explore acquisitions in featuring windows; median +106% event uplift | per event | 🟢 Google-published |
| IAP-title keyword optimization | +15–85% downloads by locale (niche lever) | weeks | 🟡 single vendor |
| Seasonal pushes | +48% organic during Black Friday window (coupon app) | window-bound | 🔴 |
| Vitals/ratings repair | Unlocks everything above; no metadata work overcomes a breached floor | 28-day windows | 🟢 thresholds official |

**Realistic planning assumptions:** first measurable movement 3–4 weeks after a change; a serious program shows compounding results over 3–6 months; sustainable expectation ~20–100% organic growth over ~6 months, top of range requiring localization; ASO amplifies apps that already convert and retain — it does not rescue poor products. Nearly all published effect sizes come from vendors/agencies marketing their services; failed programs are never published. 🟡

---

## 8. Implications for the system design (bridge to the playbook)

The research supports architecting the "full-time ASO specialist" as **five concurrent loops on different clocks**, each with defined inputs, decision rules, and outputs:

1. **Sense (daily):** ranks sample, reviews, vitals, competitor diffs, experiment status → alert queue. Free-tool feasible; paid tools mainly buy scale + alerting here.
2. **Protect (continuous):** quality-floor guardrails — vitals thresholds, rating cliff, policy compliance linting of all metadata before shipping, drop-diagnosis workflow. This loop has veto power over all others.
3. **Convert (2-week cycles):** experiment pipeline — one element at a time, retained-installers metric, 95% confidence, ≥7 days, re-validation after applying winners; CSLs for segment/keyword conversion pages.
4. **Rank (6–8-week cycles per locale):** the KWO loop — backlog → prioritize (relevance-first) → single-variable metadata ship → multi-checkpoint measurement with pre/post or geo-holdout design.
5. **Expand (quarterly):** localization waves (MVL → full), seasonal calendar, LiveOps program, category-specific lever selection (per §3 table), AI-surface optimization (review themes, website content for Ask Play, plain-language metadata for Gemini parsing).

Cross-cutting: a **measurement ledger** (every change logged with hypothesis, date, expected effect, checkpoint results — the counterfactual habit), and a standing caveat that Play Console "Search" ≠ keyword performance (§4.1).

Open questions to resolve during playbook drafting: how Ask Play/Gemini installs get attributed in Console (undocumented as of July 2026); whether to include a paid tool from day one for portfolio-scale rank tracking (the one function that's genuinely painful free at scale); scraping policy stance.

---

## Key sources

**Google (official):**
[G1] App Discovery and Ranking — support.google.com/googleplay/android-developer/answer/9958766
[G2] Acquisition reports & traffic-source definitions — .../answer/9859173 (fetched 2026-07-07)
[G3] Android vitals thresholds — .../answer/9844486 (fetched 2026-07-07)
[G4] Store Listing Experiments — play.google.com/console/about/store-listing-experiments/
[G5] Ratings — play.google.com/console/about/ratings/
[G6] Metadata policy — .../answer/9898842
[G7] Testing requirements — .../answer/14151465
[G8] I/O 2026: What's new in Google Play — android-developers.googleblog.com/2026/05/io-2026-whats-new-in-google-play.html
[G9] Promotional content — play.google.com/console/about/programs/promotionalcontent/
[G10] Preview assets specs — .../answer/9866151
[G11] Experiments guide (verified vs. AppTweak/AppRadar)
[G12] Custom store listings — .../answer/9867158
[G13] In-App Review API — developer.android.com/guide/playcore/in-app-review
[G14] Reviews / incentivized-review policy — .../answer/9898684; android-developers.googleblog.com/2017/06/...

**Industry (primary practitioner sources):**
[P1] Phiture — Google Play Keywords 2026 guide; ASO Stack; KWO cycle — phiture.com/asostack/
[P2] Phiture — Play Experiments technical deep dive
[P3] Phiture/AppTweak/Asodesk — CSL guides
[A1] AppTweak — Google Play ranking factors 2026 — apptweak.com/en/aso-blog/google-play-ranking-factors
[A2] AppTweak — featured-app rating data; conversion benchmarks (16.15% US 2025) — .../average-app-conversion-rate-per-category
[A3] AppTweak — Improving A/B test reliability (A/B/B design)
[A4] AppTweak/Phiture — seasonality strategies
[Y1] yellowHEAD — Ask Play / Gemini-era ASO (corroborated by 9to5Google + official I/O post)
[Y2] yellowHEAD — ASO creatives guide
[T1] TechCrunch — Play catalog −47% (Appfigures data), Apr 2025
[T2] TechCrunch/AndroidPolice — 2025 AI revamp, review summaries

Full per-claim source URLs (140+) retained in the research working notes; any claim above can be traced on request.

---
*Prepared as the research foundation for the ASO Specialist system playbook. Next step: translate §8's five loops into operational SOPs, templates, decision trees, and automation architecture.*
