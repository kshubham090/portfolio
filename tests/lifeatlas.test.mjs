import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createLifeAtlasHandler } from '../lib/lifeatlas.mjs';

const ACTIVE = '<!doctype html><html><body>Approved active preview</body></html>';
const EXPIRED = '<!doctype html><html><body>Preview expired: contact the owner</body></html>';

test('active artifacts have no public static copy that can outrank the server rewrite', () => {
  assert.equal(existsSync(new URL('../public/for-lifeatlas/index.html', import.meta.url)), false);
  const manifest = JSON.parse(readFileSync(new URL('../content/lifeatlas/active-manifest.json', import.meta.url), 'utf8'));
  for (const [name, hash] of Object.entries(manifest)) {
    assert.equal(existsSync(new URL(`../public/for-lifeatlas/${name}`, import.meta.url)), false, name);
    const bytes = readFileSync(new URL(`../content/lifeatlas/active/${name}`, import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), hash, name);
  }
});

async function fixture(t, options = {}) {
  const release = Object.hasOwn(options, 'release') ? options.release : { activatedAt: '2026-12-08T12:00:00.000Z' };
  const now = options.now ?? '2026-12-08T12:00:00.000Z';
  const root = await mkdtemp(join(tmpdir(), 'lifeatlas-gate-'));
  const files = { 'index.html': ACTIVE, 'assets/site.js': '/* active JavaScript */', 'assets/site.css': '/* active stylesheet */', 'assets/font.woff2': Buffer.from([1, 2, 3, 4]) };
  await mkdir(join(root, 'active/assets'), { recursive: true });
  for (const [name, bytes] of Object.entries(files)) await writeFile(join(root, 'active', name), bytes);
  await writeFile(join(root, 'active-manifest.json'), JSON.stringify(Object.fromEntries(Object.entries(files).map(([name, bytes]) => [name, createHash('sha256').update(bytes).digest('hex')]))));
  await writeFile(join(root, 'expired.html'), EXPIRED);
  if (release !== undefined) await writeFile(join(root, 'release.json'), typeof release === 'string' ? release : JSON.stringify(release));
  const clock = { now: Date.parse(now) };
  const handler = createLifeAtlasHandler({ contentDirectory: root, clock: () => clock.now });
  const failures = { remaining: 0 };
  const server = createServer((req, res) => {
    if (req.url.includes('status=1') && failures.remaining > 0) {
      failures.remaining--;
      res.statusCode = 503;
      res.end('Status temporarily unavailable.');
    } else handler(req, res);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); await rm(root, { recursive: true, force: true }); });
  return { origin, clock, root, failures, get: (path, init) => fetch(origin + path, init) };
}

test('legacy releases retain their original seven-day interval', async t => {
  const f = await fixture(t);
  for (const [now, status] of [
    ['2026-12-08T11:59:59.999Z', 410],
    ['2026-12-08T12:00:00.000Z', 200],
    ['2026-12-15T11:59:59.999Z', 200],
    ['2026-12-15T12:00:00.000Z', 410],
    ['2026-12-15T12:00:00.001Z', 410],
    ['2027-12-08T12:00:00.000Z', 410],
  ]) {
    f.clock.now = Date.parse(now);
    const r = await f.get('/for-lifeatlas');
    assert.equal(r.status, status, now);
    const body = await r.text();
    assert.equal(body.includes('Approved active preview'), status === 200);
    if (status === 410) assert.equal(body, EXPIRED);
  }
});

test('an extended release shares one cutoff across the notice, page, assets and status', async t => {
  const expiresAt = '2027-01-05T18:30:00.000Z'; // Midnight on 6 January in India.
  const release = { activatedAt: '2026-12-08T12:00:00.000Z', expiresAt };
  const f = await fixture(t, { release });
  for (const [now, active] of [
    ['2026-12-08T11:59:59.999Z', false],
    [release.activatedAt, true],
    ['2026-12-15T12:00:00.000Z', true],
    ['2027-01-05T18:29:59.999Z', true],
    [expiresAt, false],
    ['2027-01-05T18:30:00.001Z', false],
  ]) {
    f.clock.now = Date.parse(now);
    const page = await f.get('/for-lifeatlas');
    assert.equal(page.status, active ? 200 : 410, now);
    const html = await page.text();
    if (active) assert.ok(html.includes(`data-expires-at="${expiresAt}"`), now);
    else assert.equal(html, EXPIRED);
    assert.equal((await f.get('/for-lifeatlas/assets/site.js')).status, active ? 200 : 410, now);
    assert.deepEqual(await (await f.get('/api/lifeatlas?status=1')).json(), { active }, now);
  }
});

test('an invalid explicit deadline closes the preview', async t => {
  const activatedAt = '2026-12-08T12:00:00.000Z';
  for (const expiresAt of [null, '', '2027-02-30T18:30:00.000Z', '2027-01-05', activatedAt, '2026-12-07T12:00:00.000Z']) {
    const f = await fixture(t, { release: { activatedAt, expiresAt } });
    assert.equal((await f.get('/for-lifeatlas')).status, 410);
    assert.deepEqual(await (await f.get('/api/lifeatlas?status=1')).json(), { active: false });
  }
});

