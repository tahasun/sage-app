import { randomUUID } from 'node:crypto';
import type { Client, ResultSet, Transaction } from '@libsql/client';
import { getDb } from './db.js';
import { SECTIONS, type SectionType } from './sections.js';

type Row = Record<string, unknown>;
type Executor = Pick<Client, 'execute'> | Transaction;

export interface ServiceRecord {
  id: string;
  title: string;
  titleBn: string;
  section: SectionType;
  priceType: 'fixed' | 'variant' | 'range';
  price?: number;
  priceMin?: number;
  priceMax?: number;
  variants?: unknown;
  description?: string;
  descriptionBn?: string;
  isDeleted: boolean;
}

export interface BundleRecord {
  id: string;
  name: string;
  nameBn: string;
  description: string;
  descriptionBn: string;
  includedServiceIds: string[];
  priceSchedule: {
    price: number;
    originalPrice: number;
    validFrom?: string;
    validTo?: string;
  };
  isDeleted: boolean;
}

export interface StaffRecord {
  id: string;
  name: string;
  nameBn: string;
  isActive: boolean;
  isDeleted: boolean;
}

export interface OfferRecord {
  id: string;
  name: string;
  nameBn: string;
  type: 'percentage' | 'flat';
  value: number;
  isActive: boolean;
  isDeleted: boolean;
}

export interface SaleRecord {
  id: string;
  items: unknown[];
  discounts: unknown[];
  subtotal: number;
  totalDiscount: number;
  payment: unknown;
  customerName?: string;
  date: string;
  invoiceNumber: string;
  status: 'active' | 'amended' | 'cancelled';
  amendedToId?: string;
  amendedFromId?: string;
}

function asString(value: unknown): string {
  return String(value ?? '');
}

function asNumber(value: unknown): number | undefined {
  if (value === null || value === undefined) return undefined;
  return Number(value);
}

function asBool(value: unknown): boolean {
  return Number(value) === 1;
}

function parseJson<T>(value: unknown, fallback: T): T {
  if (typeof value !== 'string' || value.length === 0) return fallback;
  return JSON.parse(value) as T;
}

function mapService(row: Row): ServiceRecord {
  return {
    id: asString(row.id),
    title: asString(row.title),
    titleBn: asString(row.title_bn),
    section: asString(row.section) as SectionType,
    priceType: asString(row.price_type) as ServiceRecord['priceType'],
    price: asNumber(row.price),
    priceMin: asNumber(row.price_min),
    priceMax: asNumber(row.price_max),
    variants: row.variants_json ? parseJson(row.variants_json, undefined) : undefined,
    description: row.description ? asString(row.description) : undefined,
    descriptionBn: row.description_bn ? asString(row.description_bn) : undefined,
    isDeleted: asBool(row.is_deleted),
  };
}

function mapBundle(row: Row): BundleRecord {
  return {
    id: asString(row.id),
    name: asString(row.name),
    nameBn: asString(row.name_bn),
    description: asString(row.description),
    descriptionBn: asString(row.description_bn),
    includedServiceIds: parseJson<string[]>(row.included_service_ids_json, []),
    priceSchedule: {
      price: Number(row.price),
      originalPrice: Number(row.original_price),
      validFrom: row.valid_from ? asString(row.valid_from) : undefined,
      validTo: row.valid_to ? asString(row.valid_to) : undefined,
    },
    isDeleted: asBool(row.is_deleted),
  };
}

function mapStaff(row: Row): StaffRecord {
  return {
    id: asString(row.id),
    name: asString(row.name),
    nameBn: asString(row.name_bn),
    isActive: asBool(row.is_active),
    isDeleted: asBool(row.is_deleted),
  };
}

function mapOffer(row: Row): OfferRecord {
  return {
    id: asString(row.id),
    name: asString(row.name),
    nameBn: asString(row.name_bn),
    type: asString(row.type) as OfferRecord['type'],
    value: Number(row.value),
    isActive: asBool(row.is_active),
    isDeleted: asBool(row.is_deleted),
  };
}

function mapSale(row: Row): SaleRecord {
  return {
    id: asString(row.id),
    items: parseJson(row.items_json, []),
    discounts: parseJson(row.discounts_json, []),
    subtotal: Number(row.subtotal),
    totalDiscount: Number(row.total_discount),
    payment: parseJson(row.payment_json, {}),
    customerName: row.customer_name ? asString(row.customer_name) : undefined,
    date: asString(row.date),
    invoiceNumber: asString(row.invoice_number),
    status: asString(row.status) as SaleRecord['status'],
    amendedToId: row.amended_to_id ? asString(row.amended_to_id) : undefined,
    amendedFromId: row.amended_from_id ? asString(row.amended_from_id) : undefined,
  };
}

