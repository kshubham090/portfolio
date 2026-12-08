# Problem library review — 2026-12-08

The `/sixty` rewrite replaces the scheduled guide with 200 free LeetCode problems in 20 topic groups: 15 Easy, 145 Medium and 40 Hard. The first group starts with Two Sum, Valid Anagram and Majority Element. Advanced coverage includes interval and bitmask DP, shortest paths, DSU, tries, Fenwick/segment-tree applications and lazy range updates. The official metadata snapshot verifies every title, slug, difficulty and free status. These are practice selections, not claims that Infosys guarantees particular questions.

## Review

- Correctness: checked collection size, uniqueness, metadata matching, combined filters, legacy-route redirects, progress migration, unchecked persistence, unavailable storage and edits in stale tabs. Old progress is matched by URL; its original key and notes remain untouched.
- Readability and architecture: the model owns filtering, routes and progress normalization; the browser script owns DOM events. The existing standalone generator and route protections remain. Removed eight obsolete guide sources rather than retaining hidden daily modes.
- Security: browser storage is the only mutable input boundary. Only known slugs and booleans survive normalization; theme values are allowlisted. Search is never inserted into HTML. Curated titles are escaped and slugs are validated. External links use HTTPS and `noopener noreferrer`; the no-referrer and noindex policies remain. No backend, credentials, third-party runtime calls or new dependencies were introduced.
- Performance: the standalone document is about 69 KB, with a bounded 200-row list and no framework/runtime fetch required. Static links remain available without JavaScript.
- UI: inspected desktop in dark and light themes and the phone layout at a 390 × 844 override. Verified wrapping of long titles, absence of horizontal overflow, the topic selector, filters and checkbox reload persistence. Browser console showed no warnings or errors. The compact order heading was shortened to avoid crowding on phones.

## Verification

The full suite passed 25 tests, including the unrelated LifeAtlas gate tests. TypeScript and the Vite production build passed. Node syntax checks passed for the browser script, model and generator. Inverting the unsolved-filter condition caused the targeted test to fail (2 results instead of 8); the original condition was restored and the suite passed again.

Repository-wide lint still reports the same seven existing `no-explicit-any` errors in `api/prep-data.ts`, `api/prep.ts`, `api/subscribe.ts` and `src/components/ConnectPopup.tsx`. These files are unchanged.

## Existing dependency audit

`npm audit --json` against the unchanged lockfile reports 23 existing advisories (1 critical, 10 high, 11 moderate, 1 low). The critical `cross-spawn` path is through ESLint. High findings occur in existing build/lint tooling (`brace-expansion`, `browserslist`, `nanoid`, `postcss`, `source-map-js`, `vite`, `zod`) and the unrelated portfolio's Mermaid/React Router paths (`dompurify`, `react-router`, `react-router-dom`). None is loaded by the standalone problem page. The generator uses Node built-ins and the local model; the deployed problem document has no package imports. Local verification uses fixed scripts and inputs from this checkout.

Dependency upgrades are deferred to a separate repository maintenance change because this task changes only the problem library and introduces no dependency or lockfile change. The unrelated application runtime advisories remain baseline risk; this review does not claim the whole repository is free of vulnerabilities. Review date: 2026-12-22.
