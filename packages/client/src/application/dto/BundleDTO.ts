import { ServiceDTO } from './ServiceDTO';

// Data Transfer Object for Bundle
export interface BundleDTO {
  id: string;
  name: string;
  nameBn: string;
  description: string;
  descriptionBn: string;
  includedServiceIds: string[];
  includedServices: ServiceDTO[]; // Resolved services
  price: number;
  priceFormatted: string;
  originalPrice: number;
  originalPriceFormatted: string;
  hasDiscount: boolean;
  discountPercentage: number;
}
