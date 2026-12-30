# Viva notes

## Architecture
- `app/`: pages, and API route handlers in `app/api/`.
- `components/`: reusable UI. `lib/`: database, login, validation and rules.
- `lib/game/`: the game in plain JavaScript, no React. `GameCanvas.jsx` connects it to the page.

## A request, from click to database
Admin presses **Ban** → `UserManager.jsx` → `useApiList.send()` calls `fetch` with `PATCH /api/admin/users/[id]` → the route calls `requireRole("admin")` → `updateOne` in MongoDB → JSON `{ ok, data, error }` → a toast appears and the list reloads.

## Login and roles
Passwords are hashed with bcrypt. Login sets a signed JWT in an httpOnly cookie (7 days), so page scripts cannot read it. `proxy.js` only checks that you are logged in. The real role is read from the database in `requireRole` (API) and `requirePageRole` (pages), so a ban or role change applies at once.

## Game loop
`requestAnimationFrame` calls `update(dt)` then `render()`. `dt` is the seconds since the last frame, so speed is the same on 60 Hz and 144 Hz. States: menu, ready, running, paused, gameover.

## Difficulty
Speed rises from 380 towards 760 px/s on a curve that levels off. Arrival gaps shrink but never drop below 0.75 s. Obstacles and twists unlock at the scores stored in `gameConfig`.

## Likely questions
1. **Why the App Router?** Folders become routes, with one shared layout and route handlers.
2. **Server or client component?** Server by default. `"use client"` is for state, events and browser features.
3. **Why cache the MongoDB connection?** Serverless functions would otherwise open too many.
4. **Why hash passwords?** A leaked database then does not reveal them directly.
5. **Why check roles on the server?** Anyone can call an API without using our buttons.
6. **401 or 403?** 401 means not logged in, 403 means not allowed.
7. **How is cheating limited?** `lib/anticheat.js` checks time, distance and obstacle counts; there is a rate limit.
8. **Why Vercel Blob?** Vercel's file system cannot keep uploads.
9. **What is the dynamic route?** `/players/[id]`: the id comes from the URL.
10. **How does night mode persist?** `localStorage`, applied by a small script before the page paints.

## Easy live changes
1. **Jump higher:** in `lib/game/constants.js` change `JUMP_VELOCITY` from 620 to 720.
2. **Unlock an obstacle early:** Admin panel → Game settings → Bamboo wall → Unlock score 0. Reload Play.
3. **Theme colour:** change `--pink` in `app/globals.css`.

A completely new obstacle needs code (its drawing and hitbox in `lib/game/obstacles.js`); the admin panel only configures supported ones.
