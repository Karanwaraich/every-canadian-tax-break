# Every Canadian Tax Break • static snapshot

[Open the website](https://karanwaraich.github.io/every-canadian-tax-break/) · [Français](https://karanwaraich.github.io/every-canadian-tax-break/fr/) · [Original website](https://everycanadiantaxbreak.com/)

This independent copy preserves the English and French pages available on December 27, 2026. It does not automatically receive corrections or yearly tax updates. Check dates, thresholds and eligibility against current [Canada Revenue Agency guidance](https://www.canada.ca/en/revenue-agency.html) before relying on an estimate.

## Using the site

1. Start with [the finder](https://karanwaraich.github.io/every-canadian-tax-break/finder/). Choose your province or territory and answer the questions that apply to you.
2. Review each result and open its source links. Use [Browse](https://karanwaraich.github.io/every-canadian-tax-break/directory/) to look up a specific credit or deduction.
3. Use [Tools](https://karanwaraich.github.io/every-canadian-tax-break/tools/) to explore estimates. Open the checklist to review and print selected items.

Use sample values for testing. Avoid entering identifiers or uploading tax records. Some share links, AI instructions, downloads and contact links still point to the original publisher. The original analytics script was removed. Both audit template ZIP links use the original host.

## Run locally

Install Git and Python 3. From a terminal run

```sh
git clone https://github.com/Karanwaraich/every-canadian-tax-break.git
cd every-canadian-tax-break
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:8000/). Stop the server with Ctrl+C. No build, database, API key or dependency installation is needed.

## File guide

| Path | Contents |
| --- | --- |
| `index.html`, `fr/index.html` | English and French homepages |
| `assets/` | CSS, fonts, browser scripts and embedded data |
| `finder/`, `directory/`, `tools/` | Questionnaire, searchable directory and calculators |
| `breaks/`, `fr/fiches/` | Individual tax entries and related downloads |
| `api/v1/` | Static data and supporting resources. Pages does not run server scripts. |
| `.nojekyll` | Tells Pages to serve static files directly |

## Editing and publishing

GitHub Pages uses **Settings → Pages → Deploy from a branch → main → / (root)**. Keep the repository public on GitHub Free. Changes pushed to main can become public automatically. Never commit personal tax documents, secrets or private records.

- Use relative links so navigation works under the project path `/every-canadian-tax-break/`.
- For content corrections, check both languages, the matching downloads and browser data in `assets/`. This repository contains generated files. Editing one page will not regenerate related files.
- Test the finder, search, a calculator and the language switch locally. Check that CSS and JavaScript load without 404 errors.
- Review the diff before committing. After pushing, inspect [Actions](https://github.com/Karanwaraich/every-canadian-tax-break/actions) for the Pages deployment and repeat those checks on the published URL.
- To undo an update, run `git revert <commit-sha>` and `git push origin main`. If the site is unavailable, check the publishing branch, root index file and latest deployment log.

## Attribution

Content, branding and tools originate from [Every Canadian Tax Break](https://everycanadiantaxbreak.com/). This snapshot is not an official government service. The original publisher’s privacy and contact pages describe the original service. Review the [original terms](https://everycanadiantaxbreak.com/terms/) before reuse.
