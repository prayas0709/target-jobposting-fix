#!/usr/bin/env node
'use strict';

// Usage:
//   node validate.js data/job1.html data/job2.html     # local captures
//   node validate.js --fix data/job1.html              # show the corrected block
const fs = require('fs');
const { extractJobPosting } = require('./src/extract');
const { buildJobPosting, validateJobPosting } = require('./src/jobPosting');

const args = process.argv.slice(2);
const fix = args.includes('--fix');
const files = args.filter((a) => a !== '--fix');

if (!files.length) {
  console.error('usage: node validate.js [--fix] <file.html ...>');
  process.exit(2);
}

let failing = 0;

for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  const posting = extractJobPosting(html);
  const name = file.split('/').pop();

  if (!posting) {
    console.log(`${name}: no JobPosting block found`);
    failing += 1;
    continue;
  }

  const { errors, warnings } = validateJobPosting(posting);
  let failed = errors.length > 0;

  console.log(`\n${name}  ${posting.title}  (${posting.identifier})`);
  console.log(`  url: ${posting.url}`);
  for (const e of errors) console.log(`  ERROR   ${e}`);
  for (const w of warnings) console.log(`  warn    ${w}`);
  if (!errors.length && !warnings.length) console.log('  clean');

  if (fix) {
    const { posting: fixed, warnings: changes } = buildJobPosting(posting);
    const check = validateJobPosting(fixed);
    console.log(`  fixed   ${changes.join('; ') || 'nothing to change'}`);
    console.log(
      `  fixed block: ${check.errors.length ? `${check.errors.length} error(s)` : 'clean'}` +
        `${check.warnings.length ? `, ${check.warnings.length} warning(s)` : ''}`
    );
    console.log(JSON.stringify(fixed, null, 2));
    failed = check.errors.length > 0;
  }

  if (failed) failing += 1;
}

console.log(`\n${files.length} page(s), ${failing} failing`);
process.exit(failing ? 1 : 0);
