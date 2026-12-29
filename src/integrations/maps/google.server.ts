import { haversineKm, type LatLng, type MapsAdapter } from "./types";

/** Google Maps Platform: Geocoding + Distance Matrix (por estrada). */
export function createGoogleMaps(apiKey: string): MapsAdapter {
  return {
    async geocode(address) {
      const url = new URL("https://maps.googleapis.com/maps/api/geocode/json");
      url.searchParams.set("address", address);
      url.searchParams.set("region", "pt");
      url.searchParams.set("key", apiKey);
      const res = await fetch(url);
      if (!res.ok) return null;
      const data = (await res.json()) as { results?: Array<{ geometry: { location: LatLng } }> };
      return data.results?.[0]?.geometry.location ?? null;
    },
    async distanceKm(from, to) {
      const url = new URL("https://maps.googleapis.com/maps/api/distancematrix/json");
      url.searchParams.set("origins", `${from.lat},${from.lng}`);
      url.searchParams.set("destinations", `${to.lat},${to.lng}`);
      url.searchParams.set("key", apiKey);
      const res = await fetch(url);
      if (!res.ok) return Math.round(haversineKm(from, to) * 1.3 * 10) / 10;
      const data = (await res.json()) as {
        rows?: Array<{ elements?: Array<{ status: string; distance?: { value: number } }> }>;
      };
      const el = data.rows?.[0]?.elements?.[0];
      return el?.status === "OK" && el.distance
        ? Math.round((el.distance.value / 1000) * 10) / 10
        : Math.round(haversineKm(from, to) * 1.3 * 10) / 10;
    },
  };
}
