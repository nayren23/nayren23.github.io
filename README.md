# Rayan Chouchane — Portfolio

Bilingual, static professional portfolio built with Astro and TypeScript. The visual reference is the validated burgundy V5 mockup.

## Local development

Prerequisites: Node.js 24 and npm.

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

The design preserves the V5 visual system with locally bundled Tailwind 3, Lucide icons and variable fonts. There is no backend or database. The contact form prepares a mail draft instead of simulating an email submission.

## Integration and deployment

This is a local development candidate, not an update to the live website. Integrate it on a dedicated branch of the existing `nayren23/nayren23.github.io` repository. Preserve its license and any public URLs requiring redirects.

GitHub Pages is the intended hosting provider. Configure Actions-based deployment after validating the preview. The static output is `dist/`; the custom domain is already represented by `public/CNAME`.

Before production:

- Confirm the desktop and mobile rendering after local testing (initial Chromium smoke test passed).
- Finalize both language versions and project content.
- Add the approved CV PDF and replace its preview action with a real download.
- Confirm direct repository links and project case-study URLs.
- Check legacy links, accessibility, performance and metadata.
- Add CI checks and GitHub Pages deployment without publishing until approved.
