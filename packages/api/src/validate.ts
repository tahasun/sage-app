import { SECTIONS, type SectionType } from './sections.js';

export class ValidationError extends Error {
  readonly status = 400;

  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

const SECTION_IDS = new Set(SECTIONS.map((section) => section.id));
const ID_PATTERN = /^[A-Za-z0-9._:-]{1,80}$/;

function fail(message: string): never {
  throw new ValidationError(message);
}

export function requireId(value: string | undefined, label = 'id'): string {
  if (!value || !ID_PATTERN.test(value)) {
    fail(`${label} is invalid`);
  }
  return value;
}

export function optionalFlag(value: string | null, label: string): boolean {
  if (value === null || value === '' || value === '0') return false;
  if (value === '1') return true;
  fail(`${label} must be 0 or 1`);
}

export function optionalSection(value: string | null): SectionType | undefined {
  if (value === null || value === '') return undefined;
  if (!SECTION_IDS.has(value as SectionType)) {
    fail('section is invalid');
  }
  return value as SectionType;
}

export function optionalDate(value: string | null, label: string): string | undefined {
  if (value === null || value === '') return undefined;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    fail(`${label} must be a valid date`);
  }
  return parsed.toISOString();
}

function asRecord(value: unknown, label: string): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    fail(`${label} must be an object`);
  }
  return value as Record<string, unknown>;
}

function asString(value: unknown, label: string, options: { min?: number; max?: number } = {}): string {
  if (typeof value !== 'string') fail(`${label} must be a string`);
  const trimmed = value.trim();
  if (trimmed.length < (options.min ?? 1)) fail(`${label} is required`);
  if (options.max && trimmed.length > options.max) fail(`${label} is too long`);
  return trimmed;
}

function asOptionalString(value: unknown, label: string, max = 200): string | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  return asString(value, label, { max });
}

function asEmptyableString(value: unknown, label: string, max = 80): string {
  if (value === undefined || value === null || value === '') return '';
  return asString(value, label, { min: 0, max });
}

function asNumber(value: unknown, label: string, options: { min?: number; max?: number } = {}): number {
  const number = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(number)) fail(`${label} must be a number`);
  if (options.min !== undefined && number < options.min) fail(`${label} must be at least ${options.min}`);
  if (options.max !== undefined && number > options.max) fail(`${label} must be at most ${options.max}`);
  return number;
}

function asOptionalNumber(
  value: unknown,
  label: string,
  options: { min?: number; max?: number } = {}
): number | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  return asNumber(value, label, options);
}

function asBoolean(value: unknown, label: string): boolean {
  if (typeof value !== 'boolean') fail(`${label} must be a boolean`);
  return value;
}

function asStringArray(value: unknown, label: string): string[] {
  if (!Array.isArray(value) || value.length === 0) fail(`${label} must be a non-empty array`);
  return value.map((item, index) => asString(item, `${label}[${index}]`, { max: 120 }));
}

export interface ServiceWrite {
  nameBn: string;
  section: SectionType;
  priceType: 'fixed' | 'variant' | 'range';
  price?: number;
  priceMin?: number;
  priceMax?: number;
  variants?: unknown;
}

export function parseServiceWrite(body: unknown, partial = false): Partial<ServiceWrite> & Partial<ServiceWrite> {
  const input = asRecord(body, 'body');
  const result: Partial<ServiceWrite> = {};

  if (!partial || input.nameBn !== undefined) result.nameBn = asString(input.nameBn, 'nameBn', { max: 120 });
  if (!partial || input.section !== undefined) {
    const section = asString(input.section, 'section');
    if (!SECTION_IDS.has(section as SectionType)) fail('section is invalid');
    result.section = section as SectionType;
  }
  if (!partial || input.priceType !== undefined) {
    const priceType = asString(input.priceType, 'priceType');
    if (priceType !== 'fixed' && priceType !== 'variant' && priceType !== 'range') {
      fail('priceType is invalid');
    }
    result.priceType = priceType;
  }

  result.price = asOptionalNumber(input.price, 'price', { min: 0 });
  result.priceMin = asOptionalNumber(input.priceMin, 'priceMin', { min: 0 });
  result.priceMax = asOptionalNumber(input.priceMax, 'priceMax', { min: 0 });
  if (input.variants !== undefined) result.variants = input.variants;

  const priceType = result.priceType;
  if (!partial && priceType === 'fixed' && result.price === undefined) fail('price is required');
  if (!partial && priceType === 'range' && (result.priceMin === undefined || result.priceMax === undefined)) {
    fail('priceMin and priceMax are required');
  }
  if (result.priceMin !== undefined && result.priceMax !== undefined && result.priceMin > result.priceMax) {
    fail('priceMin cannot be greater than priceMax');
  }

  return result;
}

