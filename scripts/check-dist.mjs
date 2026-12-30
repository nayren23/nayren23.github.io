import { readFile, access } from 'node:fs/promises';
import { strict as assert } from 'node:assert';

const pages = [
  { path: 'dist/index.html', lang: 'fr', canonical: 'https://rayanchouchane.com/' },
  { path: 'dist/en/index.html', lang: 'en', canonical: 'https://rayanchouchane.com/en/' }
];

for (const page of pages) {
  const html = await readFile(page.path, 'utf8');
  assert.match(html, new RegExp('<html lang="' + page.lang + '"'));
  assert.ok(html.includes('rel="canonical" href="' + page.canonical + '"'));
  assert.ok(html.includes('hreflang="fr"') && html.includes('hreflang="en"'));
  for (const project of ['KuberWeaver', 'SPop', 'UniRide']) assert.ok(html.includes(project));
  assert.equal((html.match(/data-project-title=/g) || []).length, 4);
  assert.equal((html.match(/data-filter=/g) || []).length, 5);
  assert.ok(!html.includes('cdn.tailwindcss.com') && !html.includes('unpkg.com') && !html.includes('fonts.googleapis.com'));
  // All local assets referenced by script and link tags must exist.
  for (const [, url] of html.matchAll(/(?:src|href)="(\/_astro\/[^"]+)"/g)) await access('dist' + url);
  console.log('Verified:', page.path);
}
for (const file of ['CNAME', 'robots.txt', 'sitemap.xml', 'favicon.svg']) await access('dist/' + file);
console.log('Static output checks passed.');
