import React from 'react';
import styled from 'styled-components';
import { OfferDTO } from '@application/dto/OfferDTO';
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

const Code = styled.div`
  font-size: 16px;
  font-weight: 700;
`;

const Status = styled.div<{ $active: boolean }>`
  margin-top: 4px;
  color: ${(p) => (p.$active ? theme.sage : theme.muted)};
  font-size: 13px;
`;

const Value = styled.div`
  font-weight: 700;
  white-space: nowrap;
`;

const Empty = styled.div`
  padding: 32px 8px;
  text-align: center;
  color: ${theme.muted};
`;

interface OfferListProps {
  offers: OfferDTO[];
  onSelectOffer: (offer: OfferDTO) => void;
}

export const OfferList: React.FC<OfferListProps> = ({ offers, onSelectOffer }) => {
  if (offers.length === 0) {
    return <Empty>কোনো অফার কোড নেই</Empty>;
  }

  return (
    <>
      {offers.map((offer) => (
        <Card key={offer.id} onClick={() => onSelectOffer(offer)}>
          <div>
            <Code>{offer.nameBn}</Code>
            <Status $active={offer.isActive}>
              {offer.isActive ? `● ${t.catalog.active}` : `○ ${t.catalog.inactive}`}
            </Status>
          </div>
          <Value>
            {offer.displayLabel} ✎
          </Value>
        </Card>
      ))}
    </>
  );
};
