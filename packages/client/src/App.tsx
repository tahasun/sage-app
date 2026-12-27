import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import styled from 'styled-components';
import { DIProvider } from '@presentation/contexts/DIContext';
import { CreateSalePage } from '@presentation/pages/CreateSalePage';
import { EditSalePage } from '@presentation/pages/EditSalePage';
import { InvoicePreviewPage } from '@presentation/pages/InvoicePreviewPage';
import { SalesRecordsPage } from '@presentation/pages/SalesRecordsPage';
import { CatalogManagementPage } from '@presentation/pages/CatalogManagementPage';
import { OffersPage } from '@presentation/pages/OffersPage';
import { BottomNav } from '@presentation/components/BottomNav';
import { PinGate } from '@presentation/components/PinGate/PinGate';
import { theme } from '@presentation/theme';

const AppContainer = styled.div`
  min-height: 100dvh;
  background: ${theme.bg};
`;

const PhoneShell = styled.div`
  width: min(100%, ${theme.phone});
  min-height: 100dvh;
  margin: 0 auto;
  position: relative;
  background: ${theme.bg};
`;

const MainContent = styled.main`
  min-height: 100dvh;
`;

function App() {
  return (
    <DIProvider>
      <BrowserRouter>
        <AppContainer>
          <PhoneShell>
            <PinGate>
              <MainContent>
                <Routes>
                  <Route path="/" element={<CreateSalePage />} />
                  <Route path="/edit/:id" element={<EditSalePage />} />
                  <Route path="/invoice/:id" element={<InvoicePreviewPage />} />
                  <Route path="/sales" element={<SalesRecordsPage />} />
                  <Route path="/catalog" element={<CatalogManagementPage />} />
                  <Route path="/offers" element={<OffersPage />} />
                </Routes>
              </MainContent>
              <BottomNav />
            </PinGate>
          </PhoneShell>
        </AppContainer>
      </BrowserRouter>
    </DIProvider>
  );
}

export default App;
