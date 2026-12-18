# Keval Rathod — Portfolio

Personal portfolio of an IT Infrastructure & Network Support Engineer based in Surat, Gujarat, India.

**Live site:** [kevalrathod.vercel.app](https://kevalrathod.vercel.app/)  
**Development projects:** [Development portfolio](https://kevalrathod.vercel.app/development.html)

## What it includes

- Professional experience, infrastructure skills, and verified Cisco credentials.
- Interactive enterprise infrastructure illustration and separate development portfolio.
- KR Infinity Join SVG emblem with GSAP motion, pointer interaction, touch feedback, and reduced-motion support.
- Responsive layouts, résumé download, SEO metadata, and social preview images.

## Technology

HTML5, CSS3, vanilla JavaScript, SVG, and a locally bundled GSAP animation library. The site is static and does not require a database, backend, API key, or build dependencies. CSS scroll-driven motion is progressively enhanced, with GSAP for pointer and emblem interactions. Employer logos use optimized transparent WebP assets; the original PNGs are retained as masters.

## Run locally

From the repository root, run:

```sh
python -m http.server 8080
```

Open http://localhost:8080. Use `development.html` for the separate development page.

## Deployment

The production website is hosted on Vercel. The repository root contains the deployed HTML, assets and `vercel.json` configuration; no build step is required.

Vercel is connected to this GitHub repository. The `main` branch is intended for production updates: commit reviewed changes to `main`, then check the project's deployment status before sharing the live link.

## Assets and third-party software

The résumé, personal emblem, and portfolio content are presented for recruitment purposes. Employer logos and Cisco badge artwork retain their respective owners' rights. GSAP is bundled under its applicable license; see `vendor/GSAP-README.md`. No additional license is declared for the original portfolio materials.

## Quality checks

Run the dependency-free Node.js checks before deploying changes:

```sh
node --test tests/portfolio.test.mjs
```

The checks cover internal navigation and assets, page metadata, script syntax, résumé file presence and all four credential URLs. They complement browser-based responsive and interaction checks.
