# The BioInformatics Atlas

This repository contains a self-contained textbook site and the original authoring project. The static site is the default: open `index.html` in a browser to read it locally, or publish the repository root with GitHub Pages. It needs no server, package installation, database, or internet connection to display the bundled material.

## Open locally

Double-click `index.html`. Keep `site.css`, `site.js`, and `site-data.js` beside it. Browser search, diagrams, chapter reading, print, Markdown downloads, and the reference/tool registers work offline. The home page and architecture page offer the complete textbook PDF in `downloads/`; the print-ready edition can also be saved as a PDF from the browser. Personal coverage edits and instalment notes are saved in that browser's local storage; they are not sent anywhere and do not sync between browsers.

## Publish with GitHub Pages

1. Upload or commit this folder to a GitHub repository.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select the branch containing these files and the `/(root)` folder, then save.

The root `index.html` is the entry point for GitHub Pages. This project has not been pushed or published.

## Update the bundled textbook

The original sources remain in `content/` and `src/data/`. After editing those files, refresh the browser-ready bundle with:

```powershell
node tools/add-study-maps.mjs
node tools/build-site-data.mjs
```

Then rebuild the formatted PDF:

```powershell
node tools/build-book-pdf.mjs
```

This uses Microsoft Edge or Google Chrome and writes `downloads/BioInformatics-Atlas-Complete.pdf`. If neither is installed, open `index.html#/print-book` in a browser and use **Print → Save as PDF**. The bundle embeds the chapter manuscripts so the site and print-ready edition work from a `file://` address without loading separate data files.

## What's included

- The full 20-volume outline, all chapter titles and learning levels.
- Expanded Markdown lessons for all 276 outlined chapters, with 1,250 bundled SVG teaching figures, including a chapter-specific lesson map for every chapter, additional reasoning diagrams for the 175 expanded lessons, and clearly labelled screenshot-capture specifications.
- A formatted complete textbook PDF with all 20 volumes, chapter lessons, diagrams, glossary, software/database directory, checked software versions, and source register.
- The complete glossary, software/database directory, source register, checked software versions, coverage metadata, chapter template, visual plan, project phases, and proposed companion volumes.
- A local-only coverage editor and instalment log. These are convenience features in the static site; the original Next.js/PostgreSQL API and schema remain in `src/` for a server-backed version.

No publication, deployment, or GitHub push is performed by the local site.
