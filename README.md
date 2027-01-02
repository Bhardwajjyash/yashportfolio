# Yash Bhardwaj · From the Milky Way to Earth

[Portfolio](https://bhardwajjyash.vercel.app/) · [RowTwine case study](https://bhardwajjyash.vercel.app/projects/rowtwine) · [Verification notes](docs/verification.md)

![Portfolio opening with Earth, the Moon and the International Space Station](docs/home.webp)

The opening moves from a field of galaxies through a spiral arm of the Milky Way. A cloud bank clears to reveal the solar system, then the camera closes in on Earth and the title unfolds. Scroll to meet me, explore seven software projects and follow my academic progress at BPIT. The MacBook only appears after a visitor opens a project.

## Run locally

Use Node.js 20.9 or later and npm. The development and production builds were checked with Node 24.

```sh
npm ci
npm run dev
```

Visit [localhost:3000](http://localhost:3000). No environment variables, account or API keys are required.

```sh
npm run lint
npm run build
npm start
```

## Explore

- **Home** uses my original space theme, cyan accents and Orbitron headings. The loading ring tracks the completed scene import and five decoded maps. Skip the flight by scrolling, pressing Escape or choosing Skip intro. Replay from the bottom right of the opening scene. The Sun follows the system clock. The Milky Way, solar system, Moon and ISS are illustrative. Orbital paths, planet sizes and speeds are compressed to keep each object legible.
- **Work** features RowTwine, BhejaFry and SAMS. Yash.Album, Foggy Vehicle Detection, Plant Disease CNN and Produtrix are in the archive. Wide screens use vertical scrolling to pan between projects. The selector buttons jump directly to a project. Smaller screens and reduced motion use a vertical list.
- **Project pages** have individual URLs. A closed MacBook rotates into view, opens on its hinge and shows a boot animation before displaying the selected project. Skip with Escape, replay the sequence, or drag the chassis with a mouse and use Reset view. Case study jumps straight to the written walkthrough.
- **Academic growth** plots all six CGPAs. Switch to semester or annual GPA, then hover, tap or focus a point to inspect marks, subjects and credits. The grade distribution and individual distinctions follow the plot.
- **Keyboard** users can tab to the skip link. Press `?` outside a form to open the command menu. Try `whoami`, `work`, `about`, `growth`, `contact`, `get resume`, `clear` or `help`. Escape closes dialogs.
- **Audio** starts off. The explicit toggle enables original filtered noise shaped by the flight, hinge and boot animation. Muting or hiding the page fades the sound. The site works silently.
- **Contact** provides a real email link and copy button, direct social profiles and the résumé. There is no form service to configure.

[Galaxies](docs/galaxies.webp) · [Flight](docs/flight.webp) · [Solar system](docs/solar-system.webp) · [About](docs/about.webp) · [Work](docs/work.webp) · [Archive](docs/archive.webp) · [CGPA](docs/growth.webp) · [Mobile home](docs/mobile.webp) · [Project boot](docs/boot.webp) · [RowTwine on desktop](docs/rowtwine.webp) · [Mobile project](docs/project-mobile.webp)

## Content and maintenance

| Location | Responsibility |
| --- | --- |
| `src/data/projects.js` | Ordered project list, story, evidence, destinations, preview images and featured status |
| `src/data/profile.js` | Canonical domain, email, social profiles, education and internship |
| `src/data/academics.js` | Existing semester and annual records, grades and distinctions |
| `src/app/projects/[slug]/page.js` | Static routes, case studies, metadata and next project |
| `src/lib/studioController.js`, `orbitClient.js`, `orbit.worker.js` and `orbitScene.js` | Flight, scroll, projection, rendering and fallbacks |
| `src/lib/galaxies.js` and `solarSystem.js` | Spiral discs, star particles, planets, rings, asteroid belt and camera approach |
| `src/lib/solar.js`, `surface.js`, `sky.js` and `station.js` | Sun position, terrain, clouds, stars and ISS geometry |
| `src/components/Reel.js` and `AcademicGrowthChart.js` | Project movement and academic records |
| `src/components/ProjectStage.js` | Screen content and project controls |
| `src/lib/laptop.js` and `projectMotion.js` | Procedural geometry, projection, timing, pointer control and disposal |
| `src/app/globals.css` | Stylesheet entry point. Base tokens, Earth theme, sections and device rules are imported here. |
| `src/lib/soundEngine.js` | Short synthesized interface sounds |

### Add a project

1. Copy a record in `src/data/projects.js`. Use a unique URL-friendly slug and a verified name, role, category, pitch, stack and flow. Set `featured: true` to include it in selected work. Array order controls navigation.
2. Fill in `problem`, `approach`, `product`, `system`, `decision`, `challenge` and `result`. Keep unpublished URLs empty. Use `live`, `source` and `docs` only where verified.
3. Store genuine screenshots as WebP under `public/work`. The current captures are 1440 × 900. Set `images` to pairs such as `[['editor', 'Workflow editor showing four steps']]`. Omit it for a text-based project overview. Featured items use a screenshot and a live URL. Define its colour in `journey.css` and the linework in `Contours.js` if needed.
4. Check the live site allows iframe embedding before enabling a live screen. Sites that deny framing should use an image linked to the site. Keep externally embedded projects sandboxed and check their authentication requirements.
5. Run lint and a production build. Visit the generated route directly and through the project link. Check the mobile layout, open the fallback with reduced motion, and verify the canonical URL and sitemap. The static route generator and sitemap read the list automatically.

### Projection and loading

The outer case measures 16 × 10.35 model units. Subtracting the side edges, top bezel and chin gives 15.50 × 9.69. A single transform maps a 1550 × 969 CSS viewport to that surface at 100 pixels per model unit. Device pixel ratio only changes the canvas resolution. The previous outer-shell aspect ratio and fixed borders produced a different usable screen at each size.

The homepage loads its own Three.js scene on capable devices. Where available, a worker renders to OffscreenCanvas and keeps at most one frame in flight. Narrow viewports use lighter maps. Browsers without OffscreenCanvas can draw the same scene on the page. Its frame loop pauses outside the opening and when the tab is hidden. It limits the drawing resolution and lowers it further if frames run slowly. Reduced motion, data saving, failed textures and unavailable WebGL use a static Earth. The laptop code loads only on project pages and animates on launch or inspection. Static text, screenshots and project links remain available on the reduced-motion and non-WebGL paths. Context loss and the setup timeout also switch to the flat view. The animated light is part of the boot sequence.

### Project evidence and limitations

- [RowTwine](https://rowtwine.vercel.app/) documents its [workflow blocks](https://rowtwine.vercel.app/#/docs) and [on-device processing](https://rowtwine.vercel.app/#/privacy). The live sample produced 1,248 input rows, 1,186 unique orders and 876 paid orders. These are sample row counts. Its framing policy denies embedded pages, so the laptop switches between real homepage and editor captures. A separate five-row example runs locally and exports CSV.
- [BhejaFry](https://bhejafry.fun/), [SAMS](https://bpit-portal.vercel.app/) and [Yash.Album](https://yash-album.onrender.com/) can appear live. Opening these projects contacts their respective hosts. Render may need time to start. Authentication and third-party cookies may require opening a separate tab.
- The [plant demo](https://plant-disease-recognition-by-bhardwajjyash.streamlit.app/) may sleep. The archive uses project summaries where no working public screen was available. No public repository was confirmed for RowTwine, BhejaFry or Produtrix. No public deployment was confirmed for Foggy Vehicle Detection or Produtrix.
- Public source links are included for [SAMS](https://github.com/Bhardwajjyash/BPIT_Portal), [Yash.Album](https://github.com/Bhardwajjyash/Yash.Album), [Foggy Vehicle Detection](https://github.com/Bhardwajjyash/foggy-vehicle-detection-) and [Plant Disease CNN](https://github.com/Bhardwajjyash/Plant_disease_recognition).

## Deployment

The existing Next.js deployment can build with `npm run build`. The homepage, project pages, robots file and sitemap are prerendered. Use the Next.js preset on a compatible host such as the existing Vercel project. Default Next.js image optimization needs a compatible runtime. There is no custom application server or paid API. Free plans may limit traffic, builds or image transformations and may change. The portfolio domain is set in `profile.js`.

## Assets and credits

- The portrait, résumé, project details and existing device emblem come from the original portfolio. The emblem is an Apple trademark used to identify the device. The personal YB monogram, spiral galaxies, procedural planets, orbital paths, ISS model, star field, procedural dust, shaders, laptop geometry and interface sounds were made for this design.
- The globe was rendered from the original portfolio's three-globe [day](https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg) and [night](https://unpkg.com/three-globe/example/img/earth-night.jpg) maps. See [NASA Blue Marble](https://science.nasa.gov/svs/blue-marble-2002/) for the Earth imagery and credits. The [cloud mask](https://github.com/mrdoob/three.js/blob/r168/examples/textures/planets/earth_clouds_1024.png) and [Moon](https://github.com/mrdoob/three.js/blob/r168/examples/textures/planets/moon_1024.jpg) are local WebP derivatives of the Three.js examples referenced by the original scene. Solar lighting uses the [NOAA fractional-year approximation](https://gml.noaa.gov/grad/solcalc/solareqns.PDF) and updates every 30 seconds. Terrain, nighttime lights and weather are illustrative imagery.
- The screenshots are captures of the linked applications. Their branding belongs to the respective projects. No reference-site artwork or music is included.
- Orbitron, Geist and IBM Plex Mono are served locally through Fontsource under the SIL Open Font License. Three.js uses the MIT license. Copies are in [public/licenses](public/licenses).
