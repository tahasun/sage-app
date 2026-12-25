import { useState, useCallback } from 'react';
import { useDI } from '../contexts/DIContext';
import { SaleDTO, CreateSaleDTO } from '@application/dto/SaleDTO';
import {
  DateRangeType,
  DaySummary,
  WeekSummary,
  ServiceBreakdown,
  StylistBreakdown,
  PaymentBreakdown,
} from '@application/use-cases/GetSalesHistory';

interface UseSalesResult {
  sales: SaleDTO[];
  loading: boolean;
  error: string | null;
  totalSales: number;
  totalAmount: number;
  totalAmountFormatted: string;
  dailySummaries: DaySummary[];
  weeklySummaries: WeekSummary[];
  serviceBreakdown: ServiceBreakdown[];
  stylistBreakdown: StylistBreakdown[];
  paymentBreakdown: PaymentBreakdown;
  fetchSales: (date: Date, rangeType: DateRangeType) => Promise<void>;
  createSale: (input: CreateSaleDTO) => Promise<SaleDTO>;
  cancelSale: (saleId: string) => Promise<void>;
  getSaleById: (saleId: string) => Promise<SaleDTO | null>;
  selectedSale: SaleDTO | null;
  selectSale: (sale: SaleDTO | null) => void;
}

// Hook for managing sales data
export const useSales = (): UseSalesResult => {
  const di = useDI();
  const [sales, setSales] = useState<SaleDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalSales, setTotalSales] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);
  const [totalAmountFormatted, setTotalAmountFormatted] = useState('০ ৳');
  const [dailySummaries, setDailySummaries] = useState<DaySummary[]>([]);
  const [weeklySummaries, setWeeklySummaries] = useState<WeekSummary[]>([]);
  const [serviceBreakdown, setServiceBreakdown] = useState<ServiceBreakdown[]>([]);
  const [stylistBreakdown, setStylistBreakdown] = useState<StylistBreakdown[]>([]);
  const [paymentBreakdown, setPaymentBreakdown] = useState<PaymentBreakdown>({
    cash: 0,
    cashFormatted: '০ ৳',
    card: 0,
    cardFormatted: '০ ৳',
    bkash: 0,
    bkashFormatted: '০ ৳',
  });
  const [selectedSale, setSelectedSale] = useState<SaleDTO | null>(null);

  const fetchSales = useCallback(
    async (date: Date, rangeType: DateRangeType) => {
      try {
        setLoading(true);
        setError(null);

        const useCase = di.getGetSalesHistoryUseCase();
        const result = await useCase.execute(date, rangeType);

        setSales(result.sales);
        setTotalSales(result.totalSales);
        setTotalAmount(result.totalAmount);
        setTotalAmountFormatted(result.totalAmountFormatted);
        setDailySummaries(result.dailySummaries);
        setWeeklySummaries(result.weeklySummaries);
        setServiceBreakdown(result.serviceBreakdown);
        setStylistBreakdown(result.stylistBreakdown);
        setPaymentBreakdown(result.paymentBreakdown);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch sales');
        console.error('[useSales] Error:', err);
      } finally {
        setLoading(false);
      }
    },
    [di]
  );

  const createSale = useCallback(
    async (input: CreateSaleDTO): Promise<SaleDTO> => {
      const useCase = di.getCreateSaleUseCase();
      return useCase.execute(input);
    },
    [di]
  );

  const cancelSale = useCallback(
    async (saleId: string): Promise<void> => {
      const salesRepo = di.getSalesRepository();
      await salesRepo.cancelSale(saleId);
    },
    [di]
  );

  const getSaleById = useCallback(
    async (saleId: string): Promise<SaleDTO | null> => {
      console.log('[useSales] Getting sale by ID...', saleId);

      const useCase = di.getGetSalesHistoryUseCase();
      const sale = await useCase.getSaleById(saleId);

      return sale;
    },
    [di]
  );

  const selectSale = useCallback((sale: SaleDTO | null) => {
    setSelectedSale(sale);
  }, []);

  return {
    sales,
    loading,
    error,
    totalSales,
    totalAmount,
    totalAmountFormatted,
    dailySummaries,
    weeklySummaries,
    serviceBreakdown,
    stylistBreakdown,
    paymentBreakdown,
    fetchSales,
    createSale,
    cancelSale,
    getSaleById,
    selectedSale,
    selectSale,
  };
};
