# JobPosting structured data on corporate.target.com

What the public careers pages serve today, what a jobs consumer does with it,
and a corrected builder with tests.

Nothing on Target's site was touched. Every page here was read with a plain
GET: no account, no login, no scanning, no load testing.

The captures are public pages as served. Third-party API keys and tokens found
inside them are replaced with `REDACTED`; the structured-data markup this
analysis reads is untouched.

## What is wrong

Captured 14 Dec 2026 and re-captured 18 Dec 2026 from `corporate.target.com`.
Ten reqs checked today: eight in Bengaluru, two in Minnesota. All ten still
fail, four days later, with the same three symptoms.

One page from the first capture is gone: the Engineer - Target India req
R0000477074 (`/jobs/w70/74/engineer-target-india`) returned 404 on 18 Dec. That
requisition closed. The role now lives as R0000482679, and closing the old req
did not take the role out of the affected set: `/jobs/w26/79/engineer-target-india`
serves R0000482679 from the same template and is the tenth page here, carrying
all three symptoms at once.

**1. The description is HTML-escaped, so the markup arrives as text.**
The `description` field of the JSON-LD block contains `&lt;p&gt;` and `&lt;b&gt;`
instead of `<p>` and `<b>`. A JSON consumer gets those characters literally, so
a job listing built from this shows the tags as visible text where the
formatting should be. Some strings are escaped twice, so `America&#39;s`
arrives as `America&amp;#39;s`.

As served:

    "description": "&lt;p&gt;&lt;b&gt;About us:&lt;/b&gt;&lt;/p&gt;&lt;p&gt;As a Fortune 50 ..."

This is not an India problem. Both Minnesota reqs carry it too, so the cause is
the page template, not the India feed.

**2. On four of the eight Bengaluru reqs the map pin is 126 km away.**
`jobLocation.geo` is `12.863059, 76.471949` on R0000476594, R0000477714,
R0000483032 and R0000482679, which is out past Mandya. The other four Bengaluru reqs use
`13.041938, 77.619796`, which is the Manyata Embassy Business Park office. Same
building, same address string, two different pins.

**3. Three reqs spell the state as an entity.**
`addressRegion` is `Karn&#x101;taka` on R0000482679, R0000477714 and
R0000483032, and plain `Karnataka` on the other seven.

Two of these three symptoms point at one cause: a field is HTML-escaped once
too many before it is serialised into JSON. The third looks like two sources
feeding the same template.

## What a search or jobs consumer does with it

Google's JobPosting documentation expects `description` to carry HTML. Given
`&lt;p&gt;` it has no paragraph to render, so the text of the description
starts with visible angle-bracket junk. `validThrough` is absent on all ten
reqs, which is the field that tells a consumer when to drop a stale listing.

Workday's own pages are a separate template and a separate owner: on the
Workday copy of R0000482679 the description arrives as clean plain text, but
`addressLocality` carries the whole street address with an escaped `&amp;`
("L4, Manyata Embassy Business Park, Racenahali &amp; Nawagara Villages...")
and the page's `<title>` is empty. I would report that to Workday rather than
patch it here.

I have not seen Google's rendering of these pages, and I am not claiming these
reqs are missing from Google Jobs. The claim is narrower: the markup as served
does not say what the page says.

## The fix

`src/jobPosting.js` exports `buildJobPosting(raw)` and `validateJobPosting(raw)`.

- `buildJobPosting` decodes the description (bounded, so double escaping
  resolves but deep nesting cannot unspool), strips script/style/iframe from
  it, decodes the address fields, normalises `Karn\u0101taka` to `Karnataka`,
  checks the coordinates against the office profile and replaces a pin more
  than 2 km away, and adds `validThrough` from `datePosted` plus 45 days.
  Postings with no office profile (retail and store reqs) keep their own
  coordinates and are not touched.
- `validateJobPosting` reports what a consumer would trip over, split into
  errors (wrong today) and warnings (a field Google recommends is missing).

`validate.js` runs the validator over any captured page or list of pages:

    node validate.js data/job6.html
    node validate.js --fix data/job6.html

## Tests

    node --test tests/jobPosting.test.js

13 tests, all passing. They cover the decoder, the double-escaped feed, the
bounded decode, the Karnataka normalisation, the far coordinate being pulled
back, a correct coordinate being left alone, non-India reqs being left alone,
`validThrough` being added and preserved, idempotence, and script stripping.
Two of them assert the direction that matters: every captured page fails
validation today, and every corrected block passes.

## Evidence

- `data/*.html` - the ten captured pages, with third-party keys redacted
- `data-recheck/*.html` - the 18 Dec re-capture: the nine pages from the first
  pass and the 404 for R0000477074, redacted the same way
- `evidence/report.json` - per-req field values, errors, warnings, and the
  description before and after
- `evidence/report.md` - the same as a table
- `evidence/make-report.js` - regenerates both from `data/`

## Limits

- Read-only. No account, no login, no form submitted, no rate pushing.
- Nothing here is a security finding. No auth, no payment, no customer data.
- I could not check how Google actually renders these pages; the Rich Results
  Test needs a browser session and I did not run one.
- The 45-day `validThrough` window is a policy choice, not a fact about
  Target's postings. If they have a real posting window, `buildJobPosting`
  takes `validThrough` or `validThroughDays` and leaves an explicit value
  alone.
- The office coordinate is taken from the four Bengaluru reqs that already
  carry the right value, not from a survey.
