import * as g from '../lib/gplay.js';
import {
  loadConfig, appendJsonl, readJsonl, today, hash,
} from '../lib/util.js';

const SNAP_FIELDS = (a) => ({
  title: a.title,
  summary: a.summary, // short description
  descHash: hash(a.description || ''),
  descLen: (a.description || '').length,
  score: a.score ? Number(a.score.toFixed(2)) : null,
  ratings: a.ratings ?? null,
  reviews: a.reviews ?? null,
  installsText: a.installs,
  minInstalls: a.minInstalls ?? null,
  maxInstalls: a.maxInstalls ?? null,
  version: a.version,
  updatedTs: a.updated ?? null,
  genre: a.genreId,
  screenshotCount: (a.screenshots || []).length,
  iconHash: hash(a.icon || ''),
  videoPresent: Boolean(a.video),
  histogram: a.histogram ?? null,
  recentChangesHash: hash(a.recentChanges || ''),
});

// aso competitor snapshot [--country us]
export async function snapshot(flags) {
  const cfg = loadConfig();
  const country = flags.country || cfg.countries[0];
  const apps = [cfg.app.appId, ...cfg.competitors];
  const date = today();
  for (const appId of apps) {
    try {
      const a = await g.app({ appId, country, lang: cfg.lang });
      appendJsonl(`snapshots.jsonl`, { date, ts: Date.now(), country, appId, ...SNAP_FIELDS(a) });
      console.log(`✓ ${appId} — v${a.version}, ${a.installs}, ★${a.score?.toFixed(2)}`);
    } catch (e) {
      console.error(`✗ ${appId}: ${e.message}`);
    }
  }
}

// aso competitor diff [--country us] — compare each app's two latest snapshots
export async function diff(flags) {
  const cfg = loadConfig();
  const country = flags.country || cfg.countries[0];
  const rows = readJsonl('snapshots.jsonl').filter((r) => r.country === country);
  const byApp = {};
  for (const r of rows) (byApp[r.appId] ??= []).push(r);

  const IGNORE = new Set(['date', 'ts', 'country', 'appId', 'ratings', 'reviews', 'histogram', 'minInstalls', 'maxInstalls']);
  let anyChange = false;

  for (const [appId, snaps] of Object.entries(byApp)) {
    if (snaps.length < 2) continue;
    // latest snapshot vs the previous DIFFERENT date
    const latest = snaps[snaps.length - 1];
    const prev = [...snaps].reverse().find((s) => s.date < latest.date);
    if (!prev) continue;
    const changes = [];
    for (const k of Object.keys(SNAP_FIELDS({}))) {
      if (IGNORE.has(k)) continue;
      if (JSON.stringify(latest[k]) !== JSON.stringify(prev[k])) {
        changes.push({ field: k, from: prev[k], to: latest[k] });
      }
    }
    // meaningful numeric moves
    if (prev.score && latest.score && Math.abs(latest.score - prev.score) >= (cfg.alerts?.ratingDrop ?? 0.1)) {
      changes.push({ field: 'score', from: prev.score, to: latest.score });
    }
    if (prev.minInstalls && latest.minInstalls && latest.minInstalls !== prev.minInstalls) {
      changes.push({ field: 'installBracket', from: prev.installsText, to: latest.installsText });
    }
    if (changes.length) {
      anyChange = true;
      const who = appId === cfg.app.appId ? `${appId} (YOU)` : appId;
      console.log(`\n${who} — changes ${prev.date} → ${latest.date}:`);
      for (const c of changes) {
        console.log(`  • ${c.field}: ${JSON.stringify(c.from)} → ${JSON.stringify(c.to)}`);
      }
      appendJsonl('changelog.jsonl', { date: latest.date, appId, from: prev.date, changes });
    }
  }
  if (!anyChange) console.log('No competitor changes detected.');
}

// aso competitor reviews <appId> [--num 40] [--country us] — recent reviews for theme mining
export async function recentReviews(args, flags) {
  const cfg = loadConfig();
  const appId = args[0] || cfg.app.appId;
  const country = flags.country || cfg.countries[0];
  const num = Number(flags.num || 40);
  const res = await g.reviews({ appId, country, lang: cfg.lang, sort: g.sort.NEWEST, num });
  const data = res.data || res;
  console.log(`RECENT REVIEWS — ${appId} [${country}] (${data.length})`);
  for (const r of data) {
    const d = (r.date || '').slice(0, 10);
    console.log(`\n★${r.score} ${d} ${r.title ? '— ' + r.title : ''}\n${(r.text || '').slice(0, 300)}`);
  }
  const avg = data.reduce((s, r) => s + r.score, 0) / (data.length || 1);
  const low = data.filter((r) => r.score <= 2).length;
  console.log(`\n— avg of these: ★${avg.toFixed(2)}, ${low}/${data.length} are 1-2★ (mine these for complaints/keywords)`);
}

// aso competitor similar [--country us] — who Play associates with you
export async function similarApps(flags) {
  const cfg = loadConfig();
  const country = flags.country || cfg.countries[0];
  const res = await g.similar({ appId: cfg.app.appId, country, lang: cfg.lang });
  console.log(`SIMILAR APPS for ${cfg.app.appId} [${country}] — Play's association graph:`);
  for (const a of res.slice(0, 20)) {
    const tracked = cfg.competitors.includes(a.appId) ? ' [tracked]' : '';
    console.log(`  ${a.appId.padEnd(45)} ${a.title}${tracked}`);
  }
}
