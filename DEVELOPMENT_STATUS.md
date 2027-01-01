# Gio’s World development checkpoint

Phases 2–4 in progress. Baseline 93044a4 matched the live homepage before edits.
Latest implementation db2f2de follows e6efb20 and reader commit 98914bc.

## Shipped scope

- index.html and estate.js expand the foyer from 3 to 5 m, remove the obstructing window and sill, limit stair rise to its footprint and add six-tier shelves, timber trim, brass lighting and controller targeting. The stairs still transition between floors.
- estate.js and culdesac.js provide the Laurel Maze through the library menu, foyer plaque and a proximity gate behind the exterior library. A separate lazy scene reuses the rig and WebXR session. Reach the golden gate to return. Use Library or a trigger to leave early.
- gio-house.js adds a study nook and garden lighting to the open-plan cottage. Separate rooms and a bathroom remain unfinished.
- realms/fireside/{index.html,realm.js,assets/,tests/smoke.cjs} add the five fallback worlds to the four existing settings. These are seated panoramas with animated motes and optional filtered ambience. Only Fireside has a separate full room model.
- gio-vr.js adds persistent speed choices before VR entry. culdesac.js adds practice ATM feedback. The existing ATM uses local pretend coins, independent of accounts and rewards. No Worker, D1, auth or workflow changes.

## Verification

- GitHub Pages deployed db2f2de to https://visitgio.win via .github/workflows/pages.yml. All 21 checked live files matched the local build byte for byte, including both HTML pages, scripts and reader images.
- Run node tests/estate.cjs, node tests/street.cjs and node realms/fireside/tests/smoke.cjs. All passed. Coverage includes all 97 open cells and neighboring boundaries, rear gate, initial movement, pace, snap, synthetic rig, both simulated controller rays at the ATM, grip/release of the garden ball and reading controls.
- Local Chromium software WebGL passed at 920×600 and 390×844 with external requests blocked and config mocked. Checked library, maze entry and return, street, and switching all nine reader scenes. No physical mobile or Quest runs. Live authenticated flows, scores, multiplayer, game controls and admin were not regression tested.
- No headset timing or GPU measurements yet. The maze uses shared instanced batches. Check panorama seams and scale in stereo.

## Next session

1. Quest checklist at /?start=library — select Gentle before Enter VR. Walk with right stick, run with left, check stopping, snap, floor height and foyer clearance. Test both stairs, select a shelf, take and return a book, enter the reader and check legibility. Reader navigation ends the current XR session. Check both maze entrances, trigger exit and golden gate. Grip and release the yard ball with each hand. At the sidewalk practice ATM withdraw ten, deposit ten and close. Record frame timing and any unreachable buttons.
2. Profile draw calls and texture memory on Quest. Extend cottage rooms and circulation. Verify live accounts, games and adult separation with dedicated test accounts.
3. Gio still uses the existing procedural character. Obtain a rights-cleared GLB matching the owner’s approved portrait, locs, beard, round gold glasses and burgundy waistcoat. Supply a Three-compatible loader, feet at origin, metres, +Y up, facing +Z, one shared skeleton, idle clip and optional wave, cheer, point and oops clips. Group wardrobe under outfit_storyteller, outfit_professor, outfit_manager, outfit_adventure, outfit_banker and outfit_administrator. Call window.mountLibraryGio(decodedGLTF) after library initialization and use the returned dress(role) method. This adapter covers the downstairs character only. Remaining work includes role routing, upstairs/outdoor instances, expressions, voice and tutoring.
