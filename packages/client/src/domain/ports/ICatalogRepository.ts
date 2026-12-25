import { Service, CreateServiceInput, UpdateServiceInput } from '../entities/Service';
import { Bundle, CreateBundleInput, UpdateBundleInput } from '../entities/Bundle';
import { Staff, CreateStaffInput } from '../entities/Staff';
import { Offer, CreateOfferInput, UpdateOfferInput } from '../entities/Offer';
import { SectionType, SectionInfo } from '../value-objects/Category';

// Port: Interface for catalog data access
export interface ICatalogRepository {
  // Services - Read
  getAllServices(): Promise<Service[]>;
  getActiveServices(): Promise<Service[]>; // Excludes soft-deleted
  getServiceById(id: string): Promise<Service | null>;
  getServicesBySection(section: SectionType): Promise<Service[]>;

  // Services - CRUD
  createService(input: CreateServiceInput): Promise<Service>;
  updateService(id: string, input: UpdateServiceInput): Promise<Service>;
  deleteService(id: string): Promise<void>; // Soft delete

  // Bundles - Read
  getAllBundles(): Promise<Bundle[]>;
  getActiveBundles(): Promise<Bundle[]>; // Excludes soft-deleted
  getBundleById(id: string): Promise<Bundle | null>;
  getValidBundles(): Promise<Bundle[]>; // Only currently valid bundles

  // Bundles - CRUD
  createBundle(input: CreateBundleInput): Promise<Bundle>;
  updateBundle(id: string, input: UpdateBundleInput): Promise<Bundle>;
  deleteBundle(id: string): Promise<void>; // Soft delete

  // Sections
  getAllSections(): Promise<SectionInfo[]>;
  getSectionsWithServiceCounts(): Promise<Array<SectionInfo & { serviceCount: number }>>;

  // Staff
  getActiveStaff(): Promise<Staff[]>;
  getStaffById(id: string): Promise<Staff | null>;
  createStaff(input: CreateStaffInput): Promise<Staff>;

  // Offers/Discounts
  getActiveOffers(): Promise<Offer[]>;
  getAllOffers(): Promise<Offer[]>;
  getOfferById(id: string): Promise<Offer | null>;
  createOffer(input: CreateOfferInput): Promise<Offer>;
  updateOffer(id: string, input: UpdateOfferInput): Promise<Offer>;
  deleteOffer(id: string): Promise<void>;
}
