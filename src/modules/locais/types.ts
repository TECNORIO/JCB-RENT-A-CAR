export interface Station {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  kiosk24h: boolean;
  deliveryRadiusKm: number;
  phone?: string;
  email?: string;
}
