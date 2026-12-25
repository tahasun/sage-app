import React from 'react';
import styled from 'styled-components';
import { BundleDTO } from '@application/dto/BundleDTO';
import { theme } from '../../theme';

interface BundleCardProps {
  bundle: BundleDTO;
  isSelected: boolean;
  onSelect: () => void;
}

const Card = styled.button<{ $isSelected: boolean }>`
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  text-align: left;
  background: ${theme.card};
  border: 1.5px solid ${(p) => (p.$isSelected ? theme.sage : theme.line)};
  border-radius: ${theme.radius};
  padding: 16px;
`;

const Title = styled.div`
  font-size: 16px;
  font-weight: 700;
  color: ${theme.ink};
`;

const Description = styled.div`
  margin-top: 4px;
  font-size: 13px;
  color: ${theme.muted};
`;

const PriceCol = styled.div`
  text-align: right;
  white-space: nowrap;
`;

const Price = styled.div`
  font-size: 16px;
  font-weight: 700;
  color: ${theme.sage};
`;

const Original = styled.div`
  margin-top: 2px;
  font-size: 13px;
  color: ${theme.muted};
  text-decoration: line-through;
`;

export const BundleCard: React.FC<BundleCardProps> = ({ bundle, isSelected, onSelect }) => {
  return (
    <Card type="button" $isSelected={isSelected} onClick={onSelect}>
      <div>
        <Title>{bundle.nameBn}</Title>
        <Description>{bundle.descriptionBn || bundle.includedServices.map((s) => s.titleBn).join(', ')}</Description>
      </div>
      <PriceCol>
        <Price>{bundle.priceFormatted}</Price>
        {bundle.hasDiscount && <Original>{bundle.originalPriceFormatted}</Original>}
      </PriceCol>
    </Card>
  );
};
