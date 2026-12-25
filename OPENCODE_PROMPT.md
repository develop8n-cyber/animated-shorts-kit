# OpenCode prompt — render the football-curving short locally

Copy everything inside the code block below and paste it into OpenCode, opened in the project folder (`skill/code`). Attach the files listed in the second section if OpenCode asks for context.

```text
You are working in a Remotion project at ./skill/code (Animated Shorts Kit).
Goal: render the final Full HD videos locally for the story `05_football_curve`
("The Ball That Missed the Goal—and Scored", vertical 9:16, 1080x1920, 30 fps).

STRICT CONSTRAINTS — do not violate:
1. Do NOT download any new assets. Only these 8 approved Poly Haven assets may be used,
   already present in assets/polyhaven/: textures grass_ground, sparse_grass,
   oak_wood_planks; models football, grass_bermuda_01, grass_medium_02,
   painted_wooden_bench, wooden_crate_01. The file src/engine/look/ph.tsx must list
   only these — do not add others.
2. Do NOT change the narration script, storyboard, or story code logic unless a render
   error forces a minimal fix. Report any fix you make.
3. Timing in src/videos/05_football_curve/timeline.ts is PROVISIONAL (estimated word
   timings) until the user picks a voice take. Do not regenerate timings unless I tell
   you "Flat" or "Performed".
4. Do NOT commit node_modules (901 MB) or out/ to git. public/polyhaven is a symlink
   to ../assets/polyhaven — on Windows recreate it or copy the folder contents.

DO THESE STEPS IN ORDER:
1. Confirm Node.js LTS is installed (`node --version`). If missing, tell me to install
   it from https://nodejs.org and stop.
2. On Windows PowerShell, if npm fails with "running scripts is disabled", run once:
   Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned  (press Y)
   — or use npm.cmd / npx.cmd instead.
3. cd into skill/code and run: npm install
4. Run the story gates:
   npx tsx --tsconfig src/videos/05_football_curve/tsconfig.json src/engine/check/gates.ts
   Expected: "GATES: PASS hard=0". Soft EDGE warnings are OK. If hard failures > 0,
   stop and show me the full output — do not edit code to force a pass without asking.
5. Render BOTH lighting tiers at Full HD (Video composition = 1080x1920):
   VIDEO=05_football_curve REMOTION_LOOK=lite npx remotion render src/index.ts Video out/05_football_curve_lite_full.mp4 --codec h264 --concurrency=2 --timeout=300000
   VIDEO=05_football_curve REMOTION_LOOK=full npx remotion render src/index.ts Video out/05_football_curve_full_full.mp4 --codec h264 --concurrency=2 --timeout=300000
   On Windows PowerShell set env vars first:
   $env:VIDEO="05_football_curve"; $env:REMOTION_LOOK="lite"   (then "full")
   The --timeout=300000 flag is REQUIRED — without it Remotion times out at 30s while
   the Poly Haven assets load. Alternatively run .\render.ps1 (Windows) or
   ./render.command (Mac): pick 05_football_curve, LIGHT 3) Both, SIZE 2) Full HD.
6. Verify outputs exist in out/, report file sizes + duration (ffprobe if available),
   and play-check the first 5 seconds of each. Report success/failure per tier.
7. If any step fails, paste the exact error, state the cause, and give the single
   smallest fix — do not guess or silently retry with different settings.

When done, summarise: files produced, sizes, durations, gate result, and any fixes made.
```

---

## Files to attach / give OpenCode

OpenCode should run **inside the `skill/code` folder** — give it the whole folder, not individual uploads, whenever possible. If your OpenCode setup needs explicit attachments, attach these (everything except `node_modules/` and `out/`):

