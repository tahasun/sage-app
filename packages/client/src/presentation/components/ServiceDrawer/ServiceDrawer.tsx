import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { ServiceDTO } from '@application/dto/ServiceDTO';
import { SectionType, SectionInfo } from '@domain/value-objects/Category';
import { PriceType } from '@domain/entities/Service';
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

const Select = styled.select`
  width: 100%;
  min-height: 52px;
  padding: 0 16px;
  font-size: 16px;
  border: 1px solid ${theme.line};
  border-radius: ${theme.radius};
  background: ${theme.card};
  outline: none;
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

interface ServiceDrawerProps {
  service: ServiceDTO | null;
  sections: SectionInfo[];
  onSave: (data: { nameBn: string; section: SectionType; priceType: PriceType; price?: number }) => void;
  onDelete?: () => void;
  onCancel: () => void;
}

export const ServiceDrawer: React.FC<ServiceDrawerProps> = ({
  service,
  sections,
  onSave,
  onDelete,
  onCancel,
}) => {
  const [nameBn, setNameBn] = useState('');
  const [section, setSection] = useState<SectionType>('facials');
  const [price, setPrice] = useState('');

  const isEditMode = service !== null;

  useEffect(() => {
    if (service) {
      setNameBn(service.titleBn);
      setSection(service.section);
      setPrice(String(service.displayPrice));
    } else {
      setNameBn('');
      setSection(sections[0]?.id || 'facials');
      setPrice('');
    }
  }, [service, sections]);

  const handleSubmit = () => {
    const priceNum = parseInt(price, 10);
    if (!nameBn.trim() || isNaN(priceNum) || priceNum <= 0) {
      return;
    }
    onSave({
      nameBn: nameBn.trim(),
      section,
      priceType: 'fixed',
      price: priceNum,
    });
  };

  const isValid = nameBn.trim() && price && parseInt(price, 10) > 0;

  return (
    <Container>
      <Header type="button" onClick={onCancel}>
        ‹ {isEditMode ? t.catalog.editService : t.catalog.newService.replace('+ ', '')}
      </Header>

      <FormGroup>
        <Label>{t.catalog.serviceName}</Label>
        <Input
          type="text"
          value={nameBn}
          onChange={(e) => setNameBn(e.target.value)}
          placeholder="হেয়ার কাট"
        />
      </FormGroup>

      <FormGroup>
        <Label>{t.catalog.serviceSection}</Label>
        <Select value={section} onChange={(e) => setSection(e.target.value as SectionType)}>
          {sections.map((sec) => (
            <option key={sec.id} value={sec.id}>
              {sec.nameBn}
            </option>
          ))}
        </Select>
      </FormGroup>

      <FormGroup>
        <Label>{t.catalog.servicePrice}</Label>
        <Input
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="৫০০"
          min="0"
        />
      </FormGroup>

      <Note>{t.catalog.servicePriceNote}</Note>

      {isEditMode && onDelete && (
        <>
          <DeleteButton type="button" onClick={onDelete}>
            সেবা মুছুন
          </DeleteButton>
          <Note>{t.catalog.deleteServiceNote}</Note>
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