export interface BundleWrite {
  nameBn: string;
  includedServiceIds: string[];
  price: number;
}

export function parseBundleWrite(body: unknown, partial = false): Partial<BundleWrite> {
  const input = asRecord(body, 'body');
  const result: Partial<BundleWrite> = {};
  if (!partial || input.nameBn !== undefined) result.nameBn = asString(input.nameBn, 'nameBn', { max: 120 });
  if (!partial || input.includedServiceIds !== undefined) {
    result.includedServiceIds = asStringArray(input.includedServiceIds, 'includedServiceIds');
  }
  if (!partial || input.price !== undefined) result.price = asNumber(input.price, 'price', { min: 0 });
  return result;
}

export function parseStaffWrite(body: unknown): { nameBn: string } {
  const input = asRecord(body, 'body');
  return { nameBn: asString(input.nameBn, 'nameBn', { max: 80 }) };
}

export interface OfferWrite {
  nameBn: string;
  type: 'percentage' | 'flat';
  value: number;
  isActive?: boolean;
}

export function parseOfferWrite(body: unknown, partial = false): Partial<OfferWrite> {
  const input = asRecord(body, 'body');
  const result: Partial<OfferWrite> = {};
  if (!partial || input.nameBn !== undefined) result.nameBn = asString(input.nameBn, 'nameBn', { max: 80 });
  if (!partial || input.type !== undefined) {
    const type = asString(input.type, 'type');
    if (type !== 'percentage' && type !== 'flat') fail('type is invalid');
    result.type = type;
  }
  if (!partial || input.value !== undefined) {
    result.value = asNumber(input.value, 'value', { min: 0 });
  }
  if (input.isActive !== undefined) result.isActive = asBoolean(input.isActive, 'isActive');
  if (result.type === 'percentage' && result.value !== undefined && result.value > 100) {
    fail('percentage cannot exceed 100');
  }
  return result;
}

export interface SaleIncludedServiceWrite {
  serviceId: string;
  name: string;
  nameBn: string;
  stylistId: string;
  stylistName: string;
}

export interface SaleItemWrite {
  id?: string;
  type: 'service' | 'bundle';
  referenceId: string;
  name: string;
  nameBn: string;
  price: number;
  stylistId: string;
  stylistName: string;
  includedItems?: string[];
  includedServices?: SaleIncludedServiceWrite[];
}

export interface SaleDiscountWrite {
  offerId: string;
  offerName: string;
  offerNameBn: string;
  type: 'percentage' | 'flat';
  value: number;
  discountAmount: number;
}

export interface PaymentWrite {
  method: 'cash' | 'card' | 'bkash' | 'split';
  amount: number;
  bkashTransactionId?: string;
  cashAmount?: number;
  cardAmount?: number;
}

export interface SaleWrite {
  items: SaleItemWrite[];
  discounts: SaleDiscountWrite[];
  subtotal?: number;
  totalDiscount?: number;
  payment: PaymentWrite;
  customerName?: string;
  amendedFromId?: string;
}

function parseSaleItem(value: unknown, index: number): SaleItemWrite {
  const item = asRecord(value, `items[${index}]`);
  const type = asString(item.type, `items[${index}].type`);
  if (type !== 'service' && type !== 'bundle') fail(`items[${index}].type is invalid`);

  const includedServices = parseIncludedServices(item, index);
  const includedItems = includedServices
    ? includedServices.map((service) => service.nameBn)
    : item.includedItems === undefined
      ? undefined
      : Array.isArray(item.includedItems)
        ? item.includedItems.map((entry, entryIndex) =>
            asString(entry, `items[${index}].includedItems[${entryIndex}]`, { max: 120 })
          )
        : fail(`items[${index}].includedItems must be an array`);

  return {
    id: asOptionalString(item.id, `items[${index}].id`, 80),
    type,
    referenceId: asString(item.referenceId, `items[${index}].referenceId`, { max: 80 }),
    name: asString(item.name, `items[${index}].name`, { max: 120 }),
    nameBn: asString(item.nameBn, `items[${index}].nameBn`, { max: 120 }),
    price: asNumber(item.price, `items[${index}].price`, { min: 0 }),
    stylistId: asEmptyableString(item.stylistId, `items[${index}].stylistId`, 80),
    stylistName: asEmptyableString(item.stylistName, `items[${index}].stylistName`, 80),
    includedItems,
    includedServices,
  };
}

