# Dokelav street in 3D

A walkable 3D village street in Dokelav, Gujarat. Next.js shows the Three.js game in a full-screen iframe.

    npm install
    npm run dev      # http://localhost:3000
                     # phone version: http://localhost:3000/game/index.html#phone

Add `?stats` to the address to see how a phone is doing: pictures per second, sharpness, late pictures.

- `app/`, `components/` - the Next.js page: loading door, start sign, menu
- `lib/game-bridge.ts` - the messages between the page and the game (the game's side is `public/game/bridge.js`)
- `public/game/` - the working copy of the game (plain JavaScript)
- `street/` - untouched backup, never edit (not in git)
- `source/` - tools that made the textures, light and people (not in git, holds a private photo)
- `public/game/lib/gsap-core.js` - copied from `node_modules/gsap`, used by the drone shot
- `public/game/lib/three/` - Three.js 0.188, made by `npm run three`; nothing comes from another website
- `public/game/batch.js` - draws the whole village in a few draw calls
- `public/game/zone.js` - realistic surfaces, leaves and wind for the whole village, and the things in front of the home
- `public/game/body.js` - skin, hair and eyes
- `public/game/motion.bin` - recorded human movement, made by `tools/build-motion.mjs`
- `public/game/dress.js` - finds free places by the walls and puts cots, pots, drums, plants and cables there
- `tools/` - `npm run assets` makes the compressed people and pictures again from `street/`
- `docs/` - screenshots of each phase

## Your own photos

Put a photo in `photos/` with one of these names and run `node tools/build-street.mjs`: `road`, `gravel`, `litter`, `plaster`, `peel`, `concrete`, `worn`, `brick`, `wood`, `rust`, `bark` (`.jpg`, `.png` or `.webp`).
Take it straight on, in the shade, filling the picture. It replaces the colour; bumps and roughness stay from Poly Haven.

## Pictures used (Poly Haven, CC0)

Street surfaces: dirt_floor, gravelly_sand, dry_decay_leaves, grey_plaster_03, peeling_painted_wall, cracked_concrete_02, concrete_floor_damaged_01, brick_wall_006, wood_peeling_paint_weathered, rusty_metal_04, bark_brown_02.
Leaves, cut from the plants shrub_01, shrub_02 and tree_small_02.

## Movement

Walking, running and standing come from the Carnegie Mellon University Motion Capture Database (mocap.cs.cmu.edu), recordings 07_01, 07_04, 09_07, 35_01, 40_11 and 41_11. The data is free to use, also in products. It was created with funding from NSF EIA-0196217.

## Putting it online (Vercel)

Import the repository at vercel.com/new and press Deploy; no settings are needed. The address of the live site is filled in by itself, so share pictures work.
Every release gets its own address for the game files (`/g/<version>/`), so browsers keep them for a year and still see a new release at once.
`street/`, `source/` (private photo) and `photos/` are never uploaded: see `.gitignore` and `.vercelignore`.
