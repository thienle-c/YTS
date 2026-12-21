---
name: cartoon-audio-short
description: Make a vertical animated cartoon short. Offers 10 ideas, writes the script, then turns the user's voiceover into a finished MP4 with music and SFX at half the voice level. Use for any cartoon short or animated story video request.
---

# Cartoon short: idea → script → voiceover → finished MP4

The look: flat 2D bean-head cartoon characters (canvas-drawn "cards" with plum outlines) in a colourful 3D world with black ink outlines, painted textures, depth-of-field and gliding cameras. The output is 1080x1920, 30 fps, exactly as long as the voiceover. The user's voice is unchanged. The music bed and SFX are synthesized and sit at **50 % of the voice level**. Proven on "The Soldier Who Never Left" (19.7 s, 8 shots).

## Rules
- Stories, characters and shots are always original. Never recreate another creator's video shot for shot. Offer an original take on the same idea instead.
- No real, named living people as characters, and no brand mascots or logos.
- Captions are on by default for YouTube Shorts unless declined. Use the episode-aware finish command in §4.8. Default to PyCaps for episode 5 and episodes 7 onward. Keep classic ASS for episodes 1–4 and 6. Never re-export completed episodes without a request. Keep diegetic lettering legible and unmirrored.
- Never edit or re-time the voice. The picture is timed to it, and every visual reaction lands 0-3 frames before its word.
- **Audio levels:** the music bed sits at 50 % of the voice level (−6 dB, gated RMS). SFX sit at 50 % or slightly less, with peaks capped so no hit pokes out over the narration. Always mix with `mix.py`, never by hand. Use no ducking or compression that would change this ratio; only one linear gain plus a peak limiter goes on the whole mix.
- Keep the user informed with a task list. Send a stills contact sheet before the long render.

## Stage 0: Fact-Check & Safety Gate
Apply this gate separately to every episode, including supplied or previously approved scripts. Collect missing inputs in Stages 1–3. Before requesting approval of `script.txt`, create the project’s `work/FACT_CHECK.md` (UTF-8) and complete all checks below. No ElevenLabs calls during research or review.

### Historical evidence
Use one row per event, causal claim, date or year, proper name, number and historical symbol in the narration or planned visuals. Include the hook, twist, signs and props. Use this exact header.

| Chi tiết trong script | Mức độ xác thực | Nguồn sử liệu chính thống | Ghi chú chỉnh sửa (nếu có) |
|---|---|---|---|

Read the sources and link directly to the supporting passage, record or catalogue entry. Identify the institution, title and page or object ID where available. Prefer primary records, public archives, museums and scholarly histories. Mark each row verified, supported estimate, disputed or unverified. Record the original claim and its correction or removal. Never invent citations.

Exclude unverified anecdotes, rumours and disputed claims, even when presented as legends. Never inflate numbers or invent precision. Use an exact figure only when supported. Otherwise use a documented range or a supported approximation such as “hundreds” or “thousands”. Omit the number if even the scale is uncertain. Recheck the corrected narration and visuals against the table.

### Period visuals
Before approval and before writing `cast.js` or any equivalent character or world code, document the period, location and unit for each design in `work/FACT_CHECK.md`. Cite dated visual references for flag colours and order (top to bottom, left to right with the hoist identified), emblem orientation, insignia shape and placement, rank, uniform colours, clothing and headgear. Omit unsupported features. Check the rendered stills for mirrored symbols and anachronisms.

### Rights and platform safety
Record each decision, evidence link and review date in `work/FACT_CHECK.md`.
- **Public Domain** — Verify the basis for freely retelling the historical facts in original wording. Check rights separately for each reused text, image, flag design, recording or other asset in the intended jurisdiction. Document public-domain evidence or applicable permission and attribution terms. Never infer asset clearance from the age of an event.
- **People and subject matter** — Confirm that no living individual is involved, named or depicted and that the episode avoids sensitive contemporary political or religious topics.
- **YouTube and Facebook** — Check the current official YouTube Community Guidelines and Meta Community Standards for Facebook, including copyright, violence, hate symbols and historical context. Record a separate finding for each platform and required edits.

