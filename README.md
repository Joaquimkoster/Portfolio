# Tech Portfolio — Joaquim Köster

Personal portfolio of Joaquim Köster, built with React + Vite. It includes projects, skills, Portuguese and English versions, and an interactive 3D globe. On phones, navigation moves into a three-dot menu.

## Run

Requires Node.js 20.19+ or 22.12+.

```sh
git clone https://github.com/Joaquimkoster/Portfolio.git
cd Portfolio
npm ci
npm run dev
```

To open it on a phone on the same Wi-Fi network, run `npm run dev -- --host 0.0.0.0` and open the `Network` address that Vite prints. Keep the server running while you browse.

## Check and build for production

```sh
npm run lint
npm run build
npm run preview
```

To publish, upload the contents of `dist/` to any static host. The build uses relative paths, so it also works from a subdirectory. Navigation uses anchors and needs no route configuration on the server.

`node_modules/`, `dist/`, local settings and credentials are kept out of Git. Install dependencies with `npm ci` and generate `dist/` with `npm run build`.

## Structure

- `src/main.jsx`: React entry point, with StrictMode.
- `src/App.jsx`: page layout and language state.
- `src/components/`: navigation, hero, about, skills, projects and footer.
- `src/data.js`: technologies, projects, images and links.
- `src/translations.js`: Portuguese and English text.
- `src/hooks.js`: language, active section, motion preference and scroll effects.
- `src/index.css`: styles and responsive rules.
- The social icons change color on hover and keyboard focus: blue for LinkedIn, purple for GitHub, a gradient for Instagram, red for YouTube and light blue for email.
- `public/img/`: local images and icons, copied into the build by Vite.
- `scripts/`: Python scripts that generate the 3D globe from the original model (see below). They are not part of the build.

## Interface details

- On the home page, the line of focus areas (HPC, AI, scientific computing, web) is typed out like a terminal command, with a blinking cursor. The text comes from `hero.focus` in `src/translations.js`, separated by `|`, and the footer uses the same text.
- While the 3D globe loads, a circular indicator shows the download percentage and fades out once the model appears.
- The KosterTI and TAURIVAN cards show the companies' logos (`public/img/kosterti-logo.png` and `public/img/taurivan-logo.svg`). A project with neither an image nor a logo shows "DO NOT CROSS" caution tape instead.
- With `npm run dev`, JavaScript errors appear in a red box on the page itself, which helps when testing on a phone. This is not included in the production build.

## 3D globe in the About section

The original Blender model is `src/models/earth.glb`. The page uses `src/models/earth-smooth.glb`, a derived version with a subdivided sphere and smooth normals that remove the faceted outline. The texture is kept; the markers are fitted to the surface and the arc is repositioned to connect their centers without sinking into the planet. To replace the model, keep the original at that path and run `python3 scripts/smooth-earth.py`. The process also uses `scripts/earth_effects.py` to generate the layers, the animations, `earth-details.json` with the marker positions, and `earth-sunlight.hdr` with the lighting. Vite's `?url` import produces the file addresses in the build, including from subdirectories.

`src/components/EarthGlobe.jsx` loads `@google/model-viewer` in a separate chunk when the globe gets close to the screen. The GLB loads lazily with a transparent background. The local HDR map simulates sunlight with soft ambient fill, keeping the Earth and clouds matte, with no specular reflections. The initial view shows the Americas, with a fixed distance and zoom disabled. Auto-rotation runs at 6°/s and resumes after 2 seconds without interaction. Mouse and touch can rotate it.

The cloud layer uses a local transparent texture from the official Three.js examples; its source and license are in `src/models/textures/`. The built-in `EarthDetails` animation moves the clouds, pulses the markers every 2.4 seconds and sends three particles along the arc every 8 seconds. No per-frame JavaScript loop drives these effects. Country names use Model Viewer hotspots, follow the markers and hide on the far side of the globe.

The reduced-motion preference turns off the rotation, the GLB animation and the CSS pulses. Animations also stop when off screen, through Model Viewer's visibility handling.

The About layout keeps the text and globe side by side on larger screens and places the globe below the text up to 760 px. The framing and fixed distance are set as viewer attributes; size and alignment live in `src/index.css`.

The language choice is saved in `localStorage` under the `portfolio-language` key. The effects respect the browser's reduced-motion preference.
