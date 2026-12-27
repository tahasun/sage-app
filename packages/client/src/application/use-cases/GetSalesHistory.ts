import { ISalesRepository } from '@domain/ports/ISalesRepository';
import { Price } from '@domain/value-objects/Price';
import {
  addDhakaDays,
  dhakaDateKey,
  dhakaDayBounds,
  dhakaMonthBounds,
  dhakaWeekday,
} from '@infrastructure/time/dhaka';
import { collectItemStylistNames } from '@domain/entities/Sale';
import { SaleDTO } from '../dto/SaleDTO';
import { SalesMapper } from '../mappers/SalesMapper';

export type DateRangeType = 'day' | 'week' | 'month';

// Summary for a single day (used in weekly view)
export interface DaySummary {
  date: Date;
  dateFormatted: string;
  dayName: string;
  salesCount: number;
  totalAmount: number;
  totalAmountFormatted: string;
}

// Summary for a single week (used in monthly view)
export interface WeekSummary {
  weekNumber: number;
  startDate: Date;
  endDate: Date;
  dateRangeFormatted: string;
  salesCount: number;
  totalAmount: number;
  totalAmountFormatted: string;
}

// Breakdown by service
export interface ServiceBreakdown {
  serviceName: string;
  count: number;
}

// Breakdown by stylist
export interface StylistBreakdown {
  stylistName: string;
  count: number;
}

// Breakdown by payment method
export interface PaymentBreakdown {
  cash: number;
  cashFormatted: string;
  card: number;
  cardFormatted: string;
  bkash: number;
  bkashFormatted: string;
}

export interface SalesHistoryResult {
  sales: SaleDTO[];
  totalSales: number;
  totalAmount: number;
  totalAmountFormatted: string;
  // For weekly view
  dailySummaries: DaySummary[];
  // For monthly view
  weeklySummaries: WeekSummary[];
  // Breakdowns
  serviceBreakdown: ServiceBreakdown[];
  stylistBreakdown: StylistBreakdown[];
  paymentBreakdown: PaymentBreakdown;
}

// Use case: Get sales history for a date range
export class GetSalesHistoryUseCase {
  constructor(private salesRepository: ISalesRepository) {}

  async execute(date: Date, rangeType: DateRangeType): Promise<SalesHistoryResult> {
    console.log('[UseCase] GetSalesHistory executing...', { date, rangeType });

    const { startDate, endDate } = this.getDateRange(date, rangeType);
    const sales = (
      rangeType === 'day'
        ? await this.salesRepository.getSalesByDate(date)
        : await this.salesRepository.getSalesByDateRange(startDate, endDate)
    ).filter((sale) => sale.isActive());

    const totalAmount = sales.reduce((sum, sale) => sum + sale.getTotalAmount(), 0);
    const saleDTOs = SalesMapper.toSaleDTOList(sales);

    // Generate summaries based on range type
    const dailySummaries = rangeType === 'week'
      ? this.generateDailySummaries(saleDTOs, startDate, endDate)
      : [];

    const weeklySummaries = rangeType === 'month'
      ? this.generateWeeklySummaries(saleDTOs, startDate, endDate)
      : [];

    // Generate breakdowns
    const serviceBreakdown = this.generateServiceBreakdown(saleDTOs);
    const stylistBreakdown = this.generateStylistBreakdown(saleDTOs);
    const paymentBreakdown = this.generatePaymentBreakdown(saleDTOs);

    console.log('[UseCase] GetSalesHistory completed:', {
      salesCount: sales.length,
      totalAmount,
      dailySummaries: dailySummaries.length,
      weeklySummaries: weeklySummaries.length,
    });

    return {
      sales: saleDTOs,
      totalSales: sales.length,
      totalAmount,
      totalAmountFormatted: new Price(totalAmount).formatBangla(),
      dailySummaries,
      weeklySummaries,
      serviceBreakdown,
      stylistBreakdown,
      paymentBreakdown,
    };
  }

  async getSaleById(id: string): Promise<SaleDTO | null> {
    console.log('[UseCase] GetSaleById:', id);

    const sale = await this.salesRepository.getSaleById(id);
    if (!sale) return null;

    return SalesMapper.toSaleDTO(sale);
  }

  private getDateRange(date: Date, rangeType: DateRangeType): { startDate: Date; endDate: Date } {
    const dateKey = dhakaDateKey(date);

    switch (rangeType) {
      case 'day': {
        const bounds = dhakaDayBounds(dateKey);
        return { startDate: bounds.start, endDate: bounds.end };
      }
      case 'week': {
        // Bangladesh week starts Saturday
        const weekday = dhakaWeekday(date);
        const daysFromSat = weekday === 6 ? 0 : weekday + 1;
        const startKey = addDhakaDays(dateKey, -daysFromSat);
        const endKey = addDhakaDays(startKey, 6);
        return {
          startDate: dhakaDayBounds(startKey).start,
          endDate: dhakaDayBounds(endKey).end,
        };
      }
      case 'month': {
        const { startKey, endKey } = dhakaMonthBounds(date);
        return {
          startDate: dhakaDayBounds(startKey).start,
          endDate: dhakaDayBounds(endKey).end,
        };
      }
      default: {
        const bounds = dhakaDayBounds(dateKey);
        return { startDate: bounds.start, endDate: bounds.end };
      }
    }
  }

