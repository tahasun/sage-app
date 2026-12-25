import React, { useMemo, useState } from 'react';
import styled from 'styled-components';
import { t } from '@i18n';
import { StaffDTO } from '@application/dto/StaffDTO';
import { OfferDTO, AppliedDiscountDTO } from '@application/dto/OfferDTO';
import { CartItem, PaymentMethod, PaymentInfo } from '../../hooks/useCart';
import { theme } from '../../theme';

interface RunningTicketProps {
  items: CartItem[];
  staff: StaffDTO[];
  offers: OfferDTO[];
  subtotal: number;
  subtotalFormatted: string;
  appliedDiscounts: AppliedDiscountDTO[];
  totalDiscount: number;
  totalDiscountFormatted: string;
  total: number;
  totalFormatted: string;
  customDiscount: number;
  onSetCustomDiscount: (amount: number) => void;
  payment: PaymentInfo;
  allItemsHaveStylist: boolean;
  canCheckout: boolean;
  onRemoveItem: (id: string) => void;
  onSetStylist: (itemId: string, stylist: StaffDTO) => void;
  onToggleDiscount: (offer: OfferDTO) => void;
  isDiscountApplied: (offerId: string) => boolean;
  onSetPaymentMethod: (method: PaymentMethod) => void;
  onSetBkashTransactionId: (transactionId: string) => void;
  onSetSplitAmounts: (cashAmount: number, cardAmount: number) => void;
  onCheckout: () => void;
  onAddStaff: (name: string) => Promise<StaffDTO>;
  onClearAll: () => void;
  onClose: () => void;
  checkoutError?: string | null;
  checkingOut?: boolean;
}

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: ${theme.bg};
  z-index: 50;
  display: flex;
  justify-content: center;
`;

const Sheet = styled.div`
  width: min(100%, ${theme.phone});
  min-height: 100vh;
  padding: 24px 16px 120px;
  overflow-y: auto;
`;

const Title = styled.h1`
  margin: 0 0 20px;
  font-size: 28px;
  font-weight: 800;
`;

const ItemCard = styled.div<{ $needsStylist: boolean }>`
  background: ${theme.card};
  border: 1.5px solid ${(p) => (p.$needsStylist ? '#d9a39a' : theme.line)};
  border-radius: ${theme.radius};
  padding: 14px 16px;
  margin-bottom: 10px;
`;

const ItemHeader = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 12px;
`;

const ItemName = styled.div`
  font-size: 16px;
  font-weight: 700;
`;

const ItemPrice = styled.div`
  font-size: 16px;
  font-weight: 600;
`;

const StylistButton = styled.button<{ $missing: boolean }>`
  display: block;
  margin-top: 6px;
  background: none;
  border: none;
  padding: 0;
  font-size: 13px;
  color: ${(p) => (p.$missing ? theme.danger : theme.muted)};
`;

const OfferButton = styled.button`
  width: 100%;
  min-height: 48px;
  margin: 8px 0 20px;
  border-radius: ${theme.radius};
  border: 1.5px dashed ${theme.line};
  background: ${theme.card};
  color: ${theme.ink};
  font-size: 15px;
`;

const OfferChips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
`;

const Chip = styled.button<{ $active: boolean }>`
  border-radius: 999px;
  border: 1px solid ${(p) => (p.$active ? theme.sage : theme.line)};
  background: ${(p) => (p.$active ? theme.sageSoft : theme.card)};
  padding: 8px 12px;
  font-size: 13px;
`;

const SummaryRow = styled.div`
  display: flex;
  justify-content: space-between;
  color: ${theme.muted};
  font-size: 14px;
  margin-bottom: 8px;
`;

const DiscountRow = styled.div`
  display: flex;
  justify-content: space-between;
  color: ${theme.sage};
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 8px;
`;

const DiscountField = styled.div`
  margin: -8px 0 16px;
`;

const TotalRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin: 8px 0 16px;
`;

const TotalLabel = styled.div`
  font-size: 28px;
  font-weight: 800;
`;

const TotalValue = styled.div`
  font-size: 28px;
  font-weight: 800;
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

const PayButton = styled.button<{ $active: boolean }>`
  min-height: 48px;
  border-radius: 12px;
  border: 1px solid ${(p) => (p.$active ? theme.dark : theme.line)};
  background: ${(p) => (p.$active ? theme.dark : theme.card)};
  color: ${(p) => (p.$active ? '#fff' : theme.ink)};
  font-weight: 600;
`;

const SplitRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 16px;
`;

const FieldLabel = styled.div`
  font-size: 13px;
  color: ${theme.muted};
  margin-bottom: 6px;
`;

