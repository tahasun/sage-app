// Section types for service categorization
export type SectionType =
  | 'facials'
  | 'manicure-pedicure'
  | 'polish'
  | 'threading'
  | 'waxing'
  | 'body-massage'
  | 'hair-spa'
  | 'hair-smoothening'
  | 'hair-colour'
  | 'hair-cuts'
  | 'hair-styles'
  | 'eyelash'
  | 'piercing'
  | 'makeup'
  | 'bridal'
  | 'bridal-extras'
  | 'party-essentials';

// Section metadata for UI display
export interface SectionInfo {
  id: SectionType;
  name: string;
  nameBn: string;
}

// All sections with their display info
export const SECTIONS: SectionInfo[] = [
  { id: 'facials', name: 'Facials', nameBn: 'ফেসিয়াল' },
  { id: 'manicure-pedicure', name: 'Manicure & Pedicure', nameBn: 'ম্যানিকিউর ও পেডিকিউর' },
  { id: 'polish', name: 'Face & Body Polish', nameBn: 'ফেস ও বডি পলিশ' },
  { id: 'threading', name: 'Threading', nameBn: 'থ্রেডিং' },
  { id: 'waxing', name: 'Waxing', nameBn: 'ওয়াক্সিং' },
  { id: 'body-massage', name: 'Body Massage', nameBn: 'বডি ম্যাসাজ' },
  { id: 'hair-spa', name: 'Hair Spa & Treatments', nameBn: 'হেয়ার স্পা ও ট্রিটমেন্ট' },
  { id: 'hair-smoothening', name: 'Hair Smoothening', nameBn: 'হেয়ার স্মুদেনিং' },
  { id: 'hair-colour', name: 'Hair Colour', nameBn: 'হেয়ার কালার' },
  { id: 'hair-cuts', name: 'Hair Cuts', nameBn: 'হেয়ার কাট' },
  { id: 'hair-styles', name: 'Hair Styles', nameBn: 'হেয়ার স্টাইল' },
  { id: 'eyelash', name: 'Eyelash Extensions', nameBn: 'আইল্যাশ এক্সটেনশন' },
  { id: 'piercing', name: 'Piercing', nameBn: 'পিয়ার্সিং' },
  { id: 'makeup', name: 'Makeup', nameBn: 'মেকআপ' },
  { id: 'bridal', name: 'Bridal Makeover', nameBn: 'ব্রাইডাল মেকওভার' },
  { id: 'bridal-extras', name: 'Bridal Extras', nameBn: 'ব্রাইডাল এক্সট্রা' },
  { id: 'party-essentials', name: 'Party Essentials', nameBn: 'পার্টি এসেনশিয়ালস' },
];

// Helper to get section info
export function getSectionInfo(sectionId: SectionType): SectionInfo | undefined {
  return SECTIONS.find((s) => s.id === sectionId);
}

// High-level mobile catalog groups
export type CategoryType = 'hair' | 'skin' | 'nail' | 'makeup';

export const CATEGORY_SECTIONS: Record<CategoryType, SectionType[]> = {
  hair: ['hair-cuts', 'hair-colour', 'hair-spa', 'hair-smoothening', 'hair-styles'],
  skin: ['facials', 'polish', 'threading', 'waxing', 'body-massage'],
  nail: ['manicure-pedicure'],
  makeup: ['makeup', 'bridal', 'bridal-extras', 'party-essentials', 'eyelash', 'piercing'],
};

export function sectionToCategory(section: SectionType): CategoryType {
  const match = (Object.entries(CATEGORY_SECTIONS) as Array<[CategoryType, SectionType[]]>).find(
    ([, sections]) => sections.includes(section)
  );
  return match?.[0] ?? 'hair';
}

export class Category {
  private readonly value: CategoryType;

  constructor(value: CategoryType) {
    this.value = value;
  }

  getValue(): CategoryType {
    return this.value;
  }

  equals(other: Category): boolean {
    return this.value === other.getValue();
  }

  toString(): string {
    return this.value;
  }

  static fromString(value: string): Category {
    const validCategories: CategoryType[] = ['hair', 'skin', 'nail', 'makeup'];
    if (!validCategories.includes(value as CategoryType)) {
      throw new Error(`Invalid category: ${value}`);
    }
    return new Category(value as CategoryType);
  }
}
