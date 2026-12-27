import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { OfferDTO } from '@application/dto/OfferDTO';
import { OfferType } from '@domain/entities/Offer';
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

const TypeToggle = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
`;

const TypeButton = styled.button<{ $active: boolean }>`
  min-height: 48px;
  font-size: 15px;
  font-weight: 600;
  border: 1px solid ${(props) => (props.$active ? theme.dark : theme.line)};
  border-radius: 12px;
  background-color: ${(props) => (props.$active ? theme.dark : theme.card)};
  color: ${(props) => (props.$active ? '#fff' : theme.ink)};
`;

const ActiveRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 52px;
  padding: 0 16px;
  background: ${theme.card};
  border: 1px solid ${theme.line};
  border-radius: ${theme.radius};
  margin-bottom: 12px;
`;

const ToggleSwitch = styled.button<{ $active: boolean }>`
  width: 48px;
  height: 28px;
  border-radius: 14px;
  border: none;
  position: relative;
  background-color: ${(props) => (props.$active ? theme.sage : '#ccc')};

  &::after {
    content: '';
    position: absolute;
    top: 3px;
    left: ${(props) => (props.$active ? '23px' : '3px')};
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background-color: white;
  }
`;

const Note = styled.p`
  font-size: 13px;
  color: ${theme.muted};
  margin: 0 0 20px;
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

interface OfferDrawerProps {
  offer: OfferDTO | null;
  onSave: (data: { nameBn: string; type: OfferType; value: number; isActive: boolean }) => void;
  onDelete?: () => void;
  onCancel: () => void;
}

export const OfferDrawer: React.FC<OfferDrawerProps> = ({
  offer,
  onSave,
  onDelete,
  onCancel,
}) => {
  const [nameBn, setNameBn] = useState('');
  const [type, setType] = useState<OfferType>('percentage');
  const [value, setValue] = useState('');
  const [isActive, setIsActive] = useState(true);

  const isEditMode = offer !== null;

  useEffect(() => {
    if (offer) {
      setNameBn(offer.nameBn);
      setType(offer.type);
      setValue(String(offer.value));
      setIsActive(offer.isActive);
    } else {
      setNameBn('');
      setType('percentage');
      setValue('');
      setIsActive(true);
    }
  }, [offer]);

  const handleSubmit = () => {
    const valueNum = parseInt(value, 10);
    if (!nameBn.trim() || isNaN(valueNum) || valueNum <= 0) {
      return;
    }
    const finalValue = type === 'percentage' ? Math.min(valueNum, 100) : valueNum;
    onSave({
      nameBn: nameBn.trim(),
      type,
      value: finalValue,
      isActive,
    });
  };

  const isValid = nameBn.trim() && value && parseInt(value, 10) > 0;

  return (
    <Container>
      <Header type="button" onClick={onCancel}>
        ‹ {isEditMode ? t.catalog.editOffer : t.catalog.newOffer.replace('+ ', '')}
      </Header>

      <FormGroup>
        <Label>{t.catalog.offerCode}</Label>
        <Input
          type="text"
          value={nameBn}
          onChange={(e) => setNameBn(e.target.value)}
          placeholder="EID2026"
        />
      </FormGroup>

      <FormGroup>
        <Label>{t.catalog.discountType}</Label>
        <TypeToggle>
          <TypeButton type="button" $active={type === 'percentage'} onClick={() => setType('percentage')}>
            {t.catalog.percentage}
          </TypeButton>
          <TypeButton type="button" $active={type === 'flat'} onClick={() => setType('flat')}>
            {t.catalog.fixedAmount}
          </TypeButton>
        </TypeToggle>
      </FormGroup>

      <FormGroup>
        <Label>{t.catalog.amount}</Label>
        <Input
          type="number"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={type === 'percentage' ? '১৫ %' : '৫০০'}
          min="0"
          max={type === 'percentage' ? '100' : undefined}
        />
      </FormGroup>

      <ActiveRow>
        <span>{t.catalog.active}</span>
        <ToggleSwitch type="button" $active={isActive} onClick={() => setIsActive(!isActive)} />
      </ActiveRow>

      <Note>{t.catalog.offerActiveNote}</Note>

      {isEditMode && onDelete && (
        <DeleteButton type="button" onClick={onDelete}>
          অফার মুছুন
        </DeleteButton>
      )}

      <Footer>
        <SaveButton type="button" onClick={handleSubmit} disabled={!isValid}>
          {t.catalog.save}
        </SaveButton>
      </Footer>
    </Container>
  );
};
