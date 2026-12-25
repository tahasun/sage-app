import { OfferType } from '@domain/entities/Offer';

// Data Transfer Object for Offer
export interface OfferDTO {
  id: string;
  name: string;
  nameBn: string;
  type: OfferType;
  value: number;
  isActive: boolean;
  displayLabel: string; // e.g., "10%" or "৳500"
}

// Applied discount in cart/sale
export interface AppliedDiscountDTO {
  offerId: string;
  offerName: string;
  offerNameBn: string;
  type: OfferType;
  value: number;
  discountAmount: number; // Calculated amount based on subtotal
  discountFormatted: string;
}
