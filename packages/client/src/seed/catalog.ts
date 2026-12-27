import { ServiceProps, VariantConfig } from '../domain/entities/Service';
import { BundleProps } from '../domain/entities/Bundle';

// Helper to create length variant config
const createLengthVariants = (prices: number[]): VariantConfig => ({
  type: 'length',
  prompt: 'Choose hair length',
  promptBn: 'দৈর্ঘ্য বেছে নিন',
  options: [
    { key: 'neck', label: 'Neck', labelBn: 'গলা', price: prices[0] },
    { key: 'shoulder', label: 'Shoulder', labelBn: 'কাঁধ', price: prices[1] },
    { key: 'armpit', label: 'Armpit', labelBn: 'বগল', price: prices[2] },
    { key: 'bra-strap', label: 'Bra-strap', labelBn: 'মাঝারি', price: prices[3] },
    { key: 'midback', label: 'Midback', labelBn: 'মিডব্যাক', price: prices[4] },
    { key: 'waist', label: 'Waist', labelBn: 'কোমর', price: prices[5] },
    { key: 'hip', label: 'Hip', labelBn: 'হিপ', price: prices[6] },
    { key: 'tailbone', label: 'Tailbone', labelBn: 'টেইলবোন', price: prices[7] },
    { key: 'classic', label: 'Classic', labelBn: 'ক্লাসিক', price: prices[8] },
  ],
});

// Helper to create duration variant config
const createDurationVariants = (
  options: { key: '25min' | '30min' | '45min' | '60min'; price: number }[]
): VariantConfig => ({
  type: 'duration',
  prompt: 'Choose duration',
  promptBn: 'সময় বেছে নিন',
  options: options.map((o) => ({
    key: o.key,
    label: o.key === '60min' ? '1 hour' : `${o.key.replace('min', '')} mins`,
    labelBn:
      o.key === '25min'
        ? '২৫ মিনিট'
        : o.key === '30min'
          ? '৩০ মিনিট'
          : o.key === '45min'
            ? '৪৫ মিনিট'
            : '৬০ মিনিট',
    price: o.price,
  })),
});

// ============================================================================
// SEED SERVICES - Full Catalogue
// ============================================================================

