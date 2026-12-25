import { OfferProps } from '../domain/entities/Offer';

// Seed offers for discounts (percentage-based only)
// Flat discounts are entered manually by the user
export const seedOffers: OfferProps[] = [
  // Membership discount - 10%
  {
    id: 'offer-001',
    name: 'Membership',
    nameBn: 'মেম্বারশিপ',
    type: 'percentage',
    value: 10,
    isActive: true,
  },
  // Seasonal/promotional offers
  {
    id: 'offer-002',
    name: 'Eid Offer',
    nameBn: 'ঈদ অফার',
    type: 'percentage',
    value: 15,
    isActive: true,
  },
  {
    id: 'offer-003',
    name: 'New Year Offer',
    nameBn: 'নববর্ষ অফার',
    type: 'percentage',
    value: 20,
    isActive: false, // Inactive by default
  },
];
