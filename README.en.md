# como-funciona-3d

![Como funciona 3D: your script becomes a film](guia/assets/banner-en.jpg)

**You tell it the topic. The AI builds the parts. Out comes a 3D film.** A free engine that makes 3D cartoon films, the kind that take an object apart and show what's inside.

[English](README.en.md) · [Español](README.es.md) · [Guide](https://inematds.github.io/como-funciona-3d/guia/en/) · [Build from scratch (playbook)](PLAYBOOK.md) (in Portuguese)

🎬 Video (in Portuguese): https://www.youtube.com/watch?v=1Xdqwu1oHAA

## What it is

como-funciona-3d is a kit that turns a script into a vertical 3D film (1080×1920). It’s for anyone who wants to explain how something works, whether it’s a drone, a flashlight, or their own product. The parts are assembled in code, and the propeller drops into view when the narrator says “propeller.” The kit uses no AI video generator, so the same scene renders the same way every time. You’ll need a computer with Node, Python, and FFmpeg, plus Claude Code or Codex to help you build the parts.

The kit includes four films: **engine** (2 min 24 s, 21 lines of narration), **refrigerator** (1 min 46 s, 15 lines), **drone** (2 min 3 s, 25 lines), and **template** (a flashlight, about 9 s), which you can use as a starting point for your own film.

## The method: the problem ladder

You can use it to explain **any** system, with or without video. Start with the simplest effect. Each new part comes in to solve the problem the previous one left behind. At the end, the whole system runs through one cycle, and you reveal a surprising number.

```
simple effect → "but…" → part that solves the problem → "but…" → next part → … → whole system → surprising number
```

[METODO.md](METODO.md) contains the step-by-step instructions, the fact-checking checkpoint, and a **prompt you can paste into your AI assistant by changing just the topic**. Two films use this method: `filmes/motor/` (from a drop of gasoline to a complete engine) and `filmes/geladeira/` (how a refrigerator cools by removing heat). Each has its own fact table in `FATOS.md`.

## How to get started: paste this prompt into your AI assistant

```
Read the repository at https://github.com/inematds/como-funciona-3d (README.md, METODO.md, PLAYBOOK.md, and CLAUDE.md).
I want a short 3D film explaining how this works: <YOUR TOPIC>. Use the problem ladder in METODO.md to write the script.
Before making any changes, check whether my computer has everything it needs, tell me in plain language what’s
missing, and show me the script with the narration and parts list. Wait for my approval before installing anything or creating files.
Then follow the PLAYBOOK. Show me images of the parts before animating them and a contact sheet of frames before rendering.
```

---

## Technical installation

**Tested on:** Linux (Ubuntu, ARM64) with Node 24, Python 3.12, FFmpeg 6.1, Playwright 1.64, and an NVIDIA GPU. Windows and macOS were not tested.

```bash
git clone https://github.com/inematds/como-funciona-3d && cd como-funciona-3d
sudo apt install python3-numpy ffmpeg
npm install -g playwright && npx playwright install --with-deps chromium
node ferramentas/novo.mjs meu-filme "How my topic works"
python3 ferramentas/voz.py meu-filme --mudo      # rehearsal without voice
node ferramentas/render.mjs meu-filme            # picture
python3 ferramentas/som.py meu-filme             # music, effects and final MP4
bash testes/rodar.sh meu-filme                   # 3/3
```

The film comes out at `saida/meu-filme/meu-filme.mp4`.

| Folder | What it's for |
|---|---|
| `motor/` | the artist (color, light, shadow, outline), the shapes, the scenes, the captions. It knows no subject at all |
| `filmes/<name>/` | your film: `roteiro.json` (lines), `pecas.js` (objects), `filme.js` (what shows up, when, and the camera) |
| `ferramentas/` | `novo.mjs`, `voz.py`, `prova.mjs`, `render.mjs`, `som.py` |
| `testes/` | the gate: engine with no subject, lines and timings matching, repeatable frame |
| `vendor/three/` | three.js r187 (MIT license in the folder) |

**Voice.** Three ways: record your own at `filmes/<name>/voz/<line id>.wav` and run `voz.py <name> --so-montar` (m4a, mp3, and ogg turn into WAV on their own); rehearse silent with `--mudo`; or use a local voice through the cardshorts kit (the `CARDSHORTS` variable), which is how the drone film was made. The recordings are not in the repository. So in a clone, the drone film comes out with picture only (`render.mjs drone`). The finished film, with voice, is at `guia/assets/drone.mp4`. The model also comes without voice: run `voz.py modelo --mudo` before `som.py modelo`.

With your own recording, the timing of each word is **estimated** from the length of the word within the line. It is measured word by word only with the transcript from the cardshorts kit, which doesn't come with the repo.

**No graphics card.** It works with `SEM_GPU=1`, much slower: a silent rehearsal of a copy of the flashlight, 273 frames, took 277 s without the card and 11 s with it (December 3, 2026).

**Layers.** (writes to `saida/drone/camada1.mp4`; a clip without `--camada` goes to `trecho.mp4`. The film is not touched) `node ferramentas/render.mjs drone --de 112 --ate 118 --camada 1` shows only the gray mass; 2 = color; 3 = light and shadow; without the option = finished, with outline.

## The process, from start to finish

| # | Step | Who | Command |
|---|---|---|---|
| 1 | Choose the topic and write the lines | 🧠 you with the AI | `node ferramentas/novo.mjs <name>` and edit `roteiro.json` |
| 2 | Record or rehearse the voice and time the words | ⚙️ script | `python3 ferramentas/voz.py <name> --mudo` or `--so-montar` |
| 3 | Build the parts | 🤖 Claude Code/Codex | edit `pecas.js` |
| 4 | Check the parts in photos | 🧠 you | `node ferramentas/prova.mjs <name>` → `saida/<name>/prova/` |
| 5 | Build the scenes and the camera | 🤖 Claude Code/Codex | edit `filme.js` |
| 6 | Check the frame sheet | 🧠 you | `node ferramentas/render.mjs <name> --folha` |
| 7 | Render | ⚙️ script | `node ferramentas/render.mjs <name>` |
| 8 | Sound and MP4 | ⚙️ script | `python3 ferramentas/som.py <name>` |
| 9 | Gate | ⚙️ script | `bash testes/rodar.sh <name>` |
| 10 | Review by someone who didn't make it | 🤖 another session | requested in the PLAYBOOK, step 8 |

## Measured (December 3, 2026, NVIDIA GB10)

- Drone film: 3,714 frames in 151 s of rendering.
- 7 moments of the film requested in swapped order, in two runs: zero difference, pixel by pixel.
- Independent review of the drone: 6.8 → 6.8 → 8.2. One of the rejections found a physics error (the wrong propeller went up). The adjustments pointed out in the last score were made after it.

## What it doesn't promise

- It is not a button. A new part takes work, and checking is part of it.
- The style is cartoon, not photo.

MIT license (code). Sora font under the SIL Open Font License. The INEMA.CLUB logo in `motor/marca/` is an INEMA brand: replace it with yours.
