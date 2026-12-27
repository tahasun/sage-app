import React, { useCallback, useMemo, useState } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { t } from '@i18n';
import { useCatalog } from '../hooks/useCatalog';
import { useCart } from '../hooks/useCart';
import { useSales } from '../hooks/useSales';
import { BundleCard } from '../components/BundleCard';
import { ServiceTile } from '../components/ServiceTile';
import { RunningTicket } from '../components/RunningTicket';
import { CategoryTabs } from '../components/CategoryTabs';
import { VariantSelector } from '../components/VariantSelector';
import { PriceConfirmModal } from '../components/PriceConfirmModal';
import { StaffDTO } from '@application/dto/StaffDTO';
import { ServiceDTO } from '@application/dto/ServiceDTO';
import { CategoryType, CATEGORY_SECTIONS } from '@domain/value-objects/Category';
import { VariantOption } from '@domain/entities/Service';
import { theme } from '../theme';
import { toUserError } from '../errors';

const Page = styled.div`
  padding: 24px 16px calc(160px + env(safe-area-inset-bottom));
`;

const Title = styled.h1`
  margin: 0 0 18px;
  font-size: 28px;
  font-weight: 800;
`;

const SectionLabel = styled.div`
  color: ${theme.muted};
  font-size: 14px;
  margin-bottom: 10px;
`;

const BundleList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const ServiceGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
`;

const CartBar = styled.button`
  position: fixed;
  left: 50%;
  bottom: calc(${theme.navHeight} + 8px);
  transform: translateX(-50%);
  width: min(calc(100% - 24px), calc(${theme.phone} - 24px));
  min-height: 52px;
  border: none;
  border-radius: 14px;
  background: ${theme.sage};
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  z-index: 35;
`;

const Message = styled.div`
  padding: 48px 16px;
  text-align: center;
  color: ${theme.muted};
