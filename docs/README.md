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
| `assets/seal.svg` | Icon |

## Privacy

The page has no sign-in, text boxes, cookies, storage, analytics or outside requests. Its content security policy makes the browser refuse to connect to any other site. The one outside link, to the founder's GitHub profile, opens only when clicked. Leaving or restarting a conversation discards it.

## Accessibility

It works with a keyboard alone and at phone width. Moving parts can be paused, stop entirely when the device asks for reduced motion, and the serpent can be hidden. Text never sits directly on the water.

## Artwork and fonts

All artwork was drawn for this page. Text uses fonts already on the visitor's device, so its appearance varies slightly between systems.
