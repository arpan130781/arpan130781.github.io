# Arpan Kailash Gupta — personal portfolio

A responsive, dependency-free static portfolio for GitHub Pages. HTML, CSS and vanilla JavaScript; no package installation or build required.

## Deploy through GitHub (browser method)

1. Create a public repository named `arpan130781.github.io` for a profile website, or choose another name for a project website. If that repository already exists, review its contents before replacing anything.
2. Extract this ZIP. Upload the **contents** of `arpan-portfolio` into the repository root. `index.html` must be at the root, not inside an extra folder. Include `styles.css`, `script.js`, `favicon.svg` and `.nojekyll`.
3. Commit the files to `main`.
4. Open **Settings → Pages → Build and deployment**. Choose **Deploy from a branch**, then **main** and **/(root)**. Click **Save**.
5. Wait for the Pages deployment to finish. GitHub displays the live URL in Settings → Pages.

For `arpan130781.github.io`, the address will be `https://arpan130781.github.io/`. For another repository, it will normally be `https://arpan130781.github.io/REPOSITORY-NAME/`. All local asset links are relative, so both forms work.

Official deployment instructions: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Preview locally

From this folder:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. You can also open `index.html` directly; clipboard permissions may be restricted for local files.

## Edit

- `index.html`: biography, project cards, contact links, experience and education.
- `styles.css`: colors, typography, spacing and responsive layouts.
- `script.js`: filters, illustrative waveform, copy-email control and footer year.
- `favicon.svg`: browser icon.

To add a project, copy an `article.project`, give it space-separated `data-category` values (`embedded`, `control`, `simulation`), then update the displayed project count and initial screen-reader message.

Fonts load from Google Fonts with local fallbacks. Everything else is self-contained. There are no analytics, backend services, API keys, or runtime GitHub API requests. Project content is a curated snapshot, not automatically synchronized.

## Content and validation boundaries

Content was prepared from the supplied CV and public repository READMEs reviewed on 11 December 2026. Source descriptions were reviewed, not independently reproduced or benchmarked. CAN work is described as hardware tested based on those sources. ChronosRT, FOC and charging work retain their simulation boundaries; REQUIEM is described as in development. Numerical performance claims from project READMEs were deliberately not promoted to portfolio headlines.

The education dates and CGPA follow the supplied CV. The internship is correctly attributed to Invariance Automation Pvt. Ltd., an IIT Kanpur-incubated company. The site includes professional email from the CV and the corrected LinkedIn URL supplied by Arpan, but not the phone number or private personal details. The original CV PDF is not bundled.

## Features

- Six selected engineering projects, category filters and expandable notes.
- Interactive illustrative three-phase waveform with pause and frequency controls.
- Reduced-motion support, keyboard focus states and screen-reader announcements.
- Responsive layout, descriptive metadata, favicon, working contact and repository links.

The site is prepared for deployment; creating files locally does not publish it.

## Detailed project pages and themes

Each project card now has a Project details link beside Explore repository. The six static `project-*.html` pages include overview, architecture, implementation, challenges, validation limits and proposed future scope. Edit these HTML files directly. Upload all six along with `theme.js` when deploying or updating.

The theme switch appears on every page. It initially follows the system light/dark setting and stores an explicit choice in localStorage when available. It also works without storage, but the preference then only lasts on the current page. Project content and links remain accessible without JavaScript; interactive theme switching requires JavaScript.

Verification: local HTML links, assets, anchors, JavaScript syntax and theme-state behavior checked. Browser rendering could not be verified in the authoring environment.

## Beginner project guides

All six project pages now include roughly 1,000-word beginner walkthroughs, terminology, architecture, operation examples, implementation, challenges, evidence boundaries, future scope and links to GitHub sources. The CAN guide and homepage reflect the updated repository: the final slave executes binary commands; local text G-code parsing was an intermediate experiment, and repeated-command lock-up diagnosis remains open. Numerical examples are labelled illustrative and quoted benchmark figures are attributed to the README.
# arpan130781.github.io
