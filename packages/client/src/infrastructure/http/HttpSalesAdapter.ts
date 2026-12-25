import { ISalesRepository, CreateSaleInput } from '@domain/ports/ISalesRepository';
import { Sale, SaleItem, SaleProps } from '@domain/entities/Sale';
import { dhakaDateKey } from '../time/dhaka';
import { ApiError, apiRequest } from './client';

type SaleApi = Omit<SaleProps, 'date'> & { date: string };

function toSale(record: SaleApi): Sale {
  return new Sale({
    ...record,
    date: new Date(record.date),
  });
}

export class HttpSalesAdapter implements ISalesRepository {
  async createSale(input: CreateSaleInput): Promise<Sale> {
    const record = await apiRequest<SaleApi>('/api/sales', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return toSale(record);
  }

  async getSaleById(id: string): Promise<Sale | null> {
    try {
      const record = await apiRequest<SaleApi>(`/api/sales/${id}`);
      return toSale(record);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        return null;
      }
      throw err;
    }
  }

  async getSalesByDate(date: Date): Promise<Sale[]> {
    const records = await apiRequest<SaleApi[]>(
      `/api/sales?date=${encodeURIComponent(dhakaDateKey(date))}`
    );
    return records.map(toSale);
  }

  async getSalesByDateRange(startDate: Date, endDate: Date): Promise<Sale[]> {
    const params = new URLSearchParams({
      start: startDate.toISOString(),
      end: endDate.toISOString(),
    });
    const records = await apiRequest<SaleApi[]>(`/api/sales?${params.toString()}`);
    return records.map(toSale);
  }

  async getAllSales(): Promise<Sale[]> {
    const records = await apiRequest<SaleApi[]>('/api/sales');
    return records.map(toSale);
  }

  async updateSale(id: string, items: SaleItem[]): Promise<Sale> {
    const record = await apiRequest<SaleApi>(`/api/sales/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ items }),
    });
    return toSale(record);
  }

  async cancelSale(id: string): Promise<Sale> {
    const record = await apiRequest<SaleApi>(`/api/sales/${id}/cancel`, {
      method: 'POST',
    });
    return toSale(record);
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
    const result = await apiRequest<{ invoiceNumber: string }>('/api/sales/next-invoice-number');
    return result.invoiceNumber;
  }
}
