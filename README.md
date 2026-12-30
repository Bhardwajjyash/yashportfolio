# Yash Bhardwaj · Inside the Build

[Portfolio](https://bhardwajjyash.vercel.app/) · [RowTwine case study](https://bhardwajjyash.vercel.app/projects/rowtwine) · [Verification notes](docs/verification.md)

![Portfolio opening with Earth, Hisar and the YB monogram](docs/home.webp)

The home page opens on Hisar, India. Visitors can jump directly to work, read the engineering walkthrough, explore my studies at BPIT or download my résumé. The MacBook only appears after a visitor opens a project.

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

- **Home** uses my original space theme, cyan accents, Orbitron headings and Hisar coordinates. The Earth is a locally rendered globe with CSS depth and pointer motion.
- **Work** features RowTwine, BhejaFry and SAMS. Yash.Album, Foggy Vehicle Detection, Plant Disease CNN and Produtrix are in the archive.
- **Project pages** have individual URLs. A closed MacBook rotates into view, opens on its hinge and shows a boot animation before displaying the selected project. Skip with Escape, replay the sequence, or drag the chassis with a mouse and use Reset view. Case study jumps straight to the written walkthrough.
- **Under the hood** follows a BhejaFry guess from the player to a room event. Adjust the time left for a first-place guess in a 30-second round. The local example uses the game's placement and time rules.
- **Keyboard** users can tab to the skip link. Press `?` outside a form to open the command menu. Try `whoami`, `work`, `about`, `contact`, `get resume`, `clear` or `help`. Escape closes dialogs.
- **Audio** starts off. The explicit toggle enables short, original Web Audio effects for the current page session. The site works silently.
- **Contact** provides a real email link and copy button, direct social profiles and the résumé. There is no form service to configure.

[Mobile home](docs/mobile.webp) · [Project boot](docs/boot.webp) · [RowTwine on desktop](docs/rowtwine.webp) · [Mobile project](docs/project-mobile.webp)

## Content and maintenance

| Location | Responsibility |
| --- | --- |
| `src/data/projects.js` | Ordered project list, story, evidence, destinations, preview images and featured status |
| `src/data/profile.js` | Canonical domain, email, social profiles, education and internship |
| `src/data/academics.js` | Existing semester and annual records, grades and distinctions |
| `src/app/projects/[slug]/page.js` | Static routes, case studies, metadata and next project |
| `src/components/ProjectStage.js` | Screen content and project controls |
| `src/lib/laptop.js` and `projectMotion.js` | Procedural geometry, projection, timing, pointer control and disposal |
| `src/app/globals.css` | Stylesheet entry point. Base tokens, Earth theme, sections and device rules are imported here. |
| `src/lib/soundEngine.js` | Short synthesized interface sounds |

### Add a project

1. Copy a record in `src/data/projects.js`. Use a unique URL-friendly slug and a verified name, role, category, pitch, stack and flow. Set `featured: true` to include it in selected work. Array order controls navigation.
2. Fill in `problem`, `approach`, `product`, `system`, `decision`, `challenge` and `result`. Keep unpublished URLs empty. Use `live`, `source` and `docs` only where verified.
3. Store genuine screenshots as WebP under `public/work`. The current captures are 1440 × 900. Set `images` to pairs such as `[['editor', 'Workflow editor showing four steps']]`. Omit it for a text-based project overview. Featured items use a screenshot and a live URL. Add a matching art rule in `sections.css` if needed.
4. Check the live site allows iframe embedding before enabling a live screen. Sites that deny framing should use an image linked to the site. Keep externally embedded projects sandboxed and check their authentication requirements.
5. Run lint and a production build. Visit the generated route directly and through the project link. Check the mobile layout, open the fallback with reduced motion, and verify the canonical URL and sitemap. The static route generator and sitemap read the list automatically.

### Projection and loading

The outer case measures 16 × 10.35 model units. Subtracting the side edges, top bezel and chin gives 15.50 × 9.69. A single transform maps a 1550 × 969 CSS viewport to that surface at 100 pixels per model unit. Device pixel ratio only changes the canvas resolution. The previous outer-shell aspect ratio and fixed borders produced a different usable screen at each size.

The homepage has no laptop canvas. Three.js loads on project pages. A frame loop runs during the launch and on demand for inspection. Static text, screenshots and project links remain available on the reduced-motion and non-WebGL paths. Context loss and the setup timeout also switch to the flat view. The animated light is part of the boot sequence.

### Project evidence and limitations

- [RowTwine](https://rowtwine.vercel.app/) documents its [workflow blocks](https://rowtwine.vercel.app/#/docs) and [on-device processing](https://rowtwine.vercel.app/#/privacy). The live sample produced 1,248 input rows, 1,186 unique orders and 876 paid orders. These are sample row counts. Its framing policy denies embedded pages, so the laptop switches between real homepage and editor captures. A separate five-row example runs locally and exports CSV.
- [BhejaFry](https://bhejafry.fun/), [SAMS](https://bpit-portal.vercel.app/) and [Yash.Album](https://yash-album.onrender.com/) can appear live. Opening these projects contacts their respective hosts. Render may need time to start. Authentication and third-party cookies may require opening a separate tab.
- The [plant demo](https://plant-disease-recognition-by-bhardwajjyash.streamlit.app/) may sleep. The archive uses project summaries where no working public screen was available. No public repository was confirmed for RowTwine, BhejaFry or Produtrix. No public deployment was confirmed for Foggy Vehicle Detection or Produtrix.
- Public source links are included for [SAMS](https://github.com/Bhardwajjyash/BPIT_Portal), [Yash.Album](https://github.com/Bhardwajjyash/Yash.Album), [Foggy Vehicle Detection](https://github.com/Bhardwajjyash/foggy-vehicle-detection-) and [Plant Disease CNN](https://github.com/Bhardwajjyash/Plant_disease_recognition).

## Deployment

The existing Next.js deployment can build with `npm run build`. The homepage, project pages, robots file and sitemap are prerendered. Use the Next.js preset on a compatible host such as the existing Vercel project. Default Next.js image optimization needs a compatible runtime. There is no custom application server or paid API. Free plans may limit traffic, builds or image transformations and may change. The portfolio domain is set in `profile.js`.

## Assets and credits

- The portrait, résumé, project details and existing device emblem come from the original portfolio. The emblem is an Apple trademark used to identify the device. The personal YB monogram, orbital paths, coil, star field, shader, laptop geometry and interface sounds were made for this design.
- The globe was rendered from the original portfolio's three-globe [day](https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg) and [night](https://unpkg.com/three-globe/example/img/earth-night.jpg) maps. See [NASA Blue Marble](https://science.nasa.gov/svs/blue-marble-2002/) for the Earth imagery and credits.
- The screenshots are captures of the linked applications. Their branding belongs to the respective projects. No reference-site artwork or music is included.
- Orbitron, Geist and IBM Plex Mono are served locally through Fontsource under the SIL Open Font License. Three.js uses the MIT license. Copies are in [public/licenses](public/licenses).
