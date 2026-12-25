import React from 'react';
import styled from 'styled-components';
import { ServiceDTO } from '@application/dto/ServiceDTO';
import { theme } from '../../theme';

interface ServiceTileProps {
  service: ServiceDTO;
  isSelected: boolean;
  onSelect: () => void;
}

const Tile = styled.button<{ $isSelected: boolean }>`
  background: ${theme.card};
  border: 1.5px solid ${(p) => (p.$isSelected ? theme.sage : theme.line)};
  border-radius: ${theme.radius};
  padding: 18px 12px;
  min-height: 88px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
`;

const Title = styled.span`
  font-size: 15px;
  font-weight: 600;
  color: ${theme.ink};
  text-align: center;
`;

const Price = styled.span`
  font-size: 14px;
  color: ${theme.muted};
`;

export const ServiceTile: React.FC<ServiceTileProps> = ({ service, isSelected, onSelect }) => {
  return (
    <Tile type="button" $isSelected={isSelected} onClick={onSelect}>
      <Title>{service.titleBn}</Title>
      <Price>
        {service.isStartingFrom ? `${service.displayPriceFormatted}+` : service.displayPriceFormatted}
      </Price>
    </Tile>
  );
};
