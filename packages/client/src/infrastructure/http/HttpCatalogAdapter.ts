import { ICatalogRepository } from '@domain/ports/ICatalogRepository';
import {
  Service,
  ServiceProps,
  CreateServiceInput,
  UpdateServiceInput,
} from '@domain/entities/Service';
import {
  Bundle,
  BundleProps,
  CreateBundleInput,
  UpdateBundleInput,
} from '@domain/entities/Bundle';
import { Staff, StaffProps, CreateStaffInput } from '@domain/entities/Staff';
import { Offer, OfferProps, CreateOfferInput, UpdateOfferInput } from '@domain/entities/Offer';
import { SectionType, SectionInfo } from '@domain/value-objects/Category';
import { ApiError, apiRequest } from './client';

type BundleApi = Omit<BundleProps, 'priceSchedule'> & {
  priceSchedule: {
    price: number;
    originalPrice: number;
    validFrom?: string;
    validTo?: string;
  };
};

function toBundle(record: BundleApi): Bundle {
  return new Bundle({
    ...record,
    priceSchedule: {
      price: record.priceSchedule.price,
      originalPrice: record.priceSchedule.originalPrice,
      validFrom: record.priceSchedule.validFrom
        ? new Date(record.priceSchedule.validFrom)
        : undefined,
      validTo: record.priceSchedule.validTo ? new Date(record.priceSchedule.validTo) : undefined,
    },
  });
}

export class HttpCatalogAdapter implements ICatalogRepository {
  async getAllServices(): Promise<Service[]> {
    const records = await apiRequest<ServiceProps[]>('/api/services');
    return records.map((props) => new Service(props));
  }

  async getActiveServices(): Promise<Service[]> {
    const records = await apiRequest<ServiceProps[]>('/api/services?active=1');
    return records.map((props) => new Service(props));
  }

  async getServiceById(id: string): Promise<Service | null> {
    try {
      const record = await apiRequest<ServiceProps>(`/api/services/${id}`);
      return new Service(record);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null;
      throw err;
    }
  }

  async getServicesBySection(section: SectionType): Promise<Service[]> {
    const records = await apiRequest<ServiceProps[]>(
      `/api/services?active=1&section=${encodeURIComponent(section)}`
    );
    return records.map((props) => new Service(props));
  }

  async createService(input: CreateServiceInput): Promise<Service> {
    const record = await apiRequest<ServiceProps>('/api/services', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return new Service(record);
  }

  async updateService(id: string, input: UpdateServiceInput): Promise<Service> {
    const record = await apiRequest<ServiceProps>(`/api/services/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
    return new Service(record);
  }

  async deleteService(id: string): Promise<void> {
    await apiRequest(`/api/services/${id}`, { method: 'DELETE' });
  }

  async getAllBundles(): Promise<Bundle[]> {
    const records = await apiRequest<BundleApi[]>('/api/bundles');
    return records.map(toBundle);
  }

  async getActiveBundles(): Promise<Bundle[]> {
    const records = await apiRequest<BundleApi[]>('/api/bundles?active=1');
    return records.map(toBundle);
  }

  async getBundleById(id: string): Promise<Bundle | null> {
    try {
      const record = await apiRequest<BundleApi>(`/api/bundles/${id}`);
      return toBundle(record);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null;
      throw err;
    }
  }

  async getValidBundles(): Promise<Bundle[]> {
    const records = await apiRequest<BundleApi[]>('/api/bundles?valid=1');
    return records.map(toBundle);
  }

  async createBundle(input: CreateBundleInput): Promise<Bundle> {
    const record = await apiRequest<BundleApi>('/api/bundles', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return toBundle(record);
  }

  async updateBundle(id: string, input: UpdateBundleInput): Promise<Bundle> {
    const record = await apiRequest<BundleApi>(`/api/bundles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
    return toBundle(record);
  }

  async deleteBundle(id: string): Promise<void> {
    await apiRequest(`/api/bundles/${id}`, { method: 'DELETE' });
  }

  async getAllSections(): Promise<SectionInfo[]> {
    return apiRequest<SectionInfo[]>('/api/sections');
  }

  async getSectionsWithServiceCounts(): Promise<Array<SectionInfo & { serviceCount: number }>> {
    return apiRequest('/api/sections?counts=1');
  }

  async getActiveStaff(): Promise<Staff[]> {
    const records = await apiRequest<StaffProps[]>('/api/staff?active=1');
    return records.map((props) => new Staff(props));
  }

  async getStaffById(id: string): Promise<Staff | null> {
    try {
      const record = await apiRequest<StaffProps>(`/api/staff/${id}`);
      return new Staff(record);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null;
      throw err;
    }
  }

  async createStaff(input: CreateStaffInput): Promise<Staff> {
    const record = await apiRequest<StaffProps>('/api/staff', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return new Staff(record);
  }

  async getActiveOffers(): Promise<Offer[]> {
    const records = await apiRequest<OfferProps[]>('/api/offers?active=1');
    return records.map((props) => new Offer(props));
  }

  async getAllOffers(): Promise<Offer[]> {
    const records = await apiRequest<OfferProps[]>('/api/offers');
    return records.map((props) => new Offer(props));
  }

  async getOfferById(id: string): Promise<Offer | null> {
    try {
      const record = await apiRequest<OfferProps>(`/api/offers/${id}`);
      return new Offer(record);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null;
      throw err;
    }
  }

  async createOffer(input: CreateOfferInput): Promise<Offer> {
    const record = await apiRequest<OfferProps>('/api/offers', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    return new Offer(record);
  }

  async updateOffer(id: string, input: UpdateOfferInput): Promise<Offer> {
    const record = await apiRequest<OfferProps>(`/api/offers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
    return new Offer(record);
  }

  async deleteOffer(id: string): Promise<void> {
    await apiRequest(`/api/offers/${id}`, { method: 'DELETE' });
  }
}
