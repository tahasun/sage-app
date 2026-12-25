import React from 'react';
import styled from 'styled-components';
import { BundleDTO } from '@application/dto/BundleDTO';
import { t } from '@i18n';
import { theme } from '../../theme';

const PackageCard = styled.button`
  width: 100%;
  background: ${theme.card};
  border: 1px solid ${theme.line};
  border-radius: ${theme.radius};
  padding: 14px 16px;
  margin-bottom: 10px;
  text-align: left;
`;

const PackageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 12px;
`;

const PackageName = styled.div`
  font-size: 16px;
  font-weight: 700;
`;

const PackagePrice = styled.div`
  font-weight: 700;
  white-space: nowrap;
`;

const OriginalPrice = styled.div`
  margin-top: 2px;
  font-size: 13px;
  color: ${theme.muted};
  text-decoration: line-through;
  text-align: right;
`;

const IncludedServices = styled.div`
  margin-top: 6px;
  font-size: 13px;
  color: ${theme.muted};
`;

const EmptyState = styled.div`
  padding: 32px 8px;
  text-align: center;
  color: ${theme.muted};
`;

interface PackageListAdminProps {
  packages: BundleDTO[];
  onSelectPackage: (pkg: BundleDTO) => void;
}

export const PackageListAdmin: React.FC<PackageListAdminProps> = ({
  packages,
  onSelectPackage,
}) => {
  if (packages.length === 0) {
    return <EmptyState>কোনো প্যাকেজ নেই</EmptyState>;
  }

  return (
    <>
      {packages.map((pkg) => (
        <PackageCard key={pkg.id} onClick={() => onSelectPackage(pkg)}>
          <PackageHeader>
            <PackageName>{pkg.nameBn}</PackageName>
            <div>
              <PackagePrice>{pkg.priceFormatted} ✎</PackagePrice>
              {pkg.hasDiscount && <OriginalPrice>{pkg.originalPriceFormatted}</OriginalPrice>}
            </div>
          </PackageHeader>
          <IncludedServices>
            {t.catalog.included}: {pkg.includedServices.map((s) => s.titleBn).join(', ')}
          </IncludedServices>
        </PackageCard>
      ))}
    </>
  );
};
