# Gio’s World development checkpoint

## Seated Reading Realms update

Implementation bd0292e changes realms/fireside/index.html and realm.js and adds seated.js and tests/seated.cjs. All nine rooms use the right stick for 30-degree turns, forward to move the book away, back to bring it closer and stick click to recenter. The library and street keep their movement controls. Seated simulation, controller tests and reader smoke passed. First Pages deploy failed during artifact lookup. This checkpoint push retries publication. Verify seated.js on the live route and test comfort on Quest.
## Current private release

Latest implementation e527ee3 (city), 04b176d (Black Authors Wing and shelf interaction), 84ad6d3 (controllers). Phases 2–5 in private testing. House and character release 53dbba2 / 0cccf26 remains in place.

- Open https://visitgio.win/?start=window for the view, /?start=wing for the Black Authors Wing or /?start=house for the expanded house. The usual sign-in and default street arrival remain. The wing extends the upstairs central hall. The chalkboard faces into the wing. Meet the writers opens the catalogue.
- index.html, wing.js and voices.js add eight selections. Four public-domain poems or excerpts and four original author portraits use the existing reader and quiz system. Face-out copies also appear on selected downstairs shelves. Other spines remain category selectors.
- valley.js and assets/valley.jpg use a generated mountain panorama inspired by the supplied reference. Foreground towers, vegetation, elevated rail, six train cars and three original aircraft are geometry. The view loads on approach. Reduced motion pauses traffic. The entrance measured 45 calls and 72,108 triangles in one desktop Chromium software-WebGL frame, down from 149,848 triangles in the first pass. This is not Quest frame timing.
- gio-vr.js, culdesac.js and realms/fireside/{index.html,realm.js} provide controller-driven gloves and input fallback. Right stick walks, left runs, both strafe, click either stick to turn toward that hand. Pull the trigger in empty space for navigation. Grip a displayed cover up close or by ray, trigger to read, grip again to put back. Trigger alone opens a cover or shelf. Read here in VR stays in session. Opening Reading Realms navigates out of the current XR session. Gloves follow controllers, without optical finger tracking.

## Verification and next tests

- GitHub Pages published e527ee3. Nine live files matched byte for byte. Chromium confirmed the window route, city image request, Gio model and sign-in screen with no page errors. No physical headset or signed-in live checks yet.
- Ran every tests/*.cjs and realms/fireside/tests/smoke.cjs. Tests cover controller fallback, movement, 60 simulated seconds of rail and flight motion, reading pages, GLB, house, maze and ATM.
- Local Playwright tests/library-xr.py and tests/library-xr.js passed at 920×600 and 390×844. Simulated both controllers, grip and trigger pickup, reading, returning a book, shelf selection with a visitor standing in front, strafe and wing collision. Local browser checks also opened Dreams and Reading Realms. No real accounts used.
- Next, verify on a physical Quest. Check both gloves, stick directions, selection dots, shelf menus, pages and grip return near the glass and downstairs. Check empty-space navigation from street and door, profile headset timing and inspect window edges in stereo. Test live signed-in permissions, multiplayer and rewards separately.
- Previous house release includes a session-only practice list and study activities. Rebuild Gio with python .github/art/gio.py from the repository root using NumPy. Six outfits share one skeleton, five are connected. Administrator is asset-only. Voice, tutoring, walking and seated animation remain future work. No Worker or database changes.
