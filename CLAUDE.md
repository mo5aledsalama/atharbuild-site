# atharbuild.com

Static website for ATHAR AL-MUDMAK (أثر المدماك), villa facades and finishing in Riyadh. No framework and no build server. Talk to Mohamed in short Egyptian Arabic, result first.

**This repository is public.** Never put client names, neighbourhood names tied to a client, prices, or internal notes in any file, commit message or PR.

## How it works
- `index.html` is the source for the home page and every project (each project is a `view-project-<slug>` section).
- `tools/facades-body.html` is the source for `/facades/`. `tools/track.html` is the analytics code.
- `tools/calculator-body.html`, `calculator.css`, `calculator-engine.js` (formulas and rates) and `calculator-ui.js` are the source for `/calculator/`.
- `python3 tools/genpages.py` generates `projects/<slug>/index.html`, `facades/index.html`, `calculator/index.html` and `sitemap.xml`. Run it after changing any source above.
- **Do not edit the generated pages by hand;** the next run overwrites them.
- `tools/redirects.json` maps old project addresses to new ones. When a slug is renamed, add the old one here so old links keep working.

## Publishing
A push or merge to `main` goes live within minutes through `.github/workflows/deploy.yml`. Work on a branch and open a PR. Merging is Mohamed's decision.

## Content rules
- English name is always `ATHAR AL-MUDMAK`. Instagram is `athar.almudmak`.
- No client names and no prices. The call to action is a site visit.
- A render is described as a design (تصميم). Only real site work is called execution (تنفيذ).
- Text exists in Arabic and English side by side (`class="ar"` and its English pair). Change both.
- New images: under 500 KB, with `alt` text.

## Before a commit
1. Run `python3 tools/genpages.py`.
2. Open the page at phone width and check it.
3. `node .claude/hooks/check.mjs site` checks broken links, the brand name and the size of new images.

The hooks in `.claude/settings.json` run check 3 before Claude finishes, and warn when a generated page is edited directly. Fix what they report; do not switch them off.
