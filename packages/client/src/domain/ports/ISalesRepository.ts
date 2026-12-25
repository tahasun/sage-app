import { Sale, SaleItem, SaleDiscount, PaymentInfo } from '../entities/Sale';

export interface CreateSaleInput {
  items: SaleItem[];
  discounts?: SaleDiscount[];
  subtotal?: number;
  totalDiscount?: number;
  payment: PaymentInfo;
  customerName?: string;
  amendedFromId?: string; // If this is an amendment, ID of the original sale
}

export interface SalesFilter {
  date?: Date;
  startDate?: Date;
  endDate?: Date;
}

// Port: Interface for sales data access
export interface ISalesRepository {
  // Create
  createSale(input: CreateSaleInput): Promise<Sale>;

  // Read
  getSaleById(id: string): Promise<Sale | null>;
  getSalesByDate(date: Date): Promise<Sale[]>;
  getSalesByDateRange(startDate: Date, endDate: Date): Promise<Sale[]>;
  getAllSales(): Promise<Sale[]>;

  // Update
  updateSale(id: string, items: SaleItem[]): Promise<Sale>;

  // Cancel
  cancelSale(id: string): Promise<Sale>;

  // Aggregations
  getSalesCountByDate(date: Date): Promise<number>;
  getTotalByDate(date: Date): Promise<number>;

  // Invoice number generation
  generateInvoiceNumber(): Promise<string>;
}
