'use strict';

const { decodeEntities, hasEscapedMarkup, stripUnsafeTags } = require('./entities');

// Canonical coordinates for the Bengaluru office, taken from the pages that
// already carry the right value (4 of 7 captured reqs). Everything within
// tolerance is left alone; anything further out is replaced and reported.
const OFFICES = {
  bengaluru: {
    name: 'Manyata Embassy Business Park',
    addressLocality: 'Bangalore',
    addressRegion: 'Karnataka',
    addressCountry: 'IN',
    postalCode: '560045',
    latitude: 13.041938,
    longitude: 77.619796,
  },
};

const TOLERANCE_KM = 2;

// Which office profile a posting belongs to. Retail and store reqs carry their
// own store coordinates, which we cannot check, so they get no profile.
function officeFor(address = {}) {
  const country = String(address.addressCountry || '').toUpperCase();
  const city = String(address.addressLocality || '').toLowerCase();
  if (country === 'IN' && /bangalore|bengaluru/.test(city)) return OFFICES.bengaluru;
  return null;
}
const DEFAULT_VALID_THROUGH_DAYS = 45;

// The feed spells the state two ways (Karnataka and Karnātaka).
// Normalise to the plain English name the other reqs already use.
function normalizeRegion(value) {
  const plain = String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
  return /^karnataka$/i.test(plain) ? 'Karnataka' : plain;
}

function distanceKm(aLat, aLon, bLat, bLon) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLon = toRad(bLon - aLon);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function addDays(isoDate, days) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return undefined;
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// Rebuild one JobPosting object from what the feed supplies.
// Returns the corrected posting plus a list of what it changed.
function buildJobPosting(raw, options = {}) {
  if (!raw || raw['@type'] !== 'JobPosting') {
    throw new Error('buildJobPosting expects a JobPosting object');
  }

  const rawAddress = (raw.jobLocation && raw.jobLocation.address) || {};
  const office = options.office || officeFor(rawAddress);
  const validThroughDays = options.validThroughDays || DEFAULT_VALID_THROUGH_DAYS;
  const warnings = [];

  const description = stripUnsafeTags(decodeEntities(raw.description || ''));
  if (hasEscapedMarkup(raw.description || '')) {
    warnings.push('description carried escaped markup; decoded once');
  }

  const location = raw.jobLocation || {};
  const address = { ...(location.address || {}) };
  for (const key of ['addressLocality', 'addressRegion', 'addressCountry', 'postalCode', 'streetAddress']) {
    if (typeof address[key] === 'string') {
      const decoded = decodeEntities(address[key]).trim();
      if (decoded !== address[key]) warnings.push(`${key} carried escaped characters; decoded`);
      address[key] = key === 'addressRegion' ? normalizeRegion(decoded) : decoded;
    }
  }

  let geo = location.geo ? { ...location.geo } : undefined;
  const lat = geo ? Number(geo.latitude) : NaN;
  const lon = geo ? Number(geo.longitude) : NaN;

  if (!office) {
    // No office profile for this location: leave the coordinates as supplied.
    if (geo) geo = { '@type': 'GeoCoordinates', latitude: lat, longitude: lon };
  } else if (!geo || !Number.isFinite(lat) || !Number.isFinite(lon)) {
    geo = { '@type': 'GeoCoordinates', latitude: office.latitude, longitude: office.longitude };
    warnings.push('geo missing or unreadable; used the office coordinates');
  } else {
    const away = distanceKm(office.latitude, office.longitude, lat, lon);
    if (away > TOLERANCE_KM) {
      geo = { '@type': 'GeoCoordinates', latitude: office.latitude, longitude: office.longitude };
      warnings.push(
        `geo was ${away.toFixed(0)} km from ${office.name}; replaced with the office coordinates`
      );
    } else {
      geo = { '@type': 'GeoCoordinates', latitude: lat, longitude: lon };
    }
  }

  const datePosted = raw.datePosted;
  const validThrough =
    raw.validThrough || (datePosted ? addDays(datePosted, validThroughDays) : undefined);

  const posting = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: decodeEntities(raw.title || '').trim(),
    description,
    identifier: raw.identifier,
    datePosted,
    validThrough,
    employmentType: raw.employmentType,
    occupationalCategory: raw.occupationalCategory,
    hiringOrganization: {
      ...(raw.hiringOrganization || { '@type': 'Organization', name: 'Target' }),
      url: 'https://corporate.target.com/careers',
    },
    jobLocation: {
      '@type': 'Place',
      address: { '@type': 'PostalAddress', ...address },
      geo,
    },
    url: raw.url,
  };

  return { posting, warnings };
}

// Problems a search or jobs consumer would run into. Errors mean the markup
// is wrong today; warnings mean a field Google lists as recommended is absent.
function validateJobPosting(raw) {
  const errors = [];
  const warnings = [];

  if (!raw || typeof raw !== 'object') return { errors: ['not a JobPosting object'], warnings };

  if (raw['@type'] !== 'JobPosting') errors.push(`@type is ${JSON.stringify(raw['@type'])}, not JobPosting`);
  if (!raw.title) errors.push('title missing');
  if (!raw.datePosted) errors.push('datePosted missing');
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(raw.datePosted)) errors.push('datePosted is not an ISO date');
  if (!raw.identifier) errors.push('identifier missing');
  if (!raw.url) errors.push('url missing');

  if (!raw.description) errors.push('description missing');
  else if (hasEscapedMarkup(raw.description)) {
    errors.push('description contains HTML-escaped markup (consumers show "&lt;p&gt;" as text)');
  }

  const address = (raw.jobLocation && raw.jobLocation.address) || {};
  for (const key of ['addressLocality', 'addressRegion', 'addressCountry']) {
    if (!address[key]) errors.push(`jobLocation.address.${key} missing`);
    else if (/&#x?[0-9a-fA-F]+;/.test(address[key])) {
      errors.push(`jobLocation.address.${key} contains escaped characters (${address[key]})`);
    }
  }

  const geo = raw.jobLocation && raw.jobLocation.geo;
  const office = officeFor(address);
  if (!geo) {
    errors.push('jobLocation.geo missing');
  } else {
    const lat = Number(geo.latitude);
    const lon = Number(geo.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) errors.push('jobLocation.geo is not numeric');
    else if (office) {
      const away = distanceKm(office.latitude, office.longitude, lat, lon);
      if (away > TOLERANCE_KM) {
        errors.push(`jobLocation.geo is ${away.toFixed(0)} km from the ${office.name} office`);
      }
    }
  }

  if (!raw.validThrough) warnings.push('validThrough missing (recommended by Google Jobs)');
  if (!office && address.addressLocality) {
    warnings.push('no office profile for this location, so the coordinates were not checked');
  }
  if (address.addressRegion && normalizeRegion(address.addressRegion) !== address.addressRegion) {
    warnings.push(`jobLocation.address.addressRegion reads ${address.addressRegion}; other reqs use Karnataka`);
  }
  if (!raw.hiringOrganization || !raw.hiringOrganization.name) errors.push('hiringOrganization.name missing');
  else if (!raw.hiringOrganization.url) warnings.push('hiringOrganization.url missing');

  return { errors, warnings };
}

module.exports = {
  buildJobPosting,
  validateJobPosting,
  normalizeRegion,
  officeFor,
  OFFICES,
  TOLERANCE_KM,
  distanceKm,
};
