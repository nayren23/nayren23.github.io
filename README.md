# Rayan Chouchane — Portfolio

Bilingual, static professional portfolio built with Astro and TypeScript. The visual reference is the validated burgundy V5 mockup.

## Local development

Prerequisites: Node.js 24 (recommended) or 26 and npm.

The shared navbar avatar and favicon use `public/images/avatar.png`. Place a square PNG there before building.

```bash
npm ci
npm run dev
```

Open the local address displayed by Astro. French is served at `/` and English at `/en/`.

```bash
npm run check
npm run build
npm run test:dist
npm run preview
```

## Structure

```text
src/
  components/       # Independent portfolio sections
  data/portfolio.ts # Bilingual content, projects, experience, skills
  layouts/          # Shared page, metadata, structured data
  pages/            # French and English routes
  scripts/          # Theme, project filtering and dialogs, clock, mobile navigation
  styles/           # Tailwind and shared CSS
public/             # Domain, favicon, robots.txt, sitemap
```

The design preserves the V5 visual system with locally bundled Tailwind 3, Lucide icons and variable fonts.

The Stormshield logo in `public/images/certifications/stormshield.png` is the [official issuer image](https://www.stormshield.com/wp-content/uploads/stormshield-logo-1.png) referenced on the [CSNA course page](https://www.stormshield.com/fr/services/formation/sns/csna/). It is used unmodified to identify the issuer. The AWS entry uses the exam code only until the certification is earned, in line with [AWS certification badge usage rules](https://aws.amazon.com/certification/policies/general-policies/#brand-usage-and-guidelines). There is no backend or database. The contact form prepares a mail draft instead of simulating an email submission.

## Integration and deployment

This is a local development candidate, not an update to the live website. Integrate it on a dedicated branch of the existing `nayren23/nayren23.github.io` repository. Preserve its license and any public URLs requiring redirects.

GitHub Pages is the hosting provider. The workflow at `.github/workflows/portfolio.yml` installs the locked dependencies with Node.js from `.nvmrc`, audits dependencies (moderate severity and above blocks the pipeline), checks Astro templates and TypeScript, builds both language routes and verifies the static output.

Pull requests targeting `main` run validation only. Pushes to `main` and manual runs on `main` can publish the validated `dist/` artifact. The deploy job has scoped Pages and OIDC permissions, and production runs are serialized.

For the approved cutover, select **GitHub Actions** as the publishing source in Settings > Pages, verify the existing custom domain (`rayanchouchane.com`) and HTTPS, and restrict the `github-pages` environment to the default branch. The `public/CNAME` file documents the intended domain, but the Pages settings control the domain for an Actions deployment.

Before production:

- Confirm the desktop and mobile rendering after local testing (initial Chromium smoke test passed).
- Finalize both language versions and project content.
- Add the approved CV PDF and replace its preview action with a real download.
- Add a public case-study URL for the PUE hackathon if one is available.
- Check legacy links, accessibility, performance and metadata.
- Verify the pull request checks before approving the production cutover.

## SEO and accessibility

French and English have independent HTML pages, canonical URLs, hreflang, matching sitemap entries and localized social preview images under `public/images/social/`. The profile JSON-LD uses one stable Person identity. Social preview images are independent of the seasonal navbar avatar. Icons render at build time, and project and CV dialogs use the browser's native modal behavior.

After deployment, inspect both URLs in Google Search Console, submit `https://rayanchouchane.com/sitemap.xml` and check link previews. Re-run Lighthouse on the public URL; local lab results do not guarantee production or real-user performance.
