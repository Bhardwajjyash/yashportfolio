# Portfolio verification

The production build was served on loopback and tested in headless Microsoft Edge through Playwright. This is a lab check on one Windows machine. Mobile checks use emulation. Physical Android and iOS devices, Safari, Firefox, production traffic, field INP and sustained frame rates were outside this run.

## Checks performed

- `npm run lint` passed. `npm run build` generated the homepage, seven project pages, icons, sitemap and crawler rules.
- Opened the original site at 1440 × 900 and 390 × 844. The previous project iframe filled a shell with fixed borders. The new screen uses the measured inner bounds and a single CSS projection. The homepage loads no laptop canvas.
- Verified viewport width, Earth centring, the projected screen ratio, horizontal and vertical scale, and the screen placement after resizing between portrait and landscape sizes.
- Captured RowTwine playback at 0%, 25%, 50%, 75% and 100% using a controlled browser clock on desktop and phone. Also watched real-time playback. Checked Escape, replay, mouse rotation, reset and simulated WebGL context loss. The latest interaction is a timed project launch. Native scrolling remains available in both directions.
- Tested direct case-study URLs, reloads, history navigation, anchors, mobile menu, keyboard shortcuts, dialog dismissal, indexed skills, grades, scoring controls, sound toggle, the résumé download, mailto destination and clipboard. No email was sent.
- Confirmed the five-row RowTwine example reduces to four unique orders and two paid orders, and downloads CSV. Checked real project HTTP destinations and the embedded guest entry screens. Render may show a wake-up screen. Authenticated workflows and third-party app internals were outside the test.
- Checked reduced motion, JavaScript disabled and forced WebGL unavailability. Ran axe checks on the homepage and RowTwine. Automated checks alone cannot establish full WCAG conformance.
- Verified the résumé, sharing image, favicon, touch icon, robots and sitemap URLs. An unknown project returns HTTP 404.

## Screen sizes

320 × 568, 360 × 800, 375 × 667, 390 × 844, 412 × 915, 430 × 932, 768 × 1024, 820 × 1180, 1024 × 768, 1280 × 720, 1366 × 768, 1440 × 900, 1536 × 864, 1920 × 1080, 2560 × 1440, 3440 × 1440 and an additional 844 × 390 landscape check.

## Local Lighthouse measurements

Lighthouse 13.9.1, mobile defaults, isolated homepage run after moving the decorative coil to a static SVG.

| Measure | Result |
| --- | ---: |
| Performance | 97 |
| Accessibility | 100 |
| Best practices | 100 |
| SEO | 100 |
| First contentful paint | 0.8 s |
| Largest contentful paint | 2.3 s |
| Total blocking time | 120 ms |
| Cumulative layout shift | 0.001 |
| Speed index | 1.8 s |

Scores vary with machine load. The earlier Earth-only build scored 79 in an isolated run and 70 with other browser tests running. The final measurements apply to the local homepage only. Project pages have separate rendering and external requests.

## Visual review

[Home](home.webp) · [Mobile home](mobile.webp) · [Boot](boot.webp) · [RowTwine](rowtwine.webp) · [Mobile project](project-mobile.webp) · [Engineering walkthrough](trace.webp)

The first pass fixed responsive sizing, history navigation and the mobile menu. The visual pass restored the original Earth, Orbitron and cyan identity and moved the laptop exclusively to project openings. The final pass addressed heading contrast, fallback behaviour, preview framing, reduced-motion centring and startup cost.

## Design research

The review used the [Awwwards portfolio directory](https://www.awwwards.com/websites/portfolio/), [Site of the Day archive](https://www.awwwards.com/websites/sites_of_the_day/), [CSS Design Awards](https://www.cssdesignawards.com/) and [FWA](https://thefwa.com/). The references informed these choices.

- **Give visitors an exit.** [Adam Perlis](https://www.awwwards.com/sites/adam-perlis), [Looking for D. V.](https://www.cssdesignawards.com/sites/looking-for-d-v/50883/) and [Georgi Valkov](https://www.cssdesignawards.com/sites/georgi-valkov/50920/) provided examples of interactive portfolios. The project launch has skip, replay and direct navigation.
- **Keep one visual identity across routes.** [Psychoactive Studios](https://www.cssdesignawards.com/sites/psychoactive-studios/50642/), [Oui Will](https://www.awwwards.com/sites/oui-will-2), [Polcode](https://www.cssdesignawards.com/sites/polcode/50865/) and [Arboresens](https://www.cssdesignawards.com/sites/arboresens/50912/) informed the recurring line, typography and restrained navigation.
- **Show products in context.** [Vonder](https://www.awwwards.com/sites/vonder), [Fitosauna](https://www.awwwards.com/sites/fitosauna), [Pyzhevsky](https://www.awwwards.com/sites/pyzhevsky), [Nova Pharmaceuticals](https://www.cssdesignawards.com/sites/nova-pharmaceuticals/50876/) and [The Rechabite](https://www.cssdesignawards.com/sites/the-rechabite/50650/) informed the mix of large imagery, individual project treatments and direct text.

Also checked [Bruno Simon](https://bruno-simon.com/), [Dennis Snellenberg](https://dennissnellenberg.com/), [Lusion](https://lusion.co/), [Active Theory](https://activetheory.net/), [Resn](https://resn.co.nz/), [Locomotive](https://locomotive.ca/), [Unseen Studio](https://unseen.co/) and [Cuberto](https://cuberto.com/). Access varied between live pages, award entries and readable site content. Georgi Valkov timed out, Route 66 showed a verification page, The BrAIn blocked access and Unhued did not provide a usable view. Some heavy interactive sites showed only an opening state. Reference audio was not evaluated.
