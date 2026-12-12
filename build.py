#!/usr/bin/env python3
"""Build the Cullen Studios home page from games.json.

    python3 build.py          # writes index.html, sitemap.xml and config.js
    python3 build.py --check  # also fails if any image a game names is missing

Adding a game = one entry in games.json + its images in games/<slug>/. See README.md.
"""
import html, json, os, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SITE = "https://thecullenstudios.com"
E = html.escape


def load():
    with open(os.path.join(ROOT, "games.json"), encoding="utf-8") as f:
        return json.load(f)


def play_url(g, domain):
    return g.get("play_url") or f"https://{g['slug']}.{domain}/"


APPLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6c0-2.4 2-3.6 2.1-3.6-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8-1.6 0-3.1 1-4 2.4-1.7 3-.4 7.3 1.2 9.7.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8 0 0-2.6-1-2.6-3.9zM14 5.5c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1 .1 2.1-.6 2.8-1.4z"/></svg>'
PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13a1 1 0 0 0 1.5.9l10.4-6.5a1 1 0 0 0 0-1.8L9.5 4.6A1 1 0 0 0 8 5.5z"/></svg>'
STATUS = {"live": "Out now", "demo": "Free demo live", "soon": "Coming soon", "dev": "In development"}


def buttons(g, domain):
    out = []
    if g.get("web_live"):
        out.append(f'<a class="btn go" href="{E(play_url(g, domain))}" data-ev="play_web" data-game="{E(g["slug"])}">{PLAY}Play free in your browser</a>')
    else:
        out.append('<span class="btn soon">Browser version coming soon</span>')
    store = (g.get("store") or {}).get("app_store")
    if store:
        out.append(f'<a class="btn line" href="{E(store)}" data-ev="app_store" data-game="{E(g["slug"])}">{APPLE}Get it on the App Store</a>')
    else:
        out.append(f'<span class="btn soon">{APPLE}App Store: coming soon</span>')
    return "\n          ".join(out)


def band(g, i, domain):
    c = g["colors"]
    style = f"--bg:{c['bg']};--ink:{c['ink']};--acc:{c['accent']};--acc-ink:{c.get('accent_ink', c['bg'])};--muted:{c.get('muted', 'color-mix(in srgb,' + c['ink'] + ' 78%,transparent)')}"
    if g.get("font"):
        style += f";--gfont:'{g['font']['family']}',var(--disp)"
    scene_colors = ",".join(g.get("scene_colors") or [c["bg"], c["ink"], c["accent"], c.get("accent2", c["accent"])])
    art = g.get("art", {})
    base = f"games/{g['slug']}/"
    logo = f'<img class="logo" src="{base}{E(art["logo"])}" alt="{E(g["name"])}" loading="lazy">' if art.get("logo") else ""
    title = f'<h3{" class=vh" if logo else ""}>{E(g["name"])}</h3>'
    chips = "".join(f"<li>{E(x)}</li>" for x in [g.get("genre", "")] + g.get("platforms", []) if x)
    chips = f'<li class="st">{E(STATUS.get(g.get("status"), g.get("status", "")))}</li>' + chips
    key = art.get("keyart") or (art.get("shots") or [""])[0]
    playlink = f'<a class="play" href="{E(play_url(g, domain))}" data-ev="play_web_art" data-game="{E(g["slug"])}">{PLAY.replace("<svg", "<svg width=18 height=18")}Play now</a>' if g.get("web_live") else ""
    shots = [s for s in art.get("shots", []) if s != key]
    strip = ""
    clip = ""
    if art.get("clip"):   # a short muted gameplay loop, first in the strip; site.js plays it only while on screen
        poster = f' poster="{base}{E(art["poster"])}"' if art.get("poster") else ""
        clip = (f'<figure class="clip"><video muted loop playsinline preload="none"{poster} aria-label="{E(g["name"])} gameplay">'
                f'<source src="{base}{E(art["clip"])}" type="video/mp4"></video><figcaption><i></i>Gameplay</figcaption></figure>')
    if shots or clip:
        imgs = clip + "".join(f'<img src="{base}{E(s)}" alt="{E(g["name"])} screenshot {n + 1}" loading="lazy">' for n, s in enumerate(shots))
        arrows = '<div class="arw"><button type="button" data-dir="-1" aria-label="Previous screenshots">&larr;</button><button type="button" data-dir="1" aria-label="Next screenshots">&rarr;</button></div>' if len(shots) + (2 if clip else 0) > 3 else ""
        strip = f'<div class="shots"><div class="strip" tabindex="0" aria-label="{E(g["name"])} screenshots">{imgs}</div>{arrows}</div>'
    site = f'<p class="gsite"><a href="{E(g["site_url"])}" data-ev="game_site" data-game="{E(g["slug"])}">{E(g["name"])} website &rarr;</a></p>' if g.get("site_url") else ""
    price = f'<p class="price">{E(g["price"])}</p>' if g.get("price") else ""
    return f'''
    <section class="game{' flip' if i % 2 else ''}" id="{E(g['slug'])}" style="{E(style)}" aria-label="{E(g['name'])}">
      <canvas data-scene="{E(g.get('scene', 'stars'))}" data-colors="{E(scene_colors)}" aria-hidden="true"></canvas>
      <div class="wrap">
        <div class="copy reveal">
          {logo}{title}
          <p class="tagline">{E(g['tagline'])}</p>
          <p class="pitch">{E(g['pitch'])}</p>
          <ul class="chips">{chips}</ul>
          <div class="btns">
          {buttons(g, domain)}
          </div>
          {price}
          {site}
        </div>
        <div class="art reveal d1">
          <div class="tilt"><img src="{base}{E(key)}" alt="{E(g['name'])}: {E(g.get('art_alt', 'game art'))}" loading="lazy">{playlink}</div>
          {strip}
        </div>
      </div>
    </section>'''