  private generateDailySummaries(sales: SaleDTO[], startDate: Date, endDate: Date): DaySummary[] {
    const dayNames = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্র', 'শনি'];
    const summaries: DaySummary[] = [];

    let currentKey = dhakaDateKey(startDate);
    const lastKey = dhakaDateKey(endDate);
    while (currentKey <= lastKey) {
      const bounds = dhakaDayBounds(currentKey);
      const daySales = sales.filter((sale) => {
        const saleDate = new Date(sale.date);
        return saleDate >= bounds.start && saleDate <= bounds.end;
      });

      const totalAmount = daySales.reduce((sum, sale) => sum + sale.total, 0);
      const current = bounds.start;

      summaries.push({
        date: current,
        dateFormatted: this.formatDateBangla(current),
        dayName: dayNames[dhakaWeekday(current)],
        salesCount: daySales.length,
        totalAmount,
        totalAmountFormatted: new Price(totalAmount).formatBangla(),
      });

      currentKey = addDhakaDays(currentKey, 1);
    }

    return summaries;
  }

  private generateWeeklySummaries(sales: SaleDTO[], startDate: Date, endDate: Date): WeekSummary[] {
    const summaries: WeekSummary[] = [];
    let weekNumber = 1;

    let currentKey = dhakaDateKey(startDate);
    const lastKey = dhakaDateKey(endDate);
    while (currentKey <= lastKey) {
      const weekStart = dhakaDayBounds(currentKey).start;
      let weekEndKey = addDhakaDays(currentKey, 6);
      if (weekEndKey > lastKey) {
        weekEndKey = lastKey;
      }
      const weekEnd = dhakaDayBounds(weekEndKey).end;

      const weekSales = sales.filter((sale) => {
        const saleDate = new Date(sale.date);
        return saleDate >= weekStart && saleDate <= weekEnd;
      });

      const totalAmount = weekSales.reduce((sum, sale) => sum + sale.total, 0);

      summaries.push({
        weekNumber,
        startDate: weekStart,
        endDate: weekEnd,
        dateRangeFormatted: `${this.formatDateShort(weekStart)}-${this.formatDateShort(weekEnd)}`,
        salesCount: weekSales.length,
        totalAmount,
        totalAmountFormatted: new Price(totalAmount).formatBangla(),
      });

      currentKey = addDhakaDays(currentKey, 7);
      weekNumber++;
    }

    return summaries;
  }

  private generateServiceBreakdown(sales: SaleDTO[]): ServiceBreakdown[] {
    const serviceMap = new Map<string, number>();

    sales.forEach(sale => {
      sale.items.forEach(item => {
        const serviceName = item.name || item.nameBn;
        const current = serviceMap.get(serviceName) || 0;
        serviceMap.set(serviceName, current + 1);
      });
    });

    return Array.from(serviceMap.entries())
      .map(([serviceName, count]) => ({ serviceName, count }))
      .sort((a, b) => b.count - a.count);
  }

  private generateStylistBreakdown(sales: SaleDTO[]): StylistBreakdown[] {
    const stylistMap = new Map<string, number>();

    sales.forEach(sale => {
      sale.items.forEach(item => {
        collectItemStylistNames(item).forEach((stylistName) => {
          const current = stylistMap.get(stylistName) || 0;
          stylistMap.set(stylistName, current + 1);
        });
      });
    });

    return Array.from(stylistMap.entries())
      .map(([stylistName, count]) => ({ stylistName, count }))
      .sort((a, b) => b.count - a.count);
  }

  private formatDateBangla(date: Date): string {
    const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    const months = [
      'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
      'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
    ];

    const key = dhakaDateKey(date);
    const dayNumber = Number(key.slice(8, 10));
    const monthIndex = Number(key.slice(5, 7)) - 1;
    const day = dayNumber.toString().split('').map(d => banglaDigits[parseInt(d)]).join('');
    const month = months[monthIndex];

    return `${day} ${month}`;
  }

  private formatDateShort(date: Date): string {
    const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    const dayNumber = Number(dhakaDateKey(date).slice(8, 10));
    const day = dayNumber.toString().split('').map(d => banglaDigits[parseInt(d)]).join('');
    return day;
  }

  private generatePaymentBreakdown(sales: SaleDTO[]): PaymentBreakdown {
    let cash = 0;
    let card = 0;
    let bkash = 0;

    sales.forEach(sale => {
      switch (sale.payment.method) {
        case 'cash':
          cash += sale.payment.amount;
          break;
        case 'card':
          card += sale.payment.amount;
          break;
        case 'bkash':
          bkash += sale.payment.amount;
          break;
        case 'split':
          cash += sale.payment.cashAmount ?? 0;
          card += sale.payment.cardAmount ?? 0;
          break;
      }
    });

    return {
      cash,
      cashFormatted: new Price(cash).formatBangla(),
      card,
      cardFormatted: new Price(card).formatBangla(),
      bkash,
      bkashFormatted: new Price(bkash).formatBangla(),
    };
  }
}
