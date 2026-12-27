import React, { useState, useEffect, useMemo } from 'react';
import styled from 'styled-components';
import { BundleDTO } from '@application/dto/BundleDTO';
import { ServiceDTO } from '@application/dto/ServiceDTO';
import { ServiceSearch } from '../ServiceSearch';
import { Price } from '@domain/value-objects/Price';
import { t } from '@i18n';
import { theme } from '../../theme';

const Container = styled.div`
  min-height: 100%;
  box-sizing: border-box;
  padding: 24px 16px calc(120px + env(safe-area-inset-bottom));
`;

const Header = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  background: none;
  border: none;
  padding: 0;
  margin: 0 0 20px;
  font-size: 28px;
  font-weight: 800;
  color: ${theme.ink};
`;

const FormGroup = styled.div`
  margin-bottom: 18px;
`;

const Label = styled.label`
  display: block;
  font-size: 14px;
  color: ${theme.muted};
  margin-bottom: 8px;
`;

const Input = styled.input`
  width: 100%;
  min-height: 52px;
  padding: 0 16px;
  font-size: 16px;
  border: 1px solid ${theme.line};
  border-radius: ${theme.radius};
  background: ${theme.card};
  outline: none;

  &:focus {
    border-color: ${theme.sage};
  }
`;

const ChipGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 10px;
`;

const Chip = styled.div`
  min-height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 8px 12px;
  background: ${theme.card};
  border: 1px solid ${theme.line};
  border-radius: ${theme.radius};
  font-size: 14px;
  font-weight: 600;
`;

const RemoveButton = styled.button`
  background: none;
  border: none;
  color: ${theme.muted};
  padding: 0;
  font-size: 16px;
  line-height: 1;
`;

const OriginalPriceRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: 52px;
  padding: 0 16px;
  background: ${theme.card};
  border: 1px solid ${theme.line};
  border-radius: ${theme.radius};
  margin-bottom: 18px;
`;

const Note = styled.p`
  font-size: 13px;
  color: ${theme.muted};
  margin: 8px 0 20px;
  line-height: 1.5;
`;

const DeleteButton = styled.button`
  display: block;
  width: 100%;
  background: none;
  border: none;
  color: ${theme.danger};
  font-size: 16px;
  font-weight: 700;
  padding: 8px 0 16px;
`;

const Footer = styled.div`
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  width: min(100%, ${theme.phone});
  margin: 0 auto;
  box-sizing: border-box;
  padding: 12px 16px calc(16px + env(safe-area-inset-bottom));
  background: ${theme.bg};
`;

const SaveButton = styled.button`
  width: 100%;
  min-height: 52px;
  border: none;
  border-radius: 14px;
  background: ${theme.sage};
  color: #fff;
  font-size: 16px;
  font-weight: 700;

  &:disabled {
    background: #ddd9cc;
    color: #8a877c;
  }
`;

interface PackageDrawerProps {
  pkg: BundleDTO | null;
  allServices: ServiceDTO[];
  onSave: (data: { nameBn: string; includedServiceIds: string[]; price: number }) => void;
  onDelete?: () => void;
  onCancel: () => void;
}

export const PackageDrawer: React.FC<PackageDrawerProps> = ({
  pkg,
  allServices,
  onSave,
  onDelete,
  onCancel,
}) => {
  const [nameBn, setNameBn] = useState('');
  const [selectedServices, setSelectedServices] = useState<ServiceDTO[]>([]);
  const [price, setPrice] = useState('');

  const isEditMode = pkg !== null;

  useEffect(() => {
    if (pkg) {
      setNameBn(pkg.nameBn);
      setSelectedServices(pkg.includedServices);
      setPrice(String(pkg.price));
    } else {
      setNameBn('');
      setSelectedServices([]);
      setPrice('');
    }
  }, [pkg]);

  const originalPrice = useMemo(() => {
    return selectedServices.reduce((sum, s) => sum + s.displayPrice, 0);
  }, [selectedServices]);

  const originalPriceFormatted = useMemo(() => {
    return new Price(originalPrice).formatBangla();
  }, [originalPrice]);

  const handleAddService = (service: ServiceDTO) => {
    setSelectedServices((prev) => [...prev, service]);
  };

  const handleRemoveService = (serviceId: string) => {
    setSelectedServices((prev) => prev.filter((s) => s.id !== serviceId));
  };

  const handleSubmit = () => {
    const priceNum = parseInt(price, 10);
    if (!nameBn.trim() || selectedServices.length === 0 || isNaN(priceNum) || priceNum <= 0) {
      return;
    }
    onSave({
      nameBn: nameBn.trim(),
      includedServiceIds: selectedServices.map((s) => s.id),
      price: priceNum,
    });
  };

  const isValid = nameBn.trim() && selectedServices.length > 0 && price && parseInt(price, 10) > 0;
  const excludeIds = selectedServices.map((s) => s.id);

  return (
    <Container>
      <Header type="button" onClick={onCancel}>
        ‹ {isEditMode ? t.catalog.editPackage : t.catalog.newPackage.replace('+ ', '')}
      </Header>

      <FormGroup>
        <Label>{t.catalog.packageName}</Label>
        <Input
          type="text"
          value={nameBn}
          onChange={(e) => setNameBn(e.target.value)}
          placeholder="কাট + কালার বান্ডেল"
        />
      </FormGroup>

      <FormGroup>
        <Label>{t.catalog.includedServices}</Label>
        {selectedServices.length > 0 && (
          <ChipGrid>
            {selectedServices.map((service) => (
              <Chip key={service.id}>
                {service.titleBn}
                <RemoveButton type="button" onClick={() => handleRemoveService(service.id)}>
                  ×
                </RemoveButton>
              </Chip>
            ))}
          </ChipGrid>
        )}
        <ServiceSearch
          services={allServices}
          excludeIds={excludeIds}
          onSelect={handleAddService}
          placeholder={t.catalog.addService}
        />
      </FormGroup>

      {selectedServices.length > 0 && (
        <OriginalPriceRow>
          <span>{t.catalog.originalPriceSum}</span>
          <strong>{originalPriceFormatted}</strong>
        </OriginalPriceRow>
      )}

      <FormGroup>
        <Label>{t.catalog.packagePrice}</Label>
        <Input
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="২০০০"
          min="0"
        />
      </FormGroup>

      <Note>{t.catalog.packagePriceNote}</Note>

      {isEditMode && onDelete && (
        <>
          <DeleteButton type="button" onClick={onDelete}>
            প্যাকেজ মুছুন
          </DeleteButton>
          <Note>{t.catalog.deletePackageNote}</Note>
        </>
      )}

      <Footer>
        <SaveButton type="button" onClick={handleSubmit} disabled={!isValid}>
          {t.catalog.save}
        </SaveButton>
      </Footer>
    </Container>
  );
};
