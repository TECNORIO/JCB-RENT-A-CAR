import { t } from "@/i18n";
import carCompact from "@/assets/car-compact.jpg";
import carFamily from "@/assets/car-family.jpg";
import vanCargo from "@/assets/van-cargo.jpg";

export type VehicleType = "comercial" | "ligeiro";
export type VehicleCategory = "carros" | "carrinhas" | "outros";
export type Transmission = "manual" | "automatica";

export interface Vehicle {
  id: string;
  name: string;
  group: string;
  type: VehicleType;
  category: VehicleCategory;
  transmission: Transmission;
  fuel: "Gasolina" | "Gasóleo" | "Híbrido" | "Elétrico";
  seats: number;
  doors: number;
  luggage: string;
  minAge: number;
  pricePerDay: number;
  deductible: number;
  deposit: number;
  available: boolean;
  popular?: boolean;
  images: string[];
  features: string[];
}

export const fleet: Vehicle[] = [
  {
    id: "renault-clio",
    name: "Renault Clio",
    group: "Grupo B · Económico",
    type: "ligeiro",
    category: "carros",
    transmission: "manual",
    fuel: "Gasolina",
    seats: 5,
    doors: 5,
    luggage: "2 malas",
    minAge: 19,
    pricePerDay: 29,
    deductible: 900,
    deposit: 300,
    available: true,
    popular: true,
    images: [carCompact, carFamily],
    features: ["Ar condicionado", "Bluetooth", "Apple CarPlay", "Cruise control"],
  },
  {
    id: "ford-fiesta",
    name: "Ford Fiesta",
    group: "Grupo B · Económico",
    type: "ligeiro",
    category: "carros",
    transmission: "manual",
    fuel: "Gasolina",
    seats: 5,
    doors: 5,
    luggage: "2 malas",
    minAge: 19,
    pricePerDay: 27,
    deductible: 900,
    deposit: 300,
    available: true,
    images: [carCompact, carFamily],
    features: ["Ar condicionado", "Bluetooth", "Sensores de estacionamento"],
  },
  {
    id: "peugeot-208-auto",
    name: "Peugeot 208 Automático",
    group: "Grupo C · Compacto",
    type: "ligeiro",
    category: "carros",
    transmission: "automatica",
    fuel: "Gasolina",
    seats: 5,
    doors: 5,
    luggage: "2 malas",
    minAge: 21,
    pricePerDay: 39,
    deductible: 1000,
    deposit: 400,
    available: false,
    images: [carFamily, carCompact],
    features: ["Caixa automática", "Ar condicionado", "Ecrã tátil", "Android Auto"],
  },
  {
    id: "peugeot-308",
    name: "Peugeot 308",
    group: "Grupo D · Familiar",
    type: "ligeiro",
    category: "carros",
    transmission: "manual",
    fuel: "Gasóleo",
    seats: 5,
    doors: 5,
    luggage: "3 malas",
    minAge: 21,
    pricePerDay: 42,
    deductible: 1100,
    deposit: 450,
    available: true,
    images: [carFamily, carCompact],
    features: ["Ar climatizado", "GPS integrado", "Cruise control", "Câmara traseira"],
  },
  {
    id: "toyota-corolla-hibrido",
    name: "Toyota Corolla Híbrido",
    group: "Grupo E · Familiar automático",
    type: "ligeiro",
    category: "carros",
    transmission: "automatica",
    fuel: "Híbrido",
    seats: 5,
    doors: 5,
    luggage: "3 malas",
    minAge: 23,
    pricePerDay: 52,
    deductible: 1200,
    deposit: 500,
    available: true,
    images: [carFamily, carCompact],
    features: ["Caixa automática", "Híbrido", "Cruise control adaptativo", "GPS"],
  },
  {
    id: "renault-trafic-9",
    name: "Renault Trafic 9 lugares",
    group: "Grupo M · Monovolume",
    type: "ligeiro",
    category: "outros",
    transmission: "manual",
    fuel: "Gasóleo",
    seats: 9,
    doors: 4,
    luggage: "5 malas",
    minAge: 25,
    pricePerDay: 85,
    deductible: 1500,
    deposit: 700,
    available: true,
    images: [vanCargo, carFamily],
    features: ["9 lugares", "Ar condicionado duplo", "Bluetooth"],
  },
  {
    id: "renault-kangoo",
    name: "Renault Kangoo Furgão",
    group: "Comercial · 3 m³",
    type: "comercial",
    category: "carrinhas",
    transmission: "manual",
    fuel: "Gasóleo",
    seats: 2,
    doors: 4,
    luggage: "3 m³ de carga",
    minAge: 21,
    pricePerDay: 45,
    deductible: 1200,
    deposit: 500,
    available: true,
    images: [vanCargo],
    features: ["Porta lateral", "Divisória de carga", "Bluetooth"],
  },
  {
    id: "ford-transit",
    name: "Ford Transit Furgão",
    group: "Comercial · 11 m³",
    type: "comercial",
    category: "carrinhas",
    transmission: "manual",
    fuel: "Gasóleo",
    seats: 3,
    doors: 4,
    luggage: "11 m³ de carga",
    minAge: 23,
    pricePerDay: 69,
    deductible: 1500,
    deposit: 700,
    available: true,
    popular: true,
    images: [vanCargo],
    features: ["3 lugares", "Porta lateral", "Ganchos de amarração", "Sensores traseiros"],
  },
  {
    id: "renault-master",
    name: "Renault Master Furgão",
    group: "Comercial · 13 m³",
    type: "comercial",
    category: "carrinhas",
    transmission: "manual",
    fuel: "Gasóleo",
    seats: 3,
    doors: 4,
    luggage: "13 m³ de carga",
    minAge: 25,
    pricePerDay: 79,
    deductible: 1800,
    deposit: 800,
    available: true,
    images: [vanCargo],
    features: ["Carta B", "Porta lateral", "Ganchos de amarração", "Câmara traseira"],
  },
];

export const categoryLabels: Record<VehicleCategory, string> = {
  carros: t.header.cars,
  carrinhas: t.header.vans,
  outros: t.header.others,
};
