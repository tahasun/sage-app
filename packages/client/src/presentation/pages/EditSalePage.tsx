import React, { useEffect, useState, useCallback } from 'react';
import styled from 'styled-components';
import { useNavigate, useParams } from 'react-router-dom';
import { t } from '@i18n';
import { useSales } from '../hooks/useSales';
import { useCatalog } from '../hooks/useCatalog';
import { SaleDTO, SaleItemDTO, SaleIncludedServiceDTO } from '@application/dto/SaleDTO';
import { PaymentMethod, resolveIncludedServices } from '@domain/entities/Sale';
import { theme } from '../theme';
import { ErrorBanner } from '../components/ErrorBanner/ErrorBanner';
import { toUserError } from '../errors';

const Page = styled.div`
  min-height: 100dvh;
  background: ${theme.bg};
  padding: 24px 16px calc(220px + env(safe-area-inset-bottom));
`;

const Title = styled.h1`
  margin: 0 0 12px;
  font-size: 28px;
  font-weight: 800;
`;

const Badge = styled.div`
  display: inline-block;
  background: ${theme.sageSoft};
  color: ${theme.dark};
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 12px;
`;

const Note = styled.p`
  font-size: 13px;
  color: ${theme.muted};
  margin: 0 0 16px;
  line-height: 1.5;
`;

const ItemCard = styled.div`
  background: ${theme.card};
  border: 1px solid ${theme.line};
  border-radius: ${theme.radius};
  padding: 14px 16px;
  margin-bottom: 10px;
`;

const ItemHeader = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
`;

const ItemName = styled.div`
  font-size: 16px;
  font-weight: 700;
`;

const StylistSelect = styled.select`
  width: 100%;
  min-height: 44px;
  border: 1px solid ${theme.line};
  border-radius: 12px;
  padding: 0 12px;
  background: ${theme.card};
`;

const IncludedServiceBlock = styled.div`
  margin-top: 10px;
`;

const IncludedServiceName = styled.div`
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 6px;
`;

const TotalRow = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 24px;
  font-weight: 800;
  margin: 16px 0;
`;

const PayLabel = styled.div`
  color: ${theme.muted};
  font-size: 14px;
  margin-bottom: 10px;
`;

const PayGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin-bottom: 12px;
`;

const PayButton = styled.button<{ $active: boolean; $disabled?: boolean }>`
  min-height: 48px;
  border-radius: 12px;
  border: 1px solid ${(p) => (p.$active ? theme.dark : theme.line)};
  background: ${(p) => (p.$active ? theme.dark : theme.card)};
  color: ${(p) => (p.$disabled ? theme.muted : p.$active ? '#fff' : theme.ink)};
  font-weight: 600;
  opacity: ${(p) => (p.$disabled ? 0.55 : 1)};
`;

const Input = styled.input`
  width: 100%;
  min-height: 48px;
  border-radius: 12px;
  border: 1px solid ${theme.line};
  padding: 0 12px;
  background: ${theme.card};
  margin-bottom: 12px;
`;

const Footer = styled.div`
  position: fixed;
  left: 12px;
  right: 12px;
  bottom: calc(${theme.navHeight} + 8px + env(safe-area-inset-bottom));
  width: auto;
  max-width: calc(${theme.phone} - 24px);
  margin: 0 auto;
  box-sizing: border-box;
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

const BackButton = styled.button`
  width: 100%;
  min-height: 44px;
  margin-top: 8px;
  border: 1px solid ${theme.line};
  border-radius: 12px;
  background: ${theme.card};
`;

const Message = styled.div`
  padding: 48px 16px;
  text-align: center;
  color: ${theme.muted};
`;

interface EditableItem extends SaleItemDTO {
  editedStylistId: string;
  editedStylistName: string;
  editedIncludedServices: SaleIncludedServiceDTO[];
}

