'use strict';

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const { decodeEntities, hasEscapedMarkup } = require('../src/entities');
const { buildJobPosting, validateJobPosting } = require('../src/jobPosting');
const { extractJobPosting } = require('../src/extract');

const dataDir = path.join(__dirname, '..', 'data');
const pages = fs.readdirSync(dataDir).filter((f) => f.endsWith('.html'));

function live(file) {
  return extractJobPosting(fs.readFileSync(path.join(dataDir, file), 'utf8'));
}

test('decodes escaped markup, including the feed double escaping', () => {
  assert.strictEqual(decodeEntities('&lt;p&gt;Hi&lt;/p&gt;'), '<p>Hi</p>');
  assert.strictEqual(decodeEntities('&amp;lt;p&amp;gt;'), '<p>');
  assert.strictEqual(decodeEntities('America&amp;#39;s'), "America's");
  assert.strictEqual(decodeEntities('Karn&#x101;taka'), 'Karn\u0101taka');
  assert.strictEqual(decodeEntities('no entities here'), 'no entities here');
});

test('decoding is bounded, so deep nesting cannot unspool forever', () => {
  assert.strictEqual(decodeEntities('&amp;amp;amp;amp;lt;'), '&amp;lt;');
});

test('every captured page fails validation today', () => {
  assert.ok(pages.length >= 5, 'expected the captured pages in data/');
  for (const file of pages) {
    const posting = live(file);
    assert.ok(posting, `${file} should have a JobPosting block`);
    const { errors } = validateJobPosting(posting);
    assert.ok(errors.length > 0, `${file} should currently fail`);
    assert.ok(
      errors.some((e) => e.includes('escaped')),
      `${file} should be flagged for escaped markup`
    );
  }
});

test('the corrected block passes validation on every captured page', () => {
  for (const file of pages) {
    const { posting } = buildJobPosting(live(file));
    const { errors } = validateJobPosting(posting);
    assert.deepStrictEqual(errors, [], `${file} should be clean after the fix`);
  }
});

test('description keeps real markup and loses the escaped form', () => {
  for (const file of pages) {
    const raw = live(file);
    const { posting } = buildJobPosting(raw);
    assert.ok(!hasEscapedMarkup(posting.description), `${file} still escaped`);
    assert.ok(posting.description.includes('<'), `${file} lost its formatting`);
    const roundTrip = JSON.parse(JSON.stringify(posting));
    assert.ok(roundTrip.description.includes('<p>'), `${file} broke through JSON serialization`);
    assert.ok(!roundTrip.description.includes('&lt;p&gt;'), `${file} still shows tags as text`);
  }
});

const indiaPages = pages.filter(
  (f) => live(f).jobLocation.address.addressCountry === 'IN'
);

test('the Karnataka spelling is plain text after the fix', () => {
  assert.ok(indiaPages.length >= 5, 'expected the Bengaluru reqs in data/');
  for (const file of indiaPages) {
    const { posting } = buildJobPosting(live(file));
    const region = posting.jobLocation.address.addressRegion;
    assert.ok(!/&#x?[0-9a-fA-F]+;/.test(region), `${file} region still escaped: ${region}`);
    assert.strictEqual(region, 'Karnataka');
  }
});

test('reqs outside the office profile keep their own coordinates', () => {
  const elsewhere = pages.filter((f) => live(f).jobLocation.address.addressCountry !== 'IN');
  assert.ok(elsewhere.length >= 1, 'expected at least one non-India req in data/');
  for (const file of elsewhere) {
    const raw = live(file);
    const { posting, warnings } = buildJobPosting(raw);
    assert.strictEqual(posting.jobLocation.geo.latitude, Number(raw.jobLocation.geo.latitude));
    assert.ok(!warnings.some((w) => w.includes('km from')));
  }
});

test('coordinates 126 km away are pulled back to the office', () => {
  const wrong = indiaPages.find((f) => Number(live(f).jobLocation.geo.latitude) < 13);
  assert.ok(wrong, 'expected at least one page with the far coordinate');
  const { posting, warnings } = buildJobPosting(live(wrong));
  assert.ok(warnings.some((w) => w.includes('km from')));
  assert.strictEqual(posting.jobLocation.geo.latitude, 13.041938);
  assert.strictEqual(posting.jobLocation.geo.longitude, 77.619796);
});

test('a coordinate already at the office is left alone', () => {
  const right = indiaPages.find((f) => Number(live(f).jobLocation.geo.latitude) > 13);
  assert.ok(right, 'expected at least one page with the right coordinate');
  const { posting, warnings } = buildJobPosting(live(right));
  assert.ok(!warnings.some((w) => w.includes('km from')));
  assert.strictEqual(posting.jobLocation.geo.latitude, 13.041938);
});

test('validThrough is added, ISO, and after datePosted', () => {
  for (const file of pages) {
    const { posting } = buildJobPosting(live(file));
    assert.match(posting.validThrough, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(posting.validThrough > posting.datePosted, `${file} validThrough not after datePosted`);
  }
});

test('an explicit validThrough is preserved', () => {
  const { posting } = buildJobPosting({ ...live(pages[0]), validThrough: '2027-01-31' });
  assert.strictEqual(posting.validThrough, '2027-01-31');
});

test('building twice changes nothing', () => {
  for (const file of pages) {
    const once = buildJobPosting(live(file)).posting;
    const twice = buildJobPosting(once).posting;
    assert.deepStrictEqual(twice, once);
  }
});

test('script tags inside a description are stripped', () => {
  const { posting } = buildJobPosting({
    ...live(pages[0]),
    description: '&lt;p&gt;Hi&lt;/p&gt;&lt;script&gt;alert(1)&lt;/script&gt;',
  });
  assert.ok(!/script/i.test(posting.description));
  assert.ok(posting.description.includes('<p>Hi</p>'));
});
