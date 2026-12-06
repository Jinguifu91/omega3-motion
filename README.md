# omega3-motion

An 18-second vertical promo (1080×1920) for a dog omega-3 supplement. Korean copy is drawn on screen. Every frame comes from a deterministic HTML canvas animation, and a small Node pipeline renders those frames and muxes a procedural soundtrack into `omega3_dog.mp4`.

`assets/bottle.png` is optional. Without it, the piece draws a fallback bottle in code.

![Skin and coat, heart, joints, and brain](docs/preview.png)

*Still sheet of the four benefit scenes (6–12s): 피부·모질, 심장, 관절, 두뇌.*

## Scene timeline

`piece.html` sets the clock: 18 seconds at 30 fps. The ranges below are the ones `draw(t)` uses.

| Time | On screen |
| --- | --- |
| 0–6s | Hook. The camera drops from the surface into the ocean. At about 1.3s the title **95% 고순도** / **Omega-3** arrives and the bottle rises into frame. From 3s, a capsule and three callouts: **rTG 공법**, **OMEGA-3 95%**, **IFOS 5성 인증**, then five stars. |
| 6–12s | Four dog benefit scenes, 1.5s each. **01 피부·모질** (coat shine), **02 심장** (heart and an ECG trace), **03 관절** (a walk with glowing joints), **04 두뇌** (a brain and a bouncing ball). Each card reads **건강에 도움**. |
| 12–14s | Rest. The dog settles. The lines are **우리 아이의 건강한 하루** and **오메가3로 채워요**. The score thins to a soft pad. |
| 14–18s | Payoff. **반려견 전용 프리미엄** / **rTG 오메가3**, the bottle, a spill of capsules, and three badges: **95% OMEGA-3**, **rTG 공법**, **IFOS 5성 인증**. Then **MAG · 0.5g × 100캡슐** and the disclaimer **본 제품은 질병의 예방 및 치료를 위한 의약품이 아닙니다.** |

## How it works

`piece.html` paints a single time `t` in seconds. Randomness uses a seeded `mulberry32`, so the same `t` is the same picture. `window.seekTo(t)` waits until textures are ready (and until `assets/bottle.png` has loaded, if it is there), then draws that frame. Open the file in a browser with no `?t=` query and it loops; one click plays `score.wav` when that file is present.

1. **`render.mjs`** launches Playwright Chromium at 1080×1920, opens `piece.html`, and screenshots the canvas. `node render.mjs --preview` writes stills for `0.3, 2.6, 4.0, 5.8, 6.8, 8.2, 9.7, 11.2, 13.2, 17.0` (or a custom list via `--t=1.5,6.8`) into `preview/`. A full run seeks every frame at 30 fps (540 frames) and pipes the PNGs to ffmpeg, which writes `video_only.mp4`.
2. **`score.mjs`** writes an 18-second, 48 kHz, 16-bit stereo WAV. A fixed seed keeps it aligned to the same beat sheet: hook, callouts, four benefits, rest, payoff. `build.sh` calls `node score.mjs 0.87`. The number scales the normalized peak.
3. **`build.sh`** runs the preview stills, the score, and the full frame render, then muxes picture and sound with ffmpeg into `omega3_dog.mp4` (H.264, AAC, `+faststart`) and prints duration and frame size with ffprobe.

`make_bottle.py` is separate from that pipeline. It flood-fills a white background out of a product photo and saves `assets/bottle.png`. The animation draws that PNG when the file is present.

## Requirements

- **Node.js 20 or newer.** `playwright@1.65.1`, the version locked in `package-lock.json`, sets `engines.node` to `>=20`.
- **Playwright Chromium**, installed with `npx playwright install chromium`.
- **ffmpeg** and **ffprobe** on `PATH`. Both the frame renderer and `build.sh` call ffmpeg.
- **Fonts on the machine that runs Chromium.** The canvas asks for Noto Sans CJK KR, Black Han Sans, and Noto Serif Display. The page does not download them. Install those families if you want the intended Korean headings; otherwise the browser substitutes a fallback.
- **Optional, for `make_bottle.py` only:** Python 3, Pillow, and NumPy.

## Build

From the repository root:

```bash
npm install
npx playwright install chromium
./build.sh
```

`./build.sh` is the whole pipeline. It leaves `preview/*.png`, `score.wav`, `video_only.mp4`, and `omega3_dog.mp4` in the tree. `.gitignore` excludes those, plus `node_modules`, `assets/bottle.png`, and `assets/*.jpg`.

To check the picture without encoding the full video:

```bash
node render.mjs --preview
```

That command works with no `assets/bottle.png`. The stills use the code-drawn bottle. Stills land in `preview/` as `t_<seconds>.png`.

To use your own bottle, add a transparent cut-out at `assets/bottle.png` (see [`assets/README.md`](assets/README.md)) and run `./build.sh` again.

## Layout

| Path | Role |
| --- | --- |
| `piece.html` | Canvas animation |
| `render.mjs` | Playwright frame renderer |
| `score.mjs` | Procedural soundtrack |
| `build.sh` | Preview, score, render, mux |
| `make_bottle.py` | Optional bottle cut-out |
| `package.json`, `package-lock.json` | Playwright dependency |
| `docs/preview.png` | Benefit-scene still sheet shown above |
| `assets/` | Drop your own `bottle.png` here |

## 한국어 요약

반려견 오메가-3 보충제 홍보용 18초 세로 영상(1080×1920)입니다. 화면 글자는 한국어이고, 프레임은 HTML 캔버스에 코드로 그립니다.

- **0–6초.** 훅. 수면에서 바닷속으로 내려가며 **95% 고순도 Omega-3**와 병이 나온 뒤, **rTG 공법**, **OMEGA-3 95%**, **IFOS 5성 인증** 콜아웃과 별 다섯 개가 이어집니다.
- **6–12초.** 반려견 혜택 네 장면. **01 피부·모질**, **02 심장**, **03 관절**, **04 두뇌**. 각 장면은 **건강에 도움**으로 끝납니다.
- **12–14초.** 쉼. **우리 아이의 건강한 하루**, **오메가3로 채워요**.
- **14–18초.** 마무리. 병과 **95% / rTG / IFOS** 배지, **MAG · 0.5g × 100캡슐**, 그리고 의약품이 아니라는 고지.

만드는 법은 세 단계입니다. Playwright가 캔버스를 프레임마다 찍고, `score.mjs`가 같은 타임라인의 소리를 만들며, ffmpeg가 둘을 `omega3_dog.mp4`로 합칩니다. `assets/bottle.png`가 없으면 코드로 그린 병이 쓰입니다.

필요한 것: Node.js 20 이상, Playwright Chromium, ffmpeg. 병 사진을 오려 넣을 때만 Python 3, Pillow, NumPy가 필요합니다.

```bash
npm install
npx playwright install chromium
./build.sh
```

이 프로젝트는 AI 어시스턴트 Grok Bot의 도움으로 만들었습니다.

## Credit

This project was created with Grok Bot, an AI assistant.

## License

[MIT](LICENSE). Copyright 2026 Jinguifu91.
