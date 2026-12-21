# Shreshta Nagesh | Portfolio

A responsive multi-page static portfolio highlighting strategy, operations, financial modeling, business intelligence, and customer acquisition.

- Official website: https://shreshta714-polaris.github.io/
- LLM-friendly index: [llms.txt](llms.txt)
- Complete Markdown portfolio: [index.md](index.md)
- General analyst resume: linked from the homepage.
- Interactive analyst case lab: [How I work](https://shreshta714-polaris.github.io/approach.html). Uses documented historical observations, auditable formulas, and illustrative assumptions rather than attributed business results.

## Pages

- `index.html`: multilingual first-visit greeting, featured project carousel, expandable career preview, navigation cards, resume, contact.
- `approach.html`: interactive analyst case lab.
- `projects.html`: selected projects and category filters.
- `experience.html`: expandable professional experience entries with direct role anchors.
- `background.html`: education, skills and areas of interest.

Existing home-page section links redirect to the corresponding pages when JavaScript is available.

## Preview locally

Run `python3 -m http.server 8000` from the root of this repository, then open http://127.0.0.1:8000/. No build step or external dependencies are required.

## Deployment

This is a static GitHub Pages site. Keep all site-local URLs relative to the repository root or pointing to the official domain. Update the Markdown portfolio and both LLM-readable files alongside changes to the HTML content. The general analyst PDF is the only publicly linked and deployed PDF resume.

## Project explorer

The Projects gallery links to six dedicated, deep-linkable case study pages. Native charts present published aggregate source findings, with interactive metric selection for RetailPulse and Revenue Activation OS, and clearly labeled illustrative capital-structure arithmetic for aviation. Third-party workbooks and Streamlit are linked rather than claimed to run natively on GitHub Pages. CSS motion respects prefers-reduced-motion.
