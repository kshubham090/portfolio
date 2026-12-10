# Thermal — Machine intelligence

An interactive gas-turbine inspection front end. Open `turbine-thermal-lab.html` for the self-contained offline version, or serve this folder with `python3 -m http.server 8765 --bind 127.0.0.1` and open http://127.0.0.1:8765/.

The machine, five component images, and anatomical avatar are the original images generated through the user's personal Gemini Plus session with Nano Banana 3. The reference view preserves the original Gemini machine RGB. Azure Sunburst supplied a registered alpha matte; only transparency was changed, including the background gaps inside the frame. The studio background is removed with alpha masks so the machine sits in a blurred Three.js factory hall. The Factory skill supplies the hall equipment, racks, people, and vehicles.

Hovering reveals heat that spreads along connected surface pixels and stops at background gaps and background openings. Original image luminance retains the visible metal and anatomical curvature. Only a small point marks the cursor; there are no circular hover outlines. Click to pin a machine reading; Escape releases it. Keys 1–5 select the flow-path components.

The **3D machine** view uses solid reconstructed geometry with rotatable camera controls, external casings, shaft sections, instanced blade rows and flange fasteners, combustor cans, pipework, and supports. **Separate parts** separates assemblies, casing sections, blades, flange hardware, and pipework; **Cutaway** and camera controls expose the assemblies in the same factory view. A continuous surface shader uses the same temperature grid across real geometry. Hover heat fades around the inspected surface rather than coloring an entire mesh or blade row; full heatmap shows available surface values. **Detailed components** enumerates 254 modeled groups, with search, focus, and isolation. Repeated blades and bolts are instanced and are identified by the hover result. **Reference** preserves the source image; **Component** opens the original Gemini component photograph.

The 3D reconstruction is visibly less detailed than the source image and is not an exact OEM model. Hidden geometry, engineering dimensions, and a complete inventory cannot be recovered reliably from this single image. The 254 groups describe this reconstruction only. The official TRELLIS.2 image-to-model demo was also checked; its requested GPU duration exceeds the anonymous tier, so no generated GLB was incorporated.

## Run controls

**Start machine** drives a generic single-shaft demonstration. Requested operating load controls a nominal 3,600 rpm point; spool inertia responds with a 2.8 second first-order lag and temperature responds with a 7 second lag. Stop coasts with a 3.2 second lag and cools with a 22 second lag. Rotor motion is displayed at 1:60 speed, with cutaway flow streaks along the gas path. These are illustrative dynamics, not measured parameters of the pictured machine. Reduced motion suppresses continuous rotor movement. The same evolving thermal load drives machine color, temperature readouts, body exposure, and exported demo readings. Run/load/fault controls are disabled when recorded or sensor data is selected.

Tap or click to pin inspection. Body and component inspectors support arrow keys, Enter, and Escape; the body region names also select a region. The detailed inventory offers search, focus, isolation, and restore controls.

## Sensor integration

Open **Data source** to import a JSON snapshot or connect a WebSocket gateway. `sample-sensors.json` contains example data for testing the importer. The **Download format** button provides the same schema with a current timestamp. These example numbers are not measurements from a physical turbine.

```json
{
  "machineId": "GT-01",
  "timestamp": "2026-12-10T08:00:00Z",
  "units": "C",
  "readings": [
    {
      "sensorId": "TC-03",
      "component": "combustor",
      "surface": 185,
      "internal": 1120,
      "quality": "good",
      "x": 0.5,
      "y": 0.45
    }
  ]
}
```

Components are `intake`, `compressor`, `combustor`, `turbine`, and `exhaust`. Each channel needs a unique sensor ID and at least one of `surface` or `internal`. Units are Celsius. Optional x/y coordinates must be supplied together and describe positions on the component's normalized visible surface. Multiple good sensors on a component are interpolated by inverse distance; one sensor provides that sensor's value across the component. Missing, uncertain, and bad channels are unavailable rather than estimated from demo data.

Imported snapshots remain explicitly **Recorded**. A WebSocket feed accepts monotonically newer frames and becomes **Stale** after 15 seconds without a current update. A stale feed suppresses current temperatures and modeled exposure. Connection failures retry with capped backoff. Invalid JSON, mismatched machine IDs, duplicate sensor IDs, invalid temperatures, and unsupported units are rejected without replacing the last validated frame. No gateway connection is opened until its Connect button is used. Gateway credentials and access control belong on the user's authenticated gateway, not in the static page.

The component inspector includes editable warning and critical limits. The defaults are examples; replace them with equipment specifications. Limits persist locally in the browser. Alert comparisons use the external surface reading even when internal-process temperature is selected. Exports preserve the data source, sensor frame, timestamp, units, and modeled-exposure provenance.

## Deployment boundary

This implementation is a sensor-ready visualization front end. It has not been commissioned against a physical machine. Operational deployment needs the actual equipment geometry or registered thermal-camera imagery, verified sensor mapping and calibration, OEM alarm limits, an authenticated gateway, and site acceptance testing. Interpolated surface colors are visualization, not a calibrated thermal-camera measurement. Body exposure is a modeled relative index, never measured human temperature or a safety limit.