const Input = styled.input`
  width: 100%;
  min-height: 48px;
  border-radius: 12px;
  border: 1px solid ${theme.line};
  padding: 0 12px;
  background: ${theme.card};
`;

const Footer = styled.div`
  position: fixed;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  width: min(100%, ${theme.phone});
  padding: 12px 16px calc(16px + env(safe-area-inset-bottom));
  background: ${theme.bg};
`;

const SaveButton = styled.button<{ $disabled: boolean }>`
  width: 100%;
  min-height: 52px;
  border: none;
  border-radius: 14px;
  background: ${(p) => (p.$disabled ? '#ddd9cc' : theme.sage)};
  color: ${(p) => (p.$disabled ? '#8a877c' : '#fff')};
  font-size: 16px;
  font-weight: 700;
`;

const Hint = styled.p`
  margin: 8px 0 0;
  text-align: center;
  color: ${theme.danger};
  font-size: 13px;
`;

const PickerOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(28, 28, 28, 0.18);
  z-index: 60;
  display: flex;
  align-items: flex-end;
  justify-content: center;
`;

const PickerCard = styled.div`
  width: min(100%, ${theme.phone});
  background: ${theme.card};
  border-radius: 20px 20px 0 0;
  padding: 20px 16px 16px;
`;

const PickerTitle = styled.h2`
  margin: 0 0 16px;
  font-size: 22px;
`;

const StaffButton = styled.button<{ $active: boolean }>`
  width: 100%;
  min-height: 52px;
  margin-bottom: 10px;
  border-radius: 14px;
  border: 1px solid ${(p) => (p.$active ? theme.dark : theme.line)};
  background: ${(p) => (p.$active ? theme.dark : theme.card)};
  color: ${(p) => (p.$active ? '#fff' : theme.ink)};
  font-size: 16px;
  font-weight: 600;
`;

const ConfirmButton = styled.button`
  width: 100%;
  min-height: 52px;
  margin-top: 8px;
  border: none;
  border-radius: 14px;
  background: ${theme.sage};
  color: #fff;
  font-size: 16px;
  font-weight: 700;
