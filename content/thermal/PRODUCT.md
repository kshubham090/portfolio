# Thermal — GT–01 inspection

Purpose: an interactive demonstration of a gas-turbine diagnostic workstation, hosted as a page on shubham.cv. Operators inspect surface/internal temperatures, localize EGT imbalance, replay incidents, review maintenance estimates and modeled human exposure, and export a local inspection packet.

Primary experience: immediate rotatable turbine in a blurred factory, with semantic thermal color on curved surfaces. The user explicitly requested dark styling, detailed visible reconstruction from their Gemini reference, component separation, run/stop behavior and no circular hover cursor. Hidden CAD geometry and exact engineering dimensions are unavailable; this is a reconstruction of visible features. Original Gemini artwork remains available in Reference and Component views.

The supplied upgrade brief pins a 56px command ribbon, 62% 3D / 38% diagnostics rail (max 480px), three rail tabs, and 76px synchronized incident scrubber. Palette: #0B0E11 canvas, #12161D panels, #232A35 dividers; slate machine/chrome; emerald nominal, amber suspect, crimson critical and cyan baseline.

Data: manual simulation, three synthetic incident trajectories, imported CSV/JSON histories, recorded sensor snapshots and WebSocket frames share normalized telemetry. Missing, bad and stale channels stay unavailable. Real plant sensors/CMMS are not connected.

Predictive and safety models: RUL uses illustrative creep coefficients and a process-to-metal proxy with assumed uncertainty. WBGT uses a simplified indoor radiant model at 50% RH, moderate work and estimated view factor. Cooling follows Newton cooling with a supplied coefficient. None of these authorizes physical entry or certifies a compliance standard.

Primary actions: start/stop, load/ambient/cooling, drag orbit, cutaway depth, separate components, find/focus/isolate parts, polar sector selection, timeline/playback/marker lookup, historian mapping, inspection packet print/download.

Acceptance: preserve old working inspection features; all three incidents synchronize machine/polar/diagnostics/body; sample CSV automatically maps all 33 fields; keyboard controls work; mobile has no horizontal document overflow; both reviews cover the supplied 100 avoidance points. Deployment adds /thermal/ without changing portfolio routes.
