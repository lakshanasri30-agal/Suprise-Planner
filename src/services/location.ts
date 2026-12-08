import { LocationInfo } from '../types';

export const POPULAR_CITIES: LocationInfo[] = [
  { name: 'Mumbai, Maharashtra', lat: 19.0760, lng: 72.8777 },
  { name: 'Bengaluru, Karnataka', lat: 12.9716, lng: 77.5946 },
  { name: 'Delhi NCR', lat: 28.6139, lng: 77.2090 },
  { name: 'Hyderabad, Telangana', lat: 17.3850, lng: 78.4867 },
  { name: 'Pune, Maharashtra', lat: 18.5204, lng: 73.8567 },
  { name: 'Chennai, Tamil Nadu', lat: 13.0827, lng: 80.2707 },
  { name: 'Kolkata, West Bengal', lat: 22.5726, lng: 88.3639 },
  { name: 'New York, USA', lat: 40.7128, lng: -74.0060 },
  { name: 'London, UK', lat: 51.5074, lng: -0.1278 },
  { name: 'Singapore', lat: 1.3521, lng: 103.8198 },
];

/**
 * Calculates the great-circle distance between two points on the Earth's surface
 * using the Haversine formula in kilometers.
 */
export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return Math.round(distance * 10) / 10; // Round to 1 decimal place
}

/**
 * Estimates travel time in minutes based on urban traffic distance
 */
export function estimateTravelTimeMinutes(distanceKm: number): number {
  if (distanceKm <= 0.5) return 4;
  if (distanceKm <= 2) return Math.round(distanceKm * 4 + 3);
  if (distanceKm <= 10) return Math.round(distanceKm * 3.2 + 5);
  return Math.round(distanceKm * 2.5 + 10);
}

/**
 * Returns user-friendly distance category label
 */
export function getDistanceLabel(distanceKm: number): {
  label: string;
  badgeClass: string;
} {
  if (distanceKm < 1) {
    return {
      label: 'Very close (< 1 km)',
      badgeClass: 'text-emerald-700 bg-emerald-50 border border-emerald-200/60',
    };
  }
  if (distanceKm <= 5) {
    return {
      label: 'Nearby (1–5 km)',
      badgeClass: 'text-purple-700 bg-purple-50 border border-purple-200/60',
    };
  }
  if (distanceKm <= 10) {
    return {
      label: 'Moderate distance (5–10 km)',
      badgeClass: 'text-amber-700 bg-amber-50 border border-amber-200/60',
    };
  }
  return {
    label: 'Farther away (10+ km)',
    badgeClass: 'text-slate-600 bg-slate-100 border border-slate-200/60',
  };
}

/**
 * Generates synthetic deterministic coordinates for manually entered locations
 */
export function resolveLocationCoordinates(cityName: string): LocationInfo {
  const normalized = cityName.trim().toLowerCase();
  const matched = POPULAR_CITIES.find(
    (c) =>
      c.name.toLowerCase().includes(normalized) ||
      normalized.includes(c.name.toLowerCase().split(',')[0])
  );
  if (matched) {
    return { ...matched, name: cityName, isGeo: false };
  }

  // Hash the string to generate realistic offsets around a default center (e.g. Mumbai/Bengaluru)
  let hash = 0;
  for (let i = 0; i < cityName.length; i++) {
    hash = (hash << 5) - hash + cityName.charCodeAt(i);
    hash |= 0;
  }
  const latOffset = ((Math.abs(hash) % 100) - 50) * 0.005;
  const lngOffset = (((Math.abs(hash * 31)) % 100) - 50) * 0.005;

  return {
    name: cityName,
    lat: 19.076 + latOffset,
    lng: 72.8777 + lngOffset,
    isGeo: false,
  };
}

/**
 * Requests browser geolocation non-intrusively.
 * Resolves with LocationInfo or null if permission was denied or unavailable.
 */
export async function requestBrowserLocation(): Promise<LocationInfo | null> {
  if (!navigator.geolocation) {
    return null;
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        let placeName = 'Current Location';
        try {
          // Attempt lightweight reverse geocode via OpenStreetMap Nominatim with low timeout
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 2000);
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=14`,
            { signal: controller.signal }
          );
          clearTimeout(timeoutId);
          if (res.ok) {
            const data = await res.json();
            const suburb = data.address?.suburb || data.address?.neighbourhood || data.address?.city_district;
            const city = data.address?.city || data.address?.town || data.address?.state;
            if (suburb && city) {
              placeName = `${suburb}, ${city}`;
            } else if (city) {
              placeName = city;
            }
          }
        } catch {
          placeName = `Location (${latitude.toFixed(2)}, ${longitude.toFixed(2)})`;
        }

        resolve({
          name: placeName,
          lat: latitude,
          lng: longitude,
          isGeo: true,
        });
      },
      () => {
        // User denied or error occurred - return null without throwing
        resolve(null);
      },
      { timeout: 8000, enableHighAccuracy: false }
    );
  });
}