test('entry aliases and direct API selectors all use the same gate', async t => {
  const f = await fixture(t);
  for (const path of ['/for-lifeatlas', '/for-lifeatlas/', '/for-lifeatlas/index.html', '/for-lifeatlas/index.html?reload=1', '/api/lifeatlas', '/api/lifeatlas?asset=index.html']) {
    assert.equal((await f.get(path)).status, 200, path);
    f.clock.now = Date.parse('2026-12-15T12:00:00.000Z');
    const expired = await f.get(path);
    assert.equal(expired.status, 410, path);
    assert.equal(await expired.text(), EXPIRED);
    f.clock.now = Date.parse('2026-12-08T12:00:00.000Z');
  }
});

test('assets are served with their MIME while active and never leak through direct API after expiry', async t => {
  const f = await fixture(t);
  for (const [name, mime, expected] of [['site.js', 'text/javascript', '/* active JavaScript */'], ['site.css', 'text/css', '/* active stylesheet */'], ['font.woff2', 'font/woff2', null]]) {
    for (const path of [`/for-lifeatlas/assets/${name}`, `/api/lifeatlas?asset=assets%2F${name}`]) {
      const active = await f.get(path);
      assert.equal(active.status, 200);
      assert.ok(active.headers.get('content-type').startsWith(mime));
      if (expected) assert.equal(await active.text(), expected);
      else assert.deepEqual(Buffer.from(await active.arrayBuffer()), Buffer.from([1, 2, 3, 4]));
      f.clock.now = Date.parse('2026-12-15T12:00:00.000Z');
      const expired = await f.get(path);
      assert.equal(expired.status, 410);
      assert.equal(await expired.text(), 'This preview has expired.');
      f.clock.now = Date.parse('2026-12-08T12:00:00.000Z');
    }
  }
});

test('missing, malformed and impossible activation values fail closed', async t => {
  for (const release of [undefined, '{broken json', {}, { activatedAt: null }, { activatedAt: 1796731200000 }, { activatedAt: '2026-02-30T12:00:00.000Z' }, { activatedAt: '2026-12-08' }, { activatedAt: '2026-12-08T12:00:00+00:00' }]) {
    const f = await fixture(t, { release });
    const r = await f.get('/for-lifeatlas');
    assert.equal(r.status, 410);
    assert.equal(await r.text(), EXPIRED);
    assert.deepEqual(await (await f.get('/api/lifeatlas?status=1')).json(), { active: false });
  }
});

test('portal deep links share the homepage cutoff, directives and asset gate', async t => {
  const f = await fixture(t);
  for (const page of ['portal', 'portal/', 'portal/today', 'portal/journey', 'portal/training', 'portal/passport', 'portal/care-team/']) {
    for (const path of ['/for-lifeatlas/' + page, '/api/lifeatlas?asset=' + page]) {
      const r = await f.get(path);
      assert.equal(r.status, 200, path);
      assert.ok((await r.text()).includes(ACTIVE.split('</body>')[0]));
      assert.match(r.headers.get('x-robots-tag'), /noindex/);
    }
  }
  assert.equal((await f.get('/for-lifeatlas/portal/missing')).status, 404);
  f.clock.now = Date.parse('2026-12-15T12:00:00.000Z');
  const expired = await f.get('/for-lifeatlas/portal/today');
  assert.equal(expired.status, 410);
  assert.equal(await expired.text(), EXPIRED);
});

test('client dates, cookies and activation query arguments cannot reopen the preview', async t => {
  const f = await fixture(t, { now: '2026-12-15T12:00:00.000Z' });
  const r = await f.get('/for-lifeatlas?activatedAt=2099-01-01&now=2026-12-08&active=true', { headers: { date: 'Tue, 08 Dec 2026 12:00:00 GMT', cookie: 'active=true; activatedAt=2099', 'x-now': '1796731200000' } });
  assert.equal(r.status, 410);
  assert.equal(await r.text(), EXPIRED);
});

test('all responses disable browser/CDN caches; conditional and range headers never evade expiry', async t => {
  const f = await fixture(t);
  for (const path of ['/for-lifeatlas', '/for-lifeatlas/assets/site.js', '/api/lifeatlas?status=1', '/for-lifeatlas/missing']) {
    const r = await f.get(path);
    for (const name of ['cache-control', 'cdn-cache-control', 'vercel-cdn-cache-control']) assert.ok(r.headers.get(name).includes('no-store'), `${path} ${name}`);
    assert.equal(r.headers.get('x-robots-tag'), 'noindex, nofollow, noarchive, nosnippet');
    assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
  }
  f.clock.now = Date.parse('2026-12-15T12:00:00.000Z');
  for (const method of ['GET', 'HEAD']) {
    const r = await f.get('/for-lifeatlas/assets/site.js', { method, headers: { 'if-none-match': '*', 'if-modified-since': 'Sat, 01 Jan 2101 00:00:00 GMT', range: 'bytes=0-5' } });
    assert.equal(r.status, 410);
    assert.equal(await r.text(), method === 'HEAD' ? '' : 'This preview has expired.');
  }
});