function hydrateIncludedServices(item: SaleItemDTO): SaleIncludedServiceDTO[] {
  const included = resolveIncludedServices(item);
  if (included.length === 0) return [];

  const hasAssignedStylist = included.some((service) => service.stylistId || service.stylistName);
  if (!hasAssignedStylist && (item.stylistId || item.stylistName)) {
    return included.map((service) => ({
      ...service,
      stylistId: item.stylistId,
      stylistName: item.stylistName,
    }));
  }

  return included;
}

export const EditSalePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getSaleById, createSale } = useSales();
  const { staff, services, bundles } = useCatalog();

  const [originalSale, setOriginalSale] = useState<SaleDTO | null>(null);
  const [editedItems, setEditedItems] = useState<EditableItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
  const [bkashTransactionId, setBkashTransactionId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    const loadSale = async () => {
      if (!id) return;

      try {
        setLoading(true);
        setLoadError(null);
        const sale = await getSaleById(id);
        if (sale) {
          setOriginalSale(sale);
          setEditedItems(
            sale.items.map((item) => ({
              ...item,
              editedStylistId: item.stylistId,
              editedStylistName: item.stylistName,
              editedIncludedServices: hydrateIncludedServices(item),
            }))
          );
          setPaymentMethod(sale.payment.method === 'split' ? null : (sale.payment.method as PaymentMethod));
          setBkashTransactionId(sale.payment.bkashTransactionId || '');
        }
      } catch (err) {
        setLoadError(toUserError(err, t.errors.saleLoadFailed));
      } finally {
        setLoading(false);
      }
    };

    loadSale();
  }, [id, getSaleById]);

  const handleStylistChange = useCallback(
    (itemId: string, stylistId: string, includedServiceId?: string) => {
      const selectedStaff = staff.find((s) => s.id === stylistId);
      const nextStylistId = selectedStaff?.id ?? '';
      const nextStylistName = selectedStaff ? selectedStaff.nameBn || selectedStaff.name : '';

      setEditedItems((prev) =>
        prev.map((item) => {
          if (item.id !== itemId) return item;

          if (includedServiceId) {
            return {
              ...item,
              editedIncludedServices: item.editedIncludedServices.map((service) =>
                service.serviceId === includedServiceId || (!service.serviceId && service.nameBn === includedServiceId)
                  ? { ...service, stylistId: nextStylistId, stylistName: nextStylistName }
                  : service
              ),
            };
          }

          return {
            ...item,
            editedStylistId: nextStylistId,
            editedStylistName: nextStylistName,
          };
        })
      );
    },
    [staff]
  );

  const handleSave = useCallback(async () => {
    if (!originalSale || saving || !paymentMethod || paymentMethod === 'split') return;

    try {
      setSaving(true);
      setSaveError(null);
      const newSale = await createSale({
        items: editedItems.map((item) => ({
          type: item.type,
          referenceId: item.referenceId,
          name:
            (item.type === 'bundle'
              ? bundles.find((bundle) => bundle.id === item.referenceId)?.name
              : services.find((service) => service.id === item.referenceId)?.title) || item.name,
          nameBn: item.nameBn,
          price: item.price,
          stylistId: item.editedIncludedServices.length > 0 ? '' : item.editedStylistId,
          stylistName: item.editedIncludedServices.length > 0 ? '' : item.editedStylistName,
          includedItems: item.editedIncludedServices.map(
            (service) => services.find((entry) => entry.id === service.serviceId)?.title || service.name || service.nameBn
          ),
          includedServices: item.editedIncludedServices.map((service) => ({
            ...service,
            name: services.find((entry) => entry.id === service.serviceId)?.title || service.name,
          })),
        })),
        discounts: originalSale.discounts,
        subtotal: originalSale.subtotal,
        totalDiscount: originalSale.totalDiscount,
        payment: {
          method: paymentMethod,
          amount: originalSale.total,
          bkashTransactionId: paymentMethod === 'bkash' ? bkashTransactionId.trim() || undefined : undefined,
        },
        amendedFromId: originalSale.id,
      });

      navigate(`/invoice/${newSale.id}?amended=true&from=${originalSale.invoiceNumber}`);
    } catch (err) {
      setSaveError(toUserError(err, t.errors.amendFailed));
    } finally {
      setSaving(false);
    }
  }, [originalSale, editedItems, createSale, navigate, saving, bundles, services, paymentMethod, bkashTransactionId]);

  if (loading) return <Message>{t.common.loading}</Message>;
  if (loadError) return <Message>{loadError}</Message>;
  if (!originalSale) return <Message>{t.errors.saleNotFound}</Message>;

  return (
    <Page>
      <Title>{t.salesRecords.editSale}</Title>
      <ErrorBanner message={saveError} />
      <Badge>
        {t.invoice.invoiceNumber} #{originalSale.invoiceNumber} {t.salesRecords.amendingInvoice}
      </Badge>
      <Note>{t.salesRecords.editNote}</Note>

      {editedItems.map((item) => (
        <ItemCard key={item.id}>
          <ItemHeader>
            <ItemName>
              {(item.type === 'bundle'
                ? bundles.find((bundle) => bundle.id === item.referenceId)?.name
                : services.find((service) => service.id === item.referenceId)?.title) || item.name || item.nameBn}
            </ItemName>
            <strong>{item.priceFormatted}</strong>
          </ItemHeader>
          {item.editedIncludedServices.length > 0 ? (
            item.editedIncludedServices.map((service, index) => {
              const serviceKey = service.serviceId || service.nameBn || String(index);
              return (
                <IncludedServiceBlock key={`${item.id}-${serviceKey}-${index}`}>
                  <IncludedServiceName>
                    {services.find((entry) => entry.id === service.serviceId)?.title || service.name || service.nameBn}
                  </IncludedServiceName>
                  <StylistSelect
                    value={service.stylistId}
                    onChange={(e) => handleStylistChange(item.id, e.target.value, serviceKey)}
                  >
                    <option value="">{t.createSale.noStylist}</option>
                    {staff.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nameBn || s.name}
                      </option>
                    ))}
                  </StylistSelect>
                </IncludedServiceBlock>
              );
            })
          ) : (
            <StylistSelect
              value={item.editedStylistId}
              onChange={(e) => handleStylistChange(item.id, e.target.value)}
            >
              <option value="">{t.createSale.noStylist}</option>
              {staff.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nameBn || s.name}
                </option>
              ))}
            </StylistSelect>
          )}
        </ItemCard>
      ))}

      <TotalRow>
        <span>{t.createSale.total}</span>
        <span>{originalSale.totalFormatted}</span>
      </TotalRow>

      <PayLabel>{t.createSale.paymentMethod}</PayLabel>
      <PayGrid>
        {([
          ['cash', t.createSale.cash],
          ['card', t.createSale.card],
          ['bkash', t.createSale.bkash],
          ['split', t.createSale.split],
        ] as Array<[PaymentMethod, string]>).map(([method, label]) => {
          const splitDisabled = method === 'split';
          return (
            <PayButton
              key={method}
              type="button"
              $active={paymentMethod === method || (splitDisabled && originalSale.payment.method === 'split' && paymentMethod === null)}
              $disabled={splitDisabled}
              disabled={splitDisabled}
              onClick={() => setPaymentMethod(method)}
            >
              {label}
            </PayButton>
          );
        })}
      </PayGrid>
      {originalSale.payment.method === 'split' && (
        <Note>{t.salesRecords.splitDisabled}</Note>
      )}
      {paymentMethod === 'bkash' && (
        <Input
          value={bkashTransactionId}
          onChange={(e) => setBkashTransactionId(e.target.value)}
          placeholder={t.createSale.bkashTransactionIdPlaceholder}
        />
      )}

      <Note>
        {t.salesRecords.amendNote} #{originalSale.invoiceNumber} {t.salesRecords.amendNoteEnd}
      </Note>

      <Footer>
        <SaveButton onClick={handleSave} disabled={saving || !paymentMethod || paymentMethod === 'split'}>
          {saving ? 'সংরক্ষণ হচ্ছে...' : t.salesRecords.saveNewInvoice}
        </SaveButton>
        <BackButton onClick={() => navigate('/sales')}>{t.invoice.goBack}</BackButton>
      </Footer>
    </Page>
  );
};
