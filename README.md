# edits-skill: AI video editing skills for Claude Code

Two [Claude Code](https://claude.com/claude-code) skills that edit YouTube videos for you. Drop in your raw clips or a
voiceover, and Claude hands back a finished first cut: cuts, captions, camera moves, animated scenes, sound effects
and a music bed, rendered to MP4.

You watch it, give notes in plain words ("the text at 0:22 is too small"), and say **"save this to the skill"**. The
rule goes into the skill, and it doesn't make that mistake again. Every rule in here came from a real note on a real
video, which is why it keeps getting better.

| Skill | Makes | What it does |
|---|---|---|
| [`shorts-edit`](.claude/skills/shorts-edit/) | **Shorts / Reels** (9:16, 45 s to 3 min) | Cuts retakes and dead air, word-highlight captions, animated overlays and full-frame explainer scenes (glass looks: aurora, dusk, bloom, paper, ink), B-roll, camera moves, subtle SFX, a music bed, render + checks. Face cam, face cam + voiceover, or fully animated. |
| [`davinci-edit`](.claude/skills/davinci-edit/) | **Long-form** (16:9, 5 to 25 min) | **Fully animated from a voiceover alone**: chapter title cards, per-chapter gradients, near-real app UIs (X, YouTube, n8n, LinkedIn...), plain subtitles, SFX. No extra software. **Notebook reels** (9:16): graph paper, kinetic captions, brand-colour themes, fast how-to motion. Optionally, **footage edits in DaVinci Resolve** through the DaVinci Resolve MCP server. |

## Quick start

1. Install [Claude Code](https://claude.com/download) and open it in an empty folder for your videos.
2. Paste this into Claude Code:

   > Clone https://github.com/Devvora08/edits-skill into this folder so the skills land in `.claude/skills`. Then check
   > everything they need (FFmpeg, Node.js, Python, auto-editor, Chrome, HyperFrames, Parakeet, DeepFilterNet), install what's missing,
   > change any machine-specific paths in the skills to fit my computer, and run the tests.

3. Start a **new** Claude Code thread (skills load when a thread starts).
4. Make one folder per video, `edited_videos/<video-name>/`, put your clips / voiceover / script inside, and say:

   > Edit this short: edited_videos/<video-name>

Already have a project? Copy `.claude/skills/shorts-edit` and `.claude/skills/davinci-edit` into your project's
`.claude/skills/` folder instead.

## Prompts that work

| You want | Say |
|---|---|
| A Short from face-cam clips | `Edit this short: edited_videos/day_5` |
| A Short from a voiceover only | `Animate this voiceover into a short: edited_videos/ai_tip` |
| A long animated video | `Animate my voiceover into a long video: edited_videos/first_week` |
| A notebook-style reel | `Make a notebook reel from this voiceover: edited_videos/ai_tip` |
| A long footage edit in Resolve | `Edit this in Resolve: edited_videos/vlog_03` |
| Fix something | `At 0:22 the text is too small. Around 0:14 there's a flash, take it out.` |
| Make it learn | `Save this to the skill.` |
| A new look | `Here's a Short with a style I like [file or link]. Study it and add that style to the skill.` |
| Your brand | `Here's my style guide. Update the skills to match it.` |

## What you need

- **Claude Code** on a paid plan. A full edit uses a fair amount of usage.
- **Free tools** (Claude installs them for you in step 2):
  [FFmpeg](https://ffmpeg.org), [Node.js 22+](https://nodejs.org), [Python 3](https://python.org) + numpy,
  auto-editor, Google Chrome, HyperFrames (via `npx hyperframes`; draws and renders the animations),
  Parakeet (word-level transcripts, `npx hyperframes models install parakeet`), [DeepFilterNet](https://github.com/Rikorose/DeepFilterNet) (voice clean-up).
- **Optional**: DaVinci Resolve + the DaVinci Resolve MCP server, only for footage edits in Resolve.
  rembg and Real-ESRGAN, only for the cut-out and upscale helpers.
- No GPU needed. Built and tested on a Windows laptop with 8 GB RAM.

## How it works

```
your clips / voiceover
   └─ prep      clean the voice (DeepFilterNet), level it, one 30 fps source
   └─ cut       transcribe (Parakeet), drop retakes + dead air  ── checkpoint: you approve the paper cut
   └─ story     hook, open loop, beat purposes (STORY.md)
   └─ board     storyboard.json → composer builds every scene  ── checkpoint: you see a contact sheet
   └─ render    HyperFrames → MP4, then loudness / black / silence checks
   └─ notes     you give notes → "save this to the skill"
```

Each skill's `SKILL.md` is the rulebook Claude reads. `scripts/` (Shorts) and `animated/` (long-form) are the tools it
runs. You never have to run them yourself.

## What's inside

```
.claude/skills/
├── shorts-edit/
│   ├── SKILL.md              the Shorts rulebook: pipeline, formats, captions, sound, traps
│   ├── STYLE-GUIDE.md        colours, fonts, motion, camera, sound. Change this to make it yours
│   ├── scripts/              prep, cut, compose (storyboard → scenes), music, render, checks + tests
│   ├── examples/             three working storyboards (hybrid, every format, action scenes)
│   ├── assets/               fonts, GSAP, a small SFX library
│   └── LICENSES/
└── davinci-edit/
    ├── SKILL.md              the long-form rulebook (animated + Resolve routes)
    ├── references/           animated-longform.md (the approved animated pipeline), inserts, Resolve traps
    └── animated/             plan → beats → mk → render → assemble, QC scripts, lib.js/lib.css scene kit,
                              examples/first-week (7 chapters of real scenes to copy), SFX + ambience library
LICENSES/                     third-party notices (starter kit, fonts, lottie-web, rough.js)
```

## Make it yours

The skills ship with placeholder names (`Your Name`, `@yourhandle`, `yoursite.com`). To make them fully yours:

1. Edit `shorts-edit/STYLE-GUIDE.md` (colours, fonts, the rules you don't like).
2. Tell Claude: `Here's my style guide, my name is X, my handles are Y. Update both skills to match.`
3. Edit a short clip, give notes, and after each round say `Save this to the skill.`

Some scripts default to tool paths on a `D:` drive (`D:\devtools\...`). The setup prompt above tells Claude to change
them for your machine; you can also set `DEEP_FILTER_PATH` and similar environment variables.

## Updates

This repo gets the rules and style improvements as they land. To pull them in later:

> Pull the latest edits-skill from GitHub into .claude/skills and keep any changes I made to the style guide.

Fork it if you want to keep your own version and still merge upstream changes.

## Licence and credits

- Code and docs: MIT, see [`LICENSE`](LICENSE).
- Parts of the scripts started from an MIT-licensed starter kit; its notice is in `LICENSES/` and
  `shorts-edit/LICENSES/`.
- Fonts (Geist, Geist Mono, Fraunces, DM Sans) are under the SIL Open Font License.
- Vendored libraries: GSAP (free under its own standard licence), lottie-web (MIT), rough.js (MIT).
- Sound effects: `shorts-edit/assets/sfx/` from Pixabay (see its `CREDITS.md`);
  `davinci-edit/animated/shared/sfx/` generated with ElevenLabs Sound Effects (see `LIBRARY.md`).
- No footage or music ships here. Use your own, or ones you have the rights to.

Made by [Dev Vora](https://github.com/Devvora08). Issues and PRs welcome.
