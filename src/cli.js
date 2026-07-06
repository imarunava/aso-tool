#!/usr/bin/env node
import { parseArgs, loadConfig } from './lib/util.js';
import { setThrottle } from './lib/gplay.js';
import * as rank from './commands/rank.js';
import * as competitor from './commands/competitor.js';
import * as keywords from './commands/keywords.js';
import * as kpi from './commands/kpi.js';
import { notify, recordFailure } from './lib/notify.js';

const HELP = `
aso — zero-budget Google Play ASO toolbox (LLM-operable)

RANK TRACKING
  aso rank track [--set daily|weekly|all] [--country us]   collect ranks → data/ranks.jsonl
  aso rank report [--days 7]                               trends + drop alerts vs trailing median
  aso rank history <keyword> [--country us] [--days 30]    one keyword's history

COMPETITOR TRACKING
  aso competitor snapshot [--country us]                   snapshot you + competitors → data/snapshots.jsonl
  aso competitor diff [--country us]                       what changed since last snapshot → data/changelog.jsonl
  aso competitor reviews [appId] [--num 40]                recent reviews (yours if appId omitted)
  aso competitor similar                                   Play's "similar apps" for your app

KEYWORD RESEARCH
  aso keywords suggest <seed> [--depth 2] [--alpha]        autocomplete tree with volume proxy
  aso keywords research [--alpha] [--max 60]               full pipeline: expand seeds → score → data/keywords.json
  aso keywords prioritize                                  rank by relevance²×vol÷diff (after relevance assigned)

GOALS & REPORTING
  aso kpi record [--installs N --visitors N --cvr X]       weekly KPI snapshot (rank/rating auto; Console numbers manual)
  aso kpi progress                                         baseline → current → target vs timeline (on/off track)
  aso kpi goals                                            show goals (data/goals.json, owner-approved)

  aso digest [--days 7]                                    combined weekly summary (ranks + changes + alerts + progress)
  aso config                                               show active config

Config: config/config.json (or ASO_CONFIG env var). Data: data/*.jsonl (append-only, git-friendly).
`;

async function digest(flags) {
  const date = new Date().toISOString().slice(0, 10);
  console.log('═'.repeat(80));
  console.log('ASO WEEKLY DIGEST — ' + date);
  console.log('═'.repeat(80) + '\n');
  const alerts = (await rank.report(flags)) || [];
  console.log('\n' + '─'.repeat(80) + '\nCOMPETITOR CHANGES (latest diff):\n');
  await competitor.diff(flags);
  console.log('\n' + '─'.repeat(80) + '\nGOAL PROGRESS:\n');
  const progress = (await kpi.progress()) || [];
  await notify(
    'digest',
    `Weekly digest — ${date}`,
    [
      alerts.length ? `Alerts (${alerts.length}):\n${alerts.join('\n')}` : 'No rank alerts.',
      progress.length ? `Goal progress:\n${progress.join('\n')}` : 'No goals configured yet.',
    ].join('\n\n')
  );
}

const [cmd, sub, ...rest] = process.argv.slice(2);
const { _: args, flags } = parseArgs(rest);

try {
  const cfg = loadConfig();
  if (cfg.throttleMs) setThrottle(cfg.throttleMs);
} catch { /* config errors surface later with a clearer message */ }

const routes = {
  'rank track': () => rank.track(flags),
  'rank report': () => rank.report(flags),
  'rank history': () => rank.history(args, flags),
  'competitor snapshot': () => competitor.snapshot(flags),
  'competitor diff': () => competitor.diff(flags),
  'competitor reviews': () => competitor.recentReviews(args, flags),
  'competitor similar': () => competitor.similarApps(flags),
  'keywords suggest': () => keywords.suggestCmd(args, flags),
  'keywords research': () => keywords.research(flags),
  'keywords prioritize': () => keywords.prioritize(),
  'kpi record': () => kpi.record(flags),
  'kpi progress': () => kpi.progress(),
  'kpi goals': () => kpi.goals(),
  'digest': () => digest(flags),
  'config': () => console.log(JSON.stringify(loadConfig(), null, 2)),
};

const key = sub && routes[`${cmd} ${sub}`] ? `${cmd} ${sub}` : routes[cmd] ? cmd : null;
if (!key) {
  console.log(HELP);
  process.exit(cmd ? 1 : 0);
}
// if the route is a single-word command, `sub` is actually the first arg
if (key === cmd && sub) args.unshift(sub);

routes[key]().catch(async (e) => {
  console.error('ERROR:', e.message);
  await recordFailure(`${cmd} ${sub || ''}`.trim(), e.message).catch(() => {});
  process.exit(1);
});
