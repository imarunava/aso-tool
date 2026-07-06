import gplay from 'google-play-scraper';
import { sleep } from './util.js';

let throttleMs = 800;
export function setThrottle(ms) {
  throttleMs = ms;
}

let lastCall = 0;
async function throttled(fn) {
  const wait = lastCall + throttleMs - Date.now();
  if (wait > 0) await sleep(wait);
  lastCall = Date.now();
  return fn();
}

async function withRetry(fn, tries = 3) {
  let err;
  for (let i = 0; i < tries; i++) {
    try {
      return await throttled(fn);
    } catch (e) {
      err = e;
      // back off hard on rate limiting / 503
      const msg = String(e.message || '');
      const backoff = msg.includes('503') || msg.includes('429') ? 60_000 * (i + 1) : 2000 * (i + 1);
      console.error(`  [retry ${i + 1}/${tries}] ${msg.slice(0, 120)} — waiting ${backoff / 1000}s`);
      await sleep(backoff);
    }
  }
  throw err;
}

export const search = (opts) => withRetry(() => gplay.search(opts));
export const suggest = (opts) => withRetry(() => gplay.suggest(opts));
export const app = (opts) => withRetry(() => gplay.app(opts));
export const similar = (opts) => withRetry(() => gplay.similar(opts));
export const reviews = (opts) => withRetry(() => gplay.reviews(opts));
export const list = (opts) => withRetry(() => gplay.list(opts));
export const sort = gplay.sort;
export const collection = gplay.collection;
export const category = gplay.category;