function parseIncludedServices(
  item: Record<string, unknown>,
  index: number
): SaleIncludedServiceWrite[] | undefined {
  const raw = item.includedServices ?? (
    Array.isArray(item.includedItems) && item.includedItems.some((entry) => entry && typeof entry === 'object')
      ? item.includedItems
      : undefined
  );

  if (raw === undefined) return undefined;
  if (!Array.isArray(raw)) fail(`items[${index}].includedServices must be an array`);

  return raw.map((entry, entryIndex) => {
    const label = `items[${index}].includedServices[${entryIndex}]`;
    if (typeof entry === 'string') {
      const nameBn = asString(entry, label, { max: 120 });
      return {
        serviceId: '',
        name: nameBn,
        nameBn,
        stylistId: '',
        stylistName: '',
      };
    }

    const service = asRecord(entry, label);
    const nameBn = asString(service.nameBn ?? service.name, `${label}.nameBn`, { max: 120 });
    return {
      serviceId: asEmptyableString(service.serviceId, `${label}.serviceId`, 80),
      name: asEmptyableString(service.name, `${label}.name`, 120) || nameBn,
      nameBn,
      stylistId: asEmptyableString(service.stylistId, `${label}.stylistId`, 80),
      stylistName: asEmptyableString(service.stylistName, `${label}.stylistName`, 80),
    };
  });
}

function parseDiscount(value: unknown, index: number): SaleDiscountWrite {
  const discount = asRecord(value, `discounts[${index}]`);
  const type = asString(discount.type, `discounts[${index}].type`);
  if (type !== 'percentage' && type !== 'flat') fail(`discounts[${index}].type is invalid`);
  return {
    offerId: asString(discount.offerId, `discounts[${index}].offerId`, { max: 80 }),
    offerName: asString(discount.offerName, `discounts[${index}].offerName`, { max: 120 }),
    offerNameBn: asString(discount.offerNameBn, `discounts[${index}].offerNameBn`, { max: 120 }),
    type,
    value: asNumber(discount.value, `discounts[${index}].value`, { min: 0 }),
    discountAmount: asNumber(discount.discountAmount, `discounts[${index}].discountAmount`, { min: 0 }),
  };
}

function parsePayment(value: unknown): PaymentWrite {
  const payment = asRecord(value, 'payment');
  const method = asString(payment.method, 'payment.method');
  if (method !== 'cash' && method !== 'card' && method !== 'bkash' && method !== 'split') {
    fail('payment.method is invalid');
  }

  const parsed: PaymentWrite = {
    method,
    amount: asNumber(payment.amount, 'payment.amount', { min: 0 }),
    bkashTransactionId: asOptionalString(payment.bkashTransactionId, 'payment.bkashTransactionId', 80),
    cashAmount: asOptionalNumber(payment.cashAmount, 'payment.cashAmount', { min: 0 }),
    cardAmount: asOptionalNumber(payment.cardAmount, 'payment.cardAmount', { min: 0 }),
  };

  if (method === 'split') {
    if (parsed.cashAmount === undefined || parsed.cardAmount === undefined) {
      fail('split payments need cashAmount and cardAmount');
    }
    if (parsed.cashAmount + parsed.cardAmount !== parsed.amount) {
      fail('split amounts must equal the payment amount');
    }
  }

  return parsed;
}

export function parseSaleWrite(body: unknown): SaleWrite {
  const input = asRecord(body, 'body');
  if (!Array.isArray(input.items) || input.items.length === 0) {
    fail('items must be a non-empty array');
  }

  const discounts = input.discounts === undefined
    ? []
    : Array.isArray(input.discounts)
      ? input.discounts.map(parseDiscount)
      : fail('discounts must be an array');

  return {
    items: input.items.map(parseSaleItem),
    discounts,
    subtotal: asOptionalNumber(input.subtotal, 'subtotal', { min: 0 }),
    totalDiscount: asOptionalNumber(input.totalDiscount, 'totalDiscount', { min: 0 }),
    payment: parsePayment(input.payment),
    customerName: asOptionalString(input.customerName, 'customerName', 120),
    amendedFromId: input.amendedFromId === undefined
      ? undefined
      : requireId(asString(input.amendedFromId, 'amendedFromId'), 'amendedFromId'),
  };
}

export function parseSaleItems(body: unknown): SaleItemWrite[] {
  const input = asRecord(body, 'body');
  if (!Array.isArray(input.items) || input.items.length === 0) {
    fail('items must be a non-empty array');
  }
  return input.items.map(parseSaleItem);
}

export function parsePinBody(body: unknown): string {
  const input = asRecord(body, 'body');
  return asString(input.pin, 'pin', { min: 4, max: 32 });
}
