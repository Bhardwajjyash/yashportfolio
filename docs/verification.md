# Portfolio verification

The production build was served on loopback and tested in headless Microsoft Edge through Playwright. This is a lab check on one Windows machine. Mobile checks use emulation. Physical Android and iOS devices, Safari, Firefox, production traffic, field INP and sustained frame rates were outside this run.

## Checks performed

- `npm run lint` passed. `npm run build` generated the homepage, seven project pages, icons, sitemap and crawler rules.
- Opened the original site at 1440 × 900 and 390 × 844. The previous project iframe filled a shell with fixed borders. The new screen uses the measured inner bounds and a single CSS projection. The homepage contains one sky canvas and no laptop.
- Verified viewport width, Earth centring, the projected screen ratio, horizontal and vertical scale, and the screen placement after resizing between portrait and landscape sizes.
- Captured RowTwine playback at 0%, 25%, 50%, 75% and 100% using a controlled browser clock on desktop and phone. Also watched real-time playback. Checked Escape, replay, mouse rotation, reset and simulated WebGL context loss. The latest interaction is a timed project launch. Native scrolling remains available in both directions.
- Tested direct case-study URLs, reloads, history navigation, anchors, mobile menu, keyboard shortcuts, dialog dismissal, indexed skills, three grade metrics, sound toggle, the résumé download, mailto destination and the copy handler with an isolated clipboard. No email was sent.
- Confirmed the five-row RowTwine example reduces to four unique orders and two paid orders, and downloads CSV. Checked real project HTTP destinations and the embedded guest entry screens. Render may show a wake-up screen. Authenticated workflows and third-party app internals were outside the test.
- Checked reduced motion, JavaScript disabled and forced WebGL unavailability. Ran axe checks on the homepage and RowTwine. Automated checks alone cannot establish full WCAG conformance.
- Verified the résumé, sharing image, favicon, touch icon, robots and sitemap URLs. An unknown project returns HTTP 404.

## Screen sizes

320 × 568, 360 × 800, 375 × 667, 390 × 844, 412 × 915, 430 × 932, 768 × 1024, 820 × 1180, 1024 × 768, 1280 × 720, 1366 × 768, 1440 × 900, 1536 × 864, 1920 × 1080, 2560 × 1440, 3440 × 1440, 844 × 390 and 960 × 620. These are viewport checks, not benchmarks on physical devices.

## Flight, Earth and project checks

- Inspected the galaxies, spiral-arm acceleration, cloud crossing, solar system, globe approach and title reveal at controlled points on desktop and mobile. Watched the production build with real timing, checked replay and skip, and confirmed the first scroll introduces Yash. The opening and scroll prompt omit the hometown label.
- Simulated noon and midnight in India in the browser and compared the day surface, night lights and projected position. Checked the sign of the solar elevation at both times across the seasons, including February 29. The clock and Sun use the visitor’s system time. The weather, Moon and ISS are artistic approximations.
- Exercised the worker and the on-page renderer. Checked the phone requests for the lighter map set, skipped the opening, replayed it, scrolled out of the flight and forced context loss in the on-page renderer. Checked that the reduced-motion and scripting-disabled layouts expose the introduction and work without the loader.
- Followed the personal introduction to Work. Used the desktop project selectors, the keyboard command menu, the phone menu and direct anchors. Reviewed the six CGPAs, the six SGPAs, marks for semester three, the three annual scores and the visible line on both screen sizes.
- Opened RowTwine from the gallery, checked the 1550 × 969 viewport, replayed the device entrance and returned to the project gallery. These tests use the existing project screens. No external accounts or forms were submitted.

## Local Lighthouse measurements

Lighthouse 13.9.1 with mobile defaults, using the production build on loopback. These are lab results on one Windows machine. A full intro includes the 8.25-second flight after map loading. The paint metrics do not measure the end of that flight.

| Measure | Earlier galaxy build | Final build |
| --- | ---: | ---: |
| Performance | 86 | 88 |
| Accessibility | 100 | 100 |
| Best practices | 100 | 100 |
| SEO | 100 | 100 |
| First contentful paint | 1.1 s | 1.2 s |
| Largest contentful paint | 1.1 s | 1.2 s |
| Total blocking time | 540 ms | 460 ms |
| Cumulative layout shift | 0 | 0 |
| Speed index | 3.2 s | 3.3 s |

Mobile textures total about 584 KB versus 1.50 MB for the desktop set. Results will vary with network, GPU and system load.

## Visual review

[Home](home.webp) · [Mobile home](mobile.webp) · [Boot](boot.webp) · [RowTwine](rowtwine.webp) · [Mobile project](project-mobile.webp) · [Galaxies](galaxies.webp) · [Flight](flight.webp) · [Solar system](solar-system.webp) · [About](about.webp) · [Work](work.webp) · [Archive](archive.webp) · [Academic growth](growth.webp)

The close-up follows a projected point on the sphere. The spiral galaxies, solar system, star field, fog, ISS geometry, motion paths and grade plot are generated for this portfolio. The reference pass included [Orchestrated](https://orchestrated.nl/), [UZU](https://nzn.co.jp/en/), [Frantz Lamothe](https://frantz-lamothe.com/) and [JAB.DEV](https://www.joseadrianbuctuanon.dev/). The opening, gallery pacing and immediate navigation take inspiration from those examples. All project screens remain Yash’s own.

## Design research

The review used the [Awwwards portfolio directory](https://www.awwwards.com/websites/portfolio/), [Site of the Day archive](https://www.awwwards.com/websites/sites_of_the_day/), [CSS Design Awards](https://www.cssdesignawards.com/) and [FWA](https://thefwa.com/). The references informed these choices.

- **Give visitors an exit.** [Adam Perlis](https://www.awwwards.com/sites/adam-perlis), [Looking for D. V.](https://www.cssdesignawards.com/sites/looking-for-d-v/50883/) and [Georgi Valkov](https://www.cssdesignawards.com/sites/georgi-valkov/50920/) provided examples of interactive portfolios. The project launch has skip, replay and direct navigation.
- **Keep one visual identity across routes.** [Psychoactive Studios](https://www.cssdesignawards.com/sites/psychoactive-studios/50642/), [Oui Will](https://www.awwwards.com/sites/oui-will-2), [Polcode](https://www.cssdesignawards.com/sites/polcode/50865/) and [Arboresens](https://www.cssdesignawards.com/sites/arboresens/50912/) informed the recurring line, typography and restrained navigation.
- **Show products in context.** [Vonder](https://www.awwwards.com/sites/vonder), [Fitosauna](https://www.awwwards.com/sites/fitosauna), [Pyzhevsky](https://www.awwwards.com/sites/pyzhevsky), [Nova Pharmaceuticals](https://www.cssdesignawards.com/sites/nova-pharmaceuticals/50876/) and [The Rechabite](https://www.cssdesignawards.com/sites/the-rechabite/50650/) informed the mix of large imagery, individual project treatments and direct text.

Also checked [Bruno Simon](https://bruno-simon.com/), [Dennis Snellenberg](https://dennissnellenberg.com/), [Lusion](https://lusion.co/), [Active Theory](https://activetheory.net/), [Resn](https://resn.co.nz/), [Locomotive](https://locomotive.ca/), [Unseen Studio](https://unseen.co/) and [Cuberto](https://cuberto.com/). Access varied between live pages, award entries and readable site content. Georgi Valkov timed out, Route 66 showed a verification page, The BrAIn blocked access and Unhued did not provide a usable view. Some heavy interactive sites showed only an opening state. Reference audio was not evaluated.
