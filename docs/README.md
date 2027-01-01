# Alexandria: a guided preview

A small static page that introduces Alexandria, an independent research project about AI companions that remember, take correction and admit uncertainty. Founded and directed by Ademide Ogunmefun.

**This is not a live AI.** Every reply was written in advance. The visitor picks from set choices, and those choices decide which lines come next.

## How the page labels things

| Label | Meaning |
|---|---|
| Guided demonstration | A scripted, fictional conversation. No AI is running. |
| Prototype today / In research | What the separate, private research prototype can do, and what is still being tested. This page is not connected to it. |
| Future concept — illustrative | A picture of a goal. It isn't available today and has no date. |

## Run it

No install or build step. The page uses JavaScript modules, so it needs a local web server (opening the file directly won't work):

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory .
```

Run that from this folder, then open http://127.0.0.1:8000/.

## Files

| File | Purpose |
|---|---|
| `index.html` | The page and its original artwork, drawn as inline SVG |
| `styles.css` | Layout, colour and the four times of day |
| `ui.js` | Shows the conversations and handles restart and leave |
| `engine.js`, `scenarios.js` | The scripted conversations |
| `newyear.js`, `newyear.css` | New Year 2027. Starts itself at midnight in New York on January 1 and ends 80 hours later, on January 4 at 8 AM. Outside those hours the page is as it was. Reads the device's clock, keeps and sends nothing |
| `assets/seal.svg` | Icon |
| `brain.html`, `brain.css` | The Synapse Observatory, a research exhibit, and its layout |
| `brain-data.js` | Every scripted sentence, reply and fictional repair result in the Observatory |
| `brain.js` | The Observatory's controls |
| `brain-3d.js` | Turning, zooming and drawing shared by every 3D view |
| `brain-human.js`, `brain-net.js` | The human brain and the software network |
| `brain-sound.js` | The optional soundtrack |
| `assets/human-brain.bin.gz`, `assets/digital-net.bin.gz` | The two 3D shapes, adapted from *Brain for Blender* |
| `assets/imperfect-architect-echoes.mp3` | *The Imperfect Architect: Echoes*, the original soundtrack |
| `assets/brain-outer.webp`, `assets/brain-section.webp` | Brain drawings, shown when 3D isn't available |
| `assets/README.md` | Where each asset came from and its licence. It names two project scripts that aren't published here |

## The Synapse Observatory

`brain.html` shows two things side by side and keeps them apart: published findings about the human brain, and Alexandria's software functions. The likeness between them is a teaching comparison. Both can be turned all the way round, tilted and zoomed by dragging, pinching, arrow keys or buttons. The network borrows the brain's outline and nothing else; its lines are not measurements, the conversations are fictional, and the repair process is a proposal that hasn't been built.

Three of the sentences change the network's colours for a few seconds: pink and gold for joy, violet for not being sure, soft gold for hope. This is artwork, not a measurement, and the page says so. The opening network gathers itself once, and any touch or key finishes it. With motion paused or reduced, each of these is a still picture.

The hope sentence can follow two different remarks, to show how context changes a guess without settling it. The first page offers both paths and a direct link to the repair chamber. Below the two worlds, four written conversations show how Alexandria is meant to answer; they are plain text and start nothing. The Sanctuary shows the network alone; Escape or its button leaves. The studies and the Digital Genome show one line each and open for the rest. The research section sorts claims into working, being evaluated, proposed and beyond her today, and its timeline dates only what the public can check.

If a browser can't draw in 3D, two drawings replace the human brain and a simpler network takes over. Add `?graphics=simple` to the address to see that version.

## Soundtrack

Silent until someone presses Play music, and not downloaded before then. The file is the approved recording, unedited. Its quiet ending overlaps its quiet opening by 1.9 seconds as it repeats, because playing it end to end leaves about two seconds of near silence. It goes quiet when the page is hidden.

## Privacy

The page has no sign-in, text boxes, cookies, storage, analytics or outside requests. Its content security policy makes the browser refuse to connect to any other site. Outside links (the founder's GitHub profile, the public research and the Observatory's scientific sources) open only when clicked. Leaving or restarting a conversation discards it.

## Accessibility

It works with a keyboard alone and at phone width. Moving parts can be paused, stop entirely when the device asks for reduced motion, and the serpent can be hidden. Text never sits directly on the water.

## Artwork and fonts

The 3D human brain is adapted from *Brain for Blender* by Anderson Winkler, made from MRI scans of one person, under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). `assets/human-brain.bin.gz` and `assets/digital-net.bin.gz`, which borrows its outline, carry the same licence. Regions come from a standard atlas and are grouped, so their edges are approximate.

All other artwork was made for these pages. The two fallback brain drawings came from a script written for this project; they contain no scan or third-party image and are not anatomically exact. Text uses fonts already on the visitor's device, so its appearance varies slightly between systems.
