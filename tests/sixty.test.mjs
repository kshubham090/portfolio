import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';
import { validateCollection, filterGroups, routeFromHash, normalizeProgress, applyProgressChange, problemUrl } from '../src/sixty/model.mjs';

const read = name => readFileSync(new URL('../'+name, import.meta.url), 'utf8');
const collection = JSON.parse(read('src/sixty/problems.json'));
const groups = collection.groups;
const problems = groups.flatMap(g => g.problems);
const legacyRoutes = JSON.parse(read('src/sixty/legacy-routes.json'));
const audit = JSON.parse(read('docs/sixty/leetcode-metadata.json'));

test('200 distinct, free LeetCode problems match verified titles, URLs and difficulty', () => {
  validateCollection(collection, audit.problems);
  assert.equal(groups.length, 20);
  assert.equal(problems.length, 200);
  assert.equal(new Set(problems.map(p => p.id)).size, 200);
  assert.equal(new Set(problems.map(problemUrl)).size, 200);
  for (const group of groups) {
    assert.equal(group.problems.length, 10);
    assert.ok(['Foundations', 'Core', 'Advanced'].includes(group.stage));
    const firstHard = group.problems.findIndex(p => p.difficulty === 'Hard');
    if (firstHard >= 0) assert.ok(group.problems.slice(firstHard).every(p => p.difficulty === 'Hard'));
    for (const p of group.problems) {
      const official = audit.problems.find(item => item.id === p.id);
      assert.equal(official.paid, false);
      assert.equal(p.title, official.title);
      assert.equal(p.slug, official.slug);
      assert.equal(p.difficulty, official.difficulty);
    }
  }
  assert.deepEqual(groups[0].problems.slice(0, 3).map(p => p.id), [1, 242, 169]);
  assert.ok(!problems.some(p => [9, 13, 35, 192, 344, 412, 704, 1480, 2235].includes(p.id)));
});

test('builder rejects duplicates, unsafe links and unverified difficulty', () => {
  for (const mutate of [
    c => { c.groups[1].problems[0] = c.groups[0].problems[0]; },
    c => { c.groups[0].problems[0].slug = 'javascript:alert(1)'; },
    c => { c.groups[0].problems[0].difficulty = 'Hard'; },
    c => { c.groups.pop(); },
  ]) {
    const changed = structuredClone(collection);
    mutate(changed);
    assert.throws(() => validateCollection(changed, audit.problems));
  }
});

test('search combines words, IDs, group, difficulty and solved filters', () => {
  const matches = filterGroups(groups, { query: '  ARRAY   SUM ', difficulty: 'Medium' }, {});
  const found = matches.flatMap(g => g.problems);
  assert.ok(found.some(p => p.id === 560));
  assert.ok(found.every(p => p.difficulty === 'Medium'));
  assert.deepEqual(filterGroups(groups, { query: '242' }, {}).flatMap(g => g.problems).map(p => p.id), [242]);
  assert.deepEqual(filterGroups(groups, { query: 'no-such-problem' }, {}), []);
  const solved = { 'two-sum': true, 'valid-anagram': true };
  assert.equal(filterGroups(groups, { group: groups[0].id, status: 'solved' }, solved)[0].problems.length, 2);
  assert.equal(filterGroups(groups, { group: groups[0].id, status: 'unsolved' }, solved)[0].problems.length, 8);
  assert.equal(filterGroups(groups, {}, {}).length, 20);
});

test('topic pages and old bookmarked routes resolve without a daily view', () => {
  assert.deepEqual(routeFromHash('#group/two-pointers', groups, legacyRoutes), { group: 'two-pointers', hash: '#group/two-pointers' });
  assert.deepEqual(routeFromHash('#day/3/learn', groups, legacyRoutes), { group: 'two-pointers', hash: '#group/two-pointers' });
  for (const hash of ['', '#library', '#infosys', '#day/999/learn', '#group/missing', '#main']) {
    assert.deepEqual(routeFromHash(hash, groups, legacyRoutes), { group: 'all', hash: '#problems' });
  }
  assert.equal(Object.keys(legacyRoutes).length, 60);
});

function legacyRecord() {
  return { version: 2, theme: 'light', days: {
    3: { problemUrls: [problemUrl(problems[0]), 'https://codeforces.com/problemset/problem/1/A', problemUrl(problems[1])], solved: [true, true, false], notes: 'Keep my original notes' },
    4: { problemUrls: [problemUrl(problems[1])], solved: [true] },
  } };
}

test('existing solve credits migrate by URL, retaining the original record', () => {
  const legacy = legacyRecord();
  const original = JSON.stringify(legacy);
  const progress = normalizeProgress(null, groups, legacy);
  assert.equal(progress.theme, 'light');
  assert.equal(progress.solved['two-sum'], true);
  assert.equal(progress.solved['valid-anagram'], true);
  assert.equal(Object.keys(progress.solved).length, 2);
  assert.equal(JSON.stringify(legacy), original);
  const changed = applyProgressChange(progress, { slug: 'two-sum', solved: false }, groups);
  assert.equal(normalizeProgress(changed, groups, legacy).solved['two-sum'], false);
  assert.equal(progress.solved['two-sum'], true);
});

