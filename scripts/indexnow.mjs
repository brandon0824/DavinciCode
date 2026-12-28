#!/usr/bin/env node

/**
 * IndexNow push script for Da Vinci Code Online (davinci.brandonng.cc).
 * Automatically broadcasts URL updates to Bing (including ChatGPT Search & Copilot),
 * Yandex, Naver, Seznam, and Yep via a single IndexNow API call.
 *
 * Usage (after deploying to production via ./docker-build.sh):
 *   npm run seo:indexnow                  # fetch live sitemap.xml and submit all URLs
 *   node scripts/indexnow.mjs --dry-run   # preview URLs without submitting
 *   node scripts/indexnow.mjs --recent 7  # only URLs whose <lastmod> is within 7 days
 *   node scripts/indexnow.mjs --url https://davinci.brandonng.cc/puzzles
 *
 * Requires Node 18+ (global fetch).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HOST = 'davinci.brandonng.cc';
const ORIGIN = `https://${HOST}`;
const KEY = 'd70994021eee99d218cdb3c1f96de035';
const KEY_LOCATION = `${ORIGIN}/${KEY}.txt`;
const SITEMAP_URL = `${ORIGIN}/sitemap.xml`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const BATCH_SIZE = 10000;

const CANONICAL_FALLBACK_URLS = [
  `${ORIGIN}/`,
  `${ORIGIN}/zh`,
  `${ORIGIN}/ko`,
  `${ORIGIN}/ja`,
  `${ORIGIN}/solo`,
  `${ORIGIN}/zh/solo`,
  `${ORIGIN}/ko/solo`,
  `${ORIGIN}/ja/solo`,
  `${ORIGIN}/daily`,
  `${ORIGIN}/zh/daily`,
  `${ORIGIN}/ko/daily`,
  `${ORIGIN}/ja/daily`,
  `${ORIGIN}/rules`,
  `${ORIGIN}/zh/rules`,
  `${ORIGIN}/ko/rules`,
  `${ORIGIN}/ja/rules`,
  `${ORIGIN}/strategy`,
  `${ORIGIN}/zh/strategy`,
  `${ORIGIN}/ko/strategy`,
  `${ORIGIN}/ja/strategy`,
  `${ORIGIN}/coda-vs-algo`,
  `${ORIGIN}/zh/coda-vs-algo`,
  `${ORIGIN}/ko/coda-vs-algo`,
  `${ORIGIN}/ja/coda-vs-algo`,
  `${ORIGIN}/puzzles`,
  `${ORIGIN}/zh/puzzles`,
  `${ORIGIN}/ko/puzzles`,
  `${ORIGIN}/ja/puzzles`,
];

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const localKeyFile = path.join(__dirname, '..', 'public', `${KEY}.txt`);

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const offline = args.includes('--offline');
const recentIdx = args.indexOf('--recent');
const recentDays = recentIdx !== -1 ? Number.parseInt(args[recentIdx + 1], 10) || 0 : 0;

const explicitUrls = [];
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === '--url' && args[i + 1]) {
    explicitUrls.push(args[i + 1]);
  }
}

function parseSitemapUrls(xml, cutoffMs) {
  const blocks = xml.match(/<url>[\s\S]*?<\/url>/g) || [];
  const seen = new Set();
  const result = [];
  for (const block of blocks) {
    const loc = (block.match(/<loc>([^<]+)<\/loc>/) || [])[1]?.trim();
    const lastmod = (block.match(/<lastmod>([^<]+)<\/lastmod>/) || [])[1]?.trim();
    if (!loc) continue;
    let parsed;
    try {
      parsed = new URL(loc);
    } catch {
      continue;
    }
    if (parsed.host !== HOST) continue;
    if (cutoffMs && (!lastmod || new Date(lastmod).getTime() < cutoffMs)) continue;
    if (!seen.has(loc)) {
      seen.add(loc);
      result.push(loc);
    }
  }
  return result;
}

async function resolveUrls() {
  if (explicitUrls.length > 0) {
    return [...new Set(explicitUrls)].filter((u) => {
      try {
        return new URL(u).host === HOST;
      } catch {
        return false;
      }
    });
  }

  const cutoffMs = recentDays > 0 ? Date.now() - recentDays * 86400000 : 0;

  if (!offline) {
    try {
      const res = await fetch(SITEMAP_URL, {
        headers: { 'User-Agent': 'davinci-indexnow-client/1.0' },
        signal: AbortSignal.timeout(10000),
      });
      if (res.ok) {
        const xml = await res.text();
        const parsed = parseSitemapUrls(xml, cutoffMs);
        if (parsed.length > 0) {
          console.log(`Loaded ${parsed.length} URL(s) from live ${SITEMAP_URL}`);
          return parsed;
        }
      } else {
        console.warn(`Live sitemap returned HTTP ${res.status}; falling back to canonical URL list.`);
      }
    } catch (err) {
      if (!dryRun) {
        throw new Error(`Failed to fetch live sitemap (${SITEMAP_URL}): ${err.message}`);
      }
      console.warn(`Could not reach live sitemap in dry-run (${err.message}); using canonical fallback list.`);
    }
  }

  return CANONICAL_FALLBACK_URLS;
}

async function verifyKeyHosted() {
  const res = await fetch(KEY_LOCATION, {
    headers: { 'User-Agent': 'davinci-indexnow-client/1.0' },
    signal: AbortSignal.timeout(10000),
  });
  const body = (await res.text().catch(() => '')).trim();
  if (!res.ok || body !== KEY) {
    throw new Error(
      `线上校验文件尚未就绪（${KEY_LOCATION} 返回 HTTP ${res.status}）。请先 git push 并在服务器运行 ./docker-build.sh 完成部署后再推送 IndexNow。`
    );
  }
}

async function submitBatch(urlList, batchIndex) {
  const maxAttempts = 3;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: HOST,
        key: KEY,
        keyLocation: KEY_LOCATION,
        urlList,
      }),
      signal: AbortSignal.timeout(15000),
    });
    const text = (await res.text().catch(() => '')).trim();
    console.log(
      `Batch ${batchIndex} (attempt ${attempt}): HTTP ${res.status} ${res.statusText}${text ? ` - ${text.slice(0, 200)}` : ''}`
    );

    if (res.status === 200 || res.status === 202) {
      return true;
    }

    const isAsyncVerificationPending =
      res.status === 422 && text.includes('SiteVerificationNotCompleted');
    if (isAsyncVerificationPending && attempt < maxAttempts) {
      console.log('IndexNow is verifying the key file asynchronously; retrying in 6s...');
      await new Promise((resolve) => setTimeout(resolve, 6000));
      continue;
    }

    return false;
  }
  return false;
}

async function main() {
  if (!fs.existsSync(localKeyFile) || fs.readFileSync(localKeyFile, 'utf8').trim() !== KEY) {
    throw new Error(`Local verification file missing or mismatched: ${localKeyFile}`);
  }

  const urls = await resolveUrls();
  if (urls.length === 0) {
    console.log('No matching URLs to submit.');
    return;
  }

  console.log(
    `Prepared ${urls.length} URL(s) for IndexNow (${HOST})${recentDays ? ` [last ${recentDays} days]` : ''}:`
  );
  for (const url of urls) {
    console.log(`  - ${url}`);
  }

  if (dryRun) {
    console.log('Dry-run mode: no requests sent to IndexNow.');
    return;
  }

  await verifyKeyHosted();

  let allOk = true;
  for (let i = 0; i < urls.length; i += BATCH_SIZE) {
    const ok = await submitBatch(urls.slice(i, i + BATCH_SIZE), i / BATCH_SIZE + 1);
    if (!ok) allOk = false;
  }

  if (!allOk) {
    process.exitCode = 1;
  } else {
    console.log('✅ IndexNow submission accepted (Bing / Copilot / Yandex / Naver / Seznam / Yep).');
  }
}

main().catch((err) => {
  console.error(`IndexNow error: ${err.message}`);
  process.exit(1);
});
