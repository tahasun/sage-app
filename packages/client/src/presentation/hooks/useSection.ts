import { useState, useCallback, useMemo } from 'react';
import { SectionType } from '@domain/value-objects/Category';
import { ServiceDTO } from '@application/dto/ServiceDTO';

interface UseSectionResult {
  activeSection: SectionType | null;
  setActiveSection: (section: SectionType | null) => void;
  filteredServices: ServiceDTO[];
}

// Hook for managing section filtering
export const useSection = (services: ServiceDTO[]): UseSectionResult => {
  const [activeSection, setActiveSection] = useState<SectionType | null>(null);

  const filteredServices = useMemo(() => {
    if (!activeSection) {
      return services;
    }
    return services.filter((service) => service.section === activeSection);
  }, [services, activeSection]);

  const handleSetActiveSection = useCallback((section: SectionType | null) => {
    setActiveSection(section);
  }, []);

  return {
    activeSection,
    setActiveSection: handleSetActiveSection,
    filteredServices,
  };
};
