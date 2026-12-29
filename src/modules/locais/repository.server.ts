// Balcões ativos (os «em_abertura», «suspensa» e «encerrada» nunca chegam ao site). Apenas servidor.
import { sql } from "@/lib/db.server";
import type { Station } from "./types";

interface Row {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  kiosk_24h: boolean;
  delivery_radius_km: string;
  phone: string | null;
  email: string | null;
}

export async function listActiveStations(): Promise<Station[]> {
  const rows = await sql()<Row[]>`
    select id, name, address, lat, lng, kiosk_24h, delivery_radius_km, phone, email
    from core.locations where status = 'ativa' order by opened_at nulls last, name`;
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    address: r.address,
    lat: r.lat,
    lng: r.lng,
    kiosk24h: r.kiosk_24h,
    deliveryRadiusKm: Number(r.delivery_radius_km),
    ...(r.phone ? { phone: r.phone } : {}),
    ...(r.email ? { email: r.email } : {}),
  }));
}
