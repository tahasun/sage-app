import { ISalesRepository, CreateSaleInput } from '@domain/ports/ISalesRepository';
import { SaleItem, SaleDiscount } from '@domain/entities/Sale';
import { CreateSaleDTO, SaleDTO } from '../dto/SaleDTO';
import { SalesMapper } from '../mappers/SalesMapper';

// Use case: Create a new sale
export class CreateSaleUseCase {
  constructor(private salesRepository: ISalesRepository) {}

  async execute(input: CreateSaleDTO): Promise<SaleDTO> {
    console.log('[UseCase] CreateSale executing...', input);

    // Generate unique IDs for sale items
    const items: SaleItem[] = input.items.map((item, index) => ({
      id: `item-${Date.now()}-${index}`,
      type: item.type,
      referenceId: item.referenceId,
      name: item.name,
      nameBn: item.nameBn,
      price: item.price,
      stylistId: item.stylistId,
      stylistName: item.stylistName,
      includedItems: item.includedItems,
      includedServices: item.includedServices,
    }));

    // Map discounts from DTO to domain model
    const discounts: SaleDiscount[] = (input.discounts || []).map((d) => ({
      offerId: d.offerId,
      offerName: d.offerName,
      offerNameBn: d.offerNameBn,
      type: d.type,
      value: d.value,
      discountAmount: d.discountAmount,
    }));

    const createInput: CreateSaleInput = {
      items,
      discounts,
      subtotal: input.subtotal,
      totalDiscount: input.totalDiscount,
      payment: {
        method: input.payment.method,
        amount: input.payment.amount,
        bkashTransactionId: input.payment.bkashTransactionId,
        cashAmount: input.payment.cashAmount,
        cardAmount: input.payment.cardAmount,
      },
      customerName: input.customerName,
      amendedFromId: input.amendedFromId,
    };

    const sale = await this.salesRepository.createSale(createInput);

    console.log('[UseCase] CreateSale completed:', sale.getId());

    return SalesMapper.toSaleDTO(sale);
  }
}
