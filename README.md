# thecullenstudios.com

The Cullen Studios home page: every game, with links to play it in a browser and get it on the App Store, plus the email sign-up, About, Support and Privacy pages. It's a static site with no server and no framework.

## Add or update a game (about 5 minutes)

1. **Images.** Make a folder `games/<slug>/` and add:
   - `keyart.webp`: title art, about 1600×1000.
   - `icon.webp`: a square illustration, about 320 px, that reads inside a circle (the hero character or vehicle). It orbits the logo at the top of the page, with the game's name under it.
   - `shot1.webp`, `shot2.webp` and so on: screenshots, 16:10 works best.
   - optionally `logo.png`, a transparent wordmark. If there's no logo, the game's name is set in its font.
   - optionally `play.mp4` and `poster.webp`: a 6–10 second muted gameplay loop (960×600, H.264, under about 1.5 MB) and its first frame. List them in `games.json` as `art.clip` and `art.poster`; the clip leads the screenshot strip and plays only while it's on screen.

   The `<slug>` is also the game's subdomain: `<slug>.thecullenstudios.com`.
2. **Entry.** Add an entry to `games.json`. Copy an existing one and change it. The fields:

   | Field | What |
   |---|---|
   | `order` | Position on the page (1 is first) |
   | `slug`, `name`, `tagline`, `pitch` | The game's identity and copy |
   | `genre`, `platforms` | The little chips, for example `"Arcade platformer"` and `["iPhone","iPad","Browser"]` |
   | `status` | `demo` (Free demo live), `live` (Out now), `soon` (Coming soon) or `dev` (In development) |
   | `web_live` | `true` once the browser version is up. The **Play free in your browser** button then appears. |
   | `play_url` | Only if it isn't `https://<slug>.thecullenstudios.com/` |
   | `store.app_store` | The App Store link. While it's empty the button reads "App Store: coming soon". |
   | `price` | One line under the buttons, or `""` for none |
   | `colors` | `bg`, `ink`, `accent` (button colour), `accent_ink` (text on the button) |
   | `scene` | The animated background: `bands`, `rings`, `network`, `fuse`, `countdown`, `traces`, `haze`, `board` or `stars` (generic) |
   | `scene_colors` | Four colours for the scene: background first, then three accents |
   | `font.family` | Optional. The game's display face, which must be listed in `assets/css/game-fonts.css` (woff2 in `assets/fonts/games/`). |
   | `hidden` | `true` keeps a game off the page without deleting it |
3. Run `python3 build.py --check`. It rewrites `index.html`, `sitemap.xml` and `config.js`, and fails if an image is missing.
4. Commit and push. The site updates in a minute or so.

New background scenes go in `assets/js/scenes-games.js`. There's one example per game there; add one with `Scenes.add('name', fn)`.

Don't edit `index.html` by hand: it's generated. Change `templates/index.html` (the page) or `games.json` (the games) instead.

## Analytics and email

These live in the `"stack"` block of `games.json`, the same Cullen Studios stack the game sites use (`assets/js/stack.js`, copied as-is from the Jupiter Approach site):

- **Umami:** set `UMAMI_WEBSITE_ID` to the ID of a website for thecullenstudios.com in Umami Cloud. While it's empty, nothing loads.
- **Cloudflare Web Analytics:** set `CF_WEB_ANALYTICS_TOKEN` if you want the beacon. If the domain is proxied by Cloudflare, automatic setup works without it.
- **Kit:** `KIT_FORM_ID` is the Cullen Studios form, the same one Jupiter uses. Set `KIT_TAG_ID` to tag studio-site sign-ups (for example a `cullen-studios-site` tag).
- **Hosts:** analytics only run on the hosts listed in `ANALYTICS_HOSTS`, so previews and local runs never count.

Events sent to Umami: `play_web` and `play_web_art` (Play buttons), `app_store`, `hero_play`, `notify_me_submitted`. Each carries the game's slug.

## Hosting: GitHub Pages, with DNS in Cloudflare

The domain is registered at GoDaddy, but its DNS is run by Cloudflare, so DNS records are changed in Cloudflare, not GoDaddy.

1. In the repo, go to **Settings → Pages**: deploy from the `main` branch, root folder. The `CNAME` file already says `thecullenstudios.com`.
2. In **Cloudflare → thecullenstudios.com → DNS** (already set up on Dec 6, 2026):
   - Four `A` records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
   - A `CNAME` record for `www` pointing to `stevecullenmedia.github.io`.
   - All set to **DNS only** (grey cloud), so GitHub can issue the HTTPS certificate.
   - Each game's subdomain is a `CNAME` to `stevecullenmedia.github.io`, like `jupiter-approach`. Don't touch the email, Microsoft or Kit records.
3. Back in **Settings → Pages**, tick **Enforce HTTPS** once the certificate is issued (usually under an hour).
4. Optional, afterwards: switch the records to **Proxied** (orange cloud) for Cloudflare's visitor counts. Set **SSL/TLS** to **Full** first, never Flexible, or the page reloads forever.

Claude sessions on the Default environment can change these records: a Cloudflare API token (DNS Edit and Zone Read on this domain only, expires Dec 6, 2027) is saved there as a network secret. Delete it in Cloudflare under My Profile → API Tokens to revoke it.

## Files

| Path | What |
|---|---|
| `games.json` | The list of games and the stack settings |
| `templates/index.html` | The page template |
| `build.py` | Builds `index.html`, `sitemap.xml` and `config.js` |
| `assets/css/site.css` | Studio styles. The five-line design brief is at the top. |
| `assets/js/site.js` | Hero orbit, reveal-on-scroll, card tilt and the email form |
| `assets/js/scenes*.js` | The animated canvas backgrounds. They pause off-screen and stay still for anyone who asks for reduced motion. |
| `privacy.html`, `support.html` | Studio-wide policy and help |
| `brand/` | The Cullen Studios logo kit (README inside), also served at /brand/ |

Run it locally with `python3 -m http.server` and open http://localhost:8000.
