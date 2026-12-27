import { Sale, SaleItem, SaleDiscount, resolveIncludedServices } from '@domain/entities/Sale';
import { Invoice } from '@domain/entities/Invoice';
import { Price } from '@domain/value-objects/Price';
import { SaleDTO, SaleItemDTO } from '../dto/SaleDTO';
import { InvoiceDTO } from '../dto/InvoiceDTO';
import { AppliedDiscountDTO } from '../dto/OfferDTO';

// Mapper for sales entities
export class SalesMapper {
  static toSaleItemDTO(item: SaleItem): SaleItemDTO {
    const price = new Price(item.price);
    return {
      id: item.id,
      type: item.type,
      referenceId: item.referenceId,
      name: item.name,
      nameBn: item.nameBn,
      price: item.price,
      priceFormatted: price.formatBangla(),
      stylistId: item.stylistId,
      stylistName: item.stylistName,
      includedItems: item.includedItems,
      includedServices: resolveIncludedServices(item),
    };
  }

  static toAppliedDiscountDTO(discount: SaleDiscount): AppliedDiscountDTO {
    return {
      offerId: discount.offerId,
      offerName: discount.offerName,
      offerNameBn: discount.offerNameBn,
      type: discount.type,
      value: discount.value,
      discountAmount: discount.discountAmount,
      discountFormatted: new Price(discount.discountAmount).formatBangla(),
    };
  }

  static toSaleDTO(sale: Sale, amendedToInvoiceNumber?: string, amendedFromInvoiceNumber?: string): SaleDTO {
    const date = sale.getDate();
    const payment = sale.getPayment();
    return {
      id: sale.getId(),
      items: sale.getItems().map(SalesMapper.toSaleItemDTO),
      discounts: sale.getDiscounts().map(SalesMapper.toAppliedDiscountDTO),
      subtotal: sale.getSubtotal(),
      subtotalFormatted: sale.getSubtotalPrice().formatBangla(),
      totalDiscount: sale.getTotalDiscount(),
      totalDiscountFormatted: sale.getTotalDiscountPrice().formatBangla(),
      payment: {
        method: payment.method,
        amount: payment.amount,
        bkashTransactionId: payment.bkashTransactionId,
        cashAmount: payment.cashAmount,
        cardAmount: payment.cardAmount,
      },
      customerName: sale.getCustomerName(),
      date: date,
      dateFormatted: SalesMapper.formatDateBangla(date),
      invoiceNumber: sale.getInvoiceNumber(),
      total: sale.getTotalAmount(),
      totalFormatted: sale.getTotal().formatBangla(),
      itemCount: sale.getItemCount(),
      summary: sale.getItemsSummary(),
      status: sale.getStatus(),
      amendedToId: sale.getAmendedToId(),
      amendedToInvoiceNumber,
      amendedFromId: sale.getAmendedFromId(),
      amendedFromInvoiceNumber,
    };
  }

  static toInvoiceDTO(invoice: Invoice, copyNumber = ''): InvoiceDTO {
    return {
      copyType: invoice.getCopyType(),
      copyLabel: invoice.getCopyLabel(),
      copyNumber,
      salonName: invoice.getSalonName(),
      salonAddress: invoice.getSalonAddress(),
      invoiceNumber: invoice.getInvoiceNumber(),
      date: invoice.getDate(),
      dateFormatted: invoice.getFormattedDate(),
      items: invoice.getItems().map(SalesMapper.toSaleItemDTO),
      subtotal: invoice.getSubtotal(),
      subtotalFormatted: invoice.getSubtotalPrice().formatBangla(),
      discounts: invoice.getDiscounts().map(SalesMapper.toAppliedDiscountDTO),
      totalDiscount: invoice.getTotalDiscount(),
      totalDiscountFormatted: invoice.getTotalDiscountPrice().formatBangla(),
      total: invoice.getTotalAmount(),
      totalFormatted: invoice.getTotal().formatBangla(),
    };
  }

  static toSaleDTOList(sales: Sale[]): SaleDTO[] {
    // Create a map of sale IDs to invoice numbers for amendment lookups
    const saleInvoiceMap = new Map<string, string>();
    sales.forEach(sale => {
      saleInvoiceMap.set(sale.getId(), sale.getInvoiceNumber());
    });

    return sales.map(sale => {
      const amendedToInvoiceNumber = sale.getAmendedToId()
        ? saleInvoiceMap.get(sale.getAmendedToId()!)
        : undefined;
      const amendedFromInvoiceNumber = sale.getAmendedFromId()
        ? saleInvoiceMap.get(sale.getAmendedFromId()!)
        : undefined;
      return SalesMapper.toSaleDTO(sale, amendedToInvoiceNumber, amendedFromInvoiceNumber);
    });
  }

  private static formatDateBangla(date: Date): string {
    const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    const months = [
      'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
      'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
    ];

    const day = date.getDate().toString().split('').map(d => banglaDigits[parseInt(d)]).join('');
    const month = months[date.getMonth()];
    const year = date.getFullYear().toString().split('').map(d => banglaDigits[parseInt(d)]).join('');

    return `${day} ${month} ${year}`;
  }
}
