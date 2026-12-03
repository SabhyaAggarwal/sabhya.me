# sabhya.me

My personal site. The home page is a 3D circuit board you drive a little RP2040-powered car around; park next to a component to read about the project it stands for. `/classic` has the same content as a normal animated page.

Built with Next.js (static export), React Three Fiber, Rapier physics and Framer Motion. Served by nginx in a container on Orchard.

## Develop

```bash
npm install
npm run dev
```

Open http://localhost:3000. Use `?at=<id>` to spawn next to a landmark, for example `/?at=pancake`.

## Edit content

Everything the site says lives in [`src/data.ts`](src/data.ts): profile text, projects, the smaller "on the bench" list, and where each project sits on the board (`zones`).

## Layout

| Path | What |
|---|---|
| `src/world/` | The 3D board: `Experience` (canvas, camera, lights), `Car`, `Board` (ground, traces, silkscreen, parts), `Landmarks` (one per project), `World` (HUD, intro, controls) |
| `src/classic/` | The classic page |
| `public/` | Static files, including old URLs kept alive (`evp.mp3`, IndexNow key, etc.) |
| `Dockerfile`, `nginx.conf` | Production image: builds the static export, serves it on port 8080 |

## Controls

`WASD` / arrows drive, `Space` jumps, `R` resets, `Enter` opens the project you're parked at. On touch screens there's a joystick and a jump button.