Mark Stage 0 **BLOCKED** if any retained detail lacks evidence or any safety or rights check is unresolved. Remove or correct the issue and verify again. Mark **PASS** only when the final script and planned visuals satisfy all checks. Only then present both files for HARD GATE 1.

## Stage 1: Intake
If audio is attached, use the supplied script or transcribe the recording locally. Check the actual narration through Stage 0 and HARD GATE 1. Resolve any mismatch with the approved text before production.
Otherwise ask one AskUserQuestion (or plain text if that tool is missing): **"Where are you starting from?"**
- **Voiceover ready**: request the recording and any matching script, then follow the attached-audio route above.
- **I have a script, need the voiceover**: use the supplied draft in Stage 3 and complete Stage 0 before requesting joint approval.
- **Need video ideas and a script**: go to Stage 2.
Also ask the target length if they haven't said. The default is **35–45 s (~130–150 words, 12–15 shots)** so the story has 1–2 extra comedic beats before the plot twist.

## Stage 2: 10 video ideas
Give exactly 10 ideas in one reply, numbered, and ask the user to reply with a number (or "more"). Each idea gets:
- **Title** (5-8 words, curiosity-driven, e.g. "The Soldier Who Never Left").
- **Hook line**: the first spoken sentence, a paradox stated as fact ("A man sold the Eiffel Tower. Twice.").
- **The twist** in one line (the ironic payoff that ends the video).
- **Why it animates well**: the 2-3 big visual moments (a collapse, a reveal, a chase).
- **Evidence**: identify the historical source supporting the premise.

What makes an idea "perfect" for this format:
- One surprising story with a physical cause and effect you can show.
- A clear everyman character, stakes that escalate, and a twist in the last line.
- A setting that can be built from simple 3D shapes plus cartoon cards (towns, bridges, ships, castles, deserts, labs, palaces).
- Mix the 10 across eras and themes: ancient, medieval, 1800s, modern, science, animals, inventions, disasters, weird laws, lucky accidents.
- Verify the premise and twist against authoritative sources before offering each idea. Exclude unsupported stories.
- No real living people as the butt of a joke, nothing graphic and nothing political.

## Stage 3: Script (after they pick)
Write the narration only (no stage directions in the spoken text), sized at **35–45 s (~130–150 words, 12–15 shots)** at ~3.7 words/s so the story builds 1–2 extra comedic beats before the plot twist. Formula:
1. **Hook** (sentence 1, no setup): the absurd fact.
2. **Setting** in 1-2 lines: when, where, who, a concrete detail.
3. **Escalation**, 2-4 beats. Use comic timing and stylized reactions without inventing historical details or exaggerating figures.
4. **Mystery or pivot**: "But when..." / "You see," introduces the real mechanism, often with an everyday analogy.
5. **Twist / payoff**: short, ironic, and the last words of the video (followed by +1.0 s visual/music outro pad).
Use plain spoken English (or Vietnamese when requested), contractions, sentences around 8-15 words, and numbers written as words. Never describe what the viewer already sees.

