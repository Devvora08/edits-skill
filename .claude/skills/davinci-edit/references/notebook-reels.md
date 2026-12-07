# Notebook reels (9:16 animated reels / Shorts from a voiceover)

A light, fast how-to look for vertical reels: fine graph paper, a kinetic caption on top, a condensed headline with
one brand-coloured word, the main visual in the middle, a presenter in the bottom-right corner, and fast,
slightly wonky motion. Kit: `animated/notebook/` (`notebook.css`, `notebook.js`, `example/index.html`).
Use it when the creator asks for a "notebook", "graph paper", "how-to reel" or "fast explainer reel" look.

## The frame (1080x1920, 30 fps)

| Zone | Where | What |
|---|---|---|
| Caption | y 170-330 | the subtitles: word by word on the voice (`N.caption`), key words in the accent italic serif, pages break at sentence ends. No bottom subtitles. |
| Stage | y 400-1400, centred | one idea at a time: headline (`.nb-head`: mono `// kicker` + condensed uppercase, one `<em>` accent word), then the visual: app windows (`.nb-win`), cards (`.nb-card`), a folder (`.nb-folder`), charts, stamps (`.nb-stamp`). |
| Step badge | top-right of the stage | `.nb-badge` for numbered steps. |
| Note | bottom-left | `.nb-note` checklist that ticks as steps land. |
| Presenter | bottom-right | a character rig or the face cam (`.nb-presenter`), gesturing at the stage, never covering it. |
| Platform UI | bottom 280 px, right 130 px | covered by Reels/Shorts buttons: no text there. |

## Themes (`data-theme` on `.nb`): the topic's brand colour

`claude` (orange on cream), `gpt` (black and white; accent words become black boxes), `gemini`, `nvidia`, `meta`,
`deepseek`, `grok`, `perplexity`; default red for general topics. Switch theme between sections under the halftone
wipe: `N.wipe(el, at)` then `tl.set('.nb', {attr: {'data-theme': 'gpt'}}, at + 0.18)`.

## Motion (`const N = NB(tl, {seed})`)

- Something new every 1-1.5 s; nothing still for more than 2 s (`N.wobble`, `N.drift` on `.nb-cam`).
- Entrances 0.25-0.35 s with `expo.out` from a random 3-6 deg tilt that settles slightly off-straight (`N.pop`,
  `N.slide`); exits 0.16 s squash + fade (`N.out`); `N.swap` overlaps them. No bounce, no elastic, transforms only.
- Show actions: cursor glide + click ring (`N.click`), typing (`N.type`), ticks (`N.tick`), hand-drawn rings round the
  key thing (`N.ring`), counters (`N.count`), punch-ins on key words (`N.punch`). Max 3 halftone wipes a reel.
- Seeded randomness: every render wobbles the same.

## Voice pace

The look wants a fast read: about 190-210 words a minute with no pause over 0.3 s. Write tight (a 40 s reel is
~120-135 words), cut every pause down to ~0.07 s on the transcript or with silencedetect, and only then speed up
with `atempo` (max ~1.12, pitch-safe). Measure wpm on the final transcript.

## Building

- Plain page: copy `notebook/example/index.html` next to `notebook.css`, `notebook.js`, `gsap.min.js` and a
  `fonts/` folder (Geist, GeistMono, Fraunces italic from `shorts-edit/assets/fonts/`), add your voice as an
  `<audio>` track, time everything to the transcript, snapshot, render.
- With the long-form kit (mk.py, a character rig, SFX budget): author a 1920x1080 page whose `.nb` layer sits at
  `left:656.25px; transform-origin:0 0; transform:scale(.5625)`, copy `notebook.css`/`notebook.js` to
  `build/theme.css`/`theme.js`, run mk.py, then wrap the stage for 9:16:
  `transform: translate(-1166.667px, 0) scale(1.777778)` inside a 1080x1920 root (the strip x 656-1264 fills it).
- Check 10+ snapshots at full size before rendering: caption readable, stage clear of the presenter, nothing in the
  platform UI zones, theme matches the topic.