**Must attach (project will not render without these):**
- `package.json` + `package-lock.json` — dependencies (Remotion 4.0.545, Three.js, React)
- `remotion.config.ts` — VIDEO / REMOTION_LOOK=lite|full switching
- `src/index.ts`, `src/Root.tsx` — compositions `Preview` (540×960) and `Video` (1080×1920)
- `src/engine/` (whole folder, ~3.5 MB) — camera, chars, chars_full, look, check/gates, core
- `src/videos/05_football_curve/` (whole folder) — `flight.ts`, `stage.ts`, `takes.ts`, `set.tsx`, `look.ts`, `solids.ts`, `timeline.ts`, `script.json`, `script_flat.json`, `tsconfig.json`
- `assets/polyhaven/` (~15 MB) — the 8 approved assets: `tex/` (grass_ground, sparse_grass, oak_wood_planks) + `models/` (football, grass_bermuda_01, grass_medium_02, painted_wooden_bench, wooden_crate_01)
- `public/05_football_curve/voice.wav` — performed narration (played via `AUDIO.voice` in set.tsx)
- `public/05_football_curve/ab_audition_flat_vs_performed.mp3` — only if discussing the voice choice
- `render.command` / `render.ps1` — one-click local renderers (already patched with `--timeout=300000`)
- `RENDER_LOCAL.md` — human instructions (also the source of the prompt above)

**Do NOT attach / upload:**
- `node_modules/` (~901 MB) — recreated by `npm install`
- `out/` (~9.5 MB) — render outputs and check stills (attach `out/check/still_*.png` only if you want visual feedback)

**Windows symlink note:** `public/polyhaven -> ../assets/polyhaven` is a Linux/Mac symlink. On Windows, recreate it as a junction (`mklink /J public\polyhaven assets\polyhaven`) or just copy the `assets/polyhaven` contents into `public/polyhaven/`.

---

## Can GitHub render it? Yes — GitHub Actions

GitHub runners (Linux, free tier) can run the exact same Remotion render. You upload the files above (never `node_modules/`), add the workflow below as `.github/workflows/render.yml`, then trigger it from the **Actions** tab → the finished MP4s are downloadable as workflow artifacts.

Caveats:
- A full 57s Full HD render takes a while on a free runner and may approach job time/memory limits — render **Preview (540×960) first** to compare Lite vs Full, then Full HD once timing is locked.
- The `public/polyhaven` symlink must survive the upload: on github.com, upload `assets/polyhaven` and let the workflow recreate the link (the workflow below does this).
- Artifacts expire (default 90 days on public repos) — download your MP4 promptly.
- Timing is still provisional until you pick Flat/Performed, so a GitHub render now is a rehearsal, not the final upload file.

```yaml
name: Render football curve
on:
  workflow_dispatch:
    inputs:
      look:
        type: choice
        options: [lite, full, both]
        default: both
      size:
        type: choice
        options: [preview, full]
        default: preview
jobs:
  render:
    runs-on: ubuntu-latest
    timeout-minutes: 120
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: {node-version: 20, cache: npm}
      - run: npm ci
      - name: Link Poly Haven assets
        run: |
          mkdir -p public
          ln -sfn "$PWD/assets/polyhaven" public/polyhaven
      - name: Gates
        run: npx tsx --tsconfig src/videos/05_football_curve/tsconfig.json src/engine/check/gates.ts
      - name: Render
        env:
          VIDEO: 05_football_curve
        run: |
          LOOKS="${{ inputs.look }}"; [ "$LOOKS" = "both" ] && LOOKS="lite full"
          if [ "${{ inputs.size }}" = "full" ]; then COMP=Video; SUF=full; else COMP=Preview; SUF=preview; fi
          for L in $LOOKS; do
            REMOTION_LOOK=$L npx remotion render src/index.ts $COMP out/05_football_curve_${L}_${SUF}.mp4 --codec h264 --concurrency=2 --timeout=300000
          done
      - uses: actions/upload-artifact@v4
        with:
          name: football-curve-${{ inputs.size }}-${{ inputs.look }}
          path: out/*.mp4
          retention-days: 7
```

Repo layout for GitHub: put the contents of `skill/code` at the repo root (so `package.json` is at the root), or adjust the workflow `working-directory`. Add a `.gitignore` with `node_modules/` and `out/` before the first push.
