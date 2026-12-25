// Offer types
export type OfferType = 'percentage' | 'flat';

export interface OfferProps {
  id: string;
  name: string;
  nameBn: string;
  type: OfferType;
  value: number; // percentage (0-100) or flat amount in taka
  isActive: boolean;
}

export interface CreateOfferInput {
  nameBn: string;
  type: OfferType;
  value: number;
}

export interface UpdateOfferInput {
  nameBn?: string;
  type?: OfferType;
  value?: number;
  isActive?: boolean;
}

// Offer entity
export class Offer {
  private props: OfferProps;

  constructor(props: OfferProps) {
    this.props = props;
  }

  getId(): string {
    return this.props.id;
  }

  getName(): string {
    return this.props.name;
  }

  getNameBn(): string {
    return this.props.nameBn;
  }

  getType(): OfferType {
    return this.props.type;
  }

  getValue(): number {
    return this.props.value;
  }

  getIsActive(): boolean {
    return this.props.isActive;
  }

  // Calculate discount amount for a given subtotal
  calculateDiscount(subtotal: number): number {
    if (this.props.type === 'percentage') {
      return Math.round((subtotal * this.props.value) / 100);
    }
    // Flat discount - cap at subtotal to avoid negative totals
    return Math.min(this.props.value, subtotal);
  }

  // Format the offer for display
  getDisplayLabel(): string {
    if (this.props.type === 'percentage') {
      return `${this.props.value}%`;
    }
    return `৳${this.props.value}`;
  }
}
