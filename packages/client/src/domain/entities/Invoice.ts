import { Sale, SaleItem, SaleDiscount } from './Sale';
import { Price } from '../value-objects/Price';

export type InvoiceCopyType = 'customer' | 'owner';

export interface InvoiceProps {
  sale: Sale;
  copyType: InvoiceCopyType;
  salonName: string;
  salonAddress: string;
}

// Invoice domain entity - represents a printable invoice
export class Invoice {
  private readonly sale: Sale;
  private readonly copyType: InvoiceCopyType;
  private readonly salonName: string;
  private readonly salonAddress: string;

  constructor(props: InvoiceProps) {
    this.sale = props.sale;
    this.copyType = props.copyType;
    this.salonName = props.salonName;
    this.salonAddress = props.salonAddress;
  }

  getSale(): Sale {
    return this.sale;
  }

  getCopyType(): InvoiceCopyType {
    return this.copyType;
  }

  getCopyLabel(): string {
    return this.copyType === 'customer' ? 'গ্রাহকের কপি' : 'মালিক কপি';
  }

  getSalonName(): string {
    return this.salonName;
  }

  getSalonAddress(): string {
    return this.salonAddress;
  }

  getInvoiceNumber(): string {
    return this.sale.getInvoiceNumber();
  }

  getDate(): Date {
    return this.sale.getDate();
  }

  getFormattedDate(): string {
    const date = this.sale.getDate();
    const day = date.getDate();
    const month = date.toLocaleString('bn-BD', { month: 'long' });
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  }

  getItems(): SaleItem[] {
    return this.sale.getItems();
  }

  getDiscounts(): SaleDiscount[] {
    return this.sale.getDiscounts();
  }

  getSubtotal(): number {
    return this.sale.getSubtotal();
  }

  getSubtotalPrice(): Price {
    return this.sale.getSubtotalPrice();
  }

  getTotalDiscount(): number {
    return this.sale.getTotalDiscount();
  }

  getTotalDiscountPrice(): Price {
    return this.sale.getTotalDiscountPrice();
  }

  hasDiscounts(): boolean {
    return this.sale.hasDiscounts();
  }

  getTotal(): Price {
    return this.sale.getTotal();
  }

  getTotalAmount(): number {
    return this.sale.getTotalAmount();
  }
}
