# Gio’s World development checkpoint

## Current private test release

Phases 2–5. Latest implementation 53dbba2 and character 0cccf26. Previous release 18a3526.
Open https://visitgio.win/?start=house and sign in normally. Go through the porch and choose Ask Gio. Walk left for family reading, study and Number Club, right for the bedroom and bath, straight ahead for the yard. Use Library to return or choose Gio’s house from the library. The default street arrival is unchanged.

- gio-house.js adds two connected wings, architectural trim, furnishings, art, kitchen details and collision. culdesac.js adds practice activities, room prompts, role dialogue, screen and XR menus. The household list lasts one page session. It never changes real chores or rewards. Number Club uses local arithmetic, and study prompts are scripted.
- models/gio.glb is an original stylized interpretation of the supplied concept. Rebuild from the repository root with Python and NumPy via python .github/art/gio.py. The Three r128 GLTFLoader in realms/fireside/vendor uses the existing Three license. estate.js reuses one model across scenes. index.html integrates library, floor and house navigation. The fallback character remains available on loading errors.
- One 15-joint skin with six outfits and seven clips. Only the body and selected outfit render, about 14–15k triangles combined. All six outfits are bundled in one GLB. Storyteller, Professor, Manager, Adventure and Banker are connected. Administrator is an asset only. No changes to authentication, D1, Worker endpoints, account data, real rewards, adult permissions or the Pages workflow.
- Previous features include a 5 m foyer, 97-cell Laurel Maze, nine seated reading environments and shared VR pace controls. See the previous checkpoint at 18a3526 for earlier release details.

## Verification

- GitHub Pages deployed 53dbba2. Eight files including the 1,035,312-byte GLB matched byte for byte. Live Chromium opened /?start=house, loaded the model and street scene behind the sign-in screen and reported no page errors. No login attempted.
- Passed node tests/character.cjs, node tests/estate.cjs, node tests/street.cjs and node realms/fireside/tests/smoke.cjs. Coverage includes the real GLB, clip playback, skin weights, all wardrobes, both house halls, bathroom collision, yard, simulated XR household controls, practice ATM, grip and release, maze, movement and reader controls.
- Local Chromium software WebGL at 920×600 and 390×844 with external requests blocked and config mocked. Verified model loading, house arrival, Ask Gio, toggling a practice item, opening Number Club, library return and house reentry. Also inspected desktop room views. Physical Quest, real phones, signed-in live gameplay and performance on device remain unverified.

## Next priorities

1. Quest walkthrough: test Standard and Gentle speeds, both hands, approach Gio, mark practice items and close the panel. Play Number Club. Check thresholds, desk and tub collisions, both stairs, books, maze exits, garden ball and ATM. Profile frame timing, draw calls and comfort.
2. Review the stylized face and garments against the approved art. Refine hand poses and facial deformation. Add walking, sitting and richer wardrobe transitions. No external asset is required to run this version. More detailed character art would need a compatible artist-authored mesh or further sculpting.
3. Keep voice, tutoring, verified household tasks and administrator assistance separate from local practice. Regression-test authenticated family, multiplayer, game, reading and admin flows with dedicated accounts.
