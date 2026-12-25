import { ICatalogRepository } from '@domain/ports/ICatalogRepository';
import { Service, ServiceProps, CreateServiceInput, UpdateServiceInput } from '@domain/entities/Service';
import { Bundle, BundleProps, CreateBundleInput, UpdateBundleInput } from '@domain/entities/Bundle';
import { Staff, StaffProps, CreateStaffInput } from '@domain/entities/Staff';
import { Offer, OfferProps, CreateOfferInput, UpdateOfferInput } from '@domain/entities/Offer';
import { SectionType, SectionInfo, SECTIONS } from '@domain/value-objects/Category';
import { seedServices, seedBundles } from '@seed/catalog';
import { seedStaff } from '@seed/staff';
import { seedOffers } from '@seed/offers';

// Mock adapter for catalog - uses seeded data with in-memory CRUD
export class MockCatalogAdapter implements ICatalogRepository {
  private services: Map<string, ServiceProps>;
  private bundles: Map<string, BundleProps>;
  private staff: Map<string, StaffProps>;
  private offers: Map<string, OfferProps>;
  private nextServiceId: number;
  private nextBundleId: number;
  private nextStaffId: number;
  private nextOfferId: number;

  constructor() {
    // Initialize with seeded data
    this.services = new Map();
    this.bundles = new Map();
    this.staff = new Map();
    this.offers = new Map();

    seedServices.forEach((props) => {
      this.services.set(props.id, { ...props, isDeleted: false });
    });

    seedBundles.forEach((props) => {
      this.bundles.set(props.id, { ...props, isDeleted: false });
    });

    seedStaff.forEach((props) => {
      this.staff.set(props.id, props);
    });

    seedOffers.forEach((props) => {
      this.offers.set(props.id, props);
    });

    this.nextServiceId = seedServices.length + 1;
    this.nextBundleId = seedBundles.length + 1;
    this.nextStaffId = seedStaff.length + 1;
    this.nextOfferId = seedOffers.length + 1;

    console.log('[MockCatalogAdapter] Initialized with seeded data:', {
      services: this.services.size,
      bundles: this.bundles.size,
      staff: this.staff.size,
      offers: this.offers.size,
    });
  }

  // Services - Read
  async getAllServices(): Promise<Service[]> {
    console.log('[MockCatalogAdapter] getAllServices()');
    await this.delay(100);
    return Array.from(this.services.values()).map((props) => new Service(props));
  }

  async getActiveServices(): Promise<Service[]> {
    console.log('[MockCatalogAdapter] getActiveServices()');
    await this.delay(100);
    return Array.from(this.services.values())
      .filter((props) => !props.isDeleted)
      .map((props) => new Service(props));
  }

  async getServiceById(id: string): Promise<Service | null> {
    console.log('[MockCatalogAdapter] getServiceById:', id);
    await this.delay(50);
    const props = this.services.get(id);
    return props ? new Service(props) : null;
  }

  async getServicesBySection(section: SectionType): Promise<Service[]> {
    console.log('[MockCatalogAdapter] getServicesBySection:', section);
    await this.delay(100);
    return Array.from(this.services.values())
      .filter((props) => props.section === section && !props.isDeleted)
      .map((props) => new Service(props));
  }

  // Services - CRUD
  async createService(input: CreateServiceInput): Promise<Service> {
    console.log('[MockCatalogAdapter] createService:', input);
    await this.delay(100);

    const id = `srv-new-${String(this.nextServiceId++).padStart(3, '0')}`;
    const props: ServiceProps = {
      id,
      title: input.nameBn, // Use Bangla name for both
      titleBn: input.nameBn,
      section: input.section,
      priceType: input.priceType,
      price: input.price,
      priceMin: input.priceMin,
      priceMax: input.priceMax,
      variants: input.variants,
      isDeleted: false,
    };

    this.services.set(id, props);
    console.log('[MockCatalogAdapter] Service created:', id);
    return new Service(props);
  }

  async updateService(id: string, input: UpdateServiceInput): Promise<Service> {
    console.log('[MockCatalogAdapter] updateService:', id, input);
    await this.delay(100);

    const existing = this.services.get(id);
    if (!existing) {
      throw new Error(`Service not found: ${id}`);
    }

    const updated: ServiceProps = {
      ...existing,
      titleBn: input.nameBn ?? existing.titleBn,
      title: input.nameBn ?? existing.title,
      section: input.section ?? existing.section,
      priceType: input.priceType ?? existing.priceType,
      price: input.price ?? existing.price,
      priceMin: input.priceMin ?? existing.priceMin,
      priceMax: input.priceMax ?? existing.priceMax,
      variants: input.variants ?? existing.variants,
    };

    this.services.set(id, updated);
    console.log('[MockCatalogAdapter] Service updated:', id);
    return new Service(updated);
  }