test('progress accepts only known questions, booleans and supported themes', () => {
  const progress = normalizeProgress({ version: 1, app: 'sixty-problems', theme: 'pink', solved: { 'two-sum': 'true', 'valid-anagram': true, 'not-a-question': true, '__proto__': true } }, groups);
  assert.equal(progress.theme, 'dark');
  assert.deepEqual(progress.solved, { 'valid-anagram': true });
  assert.deepEqual(applyProgressChange(progress, { slug: 'unknown', solved: true }, groups), progress);
  assert.deepEqual(applyProgressChange(progress, { slug: 'two-sum', solved: 'yes' }, groups), progress);
});

test('standalone page contains only the problem interface and keeps noindex routing', () => {
  execFileSync(process.execPath, ['scripts/build-sixty.mjs']);
  const html = read('public/sixty.html');
  assert.match(html, /name="robots" content="noindex, nofollow, noarchive, nosnippet"/);
  assert.match(html, /id="problem-data"/);
  assert.ok(!html.includes('googletagmanager.com'));
  assert.ok(!/curriculum-data|support-data|SP-L3 plan|Daily guide|Plan & progress|Start date|Back up ↗|CS\/SQL/.test(html));
  assert.ok(!read('public/sitemap.xml').includes('/sixty'));
  const config = JSON.parse(read('vercel.json'));
  for (const source of ['/sixty', '/sixty/', '/sixty.html', '/sixty/(.*)']) {
    assert.equal(config.headers.find(r => r.source === source).headers.find(h => h.key === 'X-Robots-Tag').value, 'noindex, nofollow, noarchive, nosnippet');
  }
  for (const source of ['/sixty', '/sixty/']) {
    const index = config.rewrites.findIndex(r => r.source === source);
    assert.ok(index < config.rewrites.findIndex(r => r.source === '/(.*)'));
    assert.equal(config.rewrites[index].destination, '/sixty.html');
  }
});

// Exercise the shipped event handlers with separate tabs sharing the same storage.
function openLibrary(storage = new Map(), hash = '#problems', failStorage = false) {
  const elements = new Map(), listeners = new Map();
  const element = id => {
    if (!elements.has(id)) elements.set(id, {
      textContent: id === 'problem-data' ? JSON.stringify(collection) : id === 'legacy-route-data' ? JSON.stringify(legacyRoutes) : '',
      innerHTML: '', value: '', hidden: false, dataset: {}, style: {},
      setAttribute(name, value) { this[name] = value; },
      focus() {}, addEventListener(type, fn) { listeners.set(id + ':' + type, fn); },
    });
    return elements.get(id);
  };
  const location = { hash };
  const context = vm.createContext({
    document: { getElementById: element, documentElement: { dataset: {} }, addEventListener(type, fn) { listeners.set('document:' + type, fn); }, activeElement: null, querySelector() { return null; } },
    location, history: { replaceState(_state, _title, next) { location.hash = next; } },
    window: { addEventListener(type, fn) { listeners.set('window:' + type, fn); }, scrollTo() {} },
    localStorage: { getItem(key) { if (failStorage) throw Error('disabled'); return storage.get(key) ?? null; }, setItem(key, value) { if (failStorage) throw Error('disabled'); storage.set(key, value); } },
    console,
  });
  vm.runInContext(read('src/sixty/model.mjs').replace(/^export /gm, '') + '\n' + read('src/sixty/library.js'), context);
  return {
    storage, element, location,
    change(slug, solved) { listeners.get('document:change')({ target: { dataset: { problem: slug }, checked: solved } }); },
    sync() { listeners.get('window:storage')({ key: 'sixty-problems-v1' }); },
    input(query) { const input = element('search'); input.value = query; listeners.get('search:input')({ target: input }); },
  };
}
const stored = storage => JSON.parse(storage.get('sixty-problems-v1'));

test('stale tabs merge individual solve changes; unchecked state survives reload', () => {
  const first = openLibrary(), second = openLibrary(first.storage);
  first.change('two-sum', true); second.change('valid-anagram', true);
  assert.equal(stored(first.storage).solved['two-sum'], true);
  assert.equal(stored(first.storage).solved['valid-anagram'], true);
  first.change('two-sum', false); second.sync();
  assert.equal(stored(first.storage).solved['two-sum'], false);
  assert.match(openLibrary(first.storage).element('progress-count').textContent, /1\s*\/\s*200/);
});

test('legacy migration writes the new key without changing notes or old backups', () => {
  const original = JSON.stringify(legacyRecord());
  const storage = new Map([['sixty-java-dsa-v2', original]]);
  const page = openLibrary(storage, '#day/3/learn');
  assert.equal(page.location.hash, '#group/two-pointers');
  assert.equal(storage.get('sixty-java-dsa-v2'), original);
  assert.equal(stored(storage).solved['two-sum'], true);
  assert.match(page.element('main').innerHTML, /Container With Most Water/);
  assert.ok(!page.element('main').innerHTML.includes('Daily guide'));
});

test('search renders an empty result and unavailable storage leaves the list usable', () => {
  const page = openLibrary(new Map(), '#problems', true);
  page.input('no-such-problem');
  assert.match(page.element('main').innerHTML, /No problems found/);
  page.input('two sum');
  assert.match(page.element('main').innerHTML, /Two Sum/);
  page.change('two-sum', true);
  assert.match(page.element('save-status').textContent, /unavailable/);
  assert.match(page.element('progress-count').textContent, /1\s*\/\s*200/);
});