async function nextCounter(name: string, db: Executor = getDb()): Promise<number> {
  await db.execute({
    sql: `INSERT INTO counters (name, value) VALUES (?, 0)
          ON CONFLICT(name) DO NOTHING`,
    args: [name],
  });
  await db.execute({
    sql: `UPDATE counters SET value = value + 1 WHERE name = ?`,
    args: [name],
  });
  const result = await db.execute({
    sql: `SELECT value FROM counters WHERE name = ?`,
    args: [name],
  });
  return Number(result.rows[0]?.value ?? 1);
}

async function peekCounter(name: string): Promise<number> {
  const result = await getDb().execute({
    sql: `SELECT value FROM counters WHERE name = ?`,
    args: [name],
  });
  return Number(result.rows[0]?.value ?? 0) + 1;
}

async function withTransaction<T>(work: (tx: Transaction) => Promise<T>): Promise<T> {
  const tx = await getDb().transaction('write');
  try {
    const result = await work(tx);
    await tx.commit();
    return result;
  } catch (error) {
    await tx.rollback();
    throw error;
  }
}

async function getSaleByIdWith(db: Executor, id: string): Promise<SaleRecord | null> {
  const result: ResultSet = await db.execute({
    sql: 'SELECT * FROM sales WHERE id = ?',
    args: [id],
  });
  return result.rows[0] ? mapSale(result.rows[0] as Row) : null;
}

function displayPrice(service: ServiceRecord): number {
  if (service.priceType === 'fixed' && service.price !== undefined) {
    return service.price;
  }
  if (service.priceType === 'range' && service.priceMin !== undefined) {
    return service.priceMin;
  }
  if (service.priceType === 'variant' && service.variants && typeof service.variants === 'object') {
    const options = (service.variants as { options?: Array<{ price: number }> }).options ?? [];
    if (options.length > 0) {
      return Math.min(...options.map((option) => option.price));
    }
  }
  return 0;
}

async function calculateOriginalPrice(serviceIds: string[]): Promise<number> {
  let total = 0;
  for (const id of serviceIds) {
    const service = await getServiceById(id);
    if (service) {
      total += displayPrice(service);
    }
  }
  return total;
}

function isBundleValid(bundle: BundleRecord, now = new Date()): boolean {
  if (bundle.priceSchedule.validFrom && now < new Date(bundle.priceSchedule.validFrom)) {
    return false;
  }
  if (bundle.priceSchedule.validTo && now > new Date(bundle.priceSchedule.validTo)) {
    return false;
  }
  return true;
}

