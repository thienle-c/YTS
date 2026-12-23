#!/usr/bin/env bash
# Creates a new short project:  bash tools/setup.sh <project_dir>
# Needs: node >= 22.6 (type stripping), python3 + numpy, ffmpeg, git, Playwright Chromium (npx playwright install chromium if missing).
set -e
KIT="$(cd "$(dirname "$0")/.." && pwd)"; P="${1:?project dir}"
PIPE="$KIT/../../../pipeline"
V25="$KIT/../../../engine/v25"
engine="${2:-v1}"
quality="${3:-balanced}"
camera="${4:-cinematic}"
scene="${5:-sample}"
case "$scene:$engine" in sample:*|delivery:v25|dispatch:v2) ;; *) echo "Expected sample, dispatch (V2), delivery (V2.5)" >&2; exit 2;; esac
case "$camera" in cinematic|locked) ;; *) echo "Expected cinematic|locked" >&2; exit 2;; esac
case "$engine:$quality" in v25:preview|v25:balanced|v25:quality|v1:balanced|v2:balanced|v2:quality) ;; *) echo "Expected v1|v2|v25 and a supported quality" >&2; exit 2;; esac
if [ -e "$P/web-v2" ] || [ -e "$P/visual.json" ]; then echo "Use a new project" >&2; exit 1; fi
if [ -e "$P/finish.sh" ] || [ -e "$P/web/story.js" ] || [ -e "$P/finish_video.py" ]; then
  echo "Use a new project directory. Existing project: $P" >&2
  exit 1
fi
mkdir -p "$P/web/lib" "$P/work" "$P/stills" "$P/out"
cp "$KIT"/engine/*.js "$KIT"/engine/index.html "$P/web/"
cp "$KIT"/example/soldier/story.js "$P/web/story.js"        # starting point: rewrite for the new story
cp "$KIT"/example/soldier/audio.py "$P/audio.py"            # starting point: rewrite the cue table
for tool in finish.sh finish_video.py pycaps_frames.py video_qa.py captions.py mix.py render.mjs; do
  [ -f "$PIPE/$tool" ] || { echo "Missing kit/tools/$tool" >&2; exit 1; }
done
cp "$PIPE"/*.mjs "$PIPE"/*.py "$PIPE/finish.sh" "$P/"
# three.js r160 (module build). Use vendored copy first, then npm, then sparse git clone.
if [ ! -f "$P/web/lib/three.module.js" ]; then
  if [ -f "$KIT/vendor/three.module.js" ]; then
    cp "$KIT/vendor/three.module.js" "$P/web/lib/three.module.js"
  else
    ( cd /tmp && rm -rf _three && mkdir _three && cd _three && npm pack three@0.160.0 >/dev/null 2>&1 && tar xzf three-0.160.0.tgz && cp package/build/three.module.js "$P/web/lib/" ) \
    || ( cd /tmp && rm -rf _t3 && git clone -q --depth 1 --filter=blob:none --sparse --branch r160 https://github.com/mrdoob/three.js _t3 && cd _t3 && git sparse-checkout set build && cp build/three.module.js "$P/web/lib/" )
  fi
fi
# toon base: the Pen / head / face library from mromidev/claude-animated-shorts, types stripped
if [ ! -f "$KIT/vendor/toon.ts" ]; then mkdir -p "$KIT/vendor"; git clone -q --depth 1 https://github.com/mromidev/claude-animated-shorts /tmp/_cas && cp /tmp/_cas/templates/bridge/toon.ts "$KIT/vendor/toon.ts"; fi
node -e "const m=require('node:module'),fs=require('fs');fs.writeFileSync(process.argv[2],m.stripTypeScriptTypes(fs.readFileSync(process.argv[1],'utf8'),{mode:'transform'}))" "$KIT/vendor/toon.ts" "$P/web/toonbase.js"
cat "$P/web/toonbase.js" "$P/web/roman.js" > "$P/web/toon.js"
# Avoid dangling global symlinks on Windows. Reuse installed Playwright.
if ! (cd "$P" && node -e "try{require.resolve('playwright')}catch{require.resolve('playwright-core')}") 2>/dev/null; then
  npm install --prefix "$P" --prefer-offline --no-audit --no-fund --no-save playwright-core@1.66.1
fi
if [ "$engine" = v2 ]; then
  cp -R "$P/web" "$P/web-v2"
  cp -R "$KIT/v2/engine-v2" "$P/web-v2/"
  cp "$KIT"/v2/scene/*.js "$P/web-v2/"
  if [ "$scene" = dispatch ]; then
    cp "$KIT"/example/dispatch/*.js "$P/web-v2/"
  fi
  printf '{"visualEngine":"v2","quality":"%s","camera":"%s"}\n' "$quality" "$camera" > "$P/visual.json"
fi
if [ "$engine" = v25 ]; then
  mkdir -p "$P/web-v25" "$P/tools"
  cp -R "$V25/explainer" "$P/web-v25/"
  cp "$V25"/*.mjs "$P/web-v25/"
  cp "$KIT/v2/engine-v2/rig/grasp.mjs" "$P/web-v25/"
  cp "$V25"/runner/* "$P/tools/"
  cp "$V25/runner/render25.mjs" "$P/"
  npm install --prefix "$P" --prefer-offline --no-audit --no-fund --no-save playwright-core@1.66.1 three@0.160.0
  printf '{"visualEngine":"v25","quality":"%s","camera":"%s","fps":60}\n' "$quality" "$camera" > "$P/visual.json"
  echo "V2.5: use render25.mjs and a new run ID"
  exit 0
fi
echo "ready: $P   (after editing cast code run: cat web/toonbase.js web/roman.js > web/toon.js)"
