import { Price } from '../value-objects/Price';

export interface PriceSchedule {
  price: number;
  originalPrice: number;
  validFrom?: Date;
  validTo?: Date;
}

export interface BundleProps {
  id: string;
  name: string;
  nameBn: string;
  description: string;
  descriptionBn: string;
  includedServiceIds: string[];
  priceSchedule: PriceSchedule;
  isDeleted?: boolean;
}

export interface CreateBundleInput {
  nameBn: string;
  includedServiceIds: string[];
  price: number;
}

export interface UpdateBundleInput {
  nameBn?: string;
  includedServiceIds?: string[];
  price?: number;
}

// Bundle domain entity - represents a package of services with special pricing
export class Bundle {
  private readonly id: string;
  private readonly name: string;
  private readonly nameBn: string;
  private readonly description: string;
  private readonly descriptionBn: string;
  private readonly includedServiceIds: string[];
  private readonly priceSchedule: PriceSchedule;
  private readonly isDeleted: boolean;

  constructor(props: BundleProps) {
    this.id = props.id;
    this.name = props.name;
    this.nameBn = props.nameBn;
    this.description = props.description;
    this.descriptionBn = props.descriptionBn;
    this.includedServiceIds = props.includedServiceIds;
    this.priceSchedule = props.priceSchedule;
    this.isDeleted = props.isDeleted ?? false;
  }

  getIsDeleted(): boolean {
    return this.isDeleted;
  }

  getId(): string {
    return this.id;
  }

  getName(): string {
    return this.name;
  }

  getNameBn(): string {
    return this.nameBn;
  }

  getDescription(): string {
    return this.description;
  }

  getDescriptionBn(): string {
    return this.descriptionBn;
  }

  getIncludedServiceIds(): string[] {
    return [...this.includedServiceIds];
  }

  getCurrentPrice(): Price {
    return new Price(this.priceSchedule.price);
  }

  getOriginalPrice(): Price {
    return new Price(this.priceSchedule.originalPrice);
  }

  getPriceAmount(): number {
    return this.priceSchedule.price;
  }

  getOriginalPriceAmount(): number {
    return this.priceSchedule.originalPrice;
  }

  hasDiscount(): boolean {
    return this.priceSchedule.price < this.priceSchedule.originalPrice;
  }

  getDiscountPercentage(): number {
    if (!this.hasDiscount()) return 0;
    return Math.round(
      ((this.priceSchedule.originalPrice - this.priceSchedule.price) /
        this.priceSchedule.originalPrice) *
        100
    );
  }

  isCurrentlyValid(): boolean {
    const now = new Date();
    const { validFrom, validTo } = this.priceSchedule;

    if (validFrom && now < validFrom) return false;
    if (validTo && now > validTo) return false;

    return true;
  }
}
