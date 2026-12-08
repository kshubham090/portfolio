import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { validateCollection, problemUrl } from '../src/sixty/model.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFileSync(resolve(root, path), 'utf8');
const collection = JSON.parse(read('src/sixty/problems.json'));
const official = JSON.parse(read('docs/sixty/leetcode-metadata.json'));
validateCollection(collection, official.problems);
const legacyRoutes = JSON.parse(read('src/sixty/legacy-routes.json'));
const rootTokens = read('src/index.css').match(/:root\s*\{[^}]+\}/)?.[0];
if (!rootTokens) throw new Error('Cannot find the portfolio design tokens.');
const fontLinks = read('index.html').match(/<link[^>]+(?:fonts\.googleapis\.com|fonts\.gstatic\.com)[^>]*>/g)?.join('\n') ?? '';
const json = value => JSON.stringify(value).replaceAll('<', '\\u003c').replaceAll('\u2028', '\\u2028').replaceAll('\u2029', '\\u2029');
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const fallback = collection.groups.map(g => `<h2>${escapeHTML(g.title)}</h2><ol>${g.problems.map(p => `<li><a href="${problemUrl(p)}">${p.id}. ${escapeHTML(p.title)}</a> · ${p.difficulty}</li>`).join('')}</ol>`).join('');
const html = read('src/sixty/shell.html')
  .replace('<!--__PORTFOLIO_FONTS__-->', fontLinks)
  .replace('/*__CSS__*/', rootTokens + '\n' + read('src/sixty/library.css'))
  .replace('__PROBLEMS__', json(collection))
  .replace('__LEGACY_ROUTES__', json(legacyRoutes))
  .replace('__FALLBACK__', fallback)
  .replace('/*__JS__*/', '(() => {\n' + read('src/sixty/model.mjs').replace(/^export /gm, '') + '\n' + read('src/sixty/library.js') + '\n})();');
if (/__(?:CSS|JS|PROBLEMS|LEGACY_ROUTES|FALLBACK)__/.test(html)) throw new Error('Unresolved template marker.');
writeFileSync(resolve(root, 'public/sixty.html'), html);
console.log(`Built /sixty: 20 groups, 200 distinct LeetCode problems, ${Buffer.byteLength(html).toLocaleString()} bytes.`);
