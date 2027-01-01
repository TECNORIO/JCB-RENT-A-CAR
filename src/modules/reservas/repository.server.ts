// Acesso a dados das reservas (servidor): preços oficiais, rascunhos e retoma.
import { sql } from "@/lib/db.server";
import type { ExtraId, ProtectionId } from "./pricing";
import { COVERAGE_CODES, EXTRA_CODES } from "./quote";

export interface PriceInputs {
  perDay: number;
  coverage: { perDay: number; excessFactor: number; id: string } | null;
  extras: Array<{ id: ExtraId; perDay: number; name: string; max: number; refId: string }>;
}

export async function loadPriceInputs(params: {
  categoryCode: string;
  stationId: string;
  pickupDate: string; // YYYY-MM-DD
  days: number;
  protection: ProtectionId;
  extras: Partial<Record<ExtraId, number>>;
}): Promise<PriceInputs | null> {
  const db = sql();
  const [cat] = await db<Array<{ id: string; base_excess: string }>>`
    select id, base_excess from core.vehicle_categories where code = ${params.categoryCode} and active`;
  if (!cat) return null;
  const [rate] = await db<Array<{ price_per_day: string }>>`
    select price_per_day from core.applicable_rate(${cat.id}::uuid, ${params.stationId}::uuid, ${params.pickupDate}::date, ${params.days})`;
  if (!rate) return null;
  const [cov] = await db<Array<{ id: string; price_per_day: string; excess: string }>>`
    select id, price_per_day, excess from core.coverage_packages where code = ${COVERAGE_CODES[params.protection]} and active`;
  const baseExcess = Number(cat.base_excess);
  const coverage = cov
    ? {
        id: cov.id,
        perDay: Number(cov.price_per_day),
        // excess 0 na tabela = "mantém a franquia base" (Básica); Média = metade; Premium = zero
        excessFactor:
          COVERAGE_CODES[params.protection] === "BASICA"
            ? 1
            : COVERAGE_CODES[params.protection] === "MEDIA"
              ? 0.5
              : Number(cov.excess) / (baseExcess || 1),
      }
    : null;
  const codes = Object.values(EXTRA_CODES);
  const rows = await db<
    Array<{ id: string; code: string; name: string; price_per_day: string | null; max_qty: number }>
  >`
    select id, code, name, price_per_day, max_qty from core.extras where code = any(${codes}) and active`;
  const byCode = new Map(rows.map((r) => [r.code, r]));
  const extras = (Object.keys(EXTRA_CODES) as ExtraId[]).flatMap((id) => {
    const r = byCode.get(EXTRA_CODES[id]);
    return r
      ? [{ id, perDay: Number(r.price_per_day ?? 0), name: r.name, max: r.max_qty, refId: r.id }]
      : [];
  });
  return { perDay: Number(rate.price_per_day), coverage, extras };
}

export interface DraftRow {
  id: string;
  resume_token: string;
  resume_expires_at: string;
  status: string;
  location_id: string;
  category_code: string;
  pickup_kind: string;
  pickup_address: { text?: string } | null;
  return_kind: string;
  return_address: { text?: string } | null;
  pickup_at: string;
  return_at: string;
  driver_age: number;
  licence_years: number;
  segment: string;
  ai_notes: Record<string, unknown> | null; // guarda o estado do wizard (cobertura, extras, modalidade)
  customer_email: string | null;
}

