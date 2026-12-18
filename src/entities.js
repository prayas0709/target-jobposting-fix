'use strict';

// Minimal HTML entity decoder. Their job feed hands the template
// HTML-escaped strings and the template puts them into JSON-LD as-is,
// so consumers receive the entities as literal text.
const NAMED = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00a0',
  ndash: '\u2013',
  mdash: '\u2014',
  lsquo: '\u2018',
  rsquo: '\u2019',
  ldquo: '\u201c',
  rdquo: '\u201d',
  hellip: '\u2026',
  bull: '\u2022',
  middot: '\u00b7',
  copy: '\u00a9',
  reg: '\u00ae',
  trade: '\u2122',
  eacute: '\u00e9',
  egrave: '\u00e8',
};

// One pass: numeric entities and named entities other than &amp; first,
// then &amp;, so "&amp;lt;" becomes "&lt;" and not "<".
function decodeOnce(value) {
  let out = value.replace(/&#(\d+);/g, (match, dec) => {
    const code = Number(dec);
    return Number.isFinite(code) ? String.fromCodePoint(code) : match;
  });

  out = out.replace(/&#x([0-9a-fA-F]+);/g, (match, hex) => {
    const code = parseInt(hex, 16);
    return Number.isFinite(code) ? String.fromCodePoint(code) : match;
  });

  out = out.replace(/&([a-zA-Z][a-zA-Z0-9]*);/g, (match, name) => {
    const key = name.toLowerCase();
    if (key === 'amp') return match;
    return Object.prototype.hasOwnProperty.call(NAMED, key) ? NAMED[key] : match;
  });

  return out.replace(/&amp;/g, '&');
}

// The feed escapes some fields twice, so decode until the string stops
// changing (bounded, so a genuine "&amp;lt;" cannot unspool forever).
function decodeEntities(value) {
  if (typeof value !== 'string' || value.indexOf('&') === -1) return value;

  let current = value;
  for (let pass = 0; pass < 3; pass += 1) {
    const next = decodeOnce(current);
    if (next === current) return next;
    current = next;
  }
  return current;
}

// True when a string still carries escaped markup a JSON-LD consumer
// would show as literal characters.
function hasEscapedMarkup(value) {
  return typeof value === 'string' && /&(lt|gt|quot|#x?[0-9a-fA-F]+);/.test(value);
}

// Strip tags that must not appear inside a job description.
function stripUnsafeTags(html) {
  return html
    .replace(/<\s*(script|style|iframe|object|embed)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|style|iframe|object|embed)\b[^>]*\/?>/gi, '');
}

module.exports = { decodeEntities, hasEscapedMarkup, stripUnsafeTags };
