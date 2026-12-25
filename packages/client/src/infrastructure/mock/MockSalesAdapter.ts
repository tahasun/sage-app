import { ISalesRepository, CreateSaleInput } from '@domain/ports/ISalesRepository';
import { Sale, SaleItem } from '@domain/entities/Sale';

// Mock adapter for sales - uses in-memory storage
export class MockSalesAdapter implements ISalesRepository {
  private sales: Sale[] = [];
  private invoiceCounter = 47; // Start from 0047 as shown in design

  constructor() {
    console.log('[MockSalesAdapter] Initialized with empty sales');
  }

  async createSale(input: CreateSaleInput): Promise<Sale> {
    console.log('[MockSalesAdapter] createSale:', input);
    await this.delay(200);

    const invoiceNumber = await this.generateInvoiceNumber();
    const saleId = `sale-${Date.now()}`;

    // If this is an amendment, update the original sale
    if (input.amendedFromId) {
      const originalIndex = this.sales.findIndex((s) => s.getId() === input.amendedFromId);
      if (originalIndex !== -1) {
        const original = this.sales[originalIndex];
        // Mark original as amended, linking to the new sale
        const amendedOriginal = new Sale({
          id: original.getId(),
          items: original.getItems(),
          discounts: original.getDiscounts(),
          subtotal: original.getSubtotal(),
          totalDiscount: original.getTotalDiscount(),
          payment: original.getPayment(),
          customerName: original.getCustomerName(),
          date: original.getDate(),
          invoiceNumber: original.getInvoiceNumber(),
          status: 'amended',
          amendedToId: saleId,
        });
        this.sales[originalIndex] = amendedOriginal;
      }
    }

    // Calculate subtotal if not provided
    const subtotal = input.subtotal ?? input.items.reduce((sum, item) => sum + item.price, 0);
    const totalDiscount = input.totalDiscount ?? 0;

    const sale = new Sale({
      id: saleId,
      items: input.items,
      discounts: input.discounts || [],
      subtotal,
      totalDiscount,
      payment: input.payment,
      customerName: input.customerName,
      date: new Date(),
      invoiceNumber,
      status: 'active',
      amendedFromId: input.amendedFromId,
    });

    this.sales.push(sale);
    console.log('[MockSalesAdapter] Sale created:', sale.getId());

    return sale;
  }

  async getSaleById(id: string): Promise<Sale | null> {
    console.log('[MockSalesAdapter] getSaleById:', id);
    await this.delay(50);
    return this.sales.find((s) => s.getId() === id) || null;
  }

  async getSalesByDate(date: Date): Promise<Sale[]> {
    console.log('[MockSalesAdapter] getSalesByDate:', date);
    await this.delay(100);

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return this.sales.filter((s) => {
      const saleDate = s.getDate();
      return saleDate >= startOfDay && saleDate <= endOfDay;
    });
  }

  async getSalesByDateRange(startDate: Date, endDate: Date): Promise<Sale[]> {
    console.log('[MockSalesAdapter] getSalesByDateRange:', { startDate, endDate });
    await this.delay(100);

    return this.sales.filter((s) => {
      const saleDate = s.getDate();
      return saleDate >= startDate && saleDate <= endDate;
    });
  }

  async getAllSales(): Promise<Sale[]> {
    console.log('[MockSalesAdapter] getAllSales()');
    await this.delay(100);
    return [...this.sales];
  }

  async updateSale(id: string, items: SaleItem[]): Promise<Sale> {
    console.log('[MockSalesAdapter] updateSale:', { id, items });
    await this.delay(200);

    const index = this.sales.findIndex((s) => s.getId() === id);
    if (index === -1) {
      throw new Error(`Sale not found: ${id}`);
    }

    const existingSale = this.sales[index];
    const newSubtotal = items.reduce((sum, item) => sum + item.price, 0);
    const updatedSale = new Sale({
      id: existingSale.getId(),
      items,
      discounts: existingSale.getDiscounts(),
      subtotal: newSubtotal,
      totalDiscount: existingSale.getTotalDiscount(),
      payment: existingSale.getPayment(),
      customerName: existingSale.getCustomerName(),
      date: existingSale.getDate(),
      invoiceNumber: await this.generateInvoiceNumber(), // New invoice for edit
      status: existingSale.getStatus(),
      amendedToId: existingSale.getAmendedToId(),
      amendedFromId: existingSale.getAmendedFromId(),
    });

    this.sales[index] = updatedSale;
    console.log('[MockSalesAdapter] Sale updated:', id);

    return updatedSale;
  }

  async cancelSale(id: string): Promise<Sale> {
    console.log('[MockSalesAdapter] cancelSale:', id);
    await this.delay(200);

    const index = this.sales.findIndex((s) => s.getId() === id);
    if (index === -1) {
      throw new Error(`Sale not found: ${id}`);
    }

    const existingSale = this.sales[index];
    const cancelledSale = new Sale({
      id: existingSale.getId(),
      items: existingSale.getItems(),
      discounts: existingSale.getDiscounts(),
      subtotal: existingSale.getSubtotal(),
      totalDiscount: existingSale.getTotalDiscount(),
      payment: existingSale.getPayment(),
      customerName: existingSale.getCustomerName(),
      date: existingSale.getDate(),
      invoiceNumber: existingSale.getInvoiceNumber(),
      status: 'cancelled',
    });

    this.sales[index] = cancelledSale;
    console.log('[MockSalesAdapter] Sale cancelled:', id);

    return cancelledSale;
  }

  async getSalesCountByDate(date: Date): Promise<number> {
    const sales = await this.getSalesByDate(date);
    return sales.length;
  }

  async getTotalByDate(date: Date): Promise<number> {
    const sales = await this.getSalesByDate(date);
    return sales.reduce((sum, sale) => sum + sale.getTotalAmount(), 0);
  }

  async generateInvoiceNumber(): Promise<string> {
    this.invoiceCounter++;
    return this.invoiceCounter.toString().padStart(4, '0');
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
