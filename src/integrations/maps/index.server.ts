import { createGoogleMaps } from "./google.server";
import { mockMaps } from "./mock.server";
import type { MapsAdapter } from "./types";

const key = process.env["GOOGLE_MAPS_API_KEY"];
export const maps: MapsAdapter = key ? createGoogleMaps(key) : mockMaps;
