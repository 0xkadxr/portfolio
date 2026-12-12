# KΛDΣR · the room + KΛDΣR OS (v4)

One site, two ways to see it:

- **`index.html` · the room.** A real-time 3D model of the room in `kader_room_4k.jpg`. Scrolling moves the camera from object to object; each object opens a chapter: films (the Canon on its tripod), photography (the print wall), clubs (organizer badges on the pegboard), design (the logo wall), 213wear (the rack), security (the desk), contact.
- **`os.html` · KΛDΣR OS.** The yellow operating-system version (windows, dock, terminal), same content. The room's main monitor opens it: the camera flies into the screen and the OS boots. "← Room" in the OS menu bar (or `room` in its terminal) comes back.

## Live

**https://www.kaderbmr.xyz** (the room at `/`, the OS at `/os.html`). Hosted on Vercel (project `kaderbmr`); domain at GoDaddy.

- `www.kaderbmr.xyz` is the main address: GoDaddy DNS has `CNAME www → c047a404104f3422.vercel-dns-017.com`, Vercel serves it with a Let's Encrypt certificate.
- `kaderbmr.xyz` (no www) uses GoDaddy domain forwarding (to kaderbmr.vercel.app), and `kaderbmr.vercel.app` redirects to `www.kaderbmr.xyz` (rule in `public/vercel.json`). Optional: change the GoDaddy forwarding target to `https://www.kaderbmr.xyz` to save one hop.
- Keep www as the main address: GoDaddy's permanent forward of the bare domain to vercel.app is cached by browsers, so making vercel.app redirect to the bare domain would create a loop for them.
- Publish a new version: `npm run deploy` (builds, then uploads `dist/` to production). The Vercel login is stored on this Mac; on another computer run `npx vercel@69.1.0 login` first.
- `public/vercel.json` also adds year-long caching for the hashed files in `assets/` and security headers (nosniff, referrer policy, no framing, no camera/mic/location).
- Link previews and canonical links use `VITE_SITE_URL`, set in `vite.config.ts` (`https://www.kaderbmr.xyz`).

## Run it

```bash
npm install
npm run dev        # http://localhost:5173 (or the port Vite prints) · /os.html for the OS
npm run build      # static site in dist/
npm run preview
```

Add `?skip` to a URL to skip the loader (room) or the boot screen (OS).

## Dark and light

The moon/sun switch in the room's nav flips the room between night and day, and the choice is remembered.

- **The page:** the colors fade together (`src/styles/site.css`, `[data-theme='light']`).
- **Light mode intro:** nothing sits behind it. The text turns white with a soft shadow, like text on a photo. The nav turns into a plain solid bar once you scroll into the chapters.
- **The KΛDΣR letters on the wall:** in light mode they light up in glowing yellow, like an illuminated sign. In dark mode they stay dark letters with a yellow backlight, as in the photo.
- **The 3D room:** eases from night (LED light) to day (white walls, sun through the blinds) over about a second (`src/scene/theme.ts`).
- **KΛDΣR OS:** always keeps its original yellow design.

## Speed

- The 3D only redraws when something moves (camera, theme, mouse). While you read, it ticks at 15 fps for the small animations, so scrolling stays smooth.
- **All lights are real** (no glow pools): spotlights on the frames, the print wall, the pegboard and the slat edges, plus the desk lamp, the LED panel, the sign light and the sun (light mode only).
- **The main ceiling light** (round flush-mount above the desk) is on at night, warm yellow, with real shadows; it is off by day.
  - It and the sun take turns, so each mode has the same number of shadow-casting lights.
  - Its shadows are nearly free; the light itself costs about 15%.
  - The 1.35× resolution cap wins that back: about 87–88 fps moving, the same as without the light, measured in the same session.
- Shadows are drawn once at start-up (the sun's too), so switching night ↔ day never stalls (longest frame during a switch: 25–33 ms).
- Single-pass anti-aliasing (FXAA) and a plain floor material. The 3D download is 410 KB gzipped.
- The resolution is capped at 1.35× and drops automatically when the frame rate falls under 55 fps.
- The loader lets you in after 2.5 s at most, and the room fades in when it's ready.

## Change the content

All text and links are in `src/content/content.ts`. Both pages read it.

- Photos: `public/photos/<name>.webp` (full size) and `<name>-sm.webp` (thumbnail), listed in `photography.photos` with their series.
  - Series: `kl-` Kuala Lumpur, `car-` cars, `dz-` Algeria, `estin-` campus.
  - Metadata is stripped. Two readable licence plates are blurred.
- Films: the four most-viewed videos on the channel (as of 12 Dec 2026), in `signal.films`.
- Clips: `public/reel/clip-NN.mp4` + `.jpg` poster, listed in `photography.clips`. They are your original clips, whole and at real speed, re-encoded small (540×960, no sound).
- Club logos: `public/clubs/<id>.webp`. ESTIN logo: `public/brand/estin-light.webp` (for dark backgrounds) and `estin-ink.webp` (for light ones).
- The six prints on the 3D wall: `PRINT_FILES` in `src/scene/room/Studio.tsx`.

## Where things are

| Path | What |
|---|---|
| `src/scene/room/Shell.tsx` | walls, floor, ceiling, window with blinds, ceiling track spots |
| `src/scene/room/LogoWall.tsx` | slat wall, LED edges, the round logo, the backlit KΛDΣR letters, the ٢١٣ sign |
| `src/scene/room/Desk.tsx` | desk, both monitors (the main one opens the OS), speakers, lamp, PC, iPhone, chair; places the IZEM can (where the mug used to be) and the Osmo |
| `src/scene/room/IzemCan.tsx` | the IZEM Energy can, in the desk lamp's light left of the keyboard: real size (Ø 53 × 134 mm); its label is unwrapped from the product sheet into one 360° texture (`public/props/izem-label.webp`), the lid is the sheet's top view |
| `src/scene/room/Wear.tsx` | left-wall gallery (two 213wear tees + my portrait, `public/work/kader-portrait.webp`, printed black and white; the file carries no metadata), clothing rack, shoe boxes, monstera |
| `src/scene/room/Studio.tsx` | print wall, pegboard with club badges, LED panel, the film camera on its tripod, shelves, ESTIN plaque |
| `src/scene/room/CanonR6.tsx` | Canon EOS R6 Mark II + RF 24-105mm F4 L at real size: grip, viewfinder hump, dials, red L ring, coated front glass, vari-angle screen flipped out with the live view, front tally lamp blinking |
| `src/scene/room/OsmoPocket.tsx` | DJI Osmo Pocket 4 at real size: gimbal head that pans slowly, landscape screen (a KL photo with the record UI), buttons, joystick, orange record ring, status LED |
| `src/scene/room/merge.ts` | `bake()`: merges a prop's parts per material, so detailed props cost a few draw calls |
| `src/scene/tex.ts` | every texture drawn in code (wood, rug, screens, badges, leaves) |
| `src/scene/CameraRig.tsx` | one camera shot per chapter, plus the fly-into-the-monitor move |
| `src/components/` | the page: nav, loader, chapters, photo viewer, film player |
| `src/styles/site.css` | the room page's design |
| `src/kos/` | KΛDΣR OS (from v2, plus the Photos and Clubs apps) |
