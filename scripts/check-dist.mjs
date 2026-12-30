import { readFile, access, stat } from 'node:fs/promises';
import { strict as assert } from 'node:assert';

const pages = [
  { path: 'dist/index.html', lang: 'fr', canonical: 'https://rayanchouchane.com/' },
  { path: 'dist/en/index.html', lang: 'en', canonical: 'https://rayanchouchane.com/en/' }
];

for (const page of pages) {
  const html = await readFile(page.path, 'utf8');
  assert.match(html, new RegExp('<html lang="' + page.lang + '"'));
  assert.ok(html.includes('rel="canonical" href="' + page.canonical + '"'));
  assert.ok(html.includes('hreflang="fr"') && html.includes('hreflang="en"') && html.includes('hreflang="x-default"'));
  assert.equal((html.match(/<h1(?: | >|>)/g) || []).length, 1);
  assert.ok(html.includes('property="og:image" content="https://rayanchouchane.com/images/social/' + page.lang + '.jpg"'));
  assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
  const [, jsonLd] = html.match(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/) || [];
  const profile = JSON.parse(jsonLd);
  assert.equal(profile['@type'], 'ProfilePage');
  assert.equal(profile.inLanguage, page.lang);
  assert.equal(profile.mainEntity['@id'], 'https://rayanchouchane.com/#rayan-chouchane');
  assert.equal(profile.mainEntity.name, 'Rayan Chouchane');
  assert.match(html, /<dialog id="project-modal"/);
  assert.match(html, /<dialog id="cv-modal"/);
  assert.equal((html.match(/<button[^>]*class="project-trigger /g) || []).length, 4);
  assert.ok(!html.includes('data-lucide='));
  for (const project of ['KuberWeaver', 'SPop', 'UniRide']) assert.ok(html.includes(project));
  assert.equal((html.match(/data-project-title=/g) || []).length, 4);
  const projectUrls = Array.from(html.matchAll(/data-project-url="([^"]*)"/g), match => match[1]);
  assert.deepEqual(projectUrls, [
    'https://github.com/KuberWeaver/kuberweaver',
    'https://github.com/SPop-FR/SPop',
    'https://github.com/nayren23/one-pue',
    'https://github.com/nayren23/UniRide-DEPLOYMENT'
  ]);
  assert.match(html, /<link rel="icon" href="\/images\/avatar\.png" type="image\/png"/);
  assert.match(html, /<img src="\/images\/avatar\.png"/);
  assert.match(html, /<canvas id="location-globe"[^>]+aria-hidden="true"/);
  assert.match(html, /<button[^>]+id="globe-toggle"[^>]+aria-label="/);
  assert.equal((html.match(/data-filter=/g) || []).length, 5);
  const categories = Array.from(html.matchAll(/data-category="([^"]*)" data-project-title=/g), match => match[1]);
  assert.deepEqual(categories, ['platform opensource', 'opensource', 'monitoring', 'delivery']);
  assert.match(html, /<img src="\/images\/certifications\/stormshield\.png"/);
  assert.ok(html.includes('Certified Stormshield Network Administrator (CSNA)'));
  assert.ok(html.includes('TOEIC Listening &amp; Reading'));
  assert.ok(html.includes('href="#toeic"'));
  for (const id of ['csna', 'toeic', 'aws']) {
    assert.ok(html.includes(`<article id="${id}" aria-labelledby="${id}-title"`));
    assert.ok(html.includes(`id="${id}-domains"`));
  }
  assert.match(html, /id="csna-score"[^>]*>95%<\/dd>/);
  assert.match(html, /id="toeic-score"[^>]*>850\/990<\/dd>/);
  assert.ok(!html.includes('id="aws-score"') && !html.includes('id="aws-proof"'));
  assert.ok(html.includes(page.lang === 'fr' ? 'Évaluation standardisée de l’anglais' : 'Standardized assessment of English proficiency'));
  assert.match(html, /id="toeic-proof" href="(?:mailto:|https:\/\/www\.etsglobal\.org\/)/);
  assert.match(html, /id="csna-proof" href="\/documents\/csna\.pdf" target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /<img src="\/images\/certifications\/ets-global\.svg" alt="ETS Global"/);
  assert.ok(html.includes('datetime="2029-01-09"'));
  assert.ok(html.includes('datetime="2026-01-09"'));
  const earnedLabel = page.lang === 'fr' ? 'Obtention' : 'Earned';
  assert.equal((html.match(new RegExp('>' + earnedLabel + '</dt>', 'g')) || []).length, 2);
  assert.ok(!html.includes('Test passé le') && !html.includes('Test taken on'));
  const earnedStatus = page.lang === 'fr' ? 'Obtenu' : 'Earned';
  const inProgressStatus = page.lang === 'fr' ? 'En préparation' : 'In preparation';
  const certSection = html.slice(html.indexOf('<section id="certifications"'), html.indexOf('</section>', html.indexOf('<section id="certifications"')));
  assert.equal((certSection.match(new RegExp(earnedStatus + '\\s*</span>', 'g')) || []).length, 2);
  assert.equal((certSection.match(new RegExp(inProgressStatus + '\\s*</span>', 'g')) || []).length, 1);
  assert.ok(!certSection.includes('Score attesté') && !certSection.includes('Certified score'));
  assert.ok(html.includes('datetime="2026-10-24"') && html.includes('datetime="2028-10-24"'));
  assert.match(html, /id="footer-year">\d{4}<\/span>/);
  assert.ok(html.includes('Cybernight'));
  assert.ok(!html.includes('cdn.tailwindcss.com') && !html.includes('unpkg.com') && !html.includes('fonts.googleapis.com'));
  // All local assets referenced by script and link tags must exist.
  for (const [, url] of html.matchAll(/(?:src|href)="(\/_astro\/[^"]+)"/g)) await access('dist' + url);
  console.log('Verified:', page.path);
}
for (const file of ['CNAME', 'robots.txt', 'sitemap.xml', 'images/avatar.png', 'images/certifications/stormshield.png', 'images/certifications/ets-global.svg', 'documents/csna.pdf', 'images/social/fr.jpg', 'images/social/en.jpg']) await access('dist/' + file);
const avatar = await stat('dist/images/avatar.png');
if (avatar.size > 200 * 1024) console.warn('Avatar exceeds 200 KiB; consider exporting a smaller square PNG.');
console.log('Static output checks passed.');
