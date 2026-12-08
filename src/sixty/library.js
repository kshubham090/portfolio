'use strict';
const GROUPS = JSON.parse(document.getElementById('problem-data').textContent).groups;
const LEGACY_ROUTES = JSON.parse(document.getElementById('legacy-route-data').textContent);
const STORE = 'sixty-problems-v1';
const TOTAL = GROUPS.reduce((sum, group) => sum + group.problems.length, 0);
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const el = id => document.getElementById(id);
let storageFailed = false;
let progress = normalizeProgress(null, GROUPS);
let filters = { query: '', difficulty: 'all', status: 'all', group: 'all' };

function readProgress() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE) || 'null');
    const legacy = raw?.version === 1 && raw.app === 'sixty-problems' ? null : JSON.parse(localStorage.getItem('sixty-java-dsa-v2') || 'null');
    storageFailed = false;
    return normalizeProgress(raw, GROUPS, legacy);
  } catch {
    storageFailed = true;
    return progress;
  }
}

function saveChange(change) {
  // Read the latest record for every edit so another tab's checks survive.
  const latest = readProgress();
  progress = applyProgressChange(latest, change, GROUPS);
  try {
    localStorage.setItem(STORE, JSON.stringify(progress));
    storageFailed = false;
  } catch { storageFailed = true; }
}

function updateChrome() {
  const solved = GROUPS.flatMap(g => g.problems).filter(p => progress.solved[p.slug] === true).length;
  el('progress-count').textContent = `${solved} / ${TOTAL} solved`;
  el('save-status').textContent = storageFailed ? 'Browser saving is unavailable' : '';
  el('save-status').hidden = !storageFailed;
  document.documentElement.dataset.theme = progress.theme;
  el('theme-toggle').textContent = progress.theme === 'dark' ? 'Light mode' : 'Dark mode';
  el('theme-toggle').setAttribute('aria-label', `Switch to ${progress.theme === 'dark' ? 'light' : 'dark'} mode`);
  el('topic-select').value = filters.group;
  el('topics').innerHTML = `<a href="#problems" class="topic-link ${filters.group === 'all' ? 'active' : ''}" ${filters.group === 'all' ? 'aria-current="page"' : ''}><span>All problems</span><span class="topic-count">200</span></a>`
    + ['Foundations', 'Core', 'Advanced'].map(stage => `<div class="stage-label">${stage}</div>`
      + GROUPS.filter(g => g.stage === stage).map(g => `<a href="#group/${g.id}" class="topic-link ${filters.group === g.id ? 'active' : ''}" ${filters.group === g.id ? 'aria-current="page"' : ''}><span>${escapeHTML(g.title)}</span><span class="topic-count">${g.problems.filter(p => progress.solved[p.slug] === true).length}/10</span></a>`).join('')).join('');
}

function problemRow(problem, index) {
  const checked = progress.solved[problem.slug] === true;
  return `<tr class="${checked ? 'is-solved' : ''}"><td class="status-cell"><label class="solve-control"><input type="checkbox" data-problem="${problem.slug}" aria-label="Mark ${escapeHTML(problem.title)} as solved" ${checked ? 'checked' : ''}></label></td><td class="order-cell">${String(index + 1).padStart(2, '0')}</td><td class="title-cell"><a href="${problemUrl(problem)}" target="_blank" rel="noopener noreferrer"><span class="leetcode-id">${problem.id}.</span> ${escapeHTML(problem.title)}<span class="external-arrow" aria-hidden="true">↗</span></a></td><td class="difficulty-cell"><span class="difficulty ${problem.difficulty.toLowerCase()}">${problem.difficulty}</span></td></tr>`;
}

function render() {
  updateChrome();
  const visible = filterGroups(GROUPS, filters, progress.solved);
  const count = visible.reduce((sum, g) => sum + g.problems.length, 0);
  const selected = GROUPS.find(g => g.id === filters.group);
  el('page-title').textContent = selected?.title ?? 'All problems';
  el('result-count').textContent = `${count} ${count === 1 ? 'problem' : 'problems'}`;
  el('clear-filters').hidden = !filters.query && filters.difficulty === 'all' && filters.status === 'all';
  el('main').innerHTML = visible.length ? visible.map(group => {
    const original = GROUPS.find(g => g.id === group.id);
    const number = String(GROUPS.indexOf(original) + 1).padStart(2, '0');
    return `<section class="problem-group" aria-labelledby="heading-${group.id}"><header class="group-heading"><h2 id="heading-${group.id}"><span class="group-number">${number}</span>${escapeHTML(group.title)}</h2><span class="group-stage">${group.stage}</span></header><table><caption class="sr-only">${escapeHTML(group.title)} problems in learning order</caption><thead><tr><th scope="col" class="status-cell"><span class="sr-only">Solved</span></th><th scope="col" class="order-cell">#</th><th scope="col">Title</th><th scope="col" class="difficulty-cell">Difficulty</th></tr></thead><tbody>${group.problems.map(p => problemRow(p, original.problems.indexOf(p))).join('')}</tbody></table></section>`;
  }).join('') : '<div class="empty-state"><h2>No problems found</h2><p>Try another search or clear the filters.</p><button type="button" data-action="clear">Clear filters</button></div>';
}

function navigate() {
  const route = routeFromHash(location.hash, GROUPS, LEGACY_ROUTES);
  filters.group = route.group;
  if (location.hash !== route.hash) history.replaceState(null, '', route.hash);
  render();
}

function clearFilters() {
  filters = { ...filters, query: '', difficulty: 'all', status: 'all' };
  el('search').value = '';
  el('difficulty').value = 'all';
  el('status-filter').value = 'all';
  render();
}

el('search').addEventListener('input', event => { filters.query = event.target.value; render(); });
el('difficulty').addEventListener('change', event => { filters.difficulty = event.target.value; render(); });
el('status-filter').addEventListener('change', event => { filters.status = event.target.value; render(); });
el('topic-select').addEventListener('change', event => { location.hash = event.target.value === 'all' ? '#problems' : `#group/${event.target.value}`; });
el('clear-filters').addEventListener('click', clearFilters);
el('theme-toggle').addEventListener('click', () => { saveChange({ theme: progress.theme === 'dark' ? 'light' : 'dark' }); render(); });
document.addEventListener('click', event => {
  if (event.target.closest('[data-action="clear"]')) clearFilters();
  if (event.target.closest('.skip')) { event.preventDefault(); el('main').focus(); }
});
document.addEventListener('change', event => {
  const slug = event.target.dataset.problem;
  if (!slug) return;
  saveChange({ slug, solved: event.target.checked });
  render();
  document.querySelector(`[data-problem="${slug}"]`)?.focus();
});
window.addEventListener('hashchange', () => { navigate(); window.scrollTo({ top: 0, behavior: 'instant' }); });
window.addEventListener('storage', event => {
  if (event.key !== STORE && event.key !== null) return;
  const focused = document.activeElement?.dataset?.problem;
  progress = readProgress(); render();
  if (focused) document.querySelector(`[data-problem="${focused}"]`)?.focus();
});
progress = readProgress();
if (!storageFailed) {
  try { localStorage.setItem(STORE, JSON.stringify(progress)); } catch { storageFailed = true; }
}
el('topic-select').innerHTML = '<option value="all">All problems</option>' + GROUPS.map(g => `<option value="${g.id}">${escapeHTML(g.title)}</option>`).join('');
navigate();
