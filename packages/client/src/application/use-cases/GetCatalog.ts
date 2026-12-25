import { ICatalogRepository } from '@domain/ports/ICatalogRepository';
import { SectionType, SectionInfo } from '@domain/value-objects/Category';
import { ServiceDTO } from '../dto/ServiceDTO';
import { BundleDTO } from '../dto/BundleDTO';
import { StaffDTO } from '../dto/StaffDTO';
import { OfferDTO } from '../dto/OfferDTO';
import { CatalogMapper } from '../mappers/CatalogMapper';

export interface SectionWithCount extends SectionInfo {
  serviceCount: number;
}

export interface CatalogResult {
  services: ServiceDTO[];
  bundles: BundleDTO[];
  sections: SectionWithCount[];
  staff: StaffDTO[];
  offers: OfferDTO[];
}

// Use case: Get catalog data (services and bundles)
export class GetCatalogUseCase {
  constructor(private catalogRepository: ICatalogRepository) {}

  async execute(): Promise<CatalogResult> {
    console.log('[UseCase] GetCatalog executing...');

    const [services, bundles, sections, staff, offers] = await Promise.all([
      this.catalogRepository.getActiveServices(),
      this.catalogRepository.getValidBundles(),
      this.catalogRepository.getSectionsWithServiceCounts(),
      this.catalogRepository.getActiveStaff(),
      this.catalogRepository.getActiveOffers(),
    ]);

    console.log('[UseCase] GetCatalog completed:', {
      servicesCount: services.length,
      bundlesCount: bundles.length,
      sectionsCount: sections.length,
      staffCount: staff.length,
      offersCount: offers.length,
    });

    return {
      services: CatalogMapper.toServiceDTOList(services),
      bundles: CatalogMapper.toBundleDTOList(bundles, services),
      sections,
      staff: CatalogMapper.toStaffDTOList(staff),
      offers: CatalogMapper.toOfferDTOList(offers),
    };
  }

  async getServicesBySection(section: SectionType): Promise<ServiceDTO[]> {
    console.log('[UseCase] GetServicesBySection:', section);

    const services = await this.catalogRepository.getServicesBySection(section);
    return CatalogMapper.toServiceDTOList(services);
  }
}
