# Gio — Fireside Reading Realm (prototype 0.1)

A standalone, original visual prototype using the same Three.js r128 version as Gio's existing library. This package is deliberately isolated: no changes to the Gio repository, Cloudflare Worker, login, library cards, or API.

## Run locally or on your own staging site

Extract the folder. From its root, run `python3 -m http.server 8000`, then visit http://localhost:8000. No build step, external CDN, API keys, or package installation is required. The HTML, CSS and JavaScript can also be placed in a temporary `realms/fireside/` path on a secure static hosting preview. Do not replace production files yet. The companion self-contained HTML bundles the same assets and may be opened directly for a desktop preview; use HTTPS hosting instead for headset testing.

## Experience

- Desktop/mobile: drag the exposed room to look around, scroll to zoom, hide/reopen the book, change room tint, book light, font size and ambience volume. Sound starts only after pressing Sound.
- Quest: when the browser reports immersive VR support, Enter VR appears. In headset the reader becomes a world-space plane; point a controller and select the bottom left/right page controls, center sound control, or top-right exit.
- Original four-page sample story is included for demonstration only.
- Preferences and page number are stored locally using an isolated key, not the live app's shared key.

## Asset details

The generated 2:1 panorama is an artistic approximation rather than a measured spherical capture. The near-field lamp and table, animated ember particles, and VR reading surface are actual Three.js geometry. The room itself is a textured sphere, not walkable photogrammetry; distant shelves/fireplace are baked into the artwork. Some pole/seam distortion is possible; it should be checked on a headset. Lighting presets tint the panorama rather than simulate physically correct time-of-day changes. The sound uses original browser-generated filtered noise and crackles, following Gio's current procedural sound approach. The flame image is static; only the embers and near-field light animate.

## Integration plan (for Claude or a developer)

1. Add this folder to a separate development branch under `realms/fireside/`. Keep the existing `gio-scenes.js`, `story/index.html`, and `index.html` unchanged.
2. Test separately in a desktop browser and Meta Quest Browser over HTTPS. Check panorama seam, ceiling/floor, legibility, controls, frame rate, audio, and comfort. Do not enable locomotion in the reading realm.
3. Move the panorama and scene geometry into a reusable manifest keyed by the existing scene ID `fire`. Keep the current `GioScenes.match`, sound ducking, narration and text cue functions; avoid running separate audio pipelines simultaneously.
4. Connect the current reader's actual book data and progression state instead of the demo story. Preserve per-account reading settings and test with different account roles. Implement clear exit/recenter controls and a no-animation fallback.
5. Expand the same scene format to `camp`, `beach`, `meadow`, `rain`, `spooky`, and `storm` only after checking the first prototype.

## Validation and caveats

- `node --check realm.js` and `node tests/smoke.cjs` pass. The smoke harness checks reader/settings behavior and actual Three.js ray-to-panorama alignment, not rendering.
- Local Chromium could not launch in the available test environment (browser executable missing). No live WebGL, mobile or headset test was completed. This is an implementation-ready visual prototype for testing, not a production-ready or Quest-certified build.
- Three.js r128 included under MIT, see vendor/LICENSE.txt. It matches the existing project; a framework upgrade should be evaluated separately.

## Version 0.2 — physical book
The desktop/mobile reader now presents an open hardcover with two paper leaves, page numbers, spine, a saved ribbon bookmark, a closed-book cover, 3D CSS page turning, swipe/drag gestures, and optional paper rustle. The headset reader uses a real cover, page blocks, curved textured page surface, and a bending turning leaf. This remains sample-story content; connecting the live catalog and accounts is a later integration step. The Quest implementation still requires headset testing.
