/**
 * scripts/generateLocations.js
 *
 * Generates public/locations.json — a list of valid Street View positions
 * within the Baliuag, Bulacan bounding box.
 *
 * Usage:
 *   node scripts/generateLocations.js
 *
 * Reads VITE_GOOGLE_MAPS_API_KEY from .env (or process.env).
 * The Street View Metadata endpoint is FREE — it does not consume quota.
 */

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

// ── Load API key from .env ────────────────────────────────────────────────────
function loadEnv() {
  const envPath = resolve(ROOT, '.env');
  if (existsSync(envPath)) {
    const raw = readFileSync(envPath, 'utf8');
    for (const line of raw.split('\n')) {
      const [key, ...rest] = line.split('=');
      if (key && rest.length) {
        process.env[key.trim()] = rest.join('=').trim();
      }
    }
  }
}
loadEnv();

const API_KEY = process.env.VITE_GOOGLE_MAPS_API_KEY;
if (!API_KEY || API_KEY === 'your_key_here') {
  console.error('ERROR: Set VITE_GOOGLE_MAPS_API_KEY in your .env file first.');
  process.exit(1);
}

// ── Baliuag bounds ────────────────────────────────────────────────────────────
const BOUNDS = { north: 15.01, south: 14.91, east: 120.95, west: 120.84 };

function randomInBounds() {
  return {
    lat: BOUNDS.south + Math.random() * (BOUNDS.north - BOUNDS.south),
    lng: BOUNDS.west + Math.random() * (BOUNDS.east - BOUNDS.west),
  };
}

function inBounds({ lat, lng }) {
  return (
    lat >= BOUNDS.south &&
    lat <= BOUNDS.north &&
    lng >= BOUNDS.west &&
    lng <= BOUNDS.east
  );
}

function round5(n) {
  return Math.round(n * 1e5) / 1e5;
}

// ── Street View Metadata fetch ────────────────────────────────────────────────
async function checkStreetView(lat, lng) {
  const url =
    `https://maps.googleapis.com/maps/api/streetview/metadata` +
    `?location=${lat},${lng}&radius=50&key=${API_KEY}`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// ── Main ──────────────────────────────────────────────────────────────────────
const TARGET = 200;
const MAX_ATTEMPTS = 2000;

const found = [];
const seen = new Set();
let attempts = 0;

console.log(`Searching for ${TARGET} Street View locations in Baliuag…\n`);

while (found.length < TARGET && attempts < MAX_ATTEMPTS) {
  attempts++;
  const { lat, lng } = randomInBounds();

  try {
    const data = await checkStreetView(lat, lng);

    if (data.status !== 'OK') continue;

    const snappedLat = data.location?.lat ?? lat;
    const snappedLng = data.location?.lng ?? lng;

    // Ensure the snapped location is still within bounds
    if (!inBounds({ lat: snappedLat, lng: snappedLng })) continue;

    // Deduplicate by rounding to 5 decimal places
    const key = `${round5(snappedLat)},${round5(snappedLng)}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const entry = {
      lat: round5(snappedLat),
      lng: round5(snappedLng),
      panoId: data.pano_id ?? null,
    };
    found.push(entry);

    if (found.length % 10 === 0) {
      console.log(`  Found ${found.length} / ${TARGET}  (attempt ${attempts})`);
    }
  } catch (err) {
    console.warn(`  Attempt ${attempts} failed: ${err.message}`);
    // Brief back-off on network errors
    await new Promise((r) => setTimeout(r, 500));
  }
}

console.log(
  `\nDone. Found ${found.length} locations in ${attempts} attempts.\n`
);

const outPath = resolve(ROOT, 'public', 'locations.json');
writeFileSync(outPath, JSON.stringify(found, null, 2), 'utf8');
console.log(`Written to ${outPath}`);
