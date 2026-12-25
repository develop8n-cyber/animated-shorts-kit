# The Ball That Missed the Goal—and Scored — local render

Vertical 9:16 short (1080x1920 full, 540x960 preview) built with the Animated Shorts Kit
(TypeScript + Three.js + React Three Fiber + Remotion). Story code: `src/videos/05_football_curve/`.

## 1. Install (once)
- Node.js LTS from https://nodejs.org
- Python 3.10+ (only needed to re-record the voice; a finished voice file is included)
- In this folder: `npm install`


### Windows: "running scripts is disabled" error
If PowerShell says `File ...npm.ps1 cannot be loaded because running scripts is disabled on this system`, run this once (CurrentUser scope only — no admin needed), then press `Y` / Enter:

```
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

Also make sure you are inside the project folder (the one containing `package.json` and `render.ps1`) before running `npm install` — not in `C:\Users\<you>`. Quick alternative without changing policy: use `npm.cmd install` and `npx.cmd ...` instead of `npm` / `npx`.

## 2. Checks (run before every render)
```
npx tsx --tsconfig src/videos/05_football_curve/tsconfig.json src/engine/check/gates.ts
```
Expect `GATES: PASS hard=0`. Soft `EDGE` warnings (a face briefly touching the frame edge in question/reveal) are known and harmless — they do not block a render.

## 3. Render — both lighting tiers (as approved)
Lite = soft premium light. Full = Lite + face shading + brush line weight.
```
# Preview size (540x960, fast) — compare the two tiers here first
VIDEO=05_football_curve REMOTION_LOOK=lite npx remotion render src/index.ts Preview out/05_football_curve_lite_preview.mp4 --codec h264 --concurrency=2 --timeout=300000
VIDEO=05_football_curve REMOTION_LOOK=full npx remotion render src/index.ts Preview out/05_football_curve_full_preview.mp4 --codec h264 --concurrency=2 --timeout=300000

# Full HD (1080x1920) — final upload files
VIDEO=05_football_curve REMOTION_LOOK=lite npx remotion render src/index.ts Video out/05_football_curve_lite_full.mp4 --codec h264 --concurrency=2 --timeout=300000
VIDEO=05_football_curve REMOTION_LOOK=full npx remotion render src/index.ts Video out/05_football_curve_full_full.mp4 --codec h264 --concurrency=2 --timeout=300000
```
Note: `--timeout=300000` is needed — the Poly Haven assets take longer than Remotion's default 30s load timeout to appear on first render.

On Mac you can also double-click `render.command`, pick `05_football_curve`, then choose
LIGHT `3) Both` and SIZE `1) Preview` (fast) or `2) Full HD`.

## 4. Voice (already recorded, awaiting your A/B verdict)
`public/05_football_curve/voice.wav` is the delivered-performance take (af_heart narrator,
am_puck keeper lines). The set plays it automatically (`AUDIO.voice` in set.tsx).
To re-record after picking a take: see `src/videos/05_football_curve/script.json`, then
`tools/voice.py` + `tools/words.py` + `src/engine/tools/timeline.py`, and replace
`src/videos/05_football_curve/timeline.ts` with the generated timings.

## Notes
- Approved Poly Haven assets only (grass textures, football, grass tufts, bench, crates)
  live in `assets/polyhaven/` and are served via the `public/polyhaven` symlink.
- Timing in `timeline.ts` is provisional until the voice A/B verdict; shot beats were
  hand-synced to the narration words, so kick/reaction moments will shift slightly
  once final word timings land. Re-run the gates after regenerating it.
