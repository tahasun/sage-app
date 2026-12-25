import { useState, useEffect, useCallback } from 'react';
import { useDI } from '../contexts/DIContext';
import { ServiceDTO } from '@application/dto/ServiceDTO';
import { BundleDTO } from '@application/dto/BundleDTO';
import { StaffDTO } from '@application/dto/StaffDTO';
import { OfferDTO } from '@application/dto/OfferDTO';
import { SectionWithCount } from '@application/use-cases/GetCatalog';

interface UseCatalogResult {
  services: ServiceDTO[];
  bundles: BundleDTO[];
  sections: SectionWithCount[];
  staff: StaffDTO[];
  offers: OfferDTO[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  createStaff: (nameBn: string) => Promise<StaffDTO>;
}

// Hook for fetching catalog data (services, bundles, staff, and offers)
export const useCatalog = (): UseCatalogResult => {
  const di = useDI();
  const [services, setServices] = useState<ServiceDTO[]>([]);
  const [bundles, setBundles] = useState<BundleDTO[]>([]);
  const [sections, setSections] = useState<SectionWithCount[]>([]);
  const [staff, setStaff] = useState<StaffDTO[]>([]);
  const [offers, setOffers] = useState<OfferDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCatalog = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const useCase = di.getGetCatalogUseCase();
      const result = await useCase.execute();

      setServices(result.services);
      setBundles(result.bundles);
      setSections(result.sections);
      setStaff(result.staff);
      setOffers(result.offers);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch catalog');
      console.error('[useCatalog] Error:', err);
    } finally {
      setLoading(false);
    }
  }, [di]);

  const createStaff = useCallback(async (nameBn: string): Promise<StaffDTO> => {
    const catalogRepo = di.getCatalogRepository();
    const newStaff = await catalogRepo.createStaff({ nameBn });
    const staffDTO: StaffDTO = {
      id: newStaff.getId(),
      name: newStaff.getName(),
      nameBn: newStaff.getNameBn(),
      isActive: newStaff.getIsActive(),
    };
    setStaff((prev) => [...prev, staffDTO]);
    return staffDTO;
  }, [di]);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  return {
    services,
    bundles,
    sections,
    staff,
    offers,
    loading,
    error,
    refetch: fetchCatalog,
    createStaff,
  };
};
