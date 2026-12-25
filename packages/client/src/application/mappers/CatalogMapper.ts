import { Service } from '@domain/entities/Service';
import { Bundle } from '@domain/entities/Bundle';
import { Staff } from '@domain/entities/Staff';
import { Offer } from '@domain/entities/Offer';
import { Price } from '@domain/value-objects/Price';
import { ServiceDTO } from '../dto/ServiceDTO';
import { BundleDTO } from '../dto/BundleDTO';
import { StaffDTO } from '../dto/StaffDTO';
import { OfferDTO } from '../dto/OfferDTO';

// Helper to format price as Bangla
function formatPriceBangla(amount: number): string {
  const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  const banglaAmount = amount
    .toString()
    .split('')
    .map((d) => banglaDigits[parseInt(d)] || d)
    .join('');
  return `${banglaAmount} ৳`;
}

// Mapper for catalog entities
export class CatalogMapper {
  static toServiceDTO(service: Service): ServiceDTO {
    const priceType = service.getPriceType();
    const displayPrice = service.getDisplayPrice();

    // Base DTO
    const dto: ServiceDTO = {
      id: service.getId(),
      title: service.getTitle(),
      titleBn: service.getTitleBn(),
      section: service.getSection(),
      priceType,
      displayPrice,
      displayPriceFormatted: formatPriceBangla(displayPrice),
      isStartingFrom: priceType !== 'fixed',
      description: service.getDescription(),
      descriptionBn: service.getDescriptionBn(),
    };

    // Add type-specific fields
    if (priceType === 'fixed') {
      const price = service.getPriceAmount();
      dto.price = price;
      dto.priceFormatted = price !== undefined ? formatPriceBangla(price) : undefined;
    } else if (priceType === 'range') {
      const priceMin = service.getPriceMinAmount();
      const priceMax = service.getPriceMaxAmount();
      dto.priceMin = priceMin;
      dto.priceMinFormatted = priceMin !== undefined ? formatPriceBangla(priceMin) : undefined;
      dto.priceMax = priceMax;
      dto.priceMaxFormatted = priceMax !== undefined ? formatPriceBangla(priceMax) : undefined;
    } else if (priceType === 'variant') {
      dto.variants = service.getVariants();
    }

    return dto;
  }

  static toBundleDTO(bundle: Bundle, services: Service[] = []): BundleDTO {
    const includedServiceIds = bundle.getIncludedServiceIds();
    const includedServices = services
      .filter((s) => includedServiceIds.includes(s.getId()))
      .map(CatalogMapper.toServiceDTO);

    return {
      id: bundle.getId(),
      name: bundle.getName(),
      nameBn: bundle.getNameBn(),
      description: bundle.getDescription(),
      descriptionBn: bundle.getDescriptionBn(),
      includedServiceIds,
      includedServices,
      price: bundle.getPriceAmount(),
      priceFormatted: bundle.getCurrentPrice().formatBangla(),
      originalPrice: bundle.getOriginalPriceAmount(),
      originalPriceFormatted: bundle.getOriginalPrice().formatBangla(),
      hasDiscount: bundle.hasDiscount(),
      discountPercentage: bundle.getDiscountPercentage(),
    };
  }

  static toServiceDTOList(services: Service[]): ServiceDTO[] {
    return services.map(CatalogMapper.toServiceDTO);
  }

  static toBundleDTOList(bundles: Bundle[], services: Service[] = []): BundleDTO[] {
    return bundles.map((b) => CatalogMapper.toBundleDTO(b, services));
  }

  static toStaffDTO(staff: Staff): StaffDTO {
    return {
      id: staff.getId(),
      name: staff.getName(),
      nameBn: staff.getNameBn(),
      isActive: staff.getIsActive(),
    };
  }

  static toStaffDTOList(staffList: Staff[]): StaffDTO[] {
    return staffList.map(CatalogMapper.toStaffDTO);
  }

  static toOfferDTO(offer: Offer): OfferDTO {
    return {
      id: offer.getId(),
      name: offer.getName(),
      nameBn: offer.getNameBn(),
      type: offer.getType(),
      value: offer.getValue(),
      isActive: offer.getIsActive(),
      displayLabel: offer.getDisplayLabel(),
    };
  }

  static toOfferDTOList(offers: Offer[]): OfferDTO[] {
    return offers.map(CatalogMapper.toOfferDTO);
  }
}
