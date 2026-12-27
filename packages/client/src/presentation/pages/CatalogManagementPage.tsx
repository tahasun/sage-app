import React, { useCallback, useMemo, useState } from 'react';
import styled from 'styled-components';
import { t } from '@i18n';
import { useCatalogManagement } from '../hooks/useCatalogManagement';
import { ServiceDTO } from '@application/dto/ServiceDTO';
import { BundleDTO } from '@application/dto/BundleDTO';
import { CategoryType, CATEGORY_SECTIONS, SectionType } from '@domain/value-objects/Category';
import { PriceType } from '@domain/entities/Service';
import { ServiceList } from '../components/ServiceList';
import { PackageListAdmin } from '../components/PackageListAdmin';
import { ServiceDrawer } from '../components/ServiceDrawer';
import { PackageDrawer } from '../components/PackageDrawer';
import { CategoryTabs } from '../components/CategoryTabs';
import { theme } from '../theme';
import { ErrorBanner } from '../components/ErrorBanner/ErrorBanner';
import { toUserError } from '../errors';

type TabType = 'packages' | 'services';

const Page = styled.div`
  padding: 24px 16px calc(160px + env(safe-area-inset-bottom));
`;

const Title = styled.h1`
  margin: 0 0 16px;
  font-size: 28px;
  font-weight: 800;
`;

const Tabs = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 12px;
`;

const Tab = styled.button<{ $active: boolean }>`
  min-height: 44px;
  border-radius: 12px;
  border: 1px solid ${(p) => (p.$active ? theme.dark : theme.line)};
  background: ${(p) => (p.$active ? theme.dark : theme.card)};
  color: ${(p) => (p.$active ? '#fff' : theme.ink)};
  font-weight: 600;
`;

const AddButton = styled.button`
  position: fixed;
  left: 50%;
  bottom: calc(${theme.navHeight} + 8px);
  transform: translateX(-50%);
  width: min(calc(100% - 24px), calc(${theme.phone} - 24px));
  min-height: 52px;
  border: none;
  border-radius: 14px;
  background: ${theme.sage};
  color: #fff;
  font-size: 16px;
  font-weight: 700;
  z-index: 35;
`;

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  height: 100dvh;
  background: ${theme.bg};
  z-index: 50;
  display: flex;
  justify-content: center;
  overflow: hidden;
`;

const Sheet = styled.div`
  width: min(100%, ${theme.phone});
  height: 100%;
  box-sizing: border-box;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
`;

const Loading = styled.div`
  padding: 48px 16px;
  text-align: center;
  color: ${theme.muted};
`;

const CATEGORIES: CategoryType[] = ['hair', 'skin', 'nail', 'makeup'];

export const CatalogManagementPage: React.FC = () => {
  const {
    services,
    bundles,
    sections,
    loading,
    error,
    createService,
    updateService,
    deleteService,
    createBundle,
    updateBundle,
    deleteBundle,
  } = useCatalogManagement();

  const [activeTab, setActiveTab] = useState<TabType>('services');
  const [selectedCategory, setSelectedCategory] = useState<CategoryType | 'all'>('all');
  const [selectedService, setSelectedService] = useState<ServiceDTO | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<BundleDTO | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const filteredServices = useMemo(() => {
    if (selectedCategory === 'all') return services;
    const allowed = CATEGORY_SECTIONS[selectedCategory];
    return services.filter((service) => allowed.includes(service.section));
  }, [services, selectedCategory]);

  const closeDrawer = useCallback(() => {
    setSelectedService(null);
    setSelectedPackage(null);
    setIsCreating(false);
    setActionError(null);
  }, []);

  const showDrawer = isCreating || selectedService !== null || selectedPackage !== null;

  if (loading) return <Loading>লোড হচ্ছে...</Loading>;

  return (
    <Page>
      <Title>{t.catalog.title}</Title>
      <ErrorBanner message={actionError || (error ? t.errors.catalogLoadFailed : null)} />
      <Tabs>
        <Tab $active={activeTab === 'services'} onClick={() => { setActiveTab('services'); closeDrawer(); }}>
          {t.catalog.services}
        </Tab>
        <Tab $active={activeTab === 'packages'} onClick={() => { setActiveTab('packages'); closeDrawer(); }}>
          {t.catalog.packages}
        </Tab>
      </Tabs>

      {activeTab === 'services' && (
        <>
          <CategoryTabs
            categories={CATEGORIES}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            showAll
          />
          <ServiceList services={filteredServices} onSelectService={setSelectedService} />
        </>
      )}

      {activeTab === 'packages' && (
        <PackageListAdmin packages={bundles} onSelectPackage={setSelectedPackage} />
      )}

      {!showDrawer && (
        <AddButton
          onClick={() => {
            setIsCreating(true);
            setSelectedService(null);
            setSelectedPackage(null);
          }}
        >
          {activeTab === 'services' ? t.catalog.newService : t.catalog.newPackage}
        </AddButton>
      )}

      {showDrawer && (
        <Overlay>
          <Sheet>
            <div style={{ padding: '16px 16px 0' }}>
              <ErrorBanner message={actionError} />
            </div>
            {activeTab === 'services' && (
              <ServiceDrawer
                service={selectedService}
                sections={sections}
                onSave={async (data: { nameBn: string; section: SectionType; priceType: PriceType; price?: number }) => {
                  try {
                    setActionError(null);
                    if (selectedService) await updateService(selectedService.id, data);
                    else await createService(data);
                    closeDrawer();
                  } catch (err) {
                    setActionError(toUserError(err, t.errors.catalogSaveFailed));
                  }
                }}
                onDelete={
                  selectedService
                    ? async () => {
                        try {
                          setActionError(null);
                          await deleteService(selectedService.id);
                          closeDrawer();
                        } catch (err) {
                          setActionError(toUserError(err, t.errors.catalogDeleteFailed));
                        }
                      }
                    : undefined
                }
                onCancel={closeDrawer}
              />
            )}
            {activeTab === 'packages' && (
              <PackageDrawer
                pkg={selectedPackage}
                allServices={services}
                onSave={async (data) => {
                  try {
                    setActionError(null);
                    if (selectedPackage) await updateBundle(selectedPackage.id, data);
                    else await createBundle(data);
                    closeDrawer();
                  } catch (err) {
                    setActionError(toUserError(err, t.errors.catalogSaveFailed));
                  }
                }}
                onDelete={
                  selectedPackage
                    ? async () => {
                        try {
                          setActionError(null);
                          await deleteBundle(selectedPackage.id);
                          closeDrawer();
                        } catch (err) {
                          setActionError(toUserError(err, t.errors.catalogDeleteFailed));
                        }
                      }
                    : undefined
                }
                onCancel={closeDrawer}
              />
            )}
          </Sheet>
        </Overlay>
      )}
    </Page>
  );
};