`;

interface PendingService {
  service: ServiceDTO;
  type: 'variant' | 'range';
}

const CATEGORIES: CategoryType[] = ['hair', 'skin', 'nail', 'makeup'];

export const CreateSalePage: React.FC = () => {
  const navigate = useNavigate();
  const { services, bundles, staff, offers, loading, error, createStaff } = useCatalog();
  const [activeCategory, setActiveCategory] = useState<CategoryType>('hair');
  const [pendingService, setPendingService] = useState<PendingService | null>(null);
  const [ticketOpen, setTicketOpen] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);

  const filteredServices = useMemo(() => {
    const sections = CATEGORY_SECTIONS[activeCategory];
    return services.filter(
      (service) =>
        sections.includes(service.section) &&
        !(service.priceType === 'fixed' && service.price === 0)
    );
  }, [services, activeCategory]);

  const cart = useCart();
  const { createSale } = useSales();

  const handleServiceClick = useCallback(
    (service: ServiceDTO) => {
      if (cart.isServiceSelected(service.id)) {
        cart.removeItem(`srv-${service.id}`);
        return;
      }
      if (service.priceType === 'variant' && service.variants) {
        setPendingService({ service, type: 'variant' });
      } else if (service.priceType === 'range' && service.priceMin !== undefined) {
        setPendingService({ service, type: 'range' });
      } else {
        cart.addService(service);
      }
    },
    [cart]
  );

  const handleBundleClick = useCallback(
    (bundle: (typeof bundles)[number]) => {
      if (cart.isBundleSelected(bundle.id)) {
        cart.removeItem(`bnd-${bundle.id}`);
        return;
      }
      cart.addBundle(bundle);
    },
    [cart]
  );

  const handleCheckout = useCallback(async () => {
    if (!cart.canCheckout || checkingOut) return;
    try {
      setCheckingOut(true);
      setCheckoutError(null);
      const sale = await createSale({
        items: cart.getItemsForSale(),
        discounts: cart.getDiscountsForSale(),
        subtotal: cart.subtotal,
        totalDiscount: cart.totalDiscount,
        payment: {
          method: cart.payment.method,
          amount: cart.total,
          bkashTransactionId: cart.payment.bkashTransactionId,
          cashAmount: cart.payment.cashAmount,
          cardAmount: cart.payment.cardAmount,
        },
      });
      cart.clearCart();
      setTicketOpen(false);
      navigate(`/invoice/${sale.id}`);
    } catch (err) {
      setCheckoutError(toUserError(err, t.errors.checkoutFailed));
    } finally {
      setCheckingOut(false);
    }
  }, [cart, checkingOut, createSale, navigate]);

  if (loading) {
    return <Message>লোড হচ্ছে...</Message>;
  }

  return (
    <Page>
      <Title>{t.createSale.title}</Title>
      {error && <Message>{t.errors.catalogLoadFailed}</Message>}

      {bundles.length > 0 && (
        <>
          <SectionLabel>{t.createSale.bundlesSection}</SectionLabel>
          <BundleList>
            {bundles.map((bundle) => (
              <BundleCard
                key={bundle.id}
                bundle={bundle}
                isSelected={cart.isBundleSelected(bundle.id)}
                onSelect={() => handleBundleClick(bundle)}
              />
            ))}
          </BundleList>
        </>
      )}

      <CategoryTabs
        categories={CATEGORIES}
        activeCategory={activeCategory}
        onCategorySelect={setActiveCategory}
      />

      <ServiceGrid>
        {filteredServices.map((service) => (
          <ServiceTile
            key={service.id}
            service={service}
            isSelected={cart.isServiceSelected(service.id)}
            onSelect={() => handleServiceClick(service)}
          />
        ))}
      </ServiceGrid>

      {cart.items.length > 0 && !ticketOpen && (
        <CartBar onClick={() => setTicketOpen(true)}>
          {t.createSale.runningTicket} · {cart.items.length}টি · {cart.totalFormatted} ▲
        </CartBar>
      )}

      {ticketOpen && (
        <RunningTicket
          items={cart.items}
          staff={staff}
          offers={offers}
          subtotal={cart.subtotal}
          subtotalFormatted={cart.subtotalFormatted}
          appliedDiscounts={cart.appliedDiscounts}
          totalDiscount={cart.totalDiscount}
          totalDiscountFormatted={cart.totalDiscountFormatted}
          total={cart.total}
          totalFormatted={cart.totalFormatted}
          customDiscount={cart.customDiscount}
          onSetCustomDiscount={cart.setCustomDiscount}
          payment={cart.payment}
          canCheckout={cart.canCheckout}
          onRemoveItem={cart.removeItem}
          onSetStylist={cart.setStylist}
          onToggleDiscount={cart.toggleDiscount}
          isDiscountApplied={cart.isDiscountApplied}
          onSetPaymentMethod={cart.setPaymentMethod}
          onSetBkashTransactionId={cart.setBkashTransactionId}
          onSetSplitAmounts={cart.setSplitAmounts}
          onCheckout={handleCheckout}
          onAddStaff={createStaff}
          onClearAll={cart.clearCart}
          onClose={() => setTicketOpen(false)}
          checkoutError={checkoutError}
          checkingOut={checkingOut}
        />
      )}

      {pendingService?.type === 'variant' && pendingService.service.variants && (
        <VariantSelector
          serviceName={pendingService.service.title}
          serviceNameBn={pendingService.service.titleBn}
          variants={pendingService.service.variants}
          onSelect={(option: VariantOption) => {
            cart.addService({
              ...pendingService.service,
              displayPrice: option.price,
              displayPriceFormatted: `${option.price} ৳`,
            });
            setPendingService(null);
          }}
          onCancel={() => setPendingService(null)}
        />
      )}

      {pendingService?.type === 'range' && pendingService.service.priceMin !== undefined && (
        <PriceConfirmModal
          serviceName={pendingService.service.title}
          serviceNameBn={pendingService.service.titleBn}
          priceMin={pendingService.service.priceMin}
          priceMax={pendingService.service.priceMax}
          onConfirm={(price: number) => {
            cart.addService({
              ...pendingService.service,
              displayPrice: price,
              displayPriceFormatted: `${price} ৳`,
            });
            setPendingService(null);
          }}
          onCancel={() => setPendingService(null)}
        />
      )}
    </Page>
  );
};
