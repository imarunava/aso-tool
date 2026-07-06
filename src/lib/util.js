import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, '..', '..');
export const DATA = path.join(ROOT, 'data');

export function loadConfig() {
  const p = process.env.ASO_CONFIG || path.join(ROOT, 'config', 'config.json');
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

export function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

export function hash(s) {
  return crypto.createHash('sha1').update(String(s)).digest('hex').slice(0, 10);
}

// ---- JSONL store ----
export function appendJsonl(file, obj) {
  const p = path.join(DATA, file);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.appendFileSync(p, JSON.stringify(obj) + '\n');
}

export function readJsonl(file, { since } = {}) {
  const p = path.join(DATA, file);
  if (!fs.existsSync(p)) return [];
  const rows = fs
    .readFileSync(p, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((l) => JSON.parse(l));
  return since ? rows.filter((r) => r.date >= since) : rows;
}

export function writeJson(file, obj) {
  const p = path.join(DATA, file);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(obj, null, 2));
}

export function readJson(file) {
  const p = path.join(DATA, file);
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

export function daysAgo(n) {
  const d = new Date(Date.now() - n * 864e5);
  return d.toISOString().slice(0, 10);
}

export function median(arr) {
  if (!arr.length) return null;
  const s = [...arr].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

// simple argv parser: positionals + --flags
export function parseArgs(argv) {
  const args = { _: [], flags: {} };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        args.flags[key] = next;
        i++;
      } else {
        args.flags[key] = true;
      }
    } else {
      args._.push(a);
    }
  }
  return args;
}
