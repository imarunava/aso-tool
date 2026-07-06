import fs from 'node:fs';
import path from 'node:path';
import { ROOT, appendJsonl, today } from './util.js';

// Load .env once (simple parser — no dependency). Secrets live in .env (gitignored)
// or CI secrets (GitHub Actions env). NEVER in config.json / git.
(function loadEnv() {
  const p = path.join(ROOT, '.env');
  if (!fs.existsSync(p)) return;
  for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
})();

const EMOJI = { alert: '🚨', failure: '❌', digest: '📊', info: 'ℹ️', success: '✅' };

/**
 * Send an update to Slack (if SLACK_WEBHOOK_URL is set) and always log locally.
 * type: alert | failure | digest | info | success
 */
export async function notify(type, title, body = '') {
  const text = `${EMOJI[type] || ''} *[ASO ${type.toUpperCase()}]* ${title}${body ? '\n' + body : ''}`;
  appendJsonl('notifications.jsonl', { date: today(), ts: Date.now(), type, title, body: body.slice(0, 2000) });

  const url = process.env.SLACK_WEBHOOK_URL;
  if (!url) {
    if (type === 'alert' || type === 'failure') console.error(`(Slack not configured — set SLACK_WEBHOOK_URL in .env) ${title}`);
    return false;
  }
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: text.slice(0, 39000) }),
    });
    if (!res.ok) throw new Error(`Slack responded ${res.status}`);
    return true;
  } catch (e) {
    console.error(`Slack notify failed: ${e.message}`);
    return false;
  }
}

/** Record a failure with reason — data/failures.jsonl is the incident log. */
export async function recordFailure(command, reason, context = {}) {
  appendJsonl('failures.jsonl', { date: today(), ts: Date.now(), command, reason: String(reason).slice(0, 500), ...context });
  await notify('failure', `\`${command}\` failed`, `Reason: ${String(reason).slice(0, 500)}`);
}
