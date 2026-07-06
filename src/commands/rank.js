import * as g from '../lib/gplay.js';
import {
  loadConfig, appendJsonl, readJsonl, today, daysAgo, median,
} from '../lib/util.js';
import { notify, recordFailure } from '../lib/notify.js';

// aso rank track [--set daily|weekly|all] [--country us]
export async function track(flags) {
  const cfg = loadConfig();
  const set = flags.set || 'daily';
  const kws =
    set === 'all'
      ? [...cfg.keywords.daily, ...cfg.keywords.weekly]
      : cfg.keywords[set] || [];
  const countries = flags.country ? [flags.country] : cfg.countries;
  const watched = [cfg.app.appId, ...cfg.competitors];
  const date = today();
  let n = 0;

  for (const country of countries) {
    for (const keyword of kws) {
      const results = await g.search({
        term: keyword,
        country,
        lang: cfg.lang,
        num: cfg.searchDepth || 100,
      });
      const positions = {};
      for (const id of watched) {
        const idx = results.findIndex((r) => r.appId === id);
        positions[id] = idx === -1 ? null : idx + 1;
      }
      appendJsonl('ranks.jsonl', {
        date,
        ts: Date.now(),
        country,
        keyword,
        set,
        positions,
        top10: results.slice(0, 10).map((r) => r.appId),
      });
      const my = positions[cfg.app.appId];
      console.log(`[${country}] "${keyword}" → ${my ? '#' + my : 'not in top ' + (cfg.searchDepth || 100)}`);
      n++;
    }
  }
  console.log(`\nTracked ${n} keyword×country combos on ${date}.`);
  if (n === 0) {
    await recordFailure('rank track', 'Zero keyword×country combos collected — check config and scraper health');
  }
}

// aso rank report [--days 7] — trends + alerts vs trailing median
export async function report(flags) {
  const cfg = loadConfig();
  const days = Number(flags.days || 7);
  const rows = readJsonl('ranks.jsonl', { since: daysAgo(days + 1) });
  if (!rows.length) return console.log('No rank data yet. Run: aso rank track');

  const date = rows[rows.length - 1].date;
  const alerts = [];
  const lines = [];
  const groups = {};
  for (const r of rows) groups[`${r.country}|${r.keyword}`] ??= [], groups[`${r.country}|${r.keyword}`].push(r);

  for (const [key, hist] of Object.entries(groups)) {
    const [country, keyword] = key.split('|');
    const latest = hist[hist.length - 1];
    const my = latest.positions[cfg.app.appId];
    const prior = hist.slice(0, -1).map((h) => h.positions[cfg.app.appId]).filter((v) => v != null);
    const med = median(prior);
    let trend = '';
    if (my != null && med != null) {
      const delta = med - my; // positive = improved
      trend = delta > 0 ? `▲${delta.toFixed(0)}` : delta < 0 ? `▼${Math.abs(delta).toFixed(0)}` : '=';
      if (med - my <= -(cfg.alerts?.rankDrop ?? 5)) {
        alerts.push(`RANK DROP [${country}] "${keyword}": #${med} (7d median) → #${my}`);
      }
    } else if (my == null && med != null) {
      alerts.push(`FELL OUT [${country}] "${keyword}": was #${med} (7d median), now unranked`);
    } else if (my != null && med == null && hist.length > 1) {
      alerts.push(`NEW ENTRY [${country}] "${keyword}": now #${my}`);
    }
    // best competitor position for context
    const compBest = Object.entries(latest.positions)
      .filter(([id, p]) => id !== cfg.app.appId && p != null)
      .sort((a, b) => a[1] - b[1])[0];
    lines.push(
      `[${country}] ${keyword.padEnd(28)} you: ${my ? ('#' + my).padEnd(5) : '—'.padEnd(5)} ${trend.padEnd(4)} med(${days}d): ${med ?? '—'}  best comp: ${compBest ? compBest[0].split('.').pop() + ' #' + compBest[1] : '—'}`
    );
  }

  console.log(`RANK REPORT ${date} (vs trailing ${days}d median)\n` + '─'.repeat(80));
  console.log(lines.sort().join('\n'));
  console.log('─'.repeat(80));
  if (alerts.length) {
    console.log('\n⚠ ALERTS:\n' + alerts.map((a) => '  ' + a).join('\n'));
    await notify('alert', `${alerts.length} rank alert(s) — ${date}`, alerts.join('\n'));
  } else {
    console.log('\nNo alerts.');
  }
  return alerts;
}

// aso rank history <keyword> [--country us] [--days 30]
export async function history(args, flags) {
  const cfg = loadConfig();
  const keyword = args.join(' ');
  const country = flags.country || cfg.countries[0];
  const days = Number(flags.days || 30);
  const rows = readJsonl('ranks.jsonl', { since: daysAgo(days) }).filter(
    (r) => r.keyword === keyword && r.country === country
  );
  if (!rows.length) return console.log(`No history for "${keyword}" [${country}]`);
  console.log(`HISTORY "${keyword}" [${country}] — ${cfg.app.appId}`);
  for (const r of rows) {
    const p = r.positions[cfg.app.appId];
    console.log(`${r.date}  ${p ? '#' + p : 'unranked'}`);
  }
}