Save the narration alone to `script.txt` (UTF-8), complete Stage 0 and present:
- Both current files, `work/FACT_CHECK.md` and `script.txt`, with any corrections highlighted.
- The script in a copyable block, with the word count and estimated length.
- A one-paragraph visual plan (the 12–15 shots you'll animate).
- **Voice defaults (automated via ElevenLabs)**: `ELEVENLABS_MODEL_ID` defaults to `eleven_flash_v2_5` (fast, credit-saving, great Vietnamese support; override to `eleven_multilingual_v2` via `.env` or `--model`), `speed=1.12`, `stability=0.35`, `similarity_boost=0.80`, `style=0.35`, plus automatic **`+1.0 s` (30 frames) outro pad** after the final word.

> **HARD GATE 1 — Joint approval of `work/FACT_CHECK.md` and `script.txt`**
> **STOP** after presenting both files. Ask “Ngài có duyệt cả `work/FACT_CHECK.md` và `script.txt` của tập này không?” Wait for explicit approval of both current files for each episode. A direct “duyệt” or “OK” to this joint question is sufficient. Prior script-only approval, a supplied draft or silence cannot unlock this gate.
> **NEVER** run `tts_elevenlabs.py` or call any ElevenLabs API until Stage 0 is PASS and HARD GATE 1 has cleared. If either file changes or a new historical detail is introduced, repeat Stage 0 and obtain fresh joint approval before continuing.

If the user already has their own voiceover file, they may upload it instead (skipping TTS and falling back to `timing.py`).

## Stage 4: Build the video (only after HARD GATE 1)
For generated voice, run the following sequence after joint approval:
`tts_elevenlabs.py` → `work/phrases.json` → `work/PLAN.md` → render contact sheet (then pause for visual review before the long full render).
Ask only if the API key/voice ID is missing or timing cannot be resolved.

### 4.0 Get the kit
The code kit ships **inside this skill folder** at `kit/` (engine, tools, worked example, plus vendored three.js r160 and the `toon.ts` Pen library from github.com/mromidev/claude-animated-shorts, both MIT). Locate the folder with `find / -name SKILL.md -path "*cartoon-audio-short*" 2>/dev/null` and treat its `kit/` as read-only.

Then run `bash <skill>/kit/tools/setup.sh ~/shorts/<slug>` (on Windows, use Git Bash, or copy the folders manually with PowerShell). It copies the engine and tools (including `tts_elevenlabs.py`) into the project, installs the vendored `three.module.js`, strips the types from `toon.ts` with Node 22 `module.stripTypeScriptTypes`, and links Playwright. No network is needed. If the vendored files are missing, it falls back to npm or a git clone.
- Requirements: Node 22.6+, Python 3 with numpy + Pillow, ffmpeg, and Playwright with Chromium (`npm i -g playwright && npx playwright install chromium` if missing).
- If package registries are blocked, git over GitHub usually works. Never disable TLS or route around the proxy.
- Chromium GPU (Windows + RTX 3060): `render.mjs` now enables hardware WebGL by default (`--ignore-gpu-blocklist --enable-gpu-rasterization --use-angle=d3d11` on Windows). Set `CPU_WEBGL=1` only if you need the SwiftShader CPU fallback.

### 4.1 Voice & Timing
- From episode 8 onward, keep `tts_elevenlabs.py` as the primary voice after approval. For offline backup use Kokoro-82M `am_adam` in `E:\Videos\YTS\.venv-tts` with local weights under `tts-models/kokoro`. Qwen3 is retired. Future listening test only: compare light `afftdn` followed by a gentle `agate` against the untreated Adam voice at matched loudness. Check quiet syllables, sentence tails and pauses before enabling either filter.
- **Default automated route (ElevenLabs TTS only after Stage 0 PASS and HARD GATE 1):**
  Run `python tts_elevenlabs.py script.txt --out . --work work` (reads `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID`, and optional `ELEVENLABS_MODEL_ID` from `.env`; defaults: `model=eleven_flash_v2_5`, `speed=1.12`, `stability=0.35`, `similarity_boost=0.80`, `style=0.35`, `outro_pad=1.0`).
  It outputs `voice.mp3`, `words.json`, AND directly converts `words.json` → `work/phrases.json` (+ `work/words.json`). `phrases.json` automatically includes **`+1.0 s` (30 frames)** after the final word so the closing action + music tag finish cleanly without cutting off. Never print or commit `.env`.
- **Fallback route (user-supplied audio without `words.json`):**
  Run `python timing.py voice.mp3 script.txt --out work` (auto-uses `words.json` if present via `words_to_phrases`, otherwise uses whisper/faster-whisper, or silence-alignment DP with `script.txt`).
- Check `work/phrases.json`: pauses should fall at sentence ends. Total frames = `frames30` (`round((speech_duration + 1.0) × 30)`).

### 4.2 Shot plan (`work/PLAN.md` before code)
- Plan one visual lead per shot. Mark the stressed word and its target frame F = round(30 × word start in seconds). Land contact, reveal or reaction on F without shifting narration. Give supporting actors smaller moves and keep ambient details subtle.
- Build tension with shorter gaps between action beats (try 15–24 frames where narration allows). Preserve the existing cut rules and let the punchline breathe for 9–15 frames. Keep the camera drifting and the character breathing or blinking during the hold.
Make one row per shot (**12–15 shots** for a 35–45 s Short): frames, words, setting, light, camera move, characters/poses/expressions, effects and SFX cue.
- Frame 0 is already the hook image. The final shot extends through the `+1.0 s` (30-frame) outro pad to finish the payoff action cleanly.
- Usually one shot per phrase. Merge tiny phrases into the next shot.
- Illustrate every sentence literally. Props carry the jokes.
- Vary shot sizes: hook MCU → wide reveal → two-shot → insert close-up on the key object → reaction close-up → environment move for the payoff.
- **Emotional 3-tier lighting**: `day` (fresh daylight) → `golden` (warm orange sunset for escalation/drama) → `twist` (night-blue spotlight for mystery/plot twist). A time jump gets a 6-frame white flash.
- The twist line gets a sting (music stops, low hit, push-in with roll). The last shot's physical payoff lands on the final word and settles during the 1.0 s outro.

### 4.3 World (`web/main.js`)
Before implementing flags, costumes, insignia or characters in `cast.js`, `web/roman.js`, `web/story.js` or other files, check the approved period references in `work/FACT_CHECK.md`. Apply the same specifications to the world and cast.
Keep the engine sections: toon materials, ink contract, `add`/`tbox`, sky, lights, cards, render targets/post, `applyLight`, `drawActors`, `swapForNd`, `renderFrame`. Replace the example world between `// ---------- world ----------` and `// ---------- cards ----------`, plus the story parts of `worldState()`.
- Build from primitives with painted canvas textures (`paint.js`: planks, beams, rotten wood, stone, moss/ivy, grass, dirt, plaster, roof tiles, marble, banners, carved text). Write new painters in the same flat-with-dark-seams style.
- Use `tbox` for constant texel density, a 2-step toon gradient, and fog = horizon colour.
- **Post-processing & Atmosphere**: keep rich saturation (`sat: 1.12–1.15`), subtle 4-corner vignette (`vig: 0.26–0.30`), and ambient 3D particles (`W_.particles = 'dust'` or `'leaves'`).
- Background: hills (half-buried spheres), mountains (cones + snow caps), cypress/pine trees, distant houses, painted cloud billboards.
- Set pieces (collapses, falls, doors) are pivoted groups driven by 0..1 progress from `worldAt(f)`, with eased and staggered parts.
- Curved diegetic text uses planar UVs. Check it isn't mirrored.

### 4.4 Cast (`web/roman.js` → `web/toon.js`)
- `romanFront(p, outfitKey, opts)` draws on a 600x1000 design canvas with soles at y=975. The card is 2.25 m tall, so 1 unit = 0.00225 m.
- Add outfits to `OUTFITS` (tunic/cape/armor/helmet/hair/cap/beard/apron/dress/toga) and new headgear and props in the same style.
- Arm poses: hang, spear, point, up, wave, hip, belly, temple (+swirl), lift, reach (+lift), cheek, shield, cross, thumb.
- Expressions: the toon.ts FACE set plus snore, stubborn, squint. Extend FACE for more.
- **Climax & Crowd Rules**:
  - Climax/action shots MUST have strong body/arm motion (forward/backward run lean `tilt`, wide prop/weapon swings) + **2D comic FX cards** (`fxSpeedlines`, `fxExclaim` `!`/`?`, `fxSweat` flying droplets, `fxDust`).
  - Crowd scenes MUST render **25–35 characters/objects** staged across near/mid/far depth layers for genuine scale.
- Rebuild after edits with `cat web/toonbase.js web/roman.js > web/toon.js`. Render a character test sheet before using new designs.
- Billboards turn on yaw only, get a contact blob and an alpha-tested shadow, and are never inked by the world pass.
- Build card keys from `q()`-rounded values (so the canvas redraws only on visible change).
- A detached part (e.g. a lifted helmet) is its own card, aligned with `headCenter(seed)`: y = DECK + (partY − hc) × 0.00225.

### 4.5 Motion: smooth and alive (`web/motion.js`)
- At 30 fps, reuse the existing helpers in `story.js`. Feed `ramp(f, start, end)` to `M.easeOut` for entrances (9–15 frames), `M.easeIn` for exits (6–9), or `M.smooth` for repositioning. Reserve linear timing for steady loops and stride phase. Move limbs along arcs, using `spline` for longer paths.
- Allow about 3 frames of anticipation before the main movement. For a raised hand, dip the shoulder then swing from the elbow. Brace before recoil. Lower the hips before a sprint. Delay the wrist, hat or accessories by 1–2 frames after the main stop. Stagger grouped actors by 2 frames per group, keeping the lead on F. Use `M.anticip` or a keyed counter-move once. Use `M.back` for light pops, or `M.spring` with elapsed seconds for settling. Avoid stacking full overshoots.
- Squash and stretch around the planted foot. Preserve projected area with `sx = 1 / sy` on the original pose every frame. Compression at height 0.92 gives width 1.087 (about 1.08), extension at height 1.06 gives width 0.943 (about 0.94). Compress over 3 frames, extend at takeoff, return to neutral at the apex, compress to 0.94 height over 2 landing frames and recover over 5. Use a parabolic jump path. Keep rigid props undistorted.
- Let the main expression read for 9–15 frames. Keep `idle` breathing, natural `blinkAt` and very gentle camera drift active through the hold. Check impact and follow-through at F−3, F, F+2 and F+7, then watch at normal and half speed for foot sliding, clipping or an accidental freeze.
- **Cameras (mandatory continuous motion)**: `camFromKeys(keys, f, {kicks})`. **Every shot MUST have continuous camera movement** (push-in, pan, or subtle drift — nothing static for 4+ frames). Use smootherstep glides (18-45 f), `easeOut` for reveals and whips, and `path` via-points (Catmull-Rom) for curved moves. Use 3-5° rolls on drama and **7-frame flip-shakes (`kicks`) on every action/impact**.
- **Continuity**: prefer continuous moves (pull back from a close-up into the wide, rack focus, crane through the deck, push into an object). Hard cut only on place or time jumps, with a flash.
- **Characters never freeze**: apply `idle(f, seed)` to every card, `blinkAt` blinks, and head bobs on stressed words.
- **Actions**: a stamp keeps its 2-frame dip, dust puff and single kick. Laughs alternate tilt and bob.
- **Secondary motion**: banner cloth waves, ambient dust/leaves particles (`W_.particles`), `fxSpeedlines`/`fxExclaim`/`fxSweat`/`fxDust` cards, flowing water. Something always moves.
- **Walks**: `walk()` gives distance + step phase. Feet planted, bob 3-7 %.
- **Lens (stronger close-up DOF)**: stronger DOF on close-ups and mediums (`cInf 12–16 px`), focus on the eyes to separate character from background. Wides are sharp. Racks take ~14 f.

### 4.6 Look check (before the full render)
Render stills at each shot's middle plus the transitions and key actions: `node render.mjs stills/a "5,40,..."` then `python3 sheet.py stills/a stills/sheet_a.jpg`. Look at the sheet and fix these traps:
- **Narrow vertical frame**: horizontal half-width = d·tan(hfov/2), with hfov = 2·atan(tan(vfov/2)·0.5625). At 4 m and fov 40 that is ±0.8 m, so stage characters in depth.
- Railings or posts across faces (camera inside the rail or ~2.5 m up). The camera path through houses, roofs or bushes. Foreground props under ~2 m away. The hero hidden behind a pillar.
- Mirrored text. A detached-part card offset the wrong way.
- Extrude material groups: 0 = caps, 1 = sides+top.
- Missing ink: debug the edge-only output. Ink radius ~2.5 px at 1080. The sky counts as far depth, not a card.
Send the sheet to the user with a one-line shot summary, then start the full render.

### 4.7 Sound (`audio.py` → stems → `mix.py`)
Rewrite the cue table for the story; the synths stay. `audio.py` writes only stems (`music.wav`, `sfx.wav`).
- Music: a short march-like loop (kick/snare, plucked bass, brass pad). It stops at the twist line, then a low drone continues.
- SFX on events (in frames/30): whooshes on big moves, thunk on stamps, rumble+crash on collapses, scrape on metal, ting on reveals, sting on the twist, creaks, snap, splash, snore, leaves, water ambience.
- Mix with `python mix.py voice.mp3 music.wav sfx.wav`. It applies warm FFmpeg voice polish (`highpass 80 Hz`, `+2 dB @ 120 Hz`, `+2 dB @ 4 kHz`, gentle `2.2:1` compression), sets music to exactly 50 % of the voice's gated RMS (−6 dB) and SFX to 50 % with peaks capped at 0.7× the voice peak. It prints the measured levels: confirm music shows −6.0 dB vs voice and SFX is at or below that.
- Lock picture timing before making sound. Any timing change means re-running audio.py and mix.py.

### 4.8 Karaoke — Render + Captions + Finish
- Once HARD GATE 2 is approved, render clean frames. Keep `words.json` with `w/s/e` in seconds and `work/phrases.json` with `frames30`. Use `mix.py` in the main environment to produce mono `mix_raw.wav`. The finish step handles the caption layer exactly once.
- Run `node render.mjs frames "0-<N-1>"` with Bash `run_in_background`, watched by a Monitor loop that reports progress and catches errors or process exit. `RESUME=1` continues after an interruption. Don't run heavy Python at the same time on small machines.
#### Caption engine and final QA
- Always pass `--episode N` for captioned Shorts. `--caption-engine pycaps|classic` is an optional override. Omission selects PyCaps for 5 and ≥7, classic for 1–4 and 6. Run inside the project directory. The central runner also works for projects created before this upgrade. In PowerShell use the isolated interpreter directly.

```powershell
$py = 'E:\Videos\YTS\.venv\Scripts\python.exe'
$finish = 'E:\Videos\YTS\Stickman Skill\kit\tools\finish_video.py'
& $py $finish 'liechtenstein-81' --episode 5
# Alternative for episode 7, run only inside that project's directory
& $py $finish 'sergeant-stubby' --episode 7 --caption-engine pycaps
# Manual fallback for that episode if Chrome or PyCaps is unavailable
& $py $finish 'sergeant-stubby' --episode 7 --caption-engine classic
```

- New kit projects can also use `bash finish.sh "Title" --episode 7` from Git Bash. The original one-argument shell invocation keeps its legacy optional ASS behavior. For a caption-free export use that legacy route in a project without `work/captions.ass`.
- PyCaps requires Franco Zanardi's `pycaps` 0.3.0 (Git commit e2d36edfa08e3307d65b15bb20f17399dc2c9b40), Playwright, local Chrome, Pillow and imageio-ffmpeg in the dedicated venv. Avoid the unrelated PyPI namesake. No transcription or network service. If the venv itself is unavailable, run `python finish_video.py "Title" --episode 7 --caption-engine classic` with Python 3.10+ and FFmpeg with libass on PATH. Classic uses `captions.py` to generate `work/captions.ass`. Both paths share its grouping logic. PyCaps ignores existing ASS.
- Keep 1080×1920 at 30 fps, typically 2–3 words per group, Impact 100 px with black outline and white text. Highlight only the current word in `#FFD700`. Classic keeps MarginV=400.
- PyCaps layout lives in `kit/tools/pycaps_frames.py`. Keep each visible line centered at x=540 (±0.5 px) within x=102–978. Cap width at 876 px (81.1%), including stroke, gaps and peak bounce. CSS sets `transform-origin: 50% 50%` on each word. Pillow scales the glyph around its slot center and centers the resulting row. Apply the bounce only once, from 96% through up to 110% to 100% in at most six frame intervals. Words under three frames get at most 104%.
- Wrap before exceeding 20 characters including spaces. Keep apostrophes and hyphens intact. Fit a single oversized word by width. Use at most two rows per block at y=1276 and 1410 (single row y=1410). Keep original word times across rows. Examples: `During the` / `Austro-Prussian` and `The Smithsonian's` / `National`.
- Check peak-bounce frames against clean source images before export. Verify both side margins, row separation, and scene labels. For older projects use the central `finish_video.py` shown above to pick up current layout rules. Existing episode copies can have different offsets.
- Both engines measure the same stereo premaster, apply one gain toward −14 LUFS and an oversampled −1.5 dBFS limiter, then encode directly from `mix.wav` once to AAC 192 kb/s stereo at 48 kHz alongside H.264 CRF 17. Never reprocess audio from an exported MP4. Inspect `work/qa.log` and `out/qa_sheet.jpg` for sync, safe zone and outro. Fix missing frames, black spans, freezes ≥0.4 s or loudness outside −14 ±1 LUFS before delivery.
- Deliver the MP4 with SendUserFile and a few lines on what each shot shows. Offer captions, tweaks, or the next idea from the list.

## Engine gotchas (kept in the kit; keep them if rebuilding)
- `#include <fog_vertex>` / `<fog_fragment>` go on their own lines.
- The final pass writes `linearToOutputTexel(...)` (render targets are linear HalfFloat).
- The normal+depth pass swaps materials per mesh: world → normal/depth, cards → alpha-tested mask (rgb 0, a = depth), blobs/clouds/sky hidden, water → flat normal. Fog and shadows are off during it.
- Ink goes on the near side of depth jumps only. Creases come from the normal dot. Card neighbours are skipped. Ink fades at ~140-520 m.
- DOF: 48 taps with a per-sample CoC test (no foreground bleed).
- The sun comes from az/el per light preset. The shadow camera is centred on each shot's action.

## Architecture (reference for editing the kit)
- `web/index.html` loads `main.js` (ES module) over a local HTTP server.
- `main.js`: renderer, toon materials, world, cards (1200x2000 CanvasTexture planes, origin at soles), passes colour (RT samples 4) → normal/depth → ink+grade (saturation, gain/lift, vignette, flash) → DOF to screen. It exposes `window.renderFrame(f)` and `window.ready`.
- `story.js` exports SHOTS, `shotAt`, `camAt`, `dofAt`, LIGHTS/`lightFor`, `worldAt`, `actorsAt(f, T)`, `fxAt(f, T)`. All are pure functions of the frame.
- `render.mjs`: Playwright → `renderFrame(f)` → `toDataURL('image/jpeg', .95)` → `frames/f0000.jpg`.
- `mix.py` locks music and SFX at 50% of voice level. `finish_video.py` handles episode selection, mastering, caption rendering, encoding and QA. `finish.sh` delegates episode-aware runs and retains legacy behavior.
- Characters: the Pen API from mromidev/claude-animated-shorts `templates/bridge/toon.ts`, extended in the same module scope by the cast file.
