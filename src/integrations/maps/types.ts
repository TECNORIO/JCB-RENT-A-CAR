export interface LatLng {
  lat: number;
  lng: number;
}
export interface MapsAdapter {
  /** Geocodifica uma morada; null quando não é encontrada. */
  geocode(address: string): Promise<LatLng | null>;
  /** Distância por estrada em km (fallback: linha reta × 1,3). */
  distanceKm(from: LatLng, to: LatLng): Promise<number>;
}
export function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
