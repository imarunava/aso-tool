import * as g from '../lib/gplay.js';
import { loadConfig, writeJson, readJson, today } from '../lib/util.js';

// Expand a seed via Play autocomplete, recursively.
// Volume proxy: suggestions returned for a bare seed are Play's most popular
// completions; appearing at shallow depth + early position = higher proxy.
async function expandSeed(seed, cfg, { depth = 2, alpha = false } = {}) {
  const found = new Map(); // keyword -> {depth, position}
  const queue = [{ term: seed, d: 0 }];
  const seen = new Set();

  while (queue.length) {
    const { term, d } = queue.shift();
    if (seen.has(term) || d > depth) continue;
    seen.add(term);
    const sugg = await g.suggest({ term, country: cfg.countries[0], lang: cfg.lang });
    sugg.forEach((s, i) => {
      if (!found.has(s) || found.get(s).depth > d) found.set(s, { depth: d, position: i + 1 });
      if (d + 1 <= depth) queue.push({ term: s, d: d + 1 });
    });
    if (alpha && d === 0) {
      for (const c of 'abcdefghijklmnopqrstuvwxyz') queue.push({ term: `${seed} ${c}`, d: 1 });
    }
  }
  return found;
}

function volumeProxy({ depth, position }) {
  // 10 = top suggestion for bare seed; decays with depth and position
  return Math.max(1, Math.round(10 - depth * 3 - (position - 1) * 0.8));
}

async function difficulty(keyword, cfg) {
  const results = await g.search({ term: keyword, country: cfg.countries[0], lang: cfg.lang, num: 10 });
  if (!results.length) return { difficulty: 1, top10TitleMatches: 0, medianInstalls: 0 };
  // search results don't carry install counts — fetch details for top 5
  const installs = [];
  for (const r of results.slice(0, 5)) {
    try {
      const d = await g.app({ appId: r.appId, country: cfg.countries[0], lang: cfg.lang });
      installs.push(d.minInstalls || 0);
    } catch { installs.push(0); }
  }
  installs.sort((a, b) => a - b);
  const medInstalls = installs[Math.floor(installs.length / 2)];
  const titleMatches = results.filter((r) =>
    (r.title || '').toLowerCase().includes(keyword.toLowerCase())
  ).length;
  // difficulty 1-10: log-scale installs of ranking apps + exact-match saturation
  const installScore = Math.min(6, Math.max(0, Math.log10(medInstalls + 1) - 3)); // 10k→1 … 1B→6
  const matchScore = (titleMatches / 10) * 4; // 0-4
  return {
    difficulty: Math.max(1, Math.round(installScore + matchScore)),
    top10TitleMatches: titleMatches,
    medianInstalls: medInstalls,
    top3: results.slice(0, 3).map((r) => r.appId),
  };
}

// aso keywords suggest <seed> [--depth 2] [--alpha]
export async function suggestCmd(args, flags) {
  const cfg = loadConfig();
  const seed = args.join(' ');
  const found = await expandSeed(seed, cfg, {
    depth: Number(flags.depth || 2),
    alpha: Boolean(flags.alpha),
  });
  console.log(`AUTOCOMPLETE TREE for "${seed}" (${found.size} keywords):`);
  const sorted = [...found.entries()].sort((a, b) => volumeProxy(b[1]) - volumeProxy(a[1]));
  for (const [kw, meta] of sorted) {
    console.log(`  vol~${volumeProxy(meta)}/10  ${kw}   (depth ${meta.depth}, pos ${meta.position})`);
  }
}

// aso keywords research [--alpha] [--max 60]
// Full pipeline: expand all config seeds → dedupe → difficulty for top candidates → data/keywords.json
export async function research(flags) {
  const cfg = loadConfig();
  const all = new Map();
  for (const seed of cfg.seeds) {
    console.log(`Expanding seed: "${seed}"...`);
    const found = await expandSeed(seed, cfg, { depth: 2, alpha: Boolean(flags.alpha) });
    for (const [kw, meta] of found) {
      if (!all.has(kw) || volumeProxy(meta) > volumeProxy(all.get(kw))) all.set(kw, meta);
    }
  }
  console.log(`\n${all.size} unique candidates. Scoring difficulty for top ${flags.max || 60} by volume proxy...`);
  const candidates = [...all.entries()]
    .map(([kw, meta]) => ({ keyword: kw, volumeProxy: volumeProxy(meta) }))
    .sort((a, b) => b.volumeProxy - a.volumeProxy)
    .slice(0, Number(flags.max || 60));

  for (const c of candidates) {
    const d = await difficulty(c.keyword, cfg);
    Object.assign(c, d);
    // relevance is NOT computed — it's a judgment call for the LLM/human.
    // priority preview assumes relevance=5; recompute after assigning relevance.
    c.priorityIfRel5 = Number(((25 * c.volumeProxy) / Math.max(1, c.difficulty)).toFixed(1));
    console.log(
      `  ${c.keyword.padEnd(35)} vol~${c.volumeProxy}/10  diff ${c.difficulty}/10  top10 title matches: ${c.top10TitleMatches}`
    );
  }

  const out = {
    date: today(),
    note: 'Assign relevance 1-10 per keyword (will users who search this KEEP the app?), then priority = relevance^2 * volumeProxy / difficulty. Run: aso keywords prioritize',
    candidates,
  };
  writeJson('keywords.json', out);
  console.log(`\nSaved ${candidates.length} scored candidates → data/keywords.json`);
  console.log('Next: assign "relevance" (1-10) to each candidate in that file, then run: aso keywords prioritize');
}

// aso keywords prioritize — recompute priority once relevance values are filled in
export async function prioritize() {
  const data = readJson('keywords.json');
  if (!data) return console.log('Run: aso keywords research first');
  const scored = data.candidates
    .filter((c) => c.relevance != null)
    .map((c) => ({
      ...c,
      priority: Number(((c.relevance ** 2 * c.volumeProxy) / Math.max(1, c.difficulty)).toFixed(1)),
    }))
    .sort((a, b) => b.priority - a.priority);
  if (!scored.length) {
    return console.log(
      `No relevance values assigned yet. Edit data/keywords.json: add "relevance": 1-10 to candidates (${data.candidates.length} total).`
    );
  }
  console.log('KEYWORD PRIORITIES (relevance² × volume ÷ difficulty):\n');
  for (const c of scored) {
    console.log(
      `  ${String(c.priority).padStart(7)}  ${c.keyword.padEnd(35)} rel ${c.relevance} vol ${c.volumeProxy} diff ${c.difficulty}`
    );
  }
  writeJson('keywords.json', { ...data, candidates: data.candidates, prioritized: scored, prioritizedAt: today() });
  console.log('\nTop terms → title/short description candidates. Saved to data/keywords.json');
}
