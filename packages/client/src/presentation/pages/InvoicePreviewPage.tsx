import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { t } from '@i18n';
import { InvoicePreview } from '../components/InvoicePreview';
import { InvoiceDTO } from '@application/dto/InvoiceDTO';
import { useDI } from '../contexts/DIContext';
import { theme } from '../theme';
import { toUserError } from '../errors';

const PageContainer = styled.div`
  min-height: 100dvh;
  background-color: ${theme.bg};
  padding: 24px 16px calc(120px + env(safe-area-inset-bottom));
`;

const Title = styled.h1`
  margin: 0 0 16px;
  font-size: 28px;
  font-weight: 800;
`;

const ActionsSection = styled.div`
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

const ActionButton = styled.button<{ $primary?: boolean }>`
  width: 100%;
  min-height: 52px;
  border-radius: 14px;
  font-size: 16px;
  font-weight: 700;

  ${(props) =>
    props.$primary
      ? `
    background-color: ${theme.sage};
    color: white;
    border: none;
  `
      : `
    background-color: ${theme.card};
    color: ${theme.ink};
    border: 1px solid ${theme.line};
  `}
`;

const InvoiceBadge = styled.div`
  display: inline-block;
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 12px;
  background-color: ${theme.sageSoft};
  color: ${theme.dark};
`;

const ReplacedNote = styled.p`
  font-size: 13px;
  color: ${theme.muted};
  margin: 0 0 16px;
`;

const LoadingMessage = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100dvh;
  font-size: 16px;
  color: ${theme.muted};
`;

export const InvoicePreviewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const di = useDI();
  const [invoice, setInvoice] = useState<InvoiceDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const isReprint = searchParams.get('reprint') === 'true';
  const isAmended = searchParams.get('amended') === 'true';
  const amendedFromInvoice = searchParams.get('from');

  useEffect(() => {
    const fetchSale = async () => {
      if (!id) return;

      try {
        setLoadError(null);
        const useCase = di.getGetSalesHistoryUseCase();
        const catalog = await di.getGetCatalogUseCase().execute();
        const saleDTO = await useCase.getSaleById(id);
        const serviceNames = new Map(catalog.services.map((service) => [service.id, service.title]));
        const bundleNames = new Map(catalog.bundles.map((bundle) => [bundle.id, bundle.name]));

        if (saleDTO) {
          setInvoice({
            copyType: 'owner',
            copyLabel: t.invoice.ownerCopy,
            copyNumber: '',
            salonName: t.salon.name,
            salonAddress: t.salon.address,
            invoiceNumber: saleDTO.invoiceNumber,
            date: saleDTO.date,
            dateFormatted: saleDTO.dateFormatted,
            items: saleDTO.items.map((item) => ({
              ...item,
              name:
                (item.type === 'bundle'
                  ? bundleNames.get(item.referenceId)
                  : serviceNames.get(item.referenceId)) || item.name,
              includedServices: item.includedServices?.map((service) => ({
                ...service,
                name: serviceNames.get(service.serviceId) || service.name,
              })),
            })),
            subtotal: saleDTO.subtotal,
            subtotalFormatted: saleDTO.subtotalFormatted,
            discounts: saleDTO.discounts,
            totalDiscount: saleDTO.totalDiscount,
            totalDiscountFormatted: saleDTO.totalDiscountFormatted,
            total: saleDTO.total,
            totalFormatted: saleDTO.totalFormatted,
          });
        }
      } catch (err) {
        setLoadError(toUserError(err, t.errors.invoiceLoadFailed));
      } finally {
        setLoading(false);
      }
    };

    fetchSale();
  }, [id, di]);

  const handleNewSale = () => {
    navigate('/');
  };

  const handleGoBack = () => {
    navigate('/sales');
  };

  if (loading) {
    return <LoadingMessage>{t.common.loading}</LoadingMessage>;
  }

  if (loadError) {
    return <LoadingMessage>{loadError}</LoadingMessage>;
  }

  if (!invoice) {
    return <LoadingMessage>{t.errors.invoiceNotFound}</LoadingMessage>;
  }

  return (
    <>
      <PageContainer>
        <Title>চালান প্রিভিউ</Title>

        {isAmended && (
          <>
            <InvoiceBadge>
              {t.invoice.invoiceNumber} #{invoice.invoiceNumber} ({t.invoice.newInvoice})
            </InvoiceBadge>
            {amendedFromInvoice && (
              <ReplacedNote>
                {t.invoice.replacedInvoice} #{amendedFromInvoice} {t.invoice.replacedInvoiceEnd}
              </ReplacedNote>
            )}
          </>
        )}

        {isReprint && (
          <>
            <InvoiceBadge>
              {t.invoice.invoiceNumber} #{invoice.invoiceNumber} ({t.invoice.originalInvoice})
            </InvoiceBadge>
            <ReplacedNote>{t.invoice.reprintOnly}</ReplacedNote>
          </>
        )}

        <InvoicePreview invoice={invoice} compact />
      </PageContainer>

      <ActionsSection>
        <div style={{ display: 'grid', gridTemplateColumns: isReprint ? '1fr' : '1fr 1fr', gap: 8 }}>
          {!isReprint && (
            <ActionButton onClick={() => navigate(`/edit/${id}`)}>সংশোধন করুন</ActionButton>
          )}
          {!isReprint ? (
            <ActionButton onClick={handleNewSale}>নতুন বিক্রয়</ActionButton>
          ) : (
            <ActionButton onClick={handleGoBack}>{t.invoice.goBack}</ActionButton>
          )}
        </div>
      </ActionsSection>
    </>
  );
};
