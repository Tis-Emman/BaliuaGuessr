import { BARANGAYS } from '../constants';
import { haversineDistance } from './distance';

/**
 * Determines the nearest barangay to a given lat/lng point.
 * Uses simple nearest-center approach.
 */
export function getNearestBarangay(location) {
  let nearest = BARANGAYS[0];
  let minDist = Infinity;

  for (const brgy of BARANGAYS) {
    const dist = haversineDistance(location, brgy);
    if (dist < minDist) {
      minDist = dist;
      nearest = brgy;
    }
  }

  return nearest.name;
}

// --- Explorer progress (localStorage) ---

const STORAGE_KEY = 'baliuag-guessr-explored';

export function getExploredBarangays() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function markBarangayExplored(name) {
  const explored = getExploredBarangays();
  if (!explored.includes(name)) {
    explored.push(name);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(explored));
  }
  return explored;
}

export function getExplorationProgress() {
  const explored = getExploredBarangays();
  return {
    explored,
    total: BARANGAYS.length,
    percent: Math.round((explored.length / BARANGAYS.length) * 100),
  };
}
