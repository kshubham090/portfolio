# LifeAtlas independent pitch

The homepage opens the personal workspace at `portal/today`. The five hub routes also support direct navigation. The homepage and every hub share the existing welcome notice, private asset handler and January 5 preview deadline.

From this directory, run `npm ci` and `npm run dev`. To update the hosted files, run `npm run package-preview`, then run `npm test` from the portfolio root. Packaging builds with the hosted base, copies the approved file set and regenerates its hashes. The portfolio build serves those files from its private content directory.

The sample and fresh profiles use separate browser IndexedDB records. Demo uploads, reviewed values, workouts, local messages and permissions survive reloads. The records hub runs PDF text extraction and English OCR locally. It reads up to 40 PDF pages and OCRs up to six scanned pages per file. The original remains available for review and manual correction. The optional language and OCR assets load only when needed.

Wearable sync, practitioners, invitation and notification flows are demonstrations. The schedule builder generates a local periodized plan. EON uses profile-specific local responses or an already available browser language model. This pitch has no official LifeAtlas sign-in, live provider credentials or clinical messaging backend.

The footer uses the user-supplied meadow-train illustration, compressed as WebP. The world map is derived from public-domain Natural Earth 1:110m land geometry. Vendor software notices are in `public/assets/third-party-notices.txt`.