`;

export const RunningTicket: React.FC<RunningTicketProps> = ({
  items,
  staff,
  offers,
  subtotalFormatted,
  total,
  totalFormatted,
  appliedDiscounts,
  customDiscount,
  onSetCustomDiscount,
  payment,
  allItemsHaveStylist,
  canCheckout,
  onRemoveItem,
  onSetStylist,
  onToggleDiscount,
  isDiscountApplied,
  onSetPaymentMethod,
  onSetBkashTransactionId,
  onSetSplitAmounts,
  onCheckout,
  onClose,
  checkoutError,
  checkingOut = false,
}) => {
  const [pickerItemId, setPickerItemId] = useState<string | null>(null);
  const [pendingStylist, setPendingStylist] = useState<StaffDTO | null>(null);
  const [showOffers, setShowOffers] = useState(appliedDiscounts.some((discount) => discount.offerId !== 'custom-flat'));
  const [showFlatDiscount, setShowFlatDiscount] = useState(customDiscount > 0);

  const pickerItem = useMemo(
    () => items.find((item) => item.id === pickerItemId) ?? null,
    [items, pickerItemId]
  );

  const openPicker = (item: CartItem) => {
    setPickerItemId(item.id);
    setPendingStylist(item.stylist);
  };

  const confirmPicker = () => {
    if (pickerItem && pendingStylist) {
      onSetStylist(pickerItem.id, pendingStylist);
    }
    setPickerItemId(null);
    setPendingStylist(null);
  };

  return (
    <Overlay>
      <Sheet>
        <Title onClick={onClose} style={{ cursor: 'pointer' }}>
          ‹ {t.createSale.runningTicket}
        </Title>

        {items.map((item) => (
          <ItemCard key={item.id} $needsStylist={!item.stylist}>
            <ItemHeader>
              <ItemName>{item.nameBn}</ItemName>
              <ItemPrice>{item.priceFormatted}</ItemPrice>
            </ItemHeader>
            <StylistButton $missing={!item.stylist} onClick={() => openPicker(item)}>
              {item.stylist
                ? `${t.createSale.stylist}: ${item.stylist.nameBn} ✓`
                : `${t.createSale.selectStylist} ▾`}
            </StylistButton>
            <StylistButton $missing={false} onClick={() => onRemoveItem(item.id)}>
              মুছুন
            </StylistButton>
          </ItemCard>
        ))}

        <OfferButton onClick={() => setShowOffers((open) => !open)}>
          {t.createSale.addOfferCode}
        </OfferButton>

        {showOffers && (
          <OfferChips>
            {offers
              .filter((offer) => offer.isActive)
              .map((offer) => (
                <Chip
                  key={offer.id}
                  $active={isDiscountApplied(offer.id)}
                  onClick={() => onToggleDiscount(offer)}
                >
                  {offer.nameBn} ({offer.displayLabel})
                </Chip>
              ))}
          </OfferChips>
        )}

        <OfferButton
          onClick={() => {
            if (showFlatDiscount) {
              onSetCustomDiscount(0);
              setShowFlatDiscount(false);
            } else {
              setShowFlatDiscount(true);
            }
          }}
        >
          {showFlatDiscount ? t.createSale.removeDiscount : t.createSale.addFlatDiscount}
        </OfferButton>

        {showFlatDiscount && (
          <DiscountField>
            <FieldLabel>{t.createSale.flatDiscount}</FieldLabel>
            <Input
              type="number"
              min="0"
              inputMode="numeric"
              value={customDiscount || ''}
              onChange={(e) => onSetCustomDiscount(parseInt(e.target.value, 10) || 0)}
              placeholder={t.createSale.flatDiscountPlaceholder}
            />
          </DiscountField>
        )}

        {appliedDiscounts.length > 0 && (
          <>
            <SummaryRow>
              <span>{t.createSale.subtotal}</span>
              <span>{subtotalFormatted}</span>
            </SummaryRow>
            {appliedDiscounts.map((discount) => (
              <DiscountRow key={discount.offerId}>
                <span>{discount.offerNameBn}</span>
                <span>-{discount.discountFormatted}</span>
              </DiscountRow>
            ))}
          </>
        )}

        <TotalRow>
          <TotalLabel>{t.createSale.total}</TotalLabel>
          <TotalValue>{totalFormatted}</TotalValue>
        </TotalRow>

        <PayLabel>{t.createSale.paymentMethod}</PayLabel>
        <PayGrid>
          {([
            ['cash', t.createSale.cash],
            ['card', t.createSale.card],
            ['bkash', t.createSale.bkash],
            ['split', t.createSale.split],
          ] as Array<[PaymentMethod, string]>).map(([method, label]) => (
            <PayButton
              key={method}
              $active={payment.method === method}
              onClick={() => onSetPaymentMethod(method)}
            >
              {label}
            </PayButton>
          ))}
        </PayGrid>

        {payment.method === 'bkash' && (
          <Input
            value={payment.bkashTransactionId || ''}
            onChange={(e) => onSetBkashTransactionId(e.target.value)}
            placeholder={t.createSale.bkashTransactionIdPlaceholder}
          />
        )}

        {payment.method === 'split' && (
          <SplitRow>
            <div>
              <FieldLabel>{t.createSale.cash}</FieldLabel>
              <Input
                type="number"
                value={payment.cashAmount ?? ''}
                onChange={(e) =>
                  onSetSplitAmounts(parseInt(e.target.value, 10) || 0, payment.cardAmount ?? 0)
                }
              />
            </div>
            <div>
              <FieldLabel>{t.createSale.card}</FieldLabel>
              <Input
                type="number"
                value={payment.cardAmount ?? ''}
                onChange={(e) =>
                  onSetSplitAmounts(payment.cashAmount ?? 0, parseInt(e.target.value, 10) || 0)
                }
              />
            </div>
          </SplitRow>
        )}
      </Sheet>

      <Footer>
        {checkoutError && <Hint>{checkoutError}</Hint>}
        <SaveButton
          $disabled={!canCheckout || checkingOut}
          disabled={!canCheckout || checkingOut}
          onClick={onCheckout}
        >
          {checkingOut ? t.common.loading : t.createSale.createSaleButton}
        </SaveButton>
        {!allItemsHaveStylist && <Hint>{t.createSale.selectAllStylists}</Hint>}
      </Footer>

      {pickerItem && (
        <PickerOverlay onClick={() => setPickerItemId(null)}>
          <PickerCard onClick={(e) => e.stopPropagation()}>
            <PickerTitle>
              {pickerItem.nameBn} — {t.createSale.stylist}
            </PickerTitle>
            {staff.map((person) => (
              <StaffButton
                key={person.id}
                $active={pendingStylist?.id === person.id}
                onClick={() => setPendingStylist(person)}
              >
                {person.nameBn}
                {pendingStylist?.id === person.id ? ' ✓' : ''}
              </StaffButton>
            ))}
            <ConfirmButton onClick={confirmPicker}>{t.createSale.confirmStylist}</ConfirmButton>
          </PickerCard>
        </PickerOverlay>
      )}
    </Overlay>
  );
};
