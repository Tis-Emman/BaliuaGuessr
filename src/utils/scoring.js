/**
 * Returns a score 0–5000 based on distance from the actual location.
 */
export function calculateScore(distanceMeters) {
  if (distanceMeters < 50) return 5000;
  if (distanceMeters < 200) return 4000;
  if (distanceMeters < 500) return 3000;
  if (distanceMeters < 1000) return 2000;
  if (distanceMeters < 3000) return 1000;
  return Math.max(0, 500 - Math.floor(distanceMeters / 20));
}

/**
 * Format a distance for display. Shows meters below 1 km, km above.
 */
export function formatDistance(meters) {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(2)} km`;
}
