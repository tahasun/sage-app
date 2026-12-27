import React from 'react';
import styled from 'styled-components';
import { SaleDTO } from '@application/dto/SaleDTO';
import { collectItemStylistNames } from '@domain/entities/Sale';
import { theme } from '../../theme';

interface SalesListProps {
  sales: SaleDTO[];
  selectedSaleId: string | null;
  onSelectSale: (sale: SaleDTO) => void;
  onEditSale?: (sale: SaleDTO) => void;
  onCancelSale?: (sale: SaleDTO) => void;
}

const Card = styled.div<{ $selected: boolean }>`
  background: ${theme.card};
  border: 1.5px solid ${(p) => (p.$selected ? theme.sage : theme.line)};
  border-radius: ${theme.radius};
  padding: 14px 16px;
  margin-bottom: 10px;
`;

const Row = styled.button`
  width: 100%;
  display: flex;
  justify-content: space-between;
  gap: 12px;
  background: none;
  border: none;
  padding: 0;
  text-align: left;
`;

const Summary = styled.div`
  font-size: 15px;
  font-weight: 600;
  min-width: 0;
  overflow-wrap: anywhere;
`;

const Amount = styled.div`
  font-size: 15px;
  font-weight: 700;
  white-space: nowrap;
`;

const Actions = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 12px;
`;

const EditButton = styled.button`
  min-height: 40px;
  border-radius: 10px;
  border: 1px solid ${theme.line};
  background: ${theme.card};
`;

const CancelButton = styled.button`
  min-height: 40px;
  border: none;
  background: none;
  color: ${theme.danger};
  font-weight: 600;
`;

const Empty = styled.div`
  padding: 32px 8px;
  text-align: center;
  color: ${theme.muted};
`;

export const SalesList: React.FC<SalesListProps> = ({
  sales,
  selectedSaleId,
  onSelectSale,
  onEditSale,
  onCancelSale,
}) => {
  if (sales.length === 0) {
    return <Empty>এই তারিখে কোনো বিক্রয় নেই</Empty>;
  }

  return (
    <>
      {sales.map((sale) => {
        const stylist = Array.from(
          new Set(sale.items.flatMap((item) => collectItemStylistNames(item)))
        ).join(', ');
        const selected = selectedSaleId === sale.id;
        return (
          <Card key={sale.id} $selected={selected}>
            <Row onClick={() => onSelectSale(sale)}>
              <Summary>
                {sale.summary}
                {stylist ? ` — ${stylist}` : ''}
              </Summary>
              <Amount>{sale.totalFormatted}</Amount>
            </Row>
            {selected && sale.status === 'active' && (
              <Actions>
                <EditButton onClick={() => onEditSale?.(sale)}>সংশোধন</EditButton>
                <CancelButton onClick={() => onCancelSale?.(sale)}>বিক্রয় বাতিল</CancelButton>
              </Actions>
            )}
          </Card>
        );
      })}
    </>
  );
};
