'use strict';

// Pull the JobPosting block out of a page's HTML, exactly as served.
function extractJobPosting(html) {
  const blocks = [...String(html).matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)];
  for (const block of blocks) {
    let parsed;
    try {
      parsed = JSON.parse(block[1].trim());
    } catch (err) {
      continue;
    }
    const candidates = Array.isArray(parsed) ? parsed : [parsed];
    for (const candidate of candidates) {
      if (candidate && candidate['@type'] === 'JobPosting') return candidate;
    }
  }
  return null;
}

module.exports = { extractJobPosting };
