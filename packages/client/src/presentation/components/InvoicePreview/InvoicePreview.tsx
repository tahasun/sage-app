import React from 'react';
import styled from 'styled-components';
import { InvoiceDTO } from '@application/dto/InvoiceDTO';
import { collectItemStylistNames, resolveIncludedServices } from '@domain/entities/Sale';
import { t } from '@i18n';
import { theme } from '../../theme';

interface InvoicePreviewProps {
  invoice: InvoiceDTO;
  compact?: boolean;
}

const CompactCard = styled.div`
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  background: ${theme.card};
  border: 1px solid ${theme.line};
  border-radius: 20px;
  padding: 18px 16px 16px;
`;

const CopyLabel = styled.div`
  font-size: 13px;
  color: ${theme.muted};
  margin-bottom: 18px;
`;

const SalonName = styled.h2`
  margin: 0;
  text-align: center;
  font-size: 22px;
  font-weight: 800;
`;

const SalonAddress = styled.p`
  margin: 4px 0 16px;
  text-align: center;
  color: ${theme.muted};
  font-size: 13px;
  overflow-wrap: anywhere;
`;

const Divider = styled.div`
  height: 1px;
  background: ${theme.ink};
  margin: 12px 0;
`;

const MetaRow = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 14px;
  margin-bottom: 16px;
`;

const ItemRow = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
`;

const ItemName = styled.div`
  font-size: 16px;
  font-weight: 700;
  overflow-wrap: anywhere;
`;

const Included = styled.div`
  margin-top: 4px;
  color: ${theme.muted};
  font-size: 13px;
`;

const ServedBy = styled.div`
  margin-top: 4px;
  color: ${theme.muted};
  font-size: 13px;
`;

const ItemPrice = styled.div`
  font-weight: 600;
  white-space: nowrap;
`;

const TotalRow = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 20px;
  font-weight: 800;
  padding-top: 8px;
`;

const DiscountRow = styled.div`
  display: flex;
  justify-content: space-between;
  color: ${theme.muted};
  font-size: 13px;
  margin-bottom: 8px;
`;

const PrintContainer = styled.div`
  background-color: white;
  border: 1px solid #e0e0e0;
  padding: 24px;
  max-width: 400px;
  font-family: Arial, sans-serif;

  @media print {
    border: none;
    max-width: 100%;
    width: 100%;
    padding: 0;
    font-size: 14px;
  }
`;

const PrintCopyLabel = styled.div`
  font-size: 11px;
  color: #888;
  text-align: right;
  margin-bottom: 8px;

  @media print {
    display: none;
  }
`;

const PrintHeader = styled.div`
  text-align: center;
  margin-bottom: 16px;
`;

const LogoPlaceholder = styled.div`
  width: 60px;
  height: 60px;
  background-color: #5c7a52;
  border-radius: 50%;
  margin: 0 auto 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
  font-weight: bold;
`;

const PrintSalonName = styled.h2`
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0 0 4px 0;
`;

const PrintAddress = styled.p`
  font-size: 11px;
  color: #666;
  margin: 0 0 2px 0;
`;

const CashMemoLabel = styled.div`
  text-align: center;
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin: 16px 0;
  padding: 8px 0;
  border-top: 1px solid #333;
  border-bottom: 1px solid #333;
`;

const InvoiceInfo = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
  font-size: 12px;
`;

const ItemsTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 16px;
  font-size: 12px;
`;

const TableHeaderCell = styled.th<{ $align?: 'left' | 'center' | 'right' }>`
  padding: 8px 4px;
  text-align: ${(props) => props.$align || 'left'};
  font-weight: 500;
  color: #333;
  border-bottom: 1px solid #ddd;
`;

const TableRow = styled.tr`
  &:not(:last-child) {
    border-bottom: 1px solid #eee;
  }
`;

const TableCell = styled.td<{ $align?: 'left' | 'center' | 'right' }>`
  padding: 8px 4px;
  text-align: ${(props) => props.$align || 'left'};
  color: #333;
  vertical-align: top;
`;

const IncludedItems = styled.div`
  font-size: 10px;
  color: #888;
  margin-top: 2px;
`;

const PrintTotalRow = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 12px 0;
  border-top: 2px solid #333;
  border-bottom: 1px solid #333;
  font-size: 14px;
  font-weight: 600;
`;

const SignatureSection = styled.div`
  display: flex;
  justify-content: space-between;
  margin-top: 40px;
  padding-top: 20px;
`;

const SignatureBox = styled.div`
  text-align: center;
  width: 40%;
`;

const SignatureLine = styled.div`
  border-top: 1px solid #333;
  margin-bottom: 4px;
`;

const SignatureLabel = styled.div`
  font-size: 10px;
  color: #666;
`;

