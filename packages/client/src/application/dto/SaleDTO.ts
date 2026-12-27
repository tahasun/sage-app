import { SaleItemType, PaymentMethod, SaleStatus, SaleIncludedService } from '@domain/entities/Sale';
import { AppliedDiscountDTO } from './OfferDTO';

export type SaleIncludedServiceDTO = SaleIncludedService;

// Data Transfer Object for Sale Item
export interface SaleItemDTO {
  id: string;
  type: SaleItemType;
  referenceId: string;
  name: string;
  nameBn: string;
  price: number;
  priceFormatted: string;
  stylistId: string;
  stylistName: string;
  includedItems?: string[];
  includedServices?: SaleIncludedServiceDTO[];
}

// Payment info DTO
export interface PaymentInfoDTO {
  method: PaymentMethod;
  amount: number;
  bkashTransactionId?: string;
  cashAmount?: number;
  cardAmount?: number;
}

// Data Transfer Object for Sale
export interface SaleDTO {
  id: string;
  items: SaleItemDTO[];
  discounts: AppliedDiscountDTO[];
  subtotal: number;
  subtotalFormatted: string;
  totalDiscount: number;
  totalDiscountFormatted: string;
  payment: PaymentInfoDTO;
  customerName?: string;
  date: Date;
  dateFormatted: string;
  invoiceNumber: string;
  total: number;
  totalFormatted: string;
  itemCount: number;
  summary: string;
  status: SaleStatus;
  amendedToId?: string;
  amendedToInvoiceNumber?: string;
  amendedFromId?: string;
  amendedFromInvoiceNumber?: string;
}

// Data Transfer Object for creating a sale
export interface CreateSaleDTO {
  items: {
    type: SaleItemType;
    referenceId: string;
    name: string;
    nameBn: string;
    price: number;
    stylistId: string;
    stylistName: string;
    includedItems?: string[];
    includedServices?: SaleIncludedServiceDTO[];
  }[];
  discounts?: AppliedDiscountDTO[];
  subtotal?: number;
  totalDiscount?: number;
  payment: {
    method: PaymentMethod;
    amount: number;
    bkashTransactionId?: string;
    cashAmount?: number;
    cardAmount?: number;
  };
  customerName?: string;
  amendedFromId?: string; // If this is an amendment, ID of the original sale
}
