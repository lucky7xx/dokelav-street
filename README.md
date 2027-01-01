# Dokelav street in 3D

A walkable 3D village street in Dokelav, Gujarat. Next.js shows the Three.js game in a full-screen iframe.

    npm install
    npm run dev      # http://localhost:3000
                     # phone version: http://localhost:3000/game/index.html#phone

- `app/`, `components/` - the Next.js page: loading door, start sign, menu
- `lib/game-bridge.ts` - the messages between the page and the game (the game's side is `public/game/bridge.js`)
- `public/game/` - the working copy of the game (plain JavaScript, Three.js r160 from a CDN)
- `street/` - untouched backup, never edit (not in git)
- `source/` - tools that made the textures, light and people (not in git, holds a private photo)
- `public/game/lib/gsap-core.js` - copied from `node_modules/gsap`, used by the drone shot
- `public/game/batch.js` - draws the whole village in a few draw calls
- `tools/` - `npm run assets` makes the compressed people and pictures again from `street/`
- `docs/` - screenshots of each phase
