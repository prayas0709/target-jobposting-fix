'use strict';

// Builds evidence/report.json and evidence/report.md from the captured pages.
const fs = require('fs');
const path = require('path');
const { extractJobPosting } = require('../src/extract');
const { buildJobPosting, validateJobPosting } = require('../src/jobPosting');

const dataDir = path.join(__dirname, '..', 'data');
const files = fs.readdirSync(dataDir).filter((f) => f.endsWith('.html')).sort();

const rows = files.map((file) => {
  const html = fs.readFileSync(path.join(dataDir, file), 'utf8');
  const posting = extractJobPosting(html);
  if (!posting) return { file, error: 'no JobPosting block' };

  const check = validateJobPosting(posting);
  const { posting: fixed, warnings: changes } = buildJobPosting(posting);

  return {
    file,
    capturedFrom: posting.url,
    title: posting.title.trim(),
    identifier: posting.identifier,
    datePosted: posting.datePosted,
    address: {
      locality: posting.jobLocation.address.addressLocality,
      regionRaw: posting.jobLocation.address.addressRegion,
      country: posting.jobLocation.address.addressCountry,
    },
    geo: { latitude: posting.jobLocation.geo.latitude, longitude: posting.jobLocation.geo.longitude },
    descriptionHeadAsServed: posting.description.slice(0, 180),
    descriptionHeadAfterFix: fixed.description.slice(0, 180),
    errors: check.errors,
    warnings: check.warnings,
    fixChanges: changes,
    validThroughAfterFix: fixed.validThrough,
  };
});

fs.writeFileSync(path.join(__dirname, 'report.json'), JSON.stringify(rows, null, 2));

const lines = [
  '# corporate.target.com JobPosting markup: what the pages serve today',
  '',
  `Captured ${new Date().toISOString()} from the public pages, plain GET, no account.`,
  '',
  '| req | title | region as served | geo | errors |',
  '| --- | --- | --- | --- | --- |',
];
for (const r of rows) {
  if (r.error) {
    lines.push(`| ${r.file} | - | - | - | ${r.error} |`);
    continue;
  }
  lines.push(
    `| ${r.identifier} | ${r.title} | ${r.address.regionRaw} | ${r.geo.latitude}, ${r.geo.longitude} | ${r.errors.join('; ') || 'none'} |`
  );
}
lines.push('', '## Description, first 180 characters as served', '');
for (const r of rows) {
  if (r.error) continue;
  lines.push(`- **${r.identifier}**: \`${r.descriptionHeadAsServed}\``);
}
lines.push('', '## The same field after the fix', '');
for (const r of rows) {
  if (r.error) continue;
  lines.push(`- **${r.identifier}**: \`${r.descriptionHeadAfterFix}\``);
}
fs.writeFileSync(path.join(__dirname, 'report.md'), lines.join('\n') + '\n');

const failing = rows.filter((r) => r.errors && r.errors.length).length;
console.log(`${rows.length} pages, ${failing} failing today`);
console.log('wrote evidence/report.json and evidence/report.md');