Demo mode uses a clearly labeled synthetic thermal field, load slider, and localized combustor fault. Demo controls are disabled while sensor or recorded data is selected. The temperature history shows a labeled demo load ramp, received stream history, or a recorded-snapshot empty state as appropriate.

## Build and verification

Run `npm install`, `npm run build`, and `npm test` inside this folder. Three.js, GSAP, and Zod are bundled locally; viewing the finished page requires no CDN. Run `python3 build-standalone.py` after a build to regenerate the offline HTML.

Behavior tests cover sensor validation, bad/missing channels, ordering and stale streams, heat propagation barriers, the Factory integration dependency, simulated temperature behavior, hit testing, exposure attenuation, and export provenance. The UI was checked in the browser for the factory render, machine/body heat, orbit interaction, same-view teardown, detailed component picking/isolation, recorded-data import, missing channels, and responsive widths.

## Sources and installed reel skills

The user's [Instagram carousel](https://www.instagram.com/p/Dgu7AnUHXxG/) and [reel](https://www.instagram.com/reel/DgswaiZB3As/) supplied the interaction direction. The reel's seven skill files were installed: [teardown](https://github.com/elvarofficial/teardown), [anatomy](https://github.com/wheresryan22/anatomy), [factory](https://github.com/AirsupHQ/factory-skill), [tinycharts](https://april-zhu.com/tinycharts), [seecode](https://github.com/Aryanutkarsh/SeeCode/tree/main/skills/seecode), [anima](https://github.com/Garinmckayl/anima), and [machine](https://github.com/AirsupHQ/machine-skill).

This refinement follows the installed Impeccable skill's Operate-mode and craft guidance. The [Reddit surface-heatmap discussion](https://www.reddit.com/r/threejs/comments/1kqgsxo/threejs_heatmap_solution_help/) recommends a separate surface layer or tagged object mapping; the implementation uses component-tagged surfaces. [Three.js Raycaster documentation](https://threejs.org/docs/#Raycaster) informed component picking and UV lookup. Factory skill code is MIT licensed; notices are in `lib/LICENSE-factory.txt` and `lib/LICENSE-three.txt`.


## GT–01 command-center upgrade (10 December 2026)

The workstation now combines the rotatable reconstruction with a 16-sector annular EGT plot, upstream anomaly scores, illustrative RUL intervals against a configurable outage, seeded fault/borescope records, and a human heat/LOTO review tab. A synchronized timeline replays fuel-nozzle imbalance, a 46°C / 105% load surge, and emergency-trip soak-back cooling. All panels and mesh heat use the selected normalized telemetry frame.

Use Start machine for manual dynamics, then adjust load, ambient and cooling. Use the bottom incident menu and timeline to replay a preset; anomaly markers focus the affected assembly and partially separate it. Polar sectors clock the camera. Search the inventory to focus/isolate reconstructed blade rows, pipes, casings and fasteners. Reference and Component retain the original Gemini artwork.

Import CSV accepts up to 8 MB, 20,000 records and 100 columns. The mapping dialog recognizes canonical and common sensor headers and allows manual correction. Blank channels remain unavailable. Timestamps must parse and be unique; temperatures, load and vibration must be within the import bounds. The downloadable sample contains 73 timestamped frames and all 33 channels. A JSON array of validated legacy sensor frames also loads as a history; an individual frame remains a recorded snapshot. Imported records stay in this browser.

Export packet captures the current 3D canvas, timestamped telemetry, EGT diagnosis, anomaly scores, maintenance estimate and physical LOTO checklist. Print / Save PDF opens the browser print flow; Download report HTML creates a self-contained report with the snapshot.

Model limitations are visible in the rail and report: geometry reconstructs visible features, not hidden CAD or exact dimensions; RUL coefficients and process-to-metal ratio are illustrative, with assumed uncertainty; WBGT assumes indoor exposure, 50% RH, moderate work and a simplified radiant view factor; approach radius uses an illustrative 150 W/m² target; cooling requires a known coefficient and a stopped machine. No actual trip is suppressed, no CMMS is connected, and no estimate grants equipment access or proves regulatory compliance.

New behavior tests cover isolated/coherent EGT patterns, missing channels, Newton cooling boundaries, radiation/distance coupling, RUL stress response, deterministic incident interpolation, quoted CSV, bounds, unique timestamps and complete sample mappings. The full app suite currently has 36 passing tests. Runtime browser verification and both design review passes are recorded in review-report.md.


The maintenance estimate integrates creep rate over elapsed hours with trapezoidal integration, starting from a labeled assumed damage baseline. Incident/historian damage tracks are precomputed so backward and forward scrubbing returns the same result. Missing thermal/vibration intervals contribute no invented stress time. In manual/live mode damage accumulates from complete session samples; earlier service history remains unknown. Detailed part selection now identifies a specific blade row, fuel nozzle, combustor can, casing or journal bearing in the seeded maintenance log. The model includes 16 reconstructed cans/nozzles for the 16-sector demonstration. A selected can/nozzle pulses briefly, then settles; reduced motion uses a static highlight. Mobile places Start machine and EGT/efficiency summary before the machine, with an in-flow timeline below the assembly controls.
