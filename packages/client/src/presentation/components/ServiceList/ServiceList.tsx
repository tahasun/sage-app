import React from 'react';
import styled from 'styled-components';
import { ServiceDTO } from '@application/dto/ServiceDTO';
import { sectionToCategory } from '@domain/value-objects/Category';
import { t } from '@i18n';
import { theme } from '../../theme';

const Card = styled.button`
  width: 100%;
  display: flex;
  justify-content: space-between;
  gap: 12px;
  background: ${theme.card};
  border: 1px solid ${theme.line};
  border-radius: ${theme.radius};
  padding: 14px 16px;
  margin-bottom: 10px;
  text-align: left;
`;

const Name = styled.div`
  font-size: 16px;
  font-weight: 700;
`;

const Category = styled.div`
  margin-top: 4px;
  color: ${theme.muted};
  font-size: 13px;
`;

const Price = styled.div`
  font-weight: 700;
  white-space: nowrap;
`;

const Empty = styled.div`
  padding: 32px 8px;
  text-align: center;
  color: ${theme.muted};
`;

interface ServiceListProps {
  services: ServiceDTO[];
  onSelectService: (service: ServiceDTO) => void;
}

export const ServiceList: React.FC<ServiceListProps> = ({ services, onSelectService }) => {
  if (services.length === 0) {
    return <Empty>কোনো সেবা নেই</Empty>;
  }

  return (
    <>
      {services.map((service) => (
        <Card key={service.id} onClick={() => onSelectService(service)}>
          <div>
            <Name>{service.titleBn}</Name>
            <Category>{t.categories[sectionToCategory(service.section)]}</Category>
          </div>
          <Price>
            {service.displayPriceFormatted} ✎
          </Price>
        </Card>
      ))}
    </>
  );
};
