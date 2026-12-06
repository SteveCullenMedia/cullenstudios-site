# Cullen Studios logo kit

The studio logo: a C with a swoosh, with CULLEN STUDIOS beneath it. Source: Steve's logo work of 4 December 2026, in `jupiter-approach/web/brand` and `vibe-coding/brand`. The SVGs here were traced from those 1200 px masters on 6 December 2026. This folder is published at **thecullenstudios.com/brand/**, so it doubles as a press kit.

## Files

| Folder | What | Use it for |
|---|---|---|
| `svg/cullen-studios-logo.svg`, `svg/cullen-studios-mark.svg` | Masters, `fill="currentColor"` | Web pages: inline it and set the colour with CSS `color`. Scales to any size. |
| `svg/*-white.svg`, `*-black.svg`, `*-cobalt.svg` | The same, with fixed colours | Design tools, slides, anything that can't set a colour itself |
| `png/cullen-studios-logo-{white,black,cobalt}-{600,1200,2400}.png` | Full logo, transparent background | Email footers (600), documents (1200), print and video (2400) |
| `png/cullen-studios-mark-{white,black,cobalt}-{256,800,1600}.png` | The C mark alone, transparent | Small spaces and corners, such as a game's title screen |
| `png/cullen-studios-mark-mask.png` | 240 px alpha mask | Tinting the mark to any colour with CSS `mask-image` (recipe in `jupiter-approach/web/brand/README.md`) |
| `png/cullen-studios-logo-on-{cobalt,night}-1600.jpg` | White logo on a solid background | Social posts and banners |
| `png/cullen-studios-avatar-1024.png` | White mark on a cobalt square | Profile pictures (YouTube, X, App Store developer page) |
| `favicon/` | `favicon.svg`, 32, 180 (Apple touch), 192 and 512 px icons | Website tab icons and home-screen icons |
| `metal/cullen-studios-metal-{wide,square}.jpg` | Brushed metal on black | Splash screens, store pages, video intros. Not for small sizes or on colour. |

## Colours

| Name | Hex | Role |
|---|---|---|
| Cobalt | `#1F3BFF` | The studio's colour: hero backgrounds, avatar, favicon |
| Night | `#0A0F33` | Dark backgrounds; the "black" version of the logo |
| Lemon | `#FFD84D` | The one call to action on a page (Play, Sign up) |
| White | `#FFFFFF` | The logo on cobalt or night |

## Type (studio site)

- **Unbounded** (wide geometric, a match for the lockup's lettering) for headings.
- **Figtree** for body text.

Both are free Google Fonts. The website serves its own copies from `assets/fonts/`.

## Rules

- Leave clear space around the logo of at least the height of the C's stroke.
- Don't stretch, rotate, outline or recolour the logo outside the colours above. The one exception is a game's own title screen, where the small mark may take that game's ink colour.
- Use white on dark or colour, and night (black) on white or light.
- Every game's title screen carries the small mark (studio rule, 4 December 2026).