test('unknown, traversal, double-encoded and duplicate selectors never read arbitrary files', async t => {
  const f = await fixture(t);
  for (const path of ['/for-lifeatlas/expired.html', '/for-lifeatlas/assets/missing.js', '/api/lifeatlas?asset=..%2Frelease.json', '/api/lifeatlas?asset=%2Fetc%2Fpasswd', '/api/lifeatlas?asset=assets%252Fsite.js', '/api/lifeatlas?asset=index.html&asset=assets%2Fsite.js', '/api/lifeatlas?asset=active-manifest.json']) {
    const r = await f.get(path);
    assert.equal(r.status, 404, path);
    assert.equal(await r.text(), 'Not found.');
  }
});

test('POST cannot modify or activate the shared window', async t => {
  const f = await fixture(t, { now: '2026-12-15T12:00:00.000Z' });
  const r = await f.get('/api/lifeatlas', { method: 'POST', body: '{"active":true}' });
  assert.equal(r.status, 405);
  assert.equal(r.headers.get('allow'), 'GET, HEAD');
  assert.deepEqual(await (await f.get('/api/lifeatlas?status=1')).json(), { active: false });
});

test('status changes on each server request and cannot be made active with other parameters', async t => {
  const f = await fixture(t);
  assert.deepEqual(await (await f.get('/api/lifeatlas?status=1')).json(), { active: true });
  f.clock.now = Date.parse('2026-12-15T12:00:00.000Z');
  assert.deepEqual(await (await f.get('/api/lifeatlas?status=1&active=true&now=0')).json(), { active: false });
});

test('the fixed fallback document is always expired and contains no active lifecycle guard', async t => {
  const f = await fixture(t);
  const r = await f.get('/for-lifeatlas/expired');
  assert.equal(r.status, 410);
  assert.equal(await r.text(), EXPIRED);
  assert.equal((await f.get('/for-lifeatlas')).status, 200);
});

async function startLifecycle(f) {
  const html = await (await f.get('/for-lifeatlas')).text();
  const scripts = [...html.matchAll(/<script(?: [^>]*)?>([\s\S]*?)<\/script>/gi)].map(match => match[1]);
  const lifecycle = scripts.find(source => source.trim());
  assert.ok(lifecycle, 'Served active HTML must contain its lifecycle guard');
  const window = new EventTarget();
  const document = new EventTarget();
  document.visibilityState = 'visible';
  const navigations = [];
  window.location = { replace: path => navigations.push(path) };
  let interval;
  let completed = 0;
  const waitFor = async condition => {
    for (let i = 0; i < 200; i++) {
      if (condition()) return;
      await new Promise(resolve => setTimeout(resolve, 5));
    }
    assert.fail('Lifecycle check did not complete');
  };
  runInNewContext(lifecycle, {
    window, document, location: window.location,
    Date: class { static now() { return 0; } },
    setInterval: callback => { interval = callback; },
    setTimeout, clearTimeout, AbortController,
    fetch: async (path, options) => {
      const r = await fetch(f.origin + path, options);
      completed++;
      return r;
    },
  });
  await waitFor(() => completed >= 1);
  await new Promise(resolve => setTimeout(resolve, 5));
  return { window, document, navigations, waitFor, poll: () => { assert.equal(typeof interval, 'function'); return interval(); }, completed: () => completed };
}

for (const event of ['focus', 'visible', 'periodic']) {
  test(`an already-open tab navigates to the expired document on ${event}, using server status despite a changed browser clock`, async t => {
    const f = await fixture(t);
    const browser = await startLifecycle(f);
    assert.deepEqual(browser.navigations, []);
    f.clock.now = Date.parse('2026-12-15T12:00:00.000Z');
    if (event === 'focus') browser.window.dispatchEvent(new Event('focus'));
    if (event === 'visible') browser.document.dispatchEvent(new Event('visibilitychange'));
    if (event === 'periodic') browser.poll();
    await browser.waitFor(() => browser.navigations.length > 0);
    assert.deepEqual(browser.navigations, ['/for-lifeatlas']);
    assert.equal((await f.get(browser.navigations[0])).status, 410);
  });
}

test('persistent status errors use a bounded expired fallback instead of an active-page reload loop', async t => {
  const f = await fixture(t);
  f.failures.remaining = 4;
  const browser = await startLifecycle(f);
  assert.deepEqual(browser.navigations, []);
  browser.poll();
  await browser.waitFor(() => browser.completed() >= 2);
  await new Promise(resolve => setTimeout(resolve, 5));
  assert.deepEqual(browser.navigations, []);
  browser.poll();
  await browser.waitFor(() => browser.navigations.length > 0);
  assert.deepEqual(browser.navigations, ['/for-lifeatlas/expired']);
  browser.poll();
  assert.deepEqual(browser.navigations, ['/for-lifeatlas/expired']);
  const fallback = await f.get(browser.navigations[0]);
  assert.equal(fallback.status, 410);
  assert.equal(await fallback.text(), EXPIRED);
  assert.equal((await f.get('/for-lifeatlas')).status, 200);
});