export async function listServices(options: {
  activeOnly?: boolean;
  section?: string;
} = {}): Promise<ServiceRecord[]> {
  const clauses: string[] = [];
  const args: Array<string | number> = [];

  if (options.activeOnly) {
    clauses.push('is_deleted = 0');
  }
  if (options.section) {
    clauses.push('section = ?');
    args.push(options.section);
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const result = await getDb().execute({
    sql: `SELECT * FROM services ${where} ORDER BY id`,
    args,
  });
  return result.rows.map((row) => mapService(row as Row));
}

export async function getServiceById(id: string): Promise<ServiceRecord | null> {
  const result = await getDb().execute({
    sql: 'SELECT * FROM services WHERE id = ?',
    args: [id],
  });
  return result.rows[0] ? mapService(result.rows[0] as Row) : null;
}

export async function createService(input: {
  nameBn: string;
  section: SectionType;
  priceType: ServiceRecord['priceType'];
  price?: number;
  priceMin?: number;
  priceMax?: number;
  variants?: unknown;
}): Promise<ServiceRecord> {
  const next = await nextCounter('service');
  const id = `srv-new-${String(next).padStart(3, '0')}`;
  await getDb().execute({
    sql: `INSERT INTO services (
      id, title, title_bn, section, price_type, price, price_min, price_max,
      variants_json, is_deleted
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
    args: [
      id,
      input.nameBn,
      input.nameBn,
      input.section,
      input.priceType,
      input.price ?? null,
      input.priceMin ?? null,
      input.priceMax ?? null,
      input.variants ? JSON.stringify(input.variants) : null,
    ],
  });
  const created = await getServiceById(id);
  if (!created) throw new Error('Failed to create service');
  return created;
}

export async function updateService(
  id: string,
  input: Partial<{
    nameBn: string;
    section: SectionType;
    priceType: ServiceRecord['priceType'];
    price: number;
    priceMin: number;
    priceMax: number;
    variants: unknown;
  }>
): Promise<ServiceRecord> {
  const existing = await getServiceById(id);
  if (!existing) throw new Error(`Service not found: ${id}`);

  const nameBn = input.nameBn ?? existing.titleBn;
  await getDb().execute({
    sql: `UPDATE services SET
      title = ?, title_bn = ?, section = ?, price_type = ?, price = ?,
      price_min = ?, price_max = ?, variants_json = ?
      WHERE id = ?`,
    args: [
      nameBn,
      nameBn,
      input.section ?? existing.section,
      input.priceType ?? existing.priceType,
      input.price ?? existing.price ?? null,
      input.priceMin ?? existing.priceMin ?? null,
      input.priceMax ?? existing.priceMax ?? null,
      (input.variants ?? existing.variants)
        ? JSON.stringify(input.variants ?? existing.variants)
        : null,
      id,
    ],
  });

  const updated = await getServiceById(id);
  if (!updated) throw new Error(`Service not found: ${id}`);
  return updated;
}

export async function deleteService(id: string): Promise<void> {
  const existing = await getServiceById(id);
  if (!existing) throw new Error(`Service not found: ${id}`);
  await getDb().execute({
    sql: 'UPDATE services SET is_deleted = 1 WHERE id = ?',
    args: [id],
  });
}

export async function listBundles(options: {
  activeOnly?: boolean;
  validOnly?: boolean;
} = {}): Promise<BundleRecord[]> {
  const where = options.activeOnly ? 'WHERE is_deleted = 0' : '';
  const result = await getDb().execute(`SELECT * FROM bundles ${where} ORDER BY id`);
  const bundles = result.rows.map((row) => mapBundle(row as Row));
  return options.validOnly ? bundles.filter((bundle) => isBundleValid(bundle)) : bundles;
}

export async function getBundleById(id: string): Promise<BundleRecord | null> {
  const result = await getDb().execute({
    sql: 'SELECT * FROM bundles WHERE id = ?',
    args: [id],
  });
  return result.rows[0] ? mapBundle(result.rows[0] as Row) : null;
}

export async function createBundle(input: {
  nameBn: string;
  includedServiceIds: string[];
  price: number;
}): Promise<BundleRecord> {
  const next = await nextCounter('bundle');
  const id = `bnd-${String(next).padStart(3, '0')}`;
  const originalPrice = await calculateOriginalPrice(input.includedServiceIds);
  await getDb().execute({
    sql: `INSERT INTO bundles (
      id, name, name_bn, description, description_bn, included_service_ids_json,
      price, original_price, is_deleted
    ) VALUES (?, ?, ?, '', '', ?, ?, ?, 0)`,
    args: [
      id,
      input.nameBn,
      input.nameBn,
      JSON.stringify(input.includedServiceIds),
      input.price,
      originalPrice,
    ],
  });
  const created = await getBundleById(id);
  if (!created) throw new Error('Failed to create bundle');
  return created;
}

export async function updateBundle(
  id: string,
  input: Partial<{ nameBn: string; includedServiceIds: string[]; price: number }>
): Promise<BundleRecord> {
  const existing = await getBundleById(id);
  if (!existing) throw new Error(`Bundle not found: ${id}`);

  const includedServiceIds = input.includedServiceIds ?? existing.includedServiceIds;
  const originalPrice = await calculateOriginalPrice(includedServiceIds);
  const nameBn = input.nameBn ?? existing.nameBn;

  await getDb().execute({
    sql: `UPDATE bundles SET
      name = ?, name_bn = ?, included_service_ids_json = ?, price = ?, original_price = ?
      WHERE id = ?`,
    args: [
      nameBn,
      nameBn,
      JSON.stringify(includedServiceIds),
      input.price ?? existing.priceSchedule.price,
      originalPrice,
      id,
    ],
  });

  const updated = await getBundleById(id);
  if (!updated) throw new Error(`Bundle not found: ${id}`);
  return updated;
}

export async function deleteBundle(id: string): Promise<void> {
  const existing = await getBundleById(id);
  if (!existing) throw new Error(`Bundle not found: ${id}`);
  await getDb().execute({
    sql: 'UPDATE bundles SET is_deleted = 1 WHERE id = ?',
    args: [id],
  });
}

export async function listSectionsWithCounts(): Promise<
  Array<{ id: SectionType; name: string; nameBn: string; serviceCount: number }>
> {
  const services = await listServices({ activeOnly: true });
  return SECTIONS.map((section) => ({
    ...section,
    serviceCount: services.filter((service) => service.section === section.id).length,
  }));
}

export function listSections() {
  return SECTIONS;
}

export async function listStaff(activeOnly = false): Promise<StaffRecord[]> {
  const where = activeOnly ? 'WHERE is_deleted = 0 AND is_active = 1' : 'WHERE is_deleted = 0';
  const result = await getDb().execute(`SELECT * FROM staff ${where} ORDER BY id`);
  return result.rows.map((row) => mapStaff(row as Row));
}

export async function getStaffById(id: string): Promise<StaffRecord | null> {
  const result = await getDb().execute({
    sql: 'SELECT * FROM staff WHERE id = ?',
    args: [id],
  });
  return result.rows[0] ? mapStaff(result.rows[0] as Row) : null;
}

export async function createStaff(input: { nameBn: string }): Promise<StaffRecord> {
  const next = await nextCounter('staff');
  const id = `staff-${String(next).padStart(3, '0')}`;
  await getDb().execute({
    sql: 'INSERT INTO staff (id, name, name_bn, is_active, is_deleted) VALUES (?, ?, ?, 1, 0)',
    args: [id, input.nameBn, input.nameBn],
  });
  const created = await getStaffById(id);
  if (!created) throw new Error('Failed to create staff');
  return created;
}

export async function deleteStaff(id: string): Promise<void> {
  const existing = await getStaffById(id);
  if (!existing || existing.isDeleted) throw new Error(`Staff not found: ${id}`);
  await getDb().execute({
    sql: 'UPDATE staff SET is_deleted = 1, is_active = 0 WHERE id = ?',
    args: [id],
  });
}

export async function listOffers(activeOnly = false): Promise<OfferRecord[]> {
  const where = activeOnly ? 'WHERE is_deleted = 0 AND is_active = 1' : 'WHERE is_deleted = 0';
  const result = await getDb().execute(`SELECT * FROM offers ${where} ORDER BY id`);
  return result.rows.map((row) => mapOffer(row as Row));
}

export async function getOfferById(id: string): Promise<OfferRecord | null> {
  const result = await getDb().execute({
    sql: 'SELECT * FROM offers WHERE id = ?',
    args: [id],
  });
  return result.rows[0] ? mapOffer(result.rows[0] as Row) : null;
}

export async function createOffer(input: {
  nameBn: string;
  type: OfferRecord['type'];
  value: number;
}): Promise<OfferRecord> {
  const next = await nextCounter('offer');
  const id = `offer-${String(next).padStart(3, '0')}`;
  await getDb().execute({
    sql: `INSERT INTO offers (id, name, name_bn, type, value, is_active, is_deleted)
          VALUES (?, ?, ?, ?, ?, 1, 0)`,
    args: [id, input.nameBn, input.nameBn, input.type, input.value],
  });
  const created = await getOfferById(id);
  if (!created) throw new Error('Failed to create offer');
  return created;
}

export async function updateOffer(
  id: string,
  input: Partial<{ nameBn: string; type: OfferRecord['type']; value: number; isActive: boolean }>
): Promise<OfferRecord> {
  const existing = await getOfferById(id);
  if (!existing) throw new Error(`Offer not found: ${id}`);
  const nameBn = input.nameBn ?? existing.nameBn;
  await getDb().execute({
    sql: `UPDATE offers SET name = ?, name_bn = ?, type = ?, value = ?, is_active = ? WHERE id = ?`,
    args: [
      nameBn,
      nameBn,
      input.type ?? existing.type,
      input.value ?? existing.value,
      (input.isActive ?? existing.isActive) ? 1 : 0,
      id,
    ],
  });
  const updated = await getOfferById(id);
  if (!updated) throw new Error(`Offer not found: ${id}`);
  return updated;
}

export async function deleteOffer(id: string): Promise<void> {
  const existing = await getOfferById(id);
  if (!existing || existing.isDeleted) throw new Error(`Offer not found: ${id}`);
  await getDb().execute({
    sql: 'UPDATE offers SET is_deleted = 1, is_active = 0 WHERE id = ?',
    args: [id],
  });
}

export async function listSales(options: {
  start?: string;
  end?: string;
} = {}): Promise<SaleRecord[]> {
  const clauses: string[] = [];
  const args: string[] = [];
  if (options.start) {
    clauses.push('date >= ?');
    args.push(options.start);
  }
  if (options.end) {
    clauses.push('date <= ?');
    args.push(options.end);
  }
  const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const result = await getDb().execute({
    sql: `SELECT * FROM sales ${where} ORDER BY date DESC`,
    args,
  });
  return result.rows.map((row) => mapSale(row as Row));
}

export async function getSaleById(id: string): Promise<SaleRecord | null> {
  const result = await getDb().execute({
    sql: 'SELECT * FROM sales WHERE id = ?',
    args: [id],
  });
  return result.rows[0] ? mapSale(result.rows[0] as Row) : null;
}

export async function generateInvoiceNumber(): Promise<string> {
  const next = await peekCounter('invoice');
  return String(next).padStart(4, '0');
}

export async function createSale(input: {
  items: unknown[];
  discounts?: unknown[];
  subtotal?: number;
  totalDiscount?: number;
  payment: unknown;
  customerName?: string;
  amendedFromId?: string;
}): Promise<SaleRecord> {
  return withTransaction(async (tx) => {
    const id = `sale-${randomUUID()}`;
    const invoiceNumber = String(await nextCounter('invoice', tx)).padStart(4, '0');
    const items = input.items ?? [];
    const discounts = input.discounts ?? [];
    const subtotal =
      input.subtotal ??
      items.reduce((sum: number, item) => sum + Number((item as { price?: number }).price ?? 0), 0);
    const totalDiscount = input.totalDiscount ?? 0;
    const date = new Date().toISOString();

    if (input.amendedFromId) {
      const original = await getSaleByIdWith(tx, input.amendedFromId);
      if (!original) throw new Error(`Sale not found: ${input.amendedFromId}`);
      if (original.status !== 'active') {
        throw new Error('Only an active sale can be amended');
      }
      await tx.execute({
        sql: `UPDATE sales SET status = 'amended', amended_to_id = ? WHERE id = ?`,
        args: [id, input.amendedFromId],
      });
    }

    await tx.execute({
      sql: `INSERT INTO sales (
        id, items_json, discounts_json, subtotal, total_discount, payment_json,
        customer_name, date, invoice_number, status, amended_from_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?)`,
      args: [
        id,
        JSON.stringify(items),
        JSON.stringify(discounts),
        subtotal,
        totalDiscount,
        JSON.stringify(input.payment ?? {}),
        input.customerName ?? null,
        date,
        invoiceNumber,
        input.amendedFromId ?? null,
      ],
    });

    const created = await getSaleByIdWith(tx, id);
    if (!created) throw new Error('Failed to create sale');
    return created;
  });
}

export async function updateSale(id: string, items: unknown[]): Promise<SaleRecord> {
  return withTransaction(async (tx) => {
    const existing = await getSaleByIdWith(tx, id);
    if (!existing) throw new Error(`Sale not found: ${id}`);
    if (existing.status !== 'active') {
      throw new Error('Only an active sale can be updated');
    }
    const subtotal = items.reduce(
      (sum: number, item) => sum + Number((item as { price?: number }).price ?? 0),
      0
    );
    await tx.execute({
      sql: `UPDATE sales SET items_json = ?, subtotal = ? WHERE id = ?`,
      args: [JSON.stringify(items), subtotal, id],
    });
    const updated = await getSaleByIdWith(tx, id);
    if (!updated) throw new Error(`Sale not found: ${id}`);
    return updated;
  });
}

export async function cancelSale(id: string): Promise<SaleRecord> {
  return withTransaction(async (tx) => {
    const existing = await getSaleByIdWith(tx, id);
    if (!existing) throw new Error(`Sale not found: ${id}`);
    if (existing.status === 'cancelled') return existing;
    if (existing.status !== 'active') {
      throw new Error('Only an active sale can be cancelled');
    }
    await tx.execute({
      sql: `UPDATE sales SET status = 'cancelled' WHERE id = ?`,
      args: [id],
    });
    const updated = await getSaleByIdWith(tx, id);
    if (!updated) throw new Error(`Sale not found: ${id}`);
    return updated;
  });
}
