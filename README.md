# PAMRA Unified Market Intelligence Platform — Demo

A proposal + working prototype for unifying the three PAMRA systems (MCMIS, AMIS, Mandi App) into a single platform with a four-layer data authenticity engine.

## What's here

- **PROPOSAL.md** — full solution proposal (architecture, authenticity engine design, integration phases, tech stack).
- **Working prototype** — Node.js + WebSocket dashboard simulating live records from all three sources, with the engine catching tampered entries in real time.

## Run the demo

```bash
cd /Users/mlkhdr11/projects/pamra
npm install
npm start
```

Open http://localhost:3000

The simulator emits ~1 batch every 1.5s. ~25% of batches contain an intentionally-bad record (price manipulation, ghost arrival, geofence violation, statistical outlier, cross-source mismatch, or absent-staff entry). Click any record in the live feed to see the audit drawer with the engine's per-layer verdicts and the ground-truth tamper label.

## Architecture (prototype)

```
simulator.js  →  authenticityEngine.js  →  WebSocket  →  dashboard
  (MCMIS,        ├ crossSourceValidator
   AMIS,         ├ statisticalAnomaly
   MANDI_APP)    ├ geoStaffVerifier
                 └ fraudScorer (ML-style)
```

## Key files

- `server.js` — Express + WebSocket entry point
- `src/data/simulator.js` — generates records from 3 sources, injects tampering patterns
- `src/engine/authenticityEngine.js` — orchestrates the 4 layers
- `src/engine/crossSourceValidator.js` — Layer 1
- `src/engine/statisticalAnomaly.js` — Layer 2
- `src/engine/geoStaffVerifier.js` — Layer 3
- `src/engine/fraudScorer.js` — Layer 4
- `public/index.html` + `public/app.js` — dashboard

## Disposition logic

```
any layer fails       → QUARANTINED  (withheld from analytics)
fraud_score > 0.70    → QUARANTINED
any layer warns, OR
fraud_score > 0.40    → SUSPECT      (flagged but published)
otherwise             → CLEAN        (published normally)
```