  async deleteService(id: string): Promise<void> {
    console.log('[MockCatalogAdapter] deleteService (soft):', id);
    await this.delay(100);

    const existing = this.services.get(id);
    if (!existing) {
      throw new Error(`Service not found: ${id}`);
    }

    this.services.set(id, { ...existing, isDeleted: true });
    console.log('[MockCatalogAdapter] Service soft-deleted:', id);
  }

  // Bundles - Read
  async getAllBundles(): Promise<Bundle[]> {
    console.log('[MockCatalogAdapter] getAllBundles()');
    await this.delay(100);
    return Array.from(this.bundles.values()).map((props) => new Bundle(props));
  }

  async getActiveBundles(): Promise<Bundle[]> {
    console.log('[MockCatalogAdapter] getActiveBundles()');
    await this.delay(100);
    return Array.from(this.bundles.values())
      .filter((props) => !props.isDeleted)
      .map((props) => new Bundle(props));
  }

  async getBundleById(id: string): Promise<Bundle | null> {
    console.log('[MockCatalogAdapter] getBundleById:', id);
    await this.delay(50);
    const props = this.bundles.get(id);
    return props ? new Bundle(props) : null;
  }

  async getValidBundles(): Promise<Bundle[]> {
    console.log('[MockCatalogAdapter] getValidBundles()');
    await this.delay(100);
    return Array.from(this.bundles.values())
      .filter((props) => !props.isDeleted)
      .map((props) => new Bundle(props))
      .filter((b) => b.isCurrentlyValid());
  }

  // Bundles - CRUD
  async createBundle(input: CreateBundleInput): Promise<Bundle> {
    console.log('[MockCatalogAdapter] createBundle:', input);
    await this.delay(100);

    // Calculate original price from included services
    const originalPrice = await this.calculateOriginalPrice(input.includedServiceIds);

    const id = `bnd-${String(this.nextBundleId++).padStart(3, '0')}`;
    const props: BundleProps = {
      id,
      name: input.nameBn,
      nameBn: input.nameBn,
      description: '',
      descriptionBn: '',
      includedServiceIds: input.includedServiceIds,
      priceSchedule: {
        price: input.price,
        originalPrice,
      },
      isDeleted: false,
    };

    this.bundles.set(id, props);
    console.log('[MockCatalogAdapter] Bundle created:', id);
    return new Bundle(props);
  }

  async updateBundle(id: string, input: UpdateBundleInput): Promise<Bundle> {
    console.log('[MockCatalogAdapter] updateBundle:', id, input);
    await this.delay(100);

    const existing = this.bundles.get(id);
    if (!existing) {
      throw new Error(`Bundle not found: ${id}`);
    }

    const includedServiceIds = input.includedServiceIds ?? existing.includedServiceIds;
    const originalPrice = await this.calculateOriginalPrice(includedServiceIds);

    const updated: BundleProps = {
      ...existing,
      nameBn: input.nameBn ?? existing.nameBn,
      name: input.nameBn ?? existing.name,
      includedServiceIds,
      priceSchedule: {
        price: input.price ?? existing.priceSchedule.price,
        originalPrice,
      },
    };

    this.bundles.set(id, updated);
    console.log('[MockCatalogAdapter] Bundle updated:', id);
    return new Bundle(updated);
  }

  async deleteBundle(id: string): Promise<void> {
    console.log('[MockCatalogAdapter] deleteBundle (soft):', id);
    await this.delay(100);

    const existing = this.bundles.get(id);
    if (!existing) {
      throw new Error(`Bundle not found: ${id}`);
    }

    this.bundles.set(id, { ...existing, isDeleted: true });
    console.log('[MockCatalogAdapter] Bundle soft-deleted:', id);
  }

  // Sections
  async getAllSections(): Promise<SectionInfo[]> {
    console.log('[MockCatalogAdapter] getAllSections()');
    await this.delay(50);
    return SECTIONS;
  }

