import { SectionType } from '@domain/value-objects/Category';
import { PriceType, VariantConfig, VariantKey } from '@domain/entities/Service';

// Data Transfer Object for Service
export interface ServiceDTO {
  id: string;
  title: string;
  titleBn: string;
  section: SectionType;
  priceType: PriceType;
  // For fixed price
  price?: number;
  priceFormatted?: string;
  // For range price (starting from)
  priceMin?: number;
  priceMinFormatted?: string;
  priceMax?: number;
  priceMaxFormatted?: string;
  // For variant price
  variants?: VariantConfig;
  // Display helpers
  displayPrice: number;
  displayPriceFormatted: string;
  isStartingFrom: boolean; // true for range and variant prices
  // Description
  description?: string;
  descriptionBn?: string;
}

// Service with selected variant for cart/sale
export interface SelectedServiceDTO {
  serviceId: string;
  serviceName: string;
  serviceNameBn: string;
  section: SectionType;
  // Selected variant info (if applicable)
  selectedVariant?: {
    key: VariantKey;
    label: string;
    labelBn: string;
  };
  // Final price (after variant selection or manual input for range)
  price: number;
  priceFormatted: string;
}
