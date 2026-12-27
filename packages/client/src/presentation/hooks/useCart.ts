import { useState, useCallback, useMemo, useEffect } from 'react';
import { ServiceDTO } from '@application/dto/ServiceDTO';
import { BundleDTO } from '@application/dto/BundleDTO';
import { StaffDTO } from '@application/dto/StaffDTO';
import { OfferDTO, AppliedDiscountDTO } from '@application/dto/OfferDTO';
import { Price } from '@domain/value-objects/Price';

export interface CartIncludedService {
  serviceId: string;
  name: string;
  nameBn: string;
  stylist: StaffDTO | null;
}

export interface CartItem {
  id: string;
  type: 'service' | 'bundle';
  referenceId: string;
  name: string;
  nameBn: string;
  price: number;
  priceFormatted: string;
  stylist: StaffDTO | null;
  includedServices?: CartIncludedService[];
}

export type PaymentMethod = 'cash' | 'card' | 'bkash' | 'split';

export interface PaymentInfo {
  method: PaymentMethod;
  amount: number;
  bkashTransactionId?: string;
  cashAmount?: number;
  cardAmount?: number;
}

interface UseCartResult {
  items: CartItem[];
  // Pricing
  subtotal: number;
  subtotalFormatted: string;
  appliedDiscounts: AppliedDiscountDTO[];
  totalDiscount: number;
  totalDiscountFormatted: string;
  total: number;
  totalFormatted: string;
  // Payment
  payment: PaymentInfo;
  // Item operations
  addService: (service: ServiceDTO) => void;
  addBundle: (bundle: BundleDTO) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  setStylist: (itemId: string, stylist: StaffDTO | null, includedServiceId?: string) => void;
  // Selection checks
  isServiceSelected: (serviceId: string) => boolean;
  isBundleSelected: (bundleId: string) => boolean;
  // Discount operations
  toggleDiscount: (offer: OfferDTO) => void;
  isDiscountApplied: (offerId: string) => boolean;
  customDiscount: number;
  setCustomDiscount: (amount: number) => void;
  clearDiscounts: () => void;
  // Payment operations
  setPaymentMethod: (method: PaymentMethod) => void;
  setBkashTransactionId: (transactionId: string) => void;
  setSplitAmounts: (cashAmount: number, cardAmount: number) => void;
  // Validation
  canCheckout: boolean;
  // For creating sale
  getItemsForSale: () => {
    type: 'service' | 'bundle';
    referenceId: string;
    name: string;
    nameBn: string;
    price: number;
    stylistId: string;
    stylistName: string;
    includedItems?: string[];
    includedServices?: {
      serviceId: string;
      name: string;
      nameBn: string;
      stylistId: string;
      stylistName: string;
    }[];
  }[];
  getDiscountsForSale: () => AppliedDiscountDTO[];
}

