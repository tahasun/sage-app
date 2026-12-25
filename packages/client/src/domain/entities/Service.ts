import { Price } from '../value-objects/Price';
import { SectionType } from '../value-objects/Category';

// Price types for different pricing models
export type PriceType = 'fixed' | 'variant' | 'range';

// Variant types
export type VariantType = 'length' | 'duration';

// Hair length variants (9 levels)
export type HairLengthKey =
  | 'neck'
  | 'shoulder'
  | 'armpit'
  | 'bra-strap'
  | 'midback'
  | 'waist'
  | 'hip'
  | 'tailbone'
  | 'classic';

// Duration variants for massage
export type DurationKey = '25min' | '45min' | '60min' | '30min';

// Variant key is either length or duration
export type VariantKey = HairLengthKey | DurationKey;

// Single variant option with pricing
export interface VariantOption {
  key: VariantKey;
  label: string;
  labelBn: string;
  price: number;
  priceMax?: number; // For price ranges like 8000-9000
}

// Variant configuration for a service
export interface VariantConfig {
  type: VariantType;
  prompt: string; // e.g., "দৈর্ঘ্য বেছে নিন" (choose length)
  promptBn: string;
  options: VariantOption[];
}

// Hair length labels
export const HAIR_LENGTH_LABELS: Record<HairLengthKey, { label: string; labelBn: string; short: string }> = {
  neck: { label: 'Neck Length', labelBn: 'গলা', short: '১' },
  shoulder: { label: 'Shoulder Length', labelBn: 'কাঁধ', short: '২' },
  armpit: { label: 'Armpit Length', labelBn: 'বগল', short: '৩' },
  'bra-strap': { label: 'Bra-strap Length', labelBn: 'মাঝারি', short: '৪' },
  midback: { label: 'Midback Length', labelBn: 'মিডব্যাক', short: '৫' },
  waist: { label: 'Waist Length', labelBn: 'কোমর', short: '৬' },
  hip: { label: 'Hip Length', labelBn: 'হিপ', short: '৭' },
  tailbone: { label: 'Tailbone Length', labelBn: 'টেইলবোন', short: '৮' },
  classic: { label: 'Classic Length', labelBn: 'ক্লাসিক', short: '৯' },
};

// Duration labels
export const DURATION_LABELS: Record<DurationKey, { label: string; labelBn: string }> = {
  '25min': { label: '25 mins', labelBn: '২৫ মিনিট' },
  '30min': { label: '30 mins', labelBn: '৩০ মিনিট' },
  '45min': { label: '45 mins', labelBn: '৪৫ মিনিট' },
  '60min': { label: '1 hour', labelBn: '৬০ মিনিট' },
};

export interface ServiceProps {
  id: string;
  title: string;
  titleBn: string;
  section: SectionType;
  priceType: PriceType;
  // For fixed price services
  price?: number;
  // For range prices (starting from)
  priceMin?: number;
  priceMax?: number;
  // For variant-based pricing
  variants?: VariantConfig;
  // Metadata
  description?: string;
  descriptionBn?: string;
  isDeleted?: boolean;
}

export interface CreateServiceInput {
  nameBn: string;
  section: SectionType;
  priceType: PriceType;
  price?: number;
  priceMin?: number;
  priceMax?: number;
  variants?: VariantConfig;
}

export interface UpdateServiceInput {
  nameBn?: string;
  section?: SectionType;
  priceType?: PriceType;
  price?: number;
  priceMin?: number;
  priceMax?: number;
  variants?: VariantConfig;
}

// Service domain entity
export class Service {
  private readonly id: string;
  private readonly title: string;
  private readonly titleBn: string;
  private readonly section: SectionType;
  private readonly priceType: PriceType;
  private readonly price?: Price;
  private readonly priceMin?: Price;
  private readonly priceMax?: Price;
  private readonly variants?: VariantConfig;
  private readonly description?: string;
  private readonly descriptionBn?: string;
  private readonly isDeleted: boolean;

  constructor(props: ServiceProps) {
    this.id = props.id;
    this.title = props.title;
    this.titleBn = props.titleBn;
    this.section = props.section;
    this.priceType = props.priceType;
    this.price = props.price !== undefined ? new Price(props.price) : undefined;
    this.priceMin = props.priceMin !== undefined ? new Price(props.priceMin) : undefined;
    this.priceMax = props.priceMax !== undefined ? new Price(props.priceMax) : undefined;
    this.variants = props.variants;
    this.description = props.description;
    this.descriptionBn = props.descriptionBn;
    this.isDeleted = props.isDeleted ?? false;
  }

  getIsDeleted(): boolean {
    return this.isDeleted;
  }

  getId(): string {
    return this.id;
  }

  getTitle(): string {
    return this.title;
  }

  getTitleBn(): string {
    return this.titleBn;
  }

  getSection(): SectionType {
    return this.section;
  }

  getPriceType(): PriceType {
    return this.priceType;
  }

  // For fixed price services
  getPrice(): Price | undefined {
    return this.price;
  }

  getPriceAmount(): number | undefined {
    return this.price?.getAmount();
  }

  // For range prices
  getPriceMin(): Price | undefined {
    return this.priceMin;
  }

  getPriceMax(): Price | undefined {
    return this.priceMax;
  }

  getPriceMinAmount(): number | undefined {
    return this.priceMin?.getAmount();
  }

  getPriceMaxAmount(): number | undefined {
    return this.priceMax?.getAmount();
  }

  // For variant-based pricing
  getVariants(): VariantConfig | undefined {
    return this.variants;
  }

  hasVariants(): boolean {
    return this.priceType === 'variant' && this.variants !== undefined;
  }

  isRangePrice(): boolean {
    return this.priceType === 'range';
  }

  isFixedPrice(): boolean {
    return this.priceType === 'fixed';
  }

  // Get price for a specific variant
  getPriceForVariant(variantKey: VariantKey): number | undefined {
    if (!this.variants) return undefined;
    const option = this.variants.options.find((o) => o.key === variantKey);
    return option?.price;
  }

  // Get display price (for fixed) or starting price (for range/variant)
  getDisplayPrice(): number {
    if (this.priceType === 'fixed' && this.price) {
      return this.price.getAmount();
    }
    if (this.priceType === 'range' && this.priceMin) {
      return this.priceMin.getAmount();
    }
    if (this.priceType === 'variant' && this.variants && this.variants.options.length > 0) {
      // Return lowest variant price
      return Math.min(...this.variants.options.map((o) => o.price));
    }
    return 0;
  }

  getDescription(): string | undefined {
    return this.description;
  }

  getDescriptionBn(): string | undefined {
    return this.descriptionBn;
  }

  belongsToSection(section: SectionType): boolean {
    return this.section === section;
  }
}
