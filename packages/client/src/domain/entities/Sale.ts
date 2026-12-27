import { Price } from '../value-objects/Price';
import { OfferType } from './Offer';

export type SaleItemType = 'service' | 'bundle';
export type PaymentMethod = 'cash' | 'card' | 'bkash' | 'split';
export type SaleStatus = 'active' | 'amended' | 'cancelled';

export interface SaleIncludedService {
  serviceId: string;
  name: string;
  nameBn: string;
  stylistId: string;
  stylistName: string;
}

export interface SaleItem {
  id: string;
  type: SaleItemType;
  referenceId: string; // Service ID or Bundle ID
  name: string;
  nameBn: string;
  price: number; // Snapshot of price at time of sale
  stylistId: string;
  stylistName: string;
  includedItems?: string[]; // Legacy bundle snapshot of included service names
  includedServices?: SaleIncludedService[];
}

export function resolveIncludedServices(item: {
  includedServices?: SaleIncludedService[];
  includedItems?: unknown;
}): SaleIncludedService[] {
  if (Array.isArray(item.includedServices) && item.includedServices.length > 0) {
    return item.includedServices.map((service) => ({
      serviceId: service.serviceId || '',
      name: service.name || service.nameBn || '',
      nameBn: service.nameBn || service.name || '',
      stylistId: service.stylistId || '',
      stylistName: service.stylistName || '',
    }));
  }

  if (!Array.isArray(item.includedItems) || item.includedItems.length === 0) {
    return [];
  }

  return item.includedItems.map((entry) => {
    if (typeof entry === 'string') {
      return {
        serviceId: '',
        name: entry,
        nameBn: entry,
        stylistId: '',
        stylistName: '',
      };
    }

    const service = entry as Partial<SaleIncludedService>;
    return {
      serviceId: service.serviceId || '',
      name: service.name || service.nameBn || '',
      nameBn: service.nameBn || service.name || '',
      stylistId: service.stylistId || '',
      stylistName: service.stylistName || '',
    };
  });
}

export function collectItemStylistNames(item: {
  stylistName?: string;
  includedServices?: SaleIncludedService[];
  includedItems?: unknown;
}): string[] {
  const includedNames = resolveIncludedServices(item)
    .map((service) => service.stylistName)
    .filter(Boolean);

  if (includedNames.length > 0) {
    return includedNames;
  }

  return item.stylistName ? [item.stylistName] : [];
}

export interface SaleDiscount {
  offerId: string;
  offerName: string;
  offerNameBn: string;
  type: OfferType;
  value: number;
  discountAmount: number;
}

export interface PaymentInfo {
  method: PaymentMethod;
  amount: number;
  bkashTransactionId?: string; // Optional for BKash payments
  cashAmount?: number;
  cardAmount?: number;
}

export interface SaleProps {
  id: string;
  items: SaleItem[];
  discounts: SaleDiscount[];
  subtotal: number;
  totalDiscount: number;
  payment: PaymentInfo;
  customerName?: string;
  date: Date;
  invoiceNumber: string;
  status: SaleStatus;
  amendedToId?: string; // ID of the new sale that replaced this one
  amendedFromId?: string; // ID of the original sale this one replaced
}

// Sale domain entity - represents a completed sale transaction
export class Sale {
  private readonly id: string;
  private readonly items: SaleItem[];
  private readonly discounts: SaleDiscount[];
  private readonly subtotal: number;
  private readonly totalDiscount: number;
  private readonly payment: PaymentInfo;
  private readonly customerName: string | undefined;
  private readonly date: Date;
  private readonly invoiceNumber: string;
  private readonly status: SaleStatus;
  private readonly amendedToId: string | undefined;
  private readonly amendedFromId: string | undefined;

  constructor(props: SaleProps) {
    this.id = props.id;
    this.items = props.items;
    this.discounts = props.discounts || [];
    this.subtotal = props.subtotal;
    this.totalDiscount = props.totalDiscount || 0;
    this.payment = props.payment;
    this.customerName = props.customerName;
    this.date = props.date;
    this.invoiceNumber = props.invoiceNumber;
    this.status = props.status;
    this.amendedToId = props.amendedToId;
    this.amendedFromId = props.amendedFromId;
  }

  getId(): string {
    return this.id;
  }

  getItems(): SaleItem[] {
    return [...this.items];
  }

  getDiscounts(): SaleDiscount[] {
    return [...this.discounts];
  }

  getSubtotal(): number {
    return this.subtotal;
  }

  getSubtotalPrice(): Price {
    return new Price(this.subtotal);
  }

  getTotalDiscount(): number {
    return this.totalDiscount;
  }

  getTotalDiscountPrice(): Price {
    return new Price(this.totalDiscount);
  }

  hasDiscounts(): boolean {
    return this.discounts.length > 0;
  }

  getPayment(): PaymentInfo {
    return { ...this.payment };
  }

  getCustomerName(): string | undefined {
    return this.customerName;
  }

  getDate(): Date {
    return this.date;
  }

  getInvoiceNumber(): string {
    return this.invoiceNumber;
  }

  getStatus(): SaleStatus {
    return this.status;
  }

  getAmendedToId(): string | undefined {
    return this.amendedToId;
  }

  getAmendedFromId(): string | undefined {
    return this.amendedFromId;
  }

  isActive(): boolean {
    return this.status === 'active';
  }

  isAmended(): boolean {
    return this.status === 'amended';
  }

  isCancelled(): boolean {
    return this.status === 'cancelled';
  }

  getTotal(): Price {
    const total = Math.max(0, this.subtotal - this.totalDiscount);
    return new Price(total);
  }

  getTotalAmount(): number {
    return Math.max(0, this.subtotal - this.totalDiscount);
  }

  getItemCount(): number {
    return this.items.length;
  }

  hasBundle(): boolean {
    return this.items.some((item) => item.type === 'bundle');
  }

  getItemsSummary(): string {
    return this.items.map((item) => item.name || item.nameBn).join(', ');
  }
}