  async getSectionsWithServiceCounts(): Promise<Array<SectionInfo & { serviceCount: number }>> {
    console.log('[MockCatalogAdapter] getSectionsWithServiceCounts()');
    await this.delay(100);

    const activeServices = Array.from(this.services.values()).filter((s) => !s.isDeleted);

    return SECTIONS.map((section) => ({
      ...section,
      serviceCount: activeServices.filter((s) => s.section === section.id).length,
    }));
  }

  // Staff
  async getActiveStaff(): Promise<Staff[]> {
    console.log('[MockCatalogAdapter] getActiveStaff()');
    await this.delay(50);
    return Array.from(this.staff.values())
      .filter((props) => props.isActive)
      .map((props) => new Staff(props));
  }

  async getStaffById(id: string): Promise<Staff | null> {
    console.log('[MockCatalogAdapter] getStaffById:', id);
    await this.delay(50);
    const props = this.staff.get(id);
    return props ? new Staff(props) : null;
  }

  async createStaff(input: CreateStaffInput): Promise<Staff> {
    console.log('[MockCatalogAdapter] createStaff:', input);
    await this.delay(100);

    const id = `staff-${String(this.nextStaffId++).padStart(3, '0')}`;
    const props: StaffProps = {
      id,
      name: input.nameBn,
      nameBn: input.nameBn,
      isActive: true,
    };

    this.staff.set(id, props);
    console.log('[MockCatalogAdapter] Staff created:', id);
    return new Staff(props);
  }

  // Offers
  async getActiveOffers(): Promise<Offer[]> {
    console.log('[MockCatalogAdapter] getActiveOffers()');
    await this.delay(50);
    return Array.from(this.offers.values())
      .filter((props) => props.isActive)
      .map((props) => new Offer(props));
  }

  async getAllOffers(): Promise<Offer[]> {
    console.log('[MockCatalogAdapter] getAllOffers()');
    await this.delay(50);
    return Array.from(this.offers.values()).map((props) => new Offer(props));
  }

  async getOfferById(id: string): Promise<Offer | null> {
    console.log('[MockCatalogAdapter] getOfferById:', id);
    await this.delay(50);
    const props = this.offers.get(id);
    return props ? new Offer(props) : null;
  }

  async createOffer(input: CreateOfferInput): Promise<Offer> {
    console.log('[MockCatalogAdapter] createOffer:', input);
    await this.delay(100);

    const id = `offer-${String(this.nextOfferId++).padStart(3, '0')}`;
    const props: OfferProps = {
      id,
      name: input.nameBn,
      nameBn: input.nameBn,
      type: input.type,
      value: input.value,
      isActive: true,
    };

    this.offers.set(id, props);
    console.log('[MockCatalogAdapter] Offer created:', id);
    return new Offer(props);
  }

  async updateOffer(id: string, input: UpdateOfferInput): Promise<Offer> {
    console.log('[MockCatalogAdapter] updateOffer:', id, input);
    await this.delay(100);

    const existing = this.offers.get(id);
    if (!existing) {
      throw new Error(`Offer not found: ${id}`);
    }

    const updated: OfferProps = {
      ...existing,
      nameBn: input.nameBn ?? existing.nameBn,
      name: input.nameBn ?? existing.name,
      type: input.type ?? existing.type,
      value: input.value ?? existing.value,
      isActive: input.isActive ?? existing.isActive,
    };

    this.offers.set(id, updated);
    console.log('[MockCatalogAdapter] Offer updated:', id);
    return new Offer(updated);
  }

  async deleteOffer(id: string): Promise<void> {
    console.log('[MockCatalogAdapter] deleteOffer:', id);
    await this.delay(100);

    if (!this.offers.has(id)) {
      throw new Error(`Offer not found: ${id}`);
    }

    this.offers.delete(id);
    console.log('[MockCatalogAdapter] Offer deleted:', id);
  }

  // Helpers
  private async calculateOriginalPrice(serviceIds: string[]): Promise<number> {
    let total = 0;
    for (const id of serviceIds) {
      const service = this.services.get(id);
      if (service) {
        // Use display price (fixed price, or lowest variant/range price)
        if (service.priceType === 'fixed' && service.price) {
          total += service.price;
        } else if (service.priceType === 'range' && service.priceMin) {
          total += service.priceMin;
        } else if (service.priceType === 'variant' && service.variants) {
          // Use lowest variant price
          const lowestPrice = Math.min(...service.variants.options.map((o) => o.price));
          total += lowestPrice;
        }
      }
    }
    return total;
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