export const seedServices: ServiceProps[] = [
  // ==========================================================================
  // FACIALS - Cleansing
  // ==========================================================================
  {
    id: 'srv-fac-001',
    title: 'Deep Cleansing',
    titleBn: 'ডিপ ক্লিনজিং',
    section: 'facials',
    priceType: 'fixed',
    price: 900,
  },
  {
    id: 'srv-fac-002',
    title: 'Acne Cleansing',
    titleBn: 'অ্যাকনে ক্লিনজিং',
    section: 'facials',
    priceType: 'fixed',
    price: 1100,
  },

  // ==========================================================================
  // FACIALS - Facial
  // ==========================================================================
  {
    id: 'srv-fac-003',
    title: 'Herbal Facial',
    titleBn: 'হার্বাল ফেসিয়াল',
    section: 'facials',
    priceType: 'fixed',
    price: 1500,
  },
  {
    id: 'srv-fac-004',
    title: 'Fruit Facial',
    titleBn: 'ফ্রুট ফেসিয়াল',
    section: 'facials',
    priceType: 'fixed',
    price: 1800,
  },
  {
    id: 'srv-fac-005',
    title: 'Milk Facial',
    titleBn: 'মিল্ক ফেসিয়াল',
    section: 'facials',
    priceType: 'fixed',
    price: 2000,
  },
  {
    id: 'srv-fac-006',
    title: 'Acne Facial',
    titleBn: 'অ্যাকনে ফেসিয়াল',
    section: 'facials',
    priceType: 'fixed',
    price: 2000,
  },
  {
    id: 'srv-fac-007',
    title: 'Aloe Vera Facial',
    titleBn: 'অ্যালোভেরা ফেসিয়াল',
    section: 'facials',
    priceType: 'fixed',
    price: 2200,
  },
  {
    id: 'srv-fac-008',
    title: 'Skin Brightening Facial',
    titleBn: 'স্কিন ব্রাইটেনিং ফেসিয়াল',
    section: 'facials',
    priceType: 'fixed',
    price: 2500,
  },
  {
    id: 'srv-fac-009',
    title: 'Tan Removal Facial',
    titleBn: 'ট্যান রিমুভাল ফেসিয়াল',
    section: 'facials',
    priceType: 'fixed',
    price: 2800,
  },
  {
    id: 'srv-fac-010',
    title: 'Pearl Facial',
    titleBn: 'পার্ল ফেসিয়াল',
    section: 'facials',
    priceType: 'fixed',
    price: 3000,
  },
  {
    id: 'srv-fac-011',
    title: 'Hydro Facial Basic',
    titleBn: 'হাইড্রো ফেসিয়াল বেসিক',
    section: 'facials',
    priceType: 'fixed',
    price: 5000,
  },
  {
    id: 'srv-fac-012',
    title: 'Hydro Facial Advanced',
    titleBn: 'হাইড্রো ফেসিয়াল অ্যাডভান্সড',
    section: 'facials',
    priceType: 'fixed',
    price: 8000,
  },
  {
    id: 'srv-fac-013',
    title: 'Fruit Facial or Skin Brightening Facial',
    titleBn: 'ফ্রুট ফেসিয়াল অথবা স্কিন ব্রাইটেনিং ফেসিয়াল',
    section: 'facials',
    priceType: 'fixed',
    price: 0,
  },

  // ==========================================================================
  // MANICURE & PEDICURE - Manicure
  // ==========================================================================
  {
    id: 'srv-mp-001',
    title: 'Regular Manicure',
    titleBn: 'রেগুলার ম্যানিকিউর',
    section: 'manicure-pedicure',
    priceType: 'fixed',
    price: 700,
  },
  {
    id: 'srv-mp-002',
    title: 'French Manicure',
    titleBn: 'ফ্রেঞ্চ ম্যানিকিউর',
    section: 'manicure-pedicure',
    priceType: 'fixed',
    price: 1000,
  },
  {
    id: 'srv-mp-003',
    title: 'Paraffin Care Manicure',
    titleBn: 'প্যারাফিন কেয়ার ম্যানিকিউর',
    section: 'manicure-pedicure',
    priceType: 'fixed',
    price: 1200,
  },
  {
    id: 'srv-mp-004',
    title: 'Sage Signature Manicure',
    titleBn: 'সেজ সিগনেচার ম্যানিকিউর',
    section: 'manicure-pedicure',
    priceType: 'fixed',
    price: 1800,
  },

  // ==========================================================================
  // MANICURE & PEDICURE - Pedicure
  // ==========================================================================
  {
    id: 'srv-mp-005',
    title: 'Regular Pedicure',
    titleBn: 'রেগুলার পেডিকিউর',
    section: 'manicure-pedicure',
    priceType: 'fixed',
    price: 900,
  },
  {
    id: 'srv-mp-006',
    title: 'French Pedicure',
    titleBn: 'ফ্রেঞ্চ পেডিকিউর',
    section: 'manicure-pedicure',
    priceType: 'fixed',
    price: 1200,
  },
  {
    id: 'srv-mp-007',
    title: 'Paraffin Care Pedicure',
    titleBn: 'প্যারাফিন কেয়ার পেডিকিউর',
    section: 'manicure-pedicure',
    priceType: 'fixed',
    price: 1400,
  },
  {
    id: 'srv-mp-008',
    title: 'Sage Signature Pedicure',
    titleBn: 'সেজ সিগনেচার পেডিকিউর',
    section: 'manicure-pedicure',
    priceType: 'fixed',
    price: 2400,
  },

  // ==========================================================================
  // MANICURE & PEDICURE - Add-ons
  // ==========================================================================
  {
    id: 'srv-mp-009',
    title: 'Tan Removal Mask',
    titleBn: 'ট্যান রিমুভাল মাস্ক',
    section: 'manicure-pedicure',
    priceType: 'fixed',
    price: 500,
  },
  {
    id: 'srv-mp-010',
    title: 'Nail Art',
    titleBn: 'নেইল আর্ট',
    section: 'manicure-pedicure',
    priceType: 'fixed',
    price: 500,
  },

  // ==========================================================================
  // FACE & BODY POLISH
  // ==========================================================================
  {
    id: 'srv-pol-001',
    title: 'Face Polish',
    titleBn: 'ফেস পলিশ',
    section: 'polish',
    priceType: 'fixed',
    price: 800,
  },
  {
    id: 'srv-pol-002',
    title: 'Neck Polish',
    titleBn: 'নেক পলিশ',
    section: 'polish',
    priceType: 'fixed',
    price: 600,
  },
  {
    id: 'srv-pol-003',
    title: 'Underarms Polish',
    titleBn: 'আন্ডারআর্মস পলিশ',
    section: 'polish',
    priceType: 'fixed',
    price: 1000,
  },
  {
    id: 'srv-pol-004',
    title: 'Face, Neck & Back Polish',
    titleBn: 'ফেস, নেক ও ব্যাক পলিশ',
    section: 'polish',
    priceType: 'fixed',
    price: 1500,
  },
  {
    id: 'srv-pol-005',
    title: 'Half Hand Polish',
    titleBn: 'হাফ হ্যান্ড পলিশ',
    section: 'polish',
    priceType: 'fixed',
    price: 800,
  },
  {
    id: 'srv-pol-006',
    title: 'Full Hand Polish',
    titleBn: 'ফুল হ্যান্ড পলিশ',
    section: 'polish',
    priceType: 'fixed',
    price: 1200,
  },
  {
    id: 'srv-pol-007',
    title: 'Half Leg Polish',
    titleBn: 'হাফ লেগ পলিশ',
    section: 'polish',
    priceType: 'fixed',
    price: 1000,
  },
  {
    id: 'srv-pol-008',
    title: 'Full Leg Polish',
    titleBn: 'ফুল লেগ পলিশ',
    section: 'polish',
    priceType: 'fixed',
    price: 1500,
  },
  {
    id: 'srv-pol-009',
    title: 'Collagen Polish',
    titleBn: 'কোলাজেন পলিশ',
    section: 'polish',
    priceType: 'fixed',
    price: 2200,
  },
  {
    id: 'srv-pol-010',
    title: 'Full Body Polish',
    titleBn: 'ফুল বডি পলিশ',
    section: 'polish',
    priceType: 'fixed',
    price: 5500,
  },

  // ==========================================================================
  // THREADING
  // ==========================================================================
  {
    id: 'srv-thr-001',
    title: 'Eyebrow Threading',
    titleBn: 'আইব্রো থ্রেডিং',
    section: 'threading',
    priceType: 'fixed',
    price: 100,
  },
  {
    id: 'srv-thr-002',
    title: 'Upper Lip Threading',
    titleBn: 'আপার লিপ থ্রেডিং',
    section: 'threading',
    priceType: 'fixed',
    price: 80,
  },
  {
    id: 'srv-thr-003',
    title: 'Forehead Threading',
    titleBn: 'ফোরহেড থ্রেডিং',
    section: 'threading',
    priceType: 'fixed',
    price: 80,
  },
  {
    id: 'srv-thr-004',
    title: 'Upper Chin Threading',
    titleBn: 'আপার চিন থ্রেডিং',
    section: 'threading',
    priceType: 'fixed',
    price: 80,
  },
  {
    id: 'srv-thr-005',
    title: 'Lower Chin Threading',
    titleBn: 'লোয়ার চিন থ্রেডিং',
    section: 'threading',
    priceType: 'fixed',
    price: 80,
  },
  {
    id: 'srv-thr-006',
    title: 'Full Face Threading',
    titleBn: 'ফুল ফেস থ্রেডিং',
    section: 'threading',
    priceType: 'fixed',
    price: 800,
  },

  // ==========================================================================
  // WAXING
  // ==========================================================================
  {
    id: 'srv-wax-001',
    title: 'Eyebrow Wax',
    titleBn: 'আইব্রো ওয়াক্স',
    section: 'waxing',
    priceType: 'fixed',
    price: 200,
  },
  {
    id: 'srv-wax-002',
    title: 'Upper Lip Wax',
    titleBn: 'আপার লিপ ওয়াক্স',
    section: 'waxing',
    priceType: 'fixed',
    price: 150,
  },
  {
    id: 'srv-wax-003',
    title: 'Full Face Wax',
    titleBn: 'ফুল ফেস ওয়াক্স',
    section: 'waxing',
    priceType: 'fixed',
    price: 1000,
  },
  {
    id: 'srv-wax-004',
    title: 'Underarm Wax',
    titleBn: 'আন্ডারআর্ম ওয়াক্স',
    section: 'waxing',
    priceType: 'fixed',
    price: 400,
  },
  {
    id: 'srv-wax-005',
    title: 'Half Hand Wax',
    titleBn: 'হাফ হ্যান্ড ওয়াক্স',
    section: 'waxing',
    priceType: 'fixed',
    price: 700,
  },
  {
    id: 'srv-wax-006',
    title: 'Full Hand Wax',
    titleBn: 'ফুল হ্যান্ড ওয়াক্স',
    section: 'waxing',
    priceType: 'fixed',
    price: 1200,
  },
  {
    id: 'srv-wax-007',
    title: 'Half Leg Wax',
    titleBn: 'হাফ লেগ ওয়াক্স',
    section: 'waxing',
    priceType: 'fixed',
    price: 900,
  },
  {
    id: 'srv-wax-008',
    title: 'Full Leg Wax',
    titleBn: 'ফুল লেগ ওয়াক্স',
    section: 'waxing',
    priceType: 'fixed',
    price: 1600,
  },
  {
    id: 'srv-wax-009',
    title: 'Upper Body Front Wax',
    titleBn: 'আপার বডি ফ্রন্ট ওয়াক্স',
    section: 'waxing',
    priceType: 'fixed',
    price: 1800,
  },
  {
    id: 'srv-wax-010',
    title: 'Upper Body Back Wax',
    titleBn: 'আপার বডি ব্যাক ওয়াক্স',
    section: 'waxing',
    priceType: 'fixed',
    price: 1800,
  },
  {
    id: 'srv-wax-011',
    title: 'Belly Wax',
    titleBn: 'বেলি ওয়াক্স',
    section: 'waxing',
    priceType: 'fixed',
    price: 1000,
  },
  {
    id: 'srv-wax-012',
    title: 'Hip Wax',
    titleBn: 'হিপ ওয়াক্স',
    section: 'waxing',
    priceType: 'fixed',
    price: 1000,
  },
  {
    id: 'srv-wax-013',
    title: 'Bikini Front Wax',
    titleBn: 'বিকিনি ফ্রন্ট ওয়াক্স',
    section: 'waxing',
    priceType: 'fixed',
    price: 2000,
  },
  {
    id: 'srv-wax-014',
    title: 'Bikini Front & Back Wax',
    titleBn: 'বিকিনি ফ্রন্ট ও ব্যাক ওয়াক্স',
    section: 'waxing',
    priceType: 'fixed',
    price: 2200,
  },
  {
    id: 'srv-wax-015',
    title: 'Full Body Wax',
    titleBn: 'ফুল বডি ওয়াক্স',
    section: 'waxing',
    priceType: 'fixed',
    price: 6000,
  },

  // ==========================================================================
  // BODY MASSAGE - Foot
  // ==========================================================================
  {
    id: 'srv-mas-001',
    title: 'Foot Massage',
    titleBn: 'ফুট ম্যাসাজ',
    section: 'body-massage',
    priceType: 'variant',
    variants: createDurationVariants([
      { key: '25min', price: 1500 },
      { key: '45min', price: 2500 },
      { key: '60min', price: 3500 },
    ]),
  },

  // ==========================================================================
  // BODY MASSAGE - Arms
  // ==========================================================================
  {
    id: 'srv-mas-002',
    title: 'Arms Massage',
    titleBn: 'আর্মস ম্যাসাজ',
    section: 'body-massage',
    priceType: 'variant',
    variants: createDurationVariants([
      { key: '25min', price: 1200 },
      { key: '45min', price: 2400 },
      { key: '60min', price: 3200 },
    ]),
  },

  // ==========================================================================
  // BODY MASSAGE - Back & Shoulder
  // ==========================================================================
  {
    id: 'srv-mas-003',
    title: 'Back & Shoulder Massage',
    titleBn: 'ব্যাক ও শোল্ডার ম্যাসাজ',
    section: 'body-massage',
    priceType: 'variant',
    variants: createDurationVariants([
      { key: '25min', price: 1800 },
      { key: '45min', price: 3000 },
      { key: '60min', price: 4200 },
    ]),
  },

  // ==========================================================================
  // BODY MASSAGE - Full Body
  // ==========================================================================
  {
    id: 'srv-mas-004',
    title: 'Full Body Massage',
    titleBn: 'ফুল বডি ম্যাসাজ',
    section: 'body-massage',
    priceType: 'variant',
    variants: createDurationVariants([
      { key: '30min', price: 3200 },
      { key: '60min', price: 6500 },
    ]),
  },

  // ==========================================================================
  // BODY MASSAGE - Neck
  // ==========================================================================
  {
    id: 'srv-mas-005',
    title: 'Neck Massage',
    titleBn: 'নেক ম্যাসাজ',
    section: 'body-massage',
    priceType: 'fixed',
    price: 0,
  },

  // ==========================================================================
  // BODY MASSAGE - Shoulder
  // ==========================================================================
  {
    id: 'srv-mas-006',
    title: 'Shoulder Massage',
    titleBn: 'শোল্ডার ম্যাসাজ',
    section: 'body-massage',
    priceType: 'fixed',
    price: 0,
  },

  // ==========================================================================
  // HAIR SPA & TREATMENTS
  // ==========================================================================
  {
    id: 'srv-hsp-001',
    title: 'Hot Oil Massage',
    titleBn: 'হট অয়েল ম্যাসাজ',
    section: 'hair-spa',
    priceType: 'fixed',
    price: 900,
  },
  {
    id: 'srv-hsp-002',
    title: 'Hair Spa',
    titleBn: 'হেয়ার স্পা',
    section: 'hair-spa',
    priceType: 'fixed',
    price: 2000,
  },
  {
    id: 'srv-hsp-003',
    title: 'Henna Apply',
    titleBn: 'হেনা অ্যাপ্লাই',
    section: 'hair-spa',
    priceType: 'fixed',
    price: 1800,
  },
  {
    id: 'srv-hsp-004',
    title: 'Protein Hair Treatment',
    titleBn: 'প্রোটিন হেয়ার ট্রিটমেন্ট',
    section: 'hair-spa',
    priceType: 'fixed',
    price: 1500,
  },
  {
    id: 'srv-hsp-005',
    title: 'Hairfall Treatment',
    titleBn: 'হেয়ারফল ট্রিটমেন্ট',
    section: 'hair-spa',
    priceType: 'fixed',
    price: 2200,
  },
  {
    id: 'srv-hsp-006',
    title: 'Dandruff Treatment',
    titleBn: 'ড্যান্ড্রাফ ট্রিটমেন্ট',
    section: 'hair-spa',
    priceType: 'fixed',
    price: 2200,
  },
  {
    id: 'srv-hsp-007',
    title: 'Shampoo',
    titleBn: 'শ্যাম্পু',
    section: 'hair-spa',
    priceType: 'fixed',
    price: 0,
  },
  {
    id: 'srv-hsp-008',
    title: 'Conditioner',
    titleBn: 'কন্ডিশনার',
    section: 'hair-spa',
    priceType: 'fixed',
    price: 0,
  },

  // ==========================================================================
  // HAIR SMOOTHENING - Keratin
  // ==========================================================================
  {
    id: 'srv-hsm-001',
    title: 'Keratin Straightening',
    titleBn: 'কেরাটিন স্ট্রেইটেনিং',
    section: 'hair-smoothening',
    priceType: 'variant',
    variants: createLengthVariants([6000, 7500, 8500, 9500, 10500, 11500, 12500, 13500, 14500]),
  },

  // ==========================================================================
  // HAIR SMOOTHENING - Botox / Deep Shine
  // ==========================================================================
  {
    id: 'srv-hsm-002',
    title: 'Deep Shine / Hair Botox',
    titleBn: 'ডিপ শাইন / হেয়ার বোটক্স',
    section: 'hair-smoothening',
    priceType: 'variant',
    variants: createLengthVariants([7000, 8500, 9500, 11500, 12500, 13500, 15000, 16500, 18000]),
  },

  // ==========================================================================
  // HAIR SMOOTHENING - Rebonding
  // ==========================================================================
  {
    id: 'srv-hsm-003',
    title: 'Rebonding',
    titleBn: 'রিবন্ডিং',
    section: 'hair-smoothening',
    priceType: 'variant',
    variants: createLengthVariants([6000, 7000, 8500, 9500, 10500, 11500, 13500, 14500, 15500]),
  },

  // ==========================================================================
  // HAIR COLOUR - Warm Colours
  // ==========================================================================
  {
    id: 'srv-hcl-001',
    title: 'Hair Colour - Warm/Subtle',
    titleBn: 'হেয়ার কালার - ওয়ার্ম',
    section: 'hair-colour',
    priceType: 'variant',
    variants: createLengthVariants([7000, 8000, 9500, 11500, 12500, 13500, 14500, 16500, 18000]),
  },

  // ==========================================================================
  // HAIR COLOUR - Ash Blonde
  // ==========================================================================
  {
    id: 'srv-hcl-002',
    title: 'Hair Colour - Ash Blonde',
    titleBn: 'হেয়ার কালার - অ্যাশ ব্লন্ড',
    section: 'hair-colour',
    priceType: 'variant',
    variants: createLengthVariants([7000, 9000, 10500, 12500, 13500, 14500, 15500, 17500, 19500]),
  },

  // ==========================================================================
  // HAIR CUTS - Basic
  // ==========================================================================
  {
    id: 'srv-hct-001',
    title: 'French Bangs',
    titleBn: 'ফ্রেঞ্চ ব্যাংস',
    section: 'hair-cuts',
    priceType: 'fixed',
    price: 400,
  },
  {
    id: 'srv-hct-002',
    title: 'Curtain Bangs',
    titleBn: 'কার্টেন ব্যাংস',
    section: 'hair-cuts',
    priceType: 'fixed',
    price: 400,
  },
  {
    id: 'srv-hct-003',
    title: 'U Cut / V Cut',
    titleBn: 'ইউ কাট / ভি কাট',
    section: 'hair-cuts',
    priceType: 'fixed',
    price: 500,
  },
  {
    id: 'srv-hct-004',
    title: 'Kids Hair Cut',
    titleBn: 'কিডস হেয়ার কাট',
    section: 'hair-cuts',
    priceType: 'fixed',
    price: 600,
  },
  {
    id: 'srv-hct-005',
    title: 'Zero Cut',
    titleBn: 'জিরো কাট',
    section: 'hair-cuts',
    priceType: 'fixed',
    price: 800,
  },

  // ==========================================================================
  // HAIR CUTS - Styled
  // ==========================================================================
  {
    id: 'srv-hct-006',
    title: 'Layer Cut',
    titleBn: 'লেয়ার কাট',
    section: 'hair-cuts',
    priceType: 'fixed',
    price: 1500,
  },
  {
    id: 'srv-hct-007',
    title: 'Wolf Cut',
    titleBn: 'উল্ফ কাট',
    section: 'hair-cuts',
    priceType: 'fixed',
    price: 2000,
  },
  {
    id: 'srv-hct-008',
    title: 'Butterfly Cut',
    titleBn: 'বাটারফ্লাই কাট',
    section: 'hair-cuts',
    priceType: 'fixed',
    price: 2000,
  },

  // ==========================================================================
  // HAIR STYLES
  // ==========================================================================
  {
    id: 'srv-hst-001',
    title: 'Straight Blow Dry',
    titleBn: 'স্ট্রেইট ব্লো ড্রাই',
    section: 'hair-styles',
    priceType: 'fixed',
    price: 700,
  },
  {
    id: 'srv-hst-002',
    title: 'Blow Out',
    titleBn: 'ব্লো আউট',
    section: 'hair-styles',
    priceType: 'fixed',
    price: 1000,
  },
  {
    id: 'srv-hst-003',
    title: 'Straightening',
    titleBn: 'স্ট্রেইটেনিং',
    section: 'hair-styles',
    priceType: 'fixed',
    price: 1000,
  },
  {
    id: 'srv-hst-004',
    title: 'Soft Curls',
    titleBn: 'সফট কার্লস',
    section: 'hair-styles',
    priceType: 'fixed',
    price: 1500,
  },
  {
    id: 'srv-hst-005',
    title: 'Spring Curls',
    titleBn: 'স্প্রিং কার্লস',
    section: 'hair-styles',
    priceType: 'fixed',
    price: 2000,
  },
  {
    id: 'srv-hst-006',
    title: 'Kid Hair Bun',
    titleBn: 'কিড হেয়ার বান',
    section: 'hair-styles',
    priceType: 'fixed',
    price: 500,
  },
  {
    id: 'srv-hst-007',
    title: 'Regular Hair Bun',
    titleBn: 'রেগুলার হেয়ার বান',
    section: 'hair-styles',
    priceType: 'fixed',
    price: 1200,
  },
  {
    id: 'srv-hst-008',
    title: 'Any Design Hair Bun',
    titleBn: 'যেকোনো ডিজাইন হেয়ার বান',
    section: 'hair-styles',
    priceType: 'fixed',
    price: 1800,
  },

  // ==========================================================================
  // EYELASH EXTENSIONS
  // ==========================================================================
  {
    id: 'srv-eye-001',
    title: 'Classic Eyelash',
    titleBn: 'ক্লাসিক আইল্যাশ',
    section: 'eyelash',
    priceType: 'fixed',
    price: 4000,
  },
  {
    id: 'srv-eye-002',
    title: 'Anime Eyelash',
    titleBn: 'অ্যানিমে আইল্যাশ',
    section: 'eyelash',
    priceType: 'fixed',
    price: 5000,
  },
  {
    id: 'srv-eye-003',
    title: 'Wispy Hybrid',
    titleBn: 'উইস্পি হাইব্রিড',
    section: 'eyelash',
    priceType: 'fixed',
    price: 6000,
  },
  {
    id: 'srv-eye-004',
    title: 'Wispy Hybrid Signature Volume',
    titleBn: 'উইস্পি হাইব্রিড সিগনেচার ভলিউম',
    section: 'eyelash',
    priceType: 'fixed',
    price: 7000,
  },
  {
    id: 'srv-eye-005',
    title: 'Eyelash Refill',
    titleBn: 'আইল্যাশ রিফিল',
    section: 'eyelash',
    priceType: 'fixed',
    price: 3000,
    descriptionBn: '১৪ দিনের মধ্যে',
  },

  // ==========================================================================
  // PIERCING
  // ==========================================================================
  {
    id: 'srv-prc-001',
    title: 'Ear Piercing',
    titleBn: 'কান ফোড়ানো',
    section: 'piercing',
    priceType: 'fixed',
    price: 1200,
  },
  {
    id: 'srv-prc-002',
    title: 'Nose Piercing',
    titleBn: 'নাক ফোড়ানো',
    section: 'piercing',
    priceType: 'fixed',
    price: 600,
  },

  // ==========================================================================
  // MAKEUP - Simple Party
  // ==========================================================================
  {
    id: 'srv-mup-001',
    title: 'Simple Party Makeover',
    titleBn: 'সিম্পল পার্টি মেকওভার',
    section: 'makeup',
    priceType: 'fixed',
    price: 2500,
  },
  {
    id: 'srv-mup-002',
    title: 'Simple Party with Hair & Saree',
    titleBn: 'সিম্পল পার্টি উইথ হেয়ার ও শাড়ি',
    section: 'makeup',
    priceType: 'fixed',
    price: 4500,
  },

  // ==========================================================================
  // MAKEUP - Glam Party
  // ==========================================================================
  {
    id: 'srv-mup-003',
    title: 'Glam Party Makeover',
    titleBn: 'গ্ল্যাম পার্টি মেকওভার',
    section: 'makeup',
    priceType: 'fixed',
    price: 4000,
  },
  {
    id: 'srv-mup-004',
    title: 'Glam Party with Hair & Saree',
    titleBn: 'গ্ল্যাম পার্টি উইথ হেয়ার ও শাড়ি',
    section: 'makeup',
    priceType: 'fixed',
    price: 6000,
  },

  // ==========================================================================
  // MAKEUP - Kids
  // ==========================================================================
  {
    id: 'srv-mup-005',
    title: 'Kids Makeup',
    titleBn: 'কিডস মেকআপ',
    section: 'makeup',
    priceType: 'fixed',
    price: 1000,
  },
  {
    id: 'srv-mup-006',
    title: 'Kids Makeup with Hair',
    titleBn: 'কিডস মেকআপ উইথ হেয়ার',
    section: 'makeup',
    priceType: 'fixed',
    price: 1500,
  },

  // ==========================================================================
  // BRIDAL MAKEOVER
  // ==========================================================================
  {
    id: 'srv-brd-001',
    title: 'Classic Bridal Makeover',
    titleBn: 'ক্লাসিক ব্রাইডাল মেকওভার',
    section: 'bridal',
    priceType: 'fixed',
    price: 14000,
  },
  {
    id: 'srv-brd-002',
    title: 'Royal Glam Bridal Makeover',
    titleBn: 'রয়্যাল গ্ল্যাম ব্রাইডাল মেকওভার',
    section: 'bridal',
    priceType: 'fixed',
    price: 20000,
  },

  // ==========================================================================
  // BRIDAL EXTRAS
  // ==========================================================================
  {
    id: 'srv-brx-001',
    title: 'Bridal Hair Setting',
    titleBn: 'ব্রাইডাল হেয়ার সেটিং',
    section: 'bridal-extras',
    priceType: 'range',
    priceMin: 4000,
  },
  {
    id: 'srv-brx-002',
    title: 'Bridal Dupatta Setting',
    titleBn: 'ব্রাইডাল দোপাট্টা সেটিং',
    section: 'bridal-extras',
    priceType: 'fixed',
    price: 1500,
  },
  {
    id: 'srv-brx-003',
    title: 'Bridal Saree Setting',
    titleBn: 'ব্রাইডাল শাড়ি সেটিং',
    section: 'bridal-extras',
    priceType: 'fixed',
    price: 1000,
  },
  {
    id: 'srv-brx-004',
    title: 'Bridal Mehendi',
    titleBn: 'ব্রাইডাল মেহেদী',
    section: 'bridal-extras',
    priceType: 'range',
    priceMin: 4000,
  },

  // ==========================================================================
  // PARTY ESSENTIALS
  // ==========================================================================
  {
    id: 'srv-pes-001',
    title: 'Mehendi',
    titleBn: 'মেহেদী',
    section: 'party-essentials',
    priceType: 'range',
    priceMin: 500,
  },
  {
    id: 'srv-pes-002',
    title: 'Simple Saree Draping',
    titleBn: 'সিম্পল শাড়ি ড্রেপিং',
    section: 'party-essentials',
    priceType: 'fixed',
    price: 300,
  },
  {
    id: 'srv-pes-003',
    title: 'Stylish Saree Draping',
    titleBn: 'স্টাইলিশ শাড়ি ড্রেপিং',
    section: 'party-essentials',
    priceType: 'fixed',
    price: 500,
  },
  {
    id: 'srv-pes-004',
    title: 'Hijab Styling',
    titleBn: 'হিজাব স্টাইলিং',
    section: 'party-essentials',
    priceType: 'fixed',
    price: 300,
  },
  {
    id: 'srv-pes-005',
    title: 'Lehenga Draping',
    titleBn: 'লেহেঙ্গা ড্রেপিং',
    section: 'party-essentials',
    priceType: 'fixed',
    price: 300,
  },
  {
    id: 'srv-pes-006',
    title: 'Tikli Setting',
    titleBn: 'টিকলি সেটিং',
    section: 'party-essentials',
    priceType: 'fixed',
    price: 200,
  },
  {
    id: 'srv-pes-007',
    title: 'Eyelash Application',
    titleBn: 'আইল্যাশ অ্যাপ্লিকেশন',
    section: 'party-essentials',
    priceType: 'fixed',
    price: 500,
  },
  {
    id: 'srv-pes-008',
    title: 'Contact Lenses',
    titleBn: 'কন্ট্যাক্ট লেন্স',
    section: 'party-essentials',
    priceType: 'fixed',
    price: 500,
  },
  {
    id: 'srv-pes-009',
    title: 'Hair Extensions',
    titleBn: 'হেয়ার এক্সটেনশন',
    section: 'party-essentials',
    priceType: 'range',
    priceMin: 1000,
  },
];

