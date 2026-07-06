import {
  loadConfig, readJsonl, readJson, writeJson, appendJsonl, today, daysAgo,
} from '../lib/util.js';

// Rank-derived KPIs computed automatically from the latest tracking data
function rankKpis(cfg) {
  const rows = readJsonl('ranks.jsonl', { since: daysAgo(3) });
  const latest = {};
  for (const r of rows) latest[`${r.country}|${r.keyword}`] = r; // last write wins
  const entries = Object.values(latest).filter((r) => r.set !== 'weekly');
  const positions = entries
    .map((r) => r.positions[cfg.app.appId])
    .filter((p) => p != null);
  return {
    keywordsTracked: entries.length,
    keywordsRanked: positions.length,
    keywordsTop10: positions.filter((p) => p <= 10).length,
    keywordsTop3: positions.filter((p) => p <= 3).length,
    avgPosition: positions.length
      ? Number((positions.reduce((a, b) => a + b, 0) / positions.length).toFixed(1))
      : null,
  };
}

// Rating from the latest own-app snapshot
function ratingKpi(cfg) {
  const snaps = readJsonl('snapshots.jsonl').filter((s) => s.appId === cfg.app.appId);
  return snaps.length ? snaps[snaps.length - 1].score : null;
}

// aso kpi record [--installs N] [--visitors N] [--cvr 12.5] [--explore N] [--search N] [--note "..."]
// Manual values come from the owner's weekly Play Console export; rank/rating KPIs are auto-computed.
export async function record(flags) {
  const cfg = loadConfig();
  const row = {
    date: today(),
    ts: Date.now(),
    ...rankKpis(cfg),
    rating: ratingKpi(cfg),
    installs: flags.installs != null ? Number(flags.installs) : null,
    visitors: flags.visitors != null ? Number(flags.visitors) : null,
    cvr: flags.cvr != null ? Number(flags.cvr) : null,
    installsExplore: flags.explore != null ? Number(flags.explore) : null,
    installsSearch: flags.search != null ? Number(flags.search) : null,
    note: flags.note || null,
  };
  appendJsonl('kpis.jsonl', row);
  console.log('KPI snapshot recorded for ' + row.date + ':');
  for (const [k, v] of Object.entries(row)) {
    if (v != null && !['ts'].includes(k)) console.log(`  ${k}: ${v}`);
  }
  const missing = ['installs', 'visitors', 'cvr'].filter((k) => row[k] == null);
  if (missing.length) {
    console.log(`\nNote: ${missing.join(', ')} not provided — pass them from the weekly Play Console export`);
    console.log('(Console → Store performance → weekly numbers). Rank/rating KPIs were auto-computed.');
  }
}

// aso kpi goals — show; goals live in data/goals.json (written at setup after owner approval)
export async function goals() {
  const g = readJson('goals.json');
  if (!g) {
    console.log('No goals set. Create data/goals.json after the owner approves the plan. Shape:');
    console.log(JSON.stringify({
      approvedBy: 'owner name',
      approvedOn: today(),
      timeline: { start: today(), target: daysAgo(-180) },
      note: 'Primary goal statement in one line',
      kpis: {
        installs: { baseline: 1000, target: 2000, unit: 'weekly organic installs' },
        keywordsTop10: { baseline: 2, target: 8, unit: 'daily-set keywords in top 10' },
        avgPosition: { baseline: 35, target: 12, unit: 'avg position (lower=better)', inverted: true },
        rating: { baseline: 4.1, target: 4.4, unit: 'stars (main country)' },
        cvr: { baseline: 14, target: 18, unit: '% listing conversion' },
      },
    }, null, 2));
    return;
  }
  console.log(JSON.stringify(g, null, 2));
}

// aso kpi progress — baseline → current → target, pace vs required pace, on/off track
export async function progress() {
  const g = readJson('goals.json');
  if (!g) return goals();
  const rows = readJsonl('kpis.jsonl');
  if (!rows.length) return console.log('No KPI snapshots yet. Run: aso kpi record');
  const current = rows[rows.length - 1];
  const first = rows[0];

  const start = new Date(g.timeline.start);
  const end = new Date(g.timeline.target);
  const now = new Date();
  const elapsed = Math.max(0, (now - start) / (end - start));

  console.log(`GOAL PROGRESS — "${g.note}"`);
  console.log(`Timeline: ${g.timeline.start} → ${g.timeline.target} (${(elapsed * 100).toFixed(0)}% elapsed)\n`);
  console.log('KPI'.padEnd(18) + 'baseline'.padEnd(10) + 'current'.padEnd(10) + 'target'.padEnd(10) + 'progress'.padEnd(10) + 'status');
  console.log('─'.repeat(70));

  const statusLines = [];
  for (const [key, def] of Object.entries(g.kpis)) {
    const cur = current[key];
    if (cur == null) {
      console.log(key.padEnd(18) + String(def.baseline).padEnd(10) + '—'.padEnd(10) + String(def.target).padEnd(10) + '—'.padEnd(10) + 'no data');
      statusLines.push(`${key}: no data`);
      continue;
    }
    const span = def.target - def.baseline;
    const done = span === 0 ? 1 : (cur - def.baseline) / span;
    // inverted metrics (lower is better) work naturally since span is negative
    const pct = Math.max(-1, Math.min(1.5, done));
    const status =
      done >= 1 ? '✓ ACHIEVED'
      : done >= elapsed - 0.1 ? 'on track'
      : done > 0 ? '⚠ behind'
      : '✗ regressing';
    console.log(
      key.padEnd(18) + String(def.baseline).padEnd(10) + String(cur).padEnd(10) +
      String(def.target).padEnd(10) + `${(pct * 100).toFixed(0)}%`.padEnd(10) + status
    );
    statusLines.push(`${key}: ${def.baseline} → ${cur} → ${def.target} (${(pct * 100).toFixed(0)}%, ${status})`);
  }
  console.log('─'.repeat(70));
  console.log(`Snapshots: ${rows.length} (first ${first.date}, latest ${current.date}). Rule: judge trends, not single snapshots.`);
  return statusLines;
}
