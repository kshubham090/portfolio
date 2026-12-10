# shubham.cv

Personal portfolio of **Shubham Kumar Gupta**, focused on AI engineering, backend software, systems design and reliable cloud services on Azure and GCP.

Live: [www.shubham.cv](https://www.shubham.cv)

## Current work

- **TripTalkiez (Plaanzy)** — vehicle discovery and owner rental workflows, with PostgreSQL durable workers, Redis and private Azure infrastructure. The dated synthetic API benchmark is scoped to its tested workload.

- **HUNT** — early-access accounts-receivable product. The public demo uses fictional records and scripted conversations.
- **Staffly** — live staffing MVP with public onboarding and an isolated demo; AI-assisted workflows with human review.
- **Chakra47** — an application and management layer for physical systems, currently in development above existing Linux, RTOS and controller software.
- **Agent Eval Harness and Contextual LLM Gateway** — agent evaluation, scoped context, durable graph updates and inference experiments.
- **Relogged and FlexFit Studio** — agent replay tooling and a full-stack gym-management application.
- **Research** — two Zenodo preprints, a second Vyaskosh manuscript in progress, and the earlier AgenticSwarm prototype.

Project descriptions separate product availability, local verification and research. Test totals and performance measurements carry their verification dates and workload scope. Historical research articles and PDFs remain available as dated artifacts.

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, TypeScript, React Router |
| Styling | Global CSS and CSS custom properties |
| Diagrams | Mermaid |
| Server endpoints | Vercel functions in `api/` |
| Fonts | IBM Plex Mono with the existing Georgia/Cambria serif display stack |

## Local development

```sh
npm ci
npm run dev
```

The Vite development server serves the frontend. Server endpoints under `api/` require the corresponding deployment configuration; use `vercel dev` when working with those endpoints locally.

```sh
npm run build
npm run lint
```

## Content structure

- `src/data/projects.ts` — shared project descriptions, categories, status, links and diagrams.
- `src/components/` — homepage sections and reusable UI, including visible education and certifications.
- `public/llms.txt` — a concise, dated description of current work.
- `public/sitemap.xml` — public routes, including historical research artifacts.
- `index.html` — page metadata and structured profile data.
- `public/uploads/` — existing project artwork.

The project data distinguishes Products, Agent systems, Research and Applications. The current Chakra47 product direction and earlier AgenticSwarm research have separate entries.

## Profile evidence and résumé

Profile copy was refreshed on 26 November 2026 from the latest one-page résumé and current project docs. Education is B.Tech CSE (AI & ML), Amity University Noida, expected July 2027. Completed NVIDIA DLI CUDA Python (8 hours) and production RAG (4 hours) are separate from the enrolled LLM compression course; other completed credentials remain visible.

Azure Foundry figures cover 25 October–25 November 2026 and measure deployment usage only. TripTalkiez's 7 November synthetic API benchmark used three replicas for approximately five minutes: 12.4K useful requests/minute, 58 ms p95, zero failures. It excludes provider calls, media, frontend and edge throughput and is not a production SLA.

The hero and footer download `public/Shubham_Gupta_AI_Software_Engineer_Resume.pdf`. `/resume` redirects to that named PDF; `public/resume.pdf` retains identical bytes for existing direct links. Replace both PDF files together when updating the résumé.

## VAYAS research paper

Read the [VAYAS HTML article](https://www.shubham.cv/research/vayas-age-stratified-asr), [download the PDF](https://www.shubham.cv/research/vayas-age-stratified-asr.pdf), or visit the [Zenodo record](https://doi.org/10.5281/zenodo.22176362).

`public/paper-vayas.html` is the standalone article and contains its scholarly metadata. The PDF is served from `public/research/vayas-age-stratified-asr.pdf`. The Research card uses document navigation to `/research/vayas-age-stratified-asr`; Vercel rewrites that URL to the HTML file before the SPA fallback. Vite applies the same mapping during development and `npm run preview`, including an optional trailing slash and query parameters. The article is maintained in one HTML file, without a duplicate React page.

When updating the paper, keep its canonical URL, citation metadata, PDF link, sitemap and `llms.txt` entry consistent. Check direct loads and the Research card, internal section links, figures and PDF access, plus narrow-screen and print layouts.

## Interactive project explorer

`ProductBrowser` provides live frames for HUNT and Chakra47, with product/view selection, restart, a narrow preview width and a persistent link to the original site. Only the active live view is mounted. Frame content stays on its original origin; the displayed address identifies the selected starting page rather than tracking cross-origin navigation. The HUNT demo currently asks for an email and subscribes entrants to its early-access list, which the preview caption makes explicit.

Staffly disallows framing. Its preview uses three labelled, dated demo images with fit/detail zoom and a keyboard-scrollable region. See `public/previews/staffly/README.md` for image provenance. No framing headers or application authentication are changed.

Configure products and views in `src/data/previews.ts`. The same browser appears on each of the three product detail pages. `ProjectIndex` filters the selected projects by category and name/technology, announces the result count, and offers a reset when nothing matches.

When changing this UI, check product/view switching, frame restart, desktop/narrow mode, screenshot zoom and keyboard scrolling, combined search/category filters, empty-result reset, and navigation to each product page. Check at a phone width as well as desktop, and keep external-site availability separate from local UI correctness.

## Deployment

The repository is configured for Vercel. Review a preview deployment before merging website changes into the production branch. API credentials belong in deployment configuration and must not be committed.

### LifeAtlas pitch preview

`/for-lifeatlas` serves an independent LifeAtlas homepage redesign through a Vercel Node function. It includes a welcome notice with Agree and proceed and a Decline link back to the portfolio. The page, slash alias, direct HTML and nested assets send `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet`; HTML repeats the directive. This public preview is absent from navigation, sitemap and `llms.txt`.

`content/lifeatlas/active/` contains the unchanged frozen Vite build, with base `/for-lifeatlas/`. These files are outside public static output, so direct asset requests cannot bypass the function. `active-manifest.json` allowlists their names and records their SHA256 hashes. Vercel's `includeFiles` bundles this private directory for `api/lifeatlas.ts`; the portfolio application imports none of its UI or dependencies.

`release.json` contains one fixed UTC `activatedAt` timestamp for the release. All visitors share the seven-day interval starting at that instant; later redeployments retain it. Missing, invalid or future activation is closed. After the deadline, page aliases return the self-contained `expired.html` with HTTP 410 and active assets return 410 without their content. Browser, CDN and Vercel-CDN caching are disabled on every function response. URL arguments, browser dates, cookies, range requests and conditional requests cannot extend the window. No scheduled reactivation is configured.

The function adds a nonvisual lifecycle guard to served active HTML. `/api/lifeatlas?status=1` reports server availability; focus, visibility and periodic checks return already-open tabs to the expired page. Three consecutive status errors use `/for-lifeatlas/expired`, a fixed 410 document without the guard, to avoid reload loops. The stored active HTML and other assets remain byte-identical to the approved build. The contact-owner action points to `https://www.shubham.cv/#contact`.

For updates, replace the complete approved active build and manifest together, supply the self-contained expired HTML, and deliberately set the release timestamp once. Run `npm test` and `npm run build`; verify aliases, nested assets, status/API access, cache/indexing headers, and active/expired boundary behavior. Use `vercel dev` for local function routing; Vite alone does not serve this private prefix. Preserve unrelated routes and verify the public deployment after release.

## Sixty: unlisted problem library

`/sixty` contains 200 free LeetCode problems in 20 topic groups. Groups progress from substantive foundations through core structures to advanced DP, graph algorithms and range queries. Questions within each group lead into harder variants. Topic pages use `#group/<topic>`; the complete list uses `#problems`. The interface contains problem titles, official difficulty ratings, direct LeetCode links, search and solved checkboxes. It has no calendar, daily lessons, interview track or timetable.

`src/sixty/problems.json` is the curated collection. `docs/sixty/leetcode-metadata.json` records the official titles, slugs, difficulty and free availability verified on 2026-12-08. `scripts/build-sixty.mjs` validates 200 unique questions against that metadata and generates the ignored `public/sixty.html` before development and production builds. It reuses the portfolio colors and font links without importing its analytics. A static list remains available without JavaScript.

Progress uses the `sixty-problems-v1` localStorage key, with solve status keyed by question slug. Retained LeetCode solve credits migrate from the previous `sixty-java-dsa-v2` record by URL. The original record, including its notes and retired assignments, is left intact. Each change merges with the latest record so separate tabs preserve one another's checks. Progress and theme preferences stay in the current browser and origin; no account or backend is involved.

Old `#day/<number>/<tab>` bookmarks redirect to a matching topic using a compact compatibility map. Other retired views open the complete collection. No old lessons or scheduled tracks are embedded. Previous research downloads and the topic PDF retain their direct asset URLs.

The page remains directly accessible, absent from portfolio navigation and the sitemap. `/sixty`, `/sixty/`, `/sixty.html` and the asset subtree retain `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet`; the HTML repeats the directive. This is indexing guidance, not access control. Vite and Vercel map the page before the SPA fallback.

```sh
npm run test:sixty
npm test
npm run build
```


## Thermal turbine inspection

`/thermal/` is a separate interactive GT–01 demonstration. Its rotatable reconstruction supports cutaway, component separation, curved thermal inspection and part focus/isolation. A normalized frame drives EGT diagnostics, three incident timelines, maintenance estimates, modeled human heat exposure and a local printable inspection packet. Imported CSV/JSON data stays in the browser; no physical machinery is controlled. Model coefficients, sample maintenance records and safety limitations are labeled in the UI.

`content/thermal/` holds the source and a separate locked Three.js/GSAP/Zod/esbuild package. `scripts/build-thermal.mjs` installs that isolated package when absent, rebuilds its standalone bundle and copies only the 21 runtime files to `public/thermal/`, with SHA256 hashes in `manifest.json`. The portfolio prebuild runs this alongside the existing Sixty build. The Vercel prefix routes precede the SPA fallback; existing functions and portfolio routes remain unchanged.

```sh
npm run thermal:build
npm run test:thermal
npm test
npm run build
```
