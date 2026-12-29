import { haversineKm, type LatLng, type MapsAdapter } from "./types";

// Geocodificação simulada por localidades do Vale do Ave (para dev e testes sem Google Maps).
const KNOWN: Array<[RegExp, LatLng]> = [
  [/santo tirso/i, { lat: 41.3416, lng: -8.4778 }],
  [/trofa/i, { lat: 41.3378, lng: -8.5594 }],
  [/famalic[aã]o/i, { lat: 41.4082, lng: -8.5203 }],
  [/guimar[aã]es/i, { lat: 41.4425, lng: -8.2918 }],
  [/porto/i, { lat: 41.1579, lng: -8.6291 }],
  [/lisboa/i, { lat: 38.7223, lng: -9.1393 }],
  [/leiria/i, { lat: 39.7437, lng: -8.8071 }],
];

export const mockMaps: MapsAdapter = {
  async geocode(address) {
    const hit = KNOWN.find(([re]) => re.test(address));
    return hit ? hit[1] : null;
  },
  async distanceKm(from, to) {
    return Math.round(haversineKm(from, to) * 1.3 * 10) / 10;
  },
};