// Hook for managing cart state
export const useCart = (): UseCartResult => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [appliedOfferIds, setAppliedOfferIds] = useState<Set<string>>(new Set());
  const [appliedOffers, setAppliedOffers] = useState<OfferDTO[]>([]);
  const [customDiscount, setCustomDiscountState] = useState<number>(0);
  const [payment, setPayment] = useState<PaymentInfo>({
    method: 'cash',
    amount: 0,
  });

  // Calculate subtotal (before discounts)
  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.price, 0), [items]);
  const subtotalFormatted = useMemo(() => new Price(subtotal).formatBangla(), [subtotal]);

  // Calculate applied discounts with amounts
  const appliedDiscounts = useMemo((): AppliedDiscountDTO[] => {
    let remainingSubtotal = subtotal;
    const discounts: AppliedDiscountDTO[] = [];

    // Apply percentage discounts first (from offers)
    for (const offer of appliedOffers) {
      if (offer.type === 'percentage') {
        const discountAmount = Math.round((remainingSubtotal * offer.value) / 100);
        if (discountAmount > 0) {
          discounts.push({
            offerId: offer.id,
            offerName: offer.name,
            offerNameBn: offer.nameBn,
            type: offer.type,
            value: offer.value,
            discountAmount,
            discountFormatted: new Price(discountAmount).formatBangla(),
          });
          remainingSubtotal -= discountAmount;
        }
      }
    }

    // Apply custom flat discount last
    if (customDiscount > 0) {
      const discountAmount = Math.min(customDiscount, remainingSubtotal);
      if (discountAmount > 0) {
        discounts.push({
          offerId: 'custom-flat',
          offerName: 'Custom Discount',
          offerNameBn: 'ছাড়',
          type: 'flat',
          value: customDiscount,
          discountAmount,
          discountFormatted: new Price(discountAmount).formatBangla(),
        });
      }
    }

    return discounts;
  }, [subtotal, appliedOffers, customDiscount]);

  // Calculate total discount
  const totalDiscount = useMemo(
    () => appliedDiscounts.reduce((sum, d) => sum + d.discountAmount, 0),
    [appliedDiscounts]
  );
  const totalDiscountFormatted = useMemo(() => new Price(totalDiscount).formatBangla(), [totalDiscount]);

  // Calculate final total
  const total = useMemo(() => Math.max(0, subtotal - totalDiscount), [subtotal, totalDiscount]);
  const totalFormatted = useMemo(() => new Price(total).formatBangla(), [total]);

  useEffect(() => {
    setPayment((prev) => {
      if (prev.method === 'split') {
        const cashAmount = Math.min(prev.cashAmount ?? Math.ceil(total / 2), total);
        return {
          ...prev,
          amount: total,
          cashAmount,
          cardAmount: Math.max(0, total - cashAmount),
        };
      }
      return { ...prev, amount: total };
    });
  }, [total]);

  const addService = useCallback((service: ServiceDTO) => {
    setItems((prev) => {
      if (prev.some((item) => item.id === `srv-${service.id}`)) {
        return prev;
      }

      const newItem: CartItem = {
        id: `srv-${service.id}`,
        type: 'service',
        referenceId: service.id,
        name: service.title,
        nameBn: service.titleBn,
        price: service.displayPrice,
        priceFormatted: service.displayPriceFormatted,
        stylist: null,
      };

      return [...prev, newItem];
    });
  }, []);

  const addBundle = useCallback((bundle: BundleDTO) => {
    setItems((prev) => {
      if (prev.some((item) => item.id === `bnd-${bundle.id}`)) {
        return prev;
      }

      const newItem: CartItem = {
        id: `bnd-${bundle.id}`,
        type: 'bundle',
        referenceId: bundle.id,
        name: bundle.name,
        nameBn: bundle.nameBn,
        price: bundle.price,
        priceFormatted: bundle.priceFormatted,
        stylist: null,
        includedServices: bundle.includedServices.map((service) => ({
          serviceId: service.id,
          name: service.title,
          nameBn: service.titleBn,
          stylist: null,
        })),
      };

      return [...prev, newItem];
    });
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedOfferIds(new Set());
    setAppliedOffers([]);
    setCustomDiscountState(0);
    setPayment({ method: 'cash', amount: 0 });
  }, []);

  const setStylist = useCallback((itemId: string, stylist: StaffDTO | null, includedServiceId?: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        if (includedServiceId && item.includedServices) {
          return {
            ...item,
            includedServices: item.includedServices.map((service) =>
              service.serviceId === includedServiceId ? { ...service, stylist } : service
            ),
          };
        }
        return { ...item, stylist };
      })
    );
  }, []);

  const isServiceSelected = useCallback(
    (serviceId: string) => items.some((item) => item.id === `srv-${serviceId}`),
    [items]
  );

  const isBundleSelected = useCallback(
    (bundleId: string) => items.some((item) => item.id === `bnd-${bundleId}`),
    [items]
  );

  // Discount operations
  const toggleDiscount = useCallback((offer: OfferDTO) => {
    const isCurrentlyApplied = appliedOfferIds.has(offer.id);

    if (isCurrentlyApplied) {
      // Remove the discount
      setAppliedOfferIds((prev) => {
        const next = new Set(prev);
        next.delete(offer.id);
        return next;
      });
      setAppliedOffers((prev) => prev.filter((o) => o.id !== offer.id));
    } else {
      // Add the discount
      setAppliedOfferIds((prev) => {
        const next = new Set(prev);
        next.add(offer.id);
        return next;
      });
      setAppliedOffers((prev) => [...prev, offer]);
    }
  }, [appliedOfferIds]);

  const isDiscountApplied = useCallback(
    (offerId: string) => appliedOfferIds.has(offerId),
    [appliedOfferIds]
  );

  const setCustomDiscount = useCallback((amount: number) => {
    setCustomDiscountState(Math.max(0, amount));
  }, []);

  const clearDiscounts = useCallback(() => {
    setAppliedOfferIds(new Set());
    setAppliedOffers([]);
    setCustomDiscountState(0);
  }, []);

  // Payment operations
  const setPaymentMethod = useCallback((method: PaymentMethod) => {
    setPayment((prev) => ({
      method,
      amount: prev.amount,
      bkashTransactionId: method === 'bkash' ? prev.bkashTransactionId : undefined,
      cashAmount: method === 'split' ? prev.cashAmount ?? Math.ceil(prev.amount / 2) : undefined,
      cardAmount: method === 'split' ? prev.cardAmount ?? Math.floor(prev.amount / 2) : undefined,
    }));
  }, []);

  const setSplitAmounts = useCallback((cashAmount: number, cardAmount: number) => {
    setPayment((prev) => ({
      ...prev,
      method: 'split',
      cashAmount,
      cardAmount,
    }));
  }, []);

  const setBkashTransactionId = useCallback((transactionId: string) => {
    setPayment((prev) => ({ ...prev, bkashTransactionId: transactionId }));
  }, []);

  const canCheckout = useMemo(() => {
    if (items.length === 0) return false;
    if (payment.method === 'split') {
      return (payment.cashAmount ?? 0) + (payment.cardAmount ?? 0) === total;
    }
    return true;
  }, [items.length, payment, total]);

  const getItemsForSale = useCallback(() => {
    return items.map((item) => ({
      type: item.type,
      referenceId: item.referenceId,
      name: item.name,
      nameBn: item.nameBn,
      price: item.price,
      stylistId: item.stylist?.id || '',
      stylistName: item.stylist?.nameBn || '',
      includedItems: item.includedServices?.map((service) => service.name),
      includedServices: item.includedServices?.map((service) => ({
        serviceId: service.serviceId,
        name: service.name,
        nameBn: service.nameBn,
        stylistId: service.stylist?.id || '',
        stylistName: service.stylist?.nameBn || '',
      })),
    }));
  }, [items]);

  const getDiscountsForSale = useCallback(() => {
    return appliedDiscounts;
  }, [appliedDiscounts]);

  return {
    items,
    subtotal,
    subtotalFormatted,
    appliedDiscounts,
    totalDiscount,
    totalDiscountFormatted,
    total,
    totalFormatted,
    payment,
    addService,
    addBundle,
    removeItem,
    clearCart,
    setStylist,
    isServiceSelected,
    isBundleSelected,
    toggleDiscount,
    isDiscountApplied,
    customDiscount,
    setCustomDiscount,
    clearDiscounts,
    setPaymentMethod,
    setBkashTransactionId,
    setSplitAmounts,
    canCheckout,
    getItemsForSale,
    getDiscountsForSale,
  };
};