// ============================================================================
// SEED BUNDLES
// ============================================================================

export const seedBundles: BundleProps[] = [
  {
    id: 'bnd-001',
    name: 'Package 1',
    nameBn: 'প্যাকেজ ১',
    description: 'Herbal Facial, Neck massage, Hot oil hair massage, Shoulder massage, Shampoo, Conditioner, Straight Blow dry',
    descriptionBn: 'হার্বাল ফেসিয়াল, নেক ম্যাসাজ, হট অয়েল হেয়ার ম্যাসাজ, শোল্ডার ম্যাসাজ, শ্যাম্পু, কন্ডিশনার, স্ট্রেইট ব্লো ড্রাই',
    includedServiceIds: [
      'srv-fac-003',
      'srv-mas-005',
      'srv-hsp-001',
      'srv-mas-006',
      'srv-hsp-007',
      'srv-hsp-008',
      'srv-hst-001',
    ],
    priceSchedule: {
      price: 1500,
      originalPrice: 2500,
    },
  },
  {
    id: 'bnd-002',
    name: 'Package 2',
    nameBn: 'প্যাকেজ ২',
    description: 'Regular Manicure, Regular Pedicure, Fruit Facial or Skin Brightening Facial',
    descriptionBn: 'রেগুলার ম্যানিকিউর, রেগুলার পেডিকিউর, ফ্রুট ফেসিয়াল অথবা স্কিন ব্রাইটেনিং ফেসিয়াল',
    includedServiceIds: ['srv-mp-001', 'srv-mp-005', 'srv-fac-013'],
    priceSchedule: {
      price: 2000,
      originalPrice: 4000,
    },
  },
  {
    id: 'bnd-003',
    name: 'Package 3',
    nameBn: 'প্যাকেজ ৩',
    description: 'Hair fall treatment, Shampoo, Conditioner, Straight Blowdry, Regular Manicure, Regular Pedicure, Under arm wax',
    descriptionBn: 'হেয়ারফল ট্রিটমেন্ট, শ্যাম্পু, কন্ডিশনার, স্ট্রেইট ব্লো ড্রাই, রেগুলার ম্যানিকিউর, রেগুলার পেডিকিউর, আন্ডারআর্ম ওয়াক্স',
    includedServiceIds: [
      'srv-hsp-005',
      'srv-hsp-007',
      'srv-hsp-008',
      'srv-hst-001',
      'srv-mp-001',
      'srv-mp-005',
      'srv-wax-004',
    ],
    priceSchedule: {
      price: 2500,
      originalPrice: 4200,
    },
  },
];
