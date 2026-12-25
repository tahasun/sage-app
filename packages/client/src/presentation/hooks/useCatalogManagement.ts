import { useState, useEffect, useCallback } from 'react';
import { useDI } from '../contexts/DIContext';
import { ServiceDTO } from '@application/dto/ServiceDTO';
import { BundleDTO } from '@application/dto/BundleDTO';
import { OfferDTO } from '@application/dto/OfferDTO';
import { SectionInfo } from '@domain/value-objects/Category';
import { CreateServiceInput, UpdateServiceInput } from '@domain/entities/Service';
import { CreateBundleInput, UpdateBundleInput } from '@domain/entities/Bundle';
import { CreateOfferInput, UpdateOfferInput } from '@domain/entities/Offer';
import { CatalogMapper } from '@application/mappers/CatalogMapper';

interface UseCatalogManagementResult {
  // Data
  services: ServiceDTO[];
  bundles: BundleDTO[];
  offers: OfferDTO[];
  sections: SectionInfo[];
  loading: boolean;
  error: string | null;

  // Service CRUD
  createService: (input: CreateServiceInput) => Promise<ServiceDTO>;
  updateService: (id: string, input: UpdateServiceInput) => Promise<ServiceDTO>;
  deleteService: (id: string) => Promise<void>;

  // Bundle CRUD
  createBundle: (input: CreateBundleInput) => Promise<BundleDTO>;
  updateBundle: (id: string, input: UpdateBundleInput) => Promise<BundleDTO>;
  deleteBundle: (id: string) => Promise<void>;

  // Offer CRUD
  createOffer: (input: CreateOfferInput) => Promise<OfferDTO>;
  updateOffer: (id: string, input: UpdateOfferInput) => Promise<OfferDTO>;
  deleteOffer: (id: string) => Promise<void>;

  // Refetch
  refetch: () => Promise<void>;
}

export const useCatalogManagement = (): UseCatalogManagementResult => {
  const di = useDI();
  const [services, setServices] = useState<ServiceDTO[]>([]);
  const [bundles, setBundles] = useState<BundleDTO[]>([]);
  const [offers, setOffers] = useState<OfferDTO[]>([]);
  const [sections, setSections] = useState<SectionInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCatalog = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const repo = di.getCatalogRepository();
      const [activeServices, activeBundles, allOffers, allSections] = await Promise.all([
        repo.getActiveServices(),
        repo.getActiveBundles(),
        repo.getAllOffers(),
        repo.getAllSections(),
      ]);

      setServices(activeServices.map(CatalogMapper.toServiceDTO));
      setBundles(activeBundles.map((b) => CatalogMapper.toBundleDTO(b, activeServices)));
      setOffers(allOffers.map(CatalogMapper.toOfferDTO));
      setSections(allSections);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch catalog');
      console.error('[useCatalogManagement] Error:', err);
    } finally {
      setLoading(false);
    }
  }, [di]);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  // Service CRUD
  const createService = useCallback(
    async (input: CreateServiceInput): Promise<ServiceDTO> => {
      const repo = di.getCatalogRepository();
      const service = await repo.createService(input);
      await fetchCatalog();
      return CatalogMapper.toServiceDTO(service);
    },
    [di, fetchCatalog]
  );

  const updateService = useCallback(
    async (id: string, input: UpdateServiceInput): Promise<ServiceDTO> => {
      const repo = di.getCatalogRepository();
      const service = await repo.updateService(id, input);
      await fetchCatalog();
      return CatalogMapper.toServiceDTO(service);
    },
    [di, fetchCatalog]
  );

  const deleteService = useCallback(
    async (id: string): Promise<void> => {
      const repo = di.getCatalogRepository();
      await repo.deleteService(id);
      await fetchCatalog();
    },
    [di, fetchCatalog]
  );

  // Bundle CRUD
  const createBundle = useCallback(
    async (input: CreateBundleInput): Promise<BundleDTO> => {
      const repo = di.getCatalogRepository();
      const bundle = await repo.createBundle(input);
      const activeServices = await repo.getActiveServices();
      await fetchCatalog();
      return CatalogMapper.toBundleDTO(bundle, activeServices);
    },
    [di, fetchCatalog]
  );

  const updateBundle = useCallback(
    async (id: string, input: UpdateBundleInput): Promise<BundleDTO> => {
      const repo = di.getCatalogRepository();
      const bundle = await repo.updateBundle(id, input);
      const activeServices = await repo.getActiveServices();
      await fetchCatalog();
      return CatalogMapper.toBundleDTO(bundle, activeServices);
    },
    [di, fetchCatalog]
  );

  const deleteBundle = useCallback(
    async (id: string): Promise<void> => {
      const repo = di.getCatalogRepository();
      await repo.deleteBundle(id);
      await fetchCatalog();
    },
    [di, fetchCatalog]
  );

  // Offer CRUD
  const createOffer = useCallback(
    async (input: CreateOfferInput): Promise<OfferDTO> => {
      const repo = di.getCatalogRepository();
      const offer = await repo.createOffer(input);
      await fetchCatalog();
      return CatalogMapper.toOfferDTO(offer);
    },
    [di, fetchCatalog]
  );

  const updateOffer = useCallback(
    async (id: string, input: UpdateOfferInput): Promise<OfferDTO> => {
      const repo = di.getCatalogRepository();
      const offer = await repo.updateOffer(id, input);
      await fetchCatalog();
      return CatalogMapper.toOfferDTO(offer);
    },
    [di, fetchCatalog]
  );

  const deleteOffer = useCallback(
    async (id: string): Promise<void> => {
      const repo = di.getCatalogRepository();
      await repo.deleteOffer(id);
      await fetchCatalog();
    },
    [di, fetchCatalog]
  );

  return {
    services,
    bundles,
    offers,
    sections,
    loading,
    error,
    createService,
    updateService,
    deleteService,
    createBundle,
    updateBundle,
    deleteBundle,
    createOffer,
    updateOffer,
    deleteOffer,
    refetch: fetchCatalog,
  };
};