def world(g):
    c = g["colors"]
    icon = (g.get("art") or {}).get("icon")
    img = f'<img src="games/{g["slug"]}/{E(icon)}" alt="" loading="eager">' if icon else ""
    font = (g.get("font") or {}).get("family")
    ff = f";--f:'{E(font)}'" if font else ""
    return (f'<a class="world" href="#{E(g["slug"])}" style="--a:{c["bg"]};--b:{c["accent"]};--bi:{c.get("accent_ink", "#000")}{ff}" aria-label="{E(g["name"])}">'
            f'<span class="ball">{img}</span><span class="nm">{E(g["name"])}</span></a>')


def main():
    data = load()
    s, games = data["studio"], [g for g in data["games"] if not g.get("hidden")]
    games.sort(key=lambda g: g.get("order", 99))
    domain = s["domain"]
    check = "--check" in sys.argv
    missing = []
    for g in games:
        art = g.get("art", {})
        for f in [art.get("logo"), art.get("icon"), art.get("keyart"), art.get("clip"), art.get("poster")] + art.get("shots", []):
            if f and not os.path.exists(os.path.join(ROOT, "games", g["slug"], f)):
                missing.append(f"games/{g['slug']}/{f}")
    if missing:
        print("missing images:\n  " + "\n  ".join(missing))
        if check:
            sys.exit(1)

    with open(os.path.join(ROOT, "templates", "index.html"), encoding="utf-8") as f:
        page = f.read()
    playable = [g for g in games if g.get("web_live")]
    def svg(name):
        with open(os.path.join(ROOT, "assets", "brand", name), encoding="utf-8") as f:
            return f.read().replace('<svg ', '<svg aria-hidden="true" focusable="false" ', 1)
    page = (page
            .replace("{{MARK}}", svg("cullen-studios-mark.svg"))
            .replace("{{LOCKUP}}", svg("cullen-studios-lockup.svg"))
            .replace("{{WORLDS}}", "\n        ".join(world(g) for g in games))
            .replace("{{RIBBON}}", "".join(f'<a href="#{E(g["slug"])}">{E(g["name"])}</a>' for g in games * 2))
            .replace("{{BANDS}}", "".join(band(g, i, domain) for i, g in enumerate(games)))
            .replace("{{FIRST}}", E(games[0]["slug"]) if games else "games")
            .replace("{{COUNT}}", str(len(games)))
            .replace("{{PLAYABLE}}", str(len(playable)))
            .replace("{{LD}}", json.dumps({
                "@context": "https://schema.org", "@type": "Organization", "name": s["name"], "url": SITE + "/",
                "logo": SITE + "/assets/brand/cullen-studios-lockup.png", "email": s["email"],
                "owns": [{"@type": "VideoGame", "name": g["name"], "url": play_url(g, domain), "description": g["tagline"]} for g in games]})))
    with open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8") as f:
        f.write(page)

    urls = ["/", "/support.html", "/privacy.html"]
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                + "".join(f"  <url><loc>{SITE}{u}</loc></url>\n" for u in urls) + "</urlset>\n")

    cfg = data.get("stack", {})
    with open(os.path.join(ROOT, "config.js"), "w", encoding="utf-8") as f:
        f.write("/* Written by `python3 build.py` from the \"stack\" block of games.json: change it there, not here. An empty value keeps that piece off. */\n"
                "window.SITE = " + json.dumps(cfg, indent=1) + ";\n")
    print(f"built index.html: {len(games)} games, {len(playable)} playable in the browser")


if __name__ == "__main__":
    main()
