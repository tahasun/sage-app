import React, { useCallback, useState } from 'react';
import styled from 'styled-components';
import { t } from '@i18n';
import { useCatalogManagement } from '../hooks/useCatalogManagement';
import { OfferDTO } from '@application/dto/OfferDTO';
import { OfferType } from '@domain/entities/Offer';
import { OfferList } from '../components/OfferList';
import { OfferDrawer } from '../components/OfferDrawer';
import { theme } from '../theme';
import { ErrorBanner } from '../components/ErrorBanner/ErrorBanner';
import { toUserError } from '../errors';

const Page = styled.div`
  padding: 24px 16px calc(160px + env(safe-area-inset-bottom));
`;

const Title = styled.h1`
  margin: 0 0 16px;
  font-size: 28px;
  font-weight: 800;
`;

const AddButton = styled.button`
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
  font-size: 16px;
  font-weight: 700;
  z-index: 35;
`;

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  height: 100dvh;
  background: ${theme.bg};
  z-index: 50;
  display: flex;
  justify-content: center;
  overflow: hidden;
`;

const Sheet = styled.div`
  width: min(100%, ${theme.phone});
  height: 100%;
  box-sizing: border-box;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
`;

const Loading = styled.div`
  padding: 48px 16px;
  text-align: center;
  color: ${theme.muted};
`;

export const OffersPage: React.FC = () => {
  const { offers, loading, error, createOffer, updateOffer, deleteOffer } = useCatalogManagement();
  const [selectedOffer, setSelectedOffer] = useState<OfferDTO | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const closeDrawer = useCallback(() => {
    setSelectedOffer(null);
    setIsCreating(false);
    setActionError(null);
  }, []);

  if (loading) return <Loading>লোড হচ্ছে...</Loading>;

  const showDrawer = isCreating || selectedOffer !== null;

  return (
    <Page>
      <Title>{t.catalog.offerCodes}</Title>
      <ErrorBanner message={actionError || (error ? t.errors.catalogLoadFailed : null)} />
      <OfferList offers={offers} onSelectOffer={setSelectedOffer} />

      {!showDrawer && (
        <AddButton onClick={() => setIsCreating(true)}>{t.catalog.newOffer}</AddButton>
      )}

      {showDrawer && (
        <Overlay>
          <Sheet>
            <div style={{ padding: '16px 16px 0' }}>
              <ErrorBanner message={actionError} />
            </div>
            <OfferDrawer
              offer={selectedOffer}
              onSave={async (data: { nameBn: string; type: OfferType; value: number; isActive: boolean }) => {
                try {
                  setActionError(null);
                  if (selectedOffer) await updateOffer(selectedOffer.id, data);
                  else await createOffer(data);
                  closeDrawer();
                } catch (err) {
                  setActionError(toUserError(err, t.errors.catalogSaveFailed));
                }
              }}
              onDelete={
                selectedOffer
                  ? async () => {
                      try {
                        setActionError(null);
                        await deleteOffer(selectedOffer.id);
                        closeDrawer();
                      } catch (err) {
                        setActionError(toUserError(err, t.errors.catalogDeleteFailed));
                      }
                    }
                  : undefined
              }
              onCancel={closeDrawer}
            />
          </Sheet>
        </Overlay>
      )}
    </Page>
  );
};