export async function upsertDraft(d: {
  id?: string;
  stationId: string;
  categoryCode: string;
  pickupKind: string;
  pickupAddress?: string;
  returnKind: string;
  returnAddress?: string;
  pickupAt: string;
  returnAt: string;
  driverAge: number;
  licenceYears: number;
  segment: "ligeiro" | "comercial";
  state: Record<string, unknown>;
  totals: {
    subtotal: number;
    discounts: number;
    total: number;
    deposit: number;
    pointsUsed: number;
  };
}): Promise<{ id: string; resume_token: string; resume_expires_at: string }> {
  const db = sql();
  const [cat] = await db<
    Array<{ id: string }>
  >`select id from core.vehicle_categories where code = ${d.categoryCode}`;
  if (!cat) throw new Error("categoria_invalida");
  const pickupAddr = db.json(d.pickupAddress ? { text: d.pickupAddress } : null);
  const returnAddr = db.json(d.returnAddress ? { text: d.returnAddress } : null);
  const state = db.json(d.state);
  if (d.id) {
    const [row] = await db<Array<{ id: string; resume_token: string; resume_expires_at: string }>>`
      update core.bookings set
        location_id = ${d.stationId}::uuid, category_id = ${cat.id}::uuid,
        pickup_kind = ${d.pickupKind}::core.pickup_kind, pickup_address = ${pickupAddr},
        return_kind = ${d.returnKind}::core.pickup_kind, return_address = ${returnAddr},
        period = tstzrange(${d.pickupAt}::timestamptz, ${d.returnAt}::timestamptz, '[)'),
        driver_age = ${d.driverAge}, licence_years = ${d.licenceYears}, segment = ${d.segment}::core.vehicle_segment,
        ai_notes = ${state}, subtotal = ${d.totals.subtotal}, discounts = ${d.totals.discounts},
        points_used = ${d.totals.pointsUsed}, total = ${d.totals.total}, deposit = ${d.totals.deposit},
        resume_expires_at = now() + interval '72 hours', updated_at = now()
      where id = ${d.id}::uuid and status = 'rascunho'
      returning id, resume_token, resume_expires_at`;
    if (row) return row;
  }
  const [row] = await db<Array<{ id: string; resume_token: string; resume_expires_at: string }>>`
    insert into core.bookings (location_id, category_id, pickup_kind, pickup_address, return_kind, return_address,
      period, driver_age, licence_years, segment, status, ai_notes, subtotal, discounts, points_used, total, deposit, resume_expires_at)
    values (${d.stationId}::uuid, ${cat.id}::uuid, ${d.pickupKind}::core.pickup_kind, ${pickupAddr},
      ${d.returnKind}::core.pickup_kind, ${returnAddr},
      tstzrange(${d.pickupAt}::timestamptz, ${d.returnAt}::timestamptz, '[)'),
      ${d.driverAge}, ${d.licenceYears}, ${d.segment}::core.vehicle_segment, 'rascunho', ${state},
      ${d.totals.subtotal}, ${d.totals.discounts}, ${d.totals.pointsUsed}, ${d.totals.total}, ${d.totals.deposit},
      now() + interval '72 hours')
    returning id, resume_token, resume_expires_at`;
  return row!;
}

export async function attachCustomerToDraft(
  bookingId: string,
  c: {
    email: string;
    fullName: string;
    phone?: string;
    birthDate?: string;
    nif?: string;
    idDocNumber?: string;
    licenceNumber?: string;
    address?: string;
    billingAddress?: string;
  },
): Promise<string> {
  const db = sql();
  const [cust] = await db<Array<{ id: string }>>`
    insert into core.customers (email, full_name, phone, birth_date, nif, id_doc_number, licence_number, address, billing_address)
    values (${c.email}, ${c.fullName}, ${c.phone ?? null}, ${c.birthDate ?? null}, ${c.nif ?? null}, ${c.idDocNumber ?? null},
            ${c.licenceNumber ?? null}, ${db.json(c.address ? { text: c.address } : null)}, ${db.json(c.billingAddress ? { text: c.billingAddress } : null)})
    on conflict ((lower(email))) do update set
      full_name = excluded.full_name, phone = coalesce(excluded.phone, core.customers.phone),
      birth_date = coalesce(excluded.birth_date, core.customers.birth_date), nif = coalesce(excluded.nif, core.customers.nif),
      id_doc_number = coalesce(excluded.id_doc_number, core.customers.id_doc_number),
      licence_number = coalesce(excluded.licence_number, core.customers.licence_number),
      address = coalesce(excluded.address, core.customers.address), billing_address = coalesce(excluded.billing_address, core.customers.billing_address)
    returning id`;
  await db`update core.bookings set customer_id = ${cust!.id}::uuid, updated_at = now() where id = ${bookingId}::uuid and status = 'rascunho'`;
  return cust!.id;
}

export async function loadDraftByToken(token: string): Promise<DraftRow | null> {
  const [row] = await sql()<DraftRow[]>`
    select b.id, b.resume_token, b.resume_expires_at, b.status, b.location_id, c.code as category_code,
           b.pickup_kind, b.pickup_address, b.return_kind, b.return_address,
           lower(b.period) as pickup_at, upper(b.period) as return_at,
           b.driver_age, b.licence_years, b.segment, b.ai_notes, cu.email as customer_email
    from core.bookings b
    join core.vehicle_categories c on c.id = b.category_id
    left join core.customers cu on cu.id = b.customer_id
    where b.resume_token = ${token}::uuid and b.status = 'rascunho' and b.resume_expires_at > now()`;
  return row ?? null;
}
