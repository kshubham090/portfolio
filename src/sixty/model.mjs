export function problemUrl(problem) {
  return `https://leetcode.com/problems/${problem.slug}/`;
}

export function validateCollection(collection, official) {
  const require = (ok, message) => { if (!ok) throw new Error(message); };
  require(collection.version === 1 && collection.groups?.length === 20, 'Expected 20 topic groups.');
  const ids = new Set(), slugs = new Set(), groupIds = new Set();
  const verified = new Map(official.map(p => [p.id, p]));
  for (const group of collection.groups) {
    require(/^[a-z0-9-]+$/.test(group.id) && !groupIds.has(group.id), 'Invalid or duplicate group.');
    groupIds.add(group.id);
    require(group.title && ['Foundations', 'Core', 'Advanced'].includes(group.stage), 'Incomplete topic group.');
    require(group.problems.length === 10, `${group.id}: expected 10 questions.`);
    for (const p of group.problems) {
      require(Number.isInteger(p.id) && p.id > 0 && !ids.has(p.id), `Invalid or duplicate question ID: ${p.id}`);
      require(/^[a-z0-9-]+$/.test(p.slug) && !slugs.has(p.slug), `Invalid or duplicate question slug: ${p.slug}`);
      const source = verified.get(p.id);
      require(source?.paid === false && source.title === p.title && source.slug === p.slug && source.difficulty === p.difficulty, `Question ${p.id} does not match verified free LeetCode metadata.`);
      ids.add(p.id); slugs.add(p.slug);
    }
  }
  require(ids.size === 200, 'Expected 200 unique questions.');
}

export function filterGroups(groups, filters = {}, solved = {}) {
  const words = String(filters.query ?? '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  return groups.filter(g => !filters.group || filters.group === 'all' || g.id === filters.group)
    .map(g => ({ ...g, problems: g.problems.filter(p => {
      const text = `${p.id} ${p.title} ${p.slug} ${g.title}`.toLowerCase();
      return words.every(word => text.includes(word))
        && (!filters.difficulty || filters.difficulty === 'all' || p.difficulty === filters.difficulty)
        && (!filters.status || filters.status === 'all' || (filters.status === 'solved' ? solved[p.slug] === true : solved[p.slug] !== true));
    }) })).filter(g => g.problems.length);
}

export function routeFromHash(hash, groups, legacyRoutes) {
  const parts = String(hash).replace(/^#/, '').split('/');
  const candidate = parts[0] === 'group' ? parts[1] : parts[0] === 'day' ? legacyRoutes[parts[1]] : 'all';
  const group = groups.some(g => g.id === candidate) ? candidate : 'all';
  return { group, hash: group === 'all' ? '#problems' : `#group/${group}` };
}

export function normalizeProgress(raw, groups, legacy = null) {
  const slugs = new Set(groups.flatMap(g => g.problems.map(p => p.slug)));
  const out = { version: 1, app: 'sixty-problems', theme: 'dark', solved: {} };
  if (raw?.version === 1 && raw.app === 'sixty-problems') {
    out.theme = raw.theme === 'light' ? 'light' : 'dark';
    for (const [slug, value] of Object.entries(raw.solved ?? {})) {
      if (slugs.has(slug) && typeof value === 'boolean') out.solved[slug] = value;
    }
    return out;
  }
  if (legacy?.version === 2) {
    out.theme = legacy.theme === 'light' ? 'light' : 'dark';
    const urls = new Map(groups.flatMap(g => g.problems.map(p => [problemUrl(p), p.slug])));
    for (const value of Object.values(legacy.days ?? {})) {
      if (!Array.isArray(value?.problemUrls)) continue;
      value.problemUrls.forEach((url, i) => {
        const slug = urls.get(url);
        if (slug && value.solved?.[i] === true) out.solved[slug] = true;
      });
    }
  }
  return out;
}

export function applyProgressChange(progress, change, groups) {
  const next = normalizeProgress(progress, groups);
  if (change.theme === 'light' || change.theme === 'dark') next.theme = change.theme;
  if (typeof change.solved === 'boolean' && groups.some(g => g.problems.some(p => p.slug === change.slug))) {
    next.solved[change.slug] = change.solved;
  }
  return next;
}