export const InvoicePreview: React.FC<InvoicePreviewProps> = ({ invoice, compact = false }) => {
  if (compact) {
    return (
      <CompactCard>
        <CopyLabel>
          {invoice.copyNumber ? `${invoice.copyLabel} · ${invoice.copyNumber}` : invoice.copyLabel}
        </CopyLabel>
        <SalonName>{invoice.salonName}</SalonName>
        <SalonAddress>{invoice.salonAddress}</SalonAddress>
        <Divider />
        <MetaRow>
          <span>
            {t.invoice.invoiceNumber}: {invoice.invoiceNumber}
          </span>
          <span>{invoice.dateFormatted}</span>
        </MetaRow>
        {invoice.items.map((item) => {
          const includedServices = resolveIncludedServices(item);
          const stylistNames = collectItemStylistNames(item);
          return (
            <ItemRow key={item.id}>
              <div>
                <ItemName>{item.name || item.nameBn}</ItemName>
                {includedServices.length > 0 && (
                  <Included>
                    {t.invoice.included}:{' '}
                    {includedServices
                      .map((service) =>
                        service.stylistName ? `${service.name || service.nameBn} — ${service.stylistName}` : (service.name || service.nameBn)
                      )
                      .join(', ')}
                  </Included>
                )}
                {stylistNames.length > 0 && (
                  <ServedBy>
                    {t.invoice.columnServedBy}: {Array.from(new Set(stylistNames)).join(', ')}
                  </ServedBy>
                )}
              </div>
              <ItemPrice>{item.priceFormatted}</ItemPrice>
            </ItemRow>
          );
        })}
        {invoice.discounts?.map((discount) => (
          <DiscountRow key={discount.offerId}>
            <span>{discount.offerNameBn}</span>
            <span>-{discount.discountFormatted}</span>
          </DiscountRow>
        ))}
        <Divider />
        <TotalRow>
          <span>{t.createSale.total}</span>
          <span>{invoice.totalFormatted}</span>
        </TotalRow>
      </CompactCard>
    );
  }

  return (
    <PrintContainer>
      <PrintCopyLabel>
        {invoice.copyNumber ? `${invoice.copyLabel} · ${invoice.copyNumber}` : invoice.copyLabel}
      </PrintCopyLabel>
      <PrintHeader>
        <LogoPlaceholder>S</LogoPlaceholder>
        <PrintSalonName>{invoice.salonName}</PrintSalonName>
        <PrintAddress>{invoice.salonAddress}</PrintAddress>
        <PrintAddress>Mobile: {t.salon.mobile}</PrintAddress>
      </PrintHeader>
      <CashMemoLabel>{t.invoice.cashMemo}</CashMemoLabel>
      <InvoiceInfo>
        <div>
          {t.invoice.serialNo}: {invoice.invoiceNumber}
        </div>
        <div>
          {t.invoice.date}: {invoice.dateFormatted}
        </div>
      </InvoiceInfo>
      <ItemsTable>
        <thead>
          <tr>
            <TableHeaderCell $align="center">{t.invoice.columnNo}</TableHeaderCell>
            <TableHeaderCell>{t.invoice.columnDescription}</TableHeaderCell>
            <TableHeaderCell>{t.invoice.columnServedBy}</TableHeaderCell>
            <TableHeaderCell $align="right">{t.invoice.columnAmount}</TableHeaderCell>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, index) => {
            const includedServices = resolveIncludedServices(item);
            const stylistNames = Array.from(new Set(collectItemStylistNames(item)));
            return (
              <TableRow key={item.id}>
                <TableCell $align="center">{index + 1}</TableCell>
                <TableCell>
                  {item.name || item.nameBn}
                  {includedServices.length > 0 && (
                    <IncludedItems>
                      {includedServices
                        .map((service) =>
                          service.stylistName ? `${service.name || service.nameBn} — ${service.stylistName}` : (service.name || service.nameBn)
                        )
                        .join(', ')}
                    </IncludedItems>
                  )}
                </TableCell>
                <TableCell>{stylistNames.length > 0 ? stylistNames.join(', ') : '—'}</TableCell>
                <TableCell $align="right">{item.priceFormatted}</TableCell>
              </TableRow>
            );
          })}
        </tbody>
      </ItemsTable>
      {invoice.discounts && invoice.discounts.length > 0 && (
        <>
          <DiscountRow>
            <span>সাবটোটাল</span>
            <span>{invoice.subtotalFormatted}</span>
          </DiscountRow>
          {invoice.discounts.map((discount) => (
            <DiscountRow key={discount.offerId}>
              <span>{discount.offerNameBn}</span>
              <span>-{discount.discountFormatted}</span>
            </DiscountRow>
          ))}
        </>
      )}
      <PrintTotalRow>
        <span>{t.invoice.totalAmount}</span>
        <span>{invoice.totalFormatted}</span>
      </PrintTotalRow>
      <SignatureSection>
        <SignatureBox>
          <SignatureLine />
          <SignatureLabel>{t.invoice.customerSign}</SignatureLabel>
        </SignatureBox>
        <SignatureBox>
          <SignatureLine />
          <SignatureLabel>{t.invoice.authorizedSign}</SignatureLabel>
        </SignatureBox>
      </SignatureSection>
    </PrintContainer>
  );
};
