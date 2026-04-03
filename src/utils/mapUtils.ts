import {Coordinate} from '../types/types';

/**
 * Calculate polygon area in square feet from lat/lng coordinates
 * Uses the Shoelace formula with geodesic corrections
 */
export function calculatePolygonArea(coordinates: Coordinate[]): number {
  if (coordinates.length < 3) {return 0;}

  const n = coordinates.length;
  let area = 0;

  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const lat1 = coordinates[i].latitude * (Math.PI / 180);
    const lat2 = coordinates[j].latitude * (Math.PI / 180);
    const dLng = (coordinates[j].longitude - coordinates[i].longitude) * (Math.PI / 180);
    area += dLng * (2 + Math.sin(lat1) + Math.sin(lat2));
  }

  area = Math.abs(area * 6371000 * 6371000 / 2);
  // Convert square meters to square feet
  return Math.round(area * 10.7639);
}

/**
 * Calculate distance between two lat/lng points in feet (Haversine formula)
 */
export function calculateEdgeLength(
  point1: Coordinate,
  point2: Coordinate,
): number {
  const R = 6371000; // Earth's radius in meters
  const lat1 = point1.latitude * (Math.PI / 180);
  const lat2 = point2.latitude * (Math.PI / 180);
  const dLat = (point2.latitude - point1.latitude) * (Math.PI / 180);
  const dLng = (point2.longitude - point1.longitude) * (Math.PI / 180);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const meters = R * c;

  // Convert meters to feet
  return Math.round(meters * 3.28084);
}

/**
 * Get the centroid (center point) of a polygon
 */
export function getPolygonCenter(coordinates: Coordinate[]): Coordinate {
  if (coordinates.length === 0) {
    return {latitude: 0, longitude: 0};
  }

  let latSum = 0;
  let lngSum = 0;

  for (const coord of coordinates) {
    latSum += coord.latitude;
    lngSum += coord.longitude;
  }

  return {
    latitude: latSum / coordinates.length,
    longitude: lngSum / coordinates.length,
  };
}

/**
 * Get a map region that fits all the given coordinates with padding
 */
export function getRegionForCoordinates(coordinates: Coordinate[]) {
  if (coordinates.length === 0) {
    return {
      latitude: 26.9124,
      longitude: 75.7873,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    };
  }

  let minLat = coordinates[0].latitude;
  let maxLat = coordinates[0].latitude;
  let minLng = coordinates[0].longitude;
  let maxLng = coordinates[0].longitude;

  for (const coord of coordinates) {
    minLat = Math.min(minLat, coord.latitude);
    maxLat = Math.max(maxLat, coord.latitude);
    minLng = Math.min(minLng, coord.longitude);
    maxLng = Math.max(maxLng, coord.longitude);
  }

  const latDelta = (maxLat - minLat) * 1.5 || 0.005;
  const lngDelta = (maxLng - minLng) * 1.5 || 0.005;

  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLng + maxLng) / 2,
    latitudeDelta: Math.max(latDelta, 0.002),
    longitudeDelta: Math.max(lngDelta, 0.002),
  };
}

/**
 * Get the midpoint between two coordinates (for edge labels)
 */
export function getEdgeMidpoint(
  point1: Coordinate,
  point2: Coordinate,
): Coordinate {
  return {
    latitude: (point1.latitude + point2.latitude) / 2,
    longitude: (point1.longitude + point2.longitude) / 2,
  };
}
