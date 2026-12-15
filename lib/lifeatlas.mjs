import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { lifeAtlasLifecycle } from './lifeatlas-lifecycle.mjs';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.gif': 'image/gif',
};
const HEADERS = {
  'Cache-Control': 'private, no-store, max-age=0',
  'CDN-Cache-Control': 'no-store', 'Vercel-CDN-Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet',
  'X-Content-Type-Options': 'nosniff',
};
const FALLBACK = '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow, noarchive, nosnippet"><title>Preview unavailable</title><body><h1>This preview is unavailable.</h1><a href="https://www.shubham.cv/#contact">Contact the owner</a></body></html>';

function readJson(path) {
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return null; }
}

function parseTimestamp(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) return null;
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed) || new Date(parsed).toISOString() !== value) return null;
  return parsed;
}

function activeFiles(root) {
  const manifest = readJson(join(root, 'active-manifest.json'));
  if (!manifest || Array.isArray(manifest) || typeof manifest !== 'object' || !Object.hasOwn(manifest, 'index.html')) return null;
  const files = new Map();
  for (const [name, hash] of Object.entries(manifest)) {
    if (!(name === 'index.html' || /^assets\/[A-Za-z0-9._-]+$/.test(name)) || typeof hash !== 'string' || !/^[a-f0-9]{64}$/.test(hash)) return null;
    // Only names from the server-owned manifest become filesystem paths.
    files.set(name, join(root, 'active', name));
  }
  return files;
}

function queryValue(request, url, name) {
  const values = url.searchParams.getAll(name);
  const helper = request.query?.[name];
  if (values.length > 1 || Array.isArray(helper)) return null;
  if (helper !== undefined) return typeof helper === 'string' ? helper : null;
  return values[0];
}

function requestTarget(request) {
  const url = new URL(request.url ?? '/', 'https://internal.invalid');
  const path = url.pathname;
  if (path === '/for-lifeatlas' || path === '/for-lifeatlas/') return { asset: 'index.html' };
  if (path.startsWith('/for-lifeatlas/')) return { asset: path.slice('/for-lifeatlas/'.length) };
  if (path === '/api/lifeatlas' || path === '/api/lifeatlas/') {
    if (queryValue(request, url, 'status') === '1') return { status: true };
    const asset = queryValue(request, url, 'asset');
    return { asset: asset === undefined ? 'index.html' : asset };
  }
  return { asset: null };
}

/**
 * The production caller supplies a fixed private directory and the server clock.
 * @param {{contentDirectory: string, clock?: () => number}} options
 */
export function createLifeAtlasHandler({ contentDirectory, clock = Date.now }) {
  const release = readJson(join(contentDirectory, 'release.json'));
  const activatedAt = parseTimestamp(release?.activatedAt);
  // Older release files specify only the start of their seven-day window.
  const expiresAt = activatedAt !== null && !Object.hasOwn(release, 'expiresAt')
    ? activatedAt + WEEK_MS
    : parseTimestamp(release?.expiresAt);
  const files = activeFiles(contentDirectory);
  const lifecycle = expiresAt === null ? '' :
    `<script data-lifeatlas-lifecycle data-expires-at="${new Date(expiresAt).toISOString()}">(${lifeAtlasLifecycle.toString()})();</script>`;

  return async (request, response) => {
    for (const [name, value] of Object.entries(HEADERS)) response.setHeader(name, value);
    const send = (code, body, type = 'text/plain; charset=utf-8') => {
      const bytes = Buffer.isBuffer(body) ? body : Buffer.from(body);
      response.statusCode = code;
      response.setHeader('Content-Type', type);
      response.setHeader('Content-Length', bytes.length);
      response.end(request.method === 'HEAD' ? undefined : bytes);
    };
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.setHeader('Allow', 'GET, HEAD');
      return send(405, 'Method not allowed.');
    }
    const now = clock();
    const active = files !== null && activatedAt !== null && expiresAt !== null && Number.isFinite(now) && now >= activatedAt && now < expiresAt;
    let target;
    try { target = requestTarget(request); } catch { return send(404, 'Not found.'); }
    if (target.status) return send(200, JSON.stringify({ active }), MIME['.json']);
    const portalPage = typeof target.asset === 'string' && /^portal(?:\/(?:today|journey|training|passport|care-team))?\/?$/.test(target.asset);
    const asset = portalPage ? 'index.html' : target.asset;
    if (asset !== 'index.html' && asset !== 'expired' && !files?.has(asset)) return send(404, 'Not found.');
    if (asset === 'expired' || (!active && asset === 'index.html')) {
      let expired;
      try { expired = await readFile(join(contentDirectory, 'expired.html')); } catch { expired = FALLBACK; }
      return send(410, expired, MIME['.html']);
    }
    if (!active) return send(410, 'This preview has expired.');
    try {
      const file = await readFile(files.get(asset));
      if (asset === 'index.html') {
        const html = file.toString('utf8');
        return send(200, html.includes('</body>') ? html.replace('</body>', lifecycle + '</body>') : html + lifecycle, MIME['.html']);
      }
      return send(200, file, MIME[extname(asset)] ?? 'application/octet-stream');
    } catch {
      return send(503, 'This preview is unavailable.');
    }
  };
}
