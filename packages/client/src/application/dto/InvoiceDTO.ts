import { SaleItemDTO } from './SaleDTO';
import { AppliedDiscountDTO } from './OfferDTO';
import { InvoiceCopyType } from '@domain/entities/Invoice';

// Data Transfer Object for Invoice
export interface InvoiceDTO {
  copyType: InvoiceCopyType;
  copyLabel: string;
  copyNumber: string; // e.g., "1/2" or "2/2"
  salonName: string;
  salonAddress: string;
  invoiceNumber: string;
  date: Date;
  dateFormatted: string;
  items: SaleItemDTO[];
  // Pricing
  subtotal: number;
  subtotalFormatted: string;
  discounts: AppliedDiscountDTO[];
  totalDiscount: number;
  totalDiscountFormatted: string;
  total: number;
  totalFormatted: string;
}
