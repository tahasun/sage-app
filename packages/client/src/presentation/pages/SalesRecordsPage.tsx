import React, { useState, useEffect, useCallback } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { t } from '@i18n';
import { useSales } from '../hooks/useSales';
import { useCatalog } from '../hooks/useCatalog';
import { DateRangeType } from '../components/DateStepper';
import { SalesList } from '../components/SalesList';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { SaleDTO } from '@application/dto/SaleDTO';
import { DaySummary, WeekSummary } from '@application/use-cases/GetSalesHistory';
import { addDhakaDays, dhakaDateKey, dhakaDayBounds, formatDhakaDateParts } from '@infrastructure/time/dhaka';
import { theme } from '../theme';
import { ErrorBanner } from '../components/ErrorBanner/ErrorBanner';
import { toUserError } from '../errors';

const Page = styled.div`
  padding: 24px 16px calc(120px + env(safe-area-inset-bottom));
`;

const Title = styled.h1`
  margin: 0 0 16px;
  font-size: 28px;
  font-weight: 800;
`;

const Tabs = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 12px;
`;

const Tab = styled.button<{ $active: boolean }>`
  min-height: 44px;
  border-radius: 12px;
  border: 1px solid ${(p) => (p.$active ? theme.dark : theme.line)};
  background: ${(p) => (p.$active ? theme.dark : theme.card)};
  color: ${(p) => (p.$active ? '#fff' : theme.ink)};
  font-weight: 600;
`;

const DateRow = styled.div`
  display: grid;
  grid-template-columns: 56px 1fr 56px;
  gap: 8px;
  margin-bottom: 16px;
`;

const DateButton = styled.button`
  min-height: 44px;
  border-radius: 12px;
  border: 1px solid ${theme.line};
  background: ${theme.card};
  font-size: 18px;
`;

const DateLabel = styled.div`
  min-height: 44px;
  border-radius: 12px;
  border: 1px solid ${theme.line};
  background: ${theme.card};
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
`;

const SummaryRow = styled.div`
  display: flex;
  justify-content: space-between;
  font-weight: 700;
  margin-bottom: 6px;
`;

const PaySummary = styled.div`
  color: ${theme.muted};
  font-size: 13px;
  margin-bottom: 14px;
`;

const BigTotal = styled.div`
  font-size: 36px;
  font-weight: 800;
  margin: 8px 0 16px;
`;

const Card = styled.button`
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: ${theme.card};
  border: 1px solid ${theme.line};
  border-radius: ${theme.radius};
  padding: 14px 16px;
  margin-bottom: 10px;
  text-align: left;
`;

const Breakdown = styled.div`
  background: ${theme.card};
  border: 1px solid ${theme.line};
  border-radius: ${theme.radius};
  padding: 14px 16px;
  margin-bottom: 10px;
`;

const BreakdownTitle = styled.div`
  color: ${theme.muted};
  font-size: 13px;
  margin-bottom: 8px;
`;

const BreakdownRow = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 4px 0;
`;

const Empty = styled.div`
  padding: 32px 8px;
  text-align: center;
  color: ${theme.muted};
`;

const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const months = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
];

const toBangla = (num: number) =>
  num.toString().split('').map((d) => banglaDigits[parseInt(d, 10)]).join('');

export const SalesRecordsPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    sales,
    loading,
    totalSales,
    totalAmountFormatted,
    dailySummaries,
    weeklySummaries,
    stylistBreakdown,
    paymentBreakdown,
    fetchSales,
    cancelSale,
    selectedSale,
    selectSale,
    error,
  } = useSales();
  const { services, bundles } = useCatalog();
  const displaySales = sales.map((sale) => {
    const items = sale.items.map((item) => ({
      ...item,
      name:
        (item.type === 'bundle'
          ? bundles.find((bundle) => bundle.id === item.referenceId)?.name
          : services.find((service) => service.id === item.referenceId)?.title) || item.name,
    }));
    return {
      ...sale,
      items,
      summary: items.map((item) => item.name || item.nameBn).join(', '),
    };
  });
  const displayServiceBreakdown = displaySales
    .flatMap((sale) => sale.items.map((item) => item.name || item.nameBn))
    .reduce<Array<{ serviceName: string; count: number }>>((rows, serviceName) => {
      const existing = rows.find((row) => row.serviceName === serviceName);
      if (existing) existing.count += 1;
      else rows.push({ serviceName, count: 1 });
      return rows;
    }, [])
    .sort((a, b) => b.count - a.count);
  const [date, setDate] = useState(new Date());
  const [rangeType, setRangeType] = useState<DateRangeType>('day');
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  useEffect(() => {
    fetchSales(date, rangeType);
  }, [date, rangeType, fetchSales]);

  const shiftDate = (direction: number) => {
    const key = dhakaDateKey(date);
    if (rangeType === 'day') {
      setDate(dhakaDayBounds(addDhakaDays(key, direction)).start);
    } else if (rangeType === 'week') {
      setDate(dhakaDayBounds(addDhakaDays(key, direction * 7)).start);
    } else {
      const parts = formatDhakaDateParts(date);
      const monthIndex = parts.month - 1 + direction;
      const year = parts.year + Math.floor(monthIndex / 12);
      const month = ((monthIndex % 12) + 12) % 12;
      const nextKey = `${year}-${String(month + 1).padStart(2, '0')}-01`;
      setDate(dhakaDayBounds(nextKey).start);
    }
    selectSale(null);
  };

  const dateLabel = () => {
    const parts = formatDhakaDateParts(date);
    if (rangeType === 'month') return `${months[parts.month - 1]} ${toBangla(parts.year)}`;
    return `${toBangla(parts.day)} ${months[parts.month - 1]} ${toBangla(parts.year)}`;
  };

  const handleConfirmCancel = useCallback(async () => {
    if (!selectedSale) return;
    try {
      setCancelError(null);
      await cancelSale(selectedSale.id);
      setShowCancelDialog(false);
      selectSale(null);
      fetchSales(date, rangeType);
    } catch (err) {
      setShowCancelDialog(false);
      setCancelError(toUserError(err, t.errors.cancelFailed));
    }
  }, [selectedSale, cancelSale, selectSale, fetchSales, date, rangeType]);

  return (
    <Page>
      <Title>{t.salesRecords.title}</Title>
      <ErrorBanner message={cancelError || (error ? t.errors.salesLoadFailed : null)} />
      <Tabs>
        {(['day', 'week', 'month'] as DateRangeType[]).map((type) => (
          <Tab
            key={type}
            $active={rangeType === type}
            onClick={() => {
              setRangeType(type);
              selectSale(null);
            }}
          >
            {type === 'day' ? t.salesRecords.day : type === 'week' ? t.salesRecords.week : t.salesRecords.month}
          </Tab>
        ))}
      </Tabs>

      {rangeType !== 'month' && (
        <DateRow>
          <DateButton onClick={() => shiftDate(-1)}>‹</DateButton>
          <DateLabel>{dateLabel()}</DateLabel>
          <DateButton onClick={() => shiftDate(1)}>›</DateButton>
        </DateRow>
      )}

      {loading ? (
        <Empty>লোড হচ্ছে...</Empty>
      ) : rangeType === 'day' ? (
        <>
          <SummaryRow>
            <span>{toBangla(totalSales)}টি বিক্রয়</span>
            <span>{totalAmountFormatted}</span>
          </SummaryRow>
          <PaySummary>
            নগদ {paymentBreakdown.cashFormatted} · কার্ড {paymentBreakdown.cardFormatted} · বিকাশ {paymentBreakdown.bkashFormatted}
          </PaySummary>
          <SalesList
            sales={displaySales}
            selectedSaleId={selectedSale?.id || null}
            onSelectSale={selectSale}
            onEditSale={(sale: SaleDTO) => navigate(`/edit/${sale.id}`)}
            onCancelSale={(sale: SaleDTO) => {
              selectSale(sale);
              setShowCancelDialog(true);
            }}
          />
        </>
      ) : (
        <>
          <div style={{ color: theme.muted, fontSize: 14 }}>
            {rangeType === 'month'
              ? `${months[formatDhakaDateParts(date).month - 1]} ${toBangla(formatDhakaDateParts(date).year)} · ${toBangla(totalSales)}টি বিক্রয়`
              : `${toBangla(totalSales)}টি বিক্রয়`}
          </div>
          <BigTotal>{totalAmountFormatted}</BigTotal>

          {rangeType === 'week' &&
            dailySummaries.map((day: DaySummary, index) => (
              <Card
                key={index}
                onClick={() => {
                  setDate(new Date(day.date));
                  setRangeType('day');
                }}
              >
                <span>{day.dayName}, {day.dateFormatted}</span>
                <span>{day.totalAmountFormatted} ›</span>
              </Card>
            ))}

          {rangeType === 'month' &&
            weeklySummaries.map((week: WeekSummary, index) => (
              <Card
                key={index}
                onClick={() => {
                  setDate(new Date(week.startDate));
                  setRangeType('week');
                }}
              >
                <span>
                  {t.salesRecords.weekNumber} {toBangla(week.weekNumber)} ({week.dateRangeFormatted})
                </span>
                <span>{week.totalAmountFormatted} ›</span>
              </Card>
            ))}

          <Breakdown>
            <BreakdownTitle>{t.salesRecords.byPayment}</BreakdownTitle>
            <BreakdownRow><span>{t.createSale.cash}</span><span>{paymentBreakdown.cashFormatted}</span></BreakdownRow>
            <BreakdownRow><span>{t.createSale.card}</span><span>{paymentBreakdown.cardFormatted}</span></BreakdownRow>
            <BreakdownRow><span>{t.createSale.bkash}</span><span>{paymentBreakdown.bkashFormatted}</span></BreakdownRow>
          </Breakdown>

          {displayServiceBreakdown.length > 0 && (
            <Breakdown>
              <BreakdownTitle>সেবা অনুযায়ী</BreakdownTitle>
              {displayServiceBreakdown.slice(0, 6).map((item) => (
                <BreakdownRow key={item.serviceName}>
                  <span>{item.serviceName}</span>
                  <span>{toBangla(item.count)}</span>
                </BreakdownRow>
              ))}
            </Breakdown>
          )}

          {stylistBreakdown.length > 0 && (
            <Breakdown>
              <BreakdownTitle>{t.salesRecords.byStylelist}</BreakdownTitle>
              {stylistBreakdown.map((item) => (
                <BreakdownRow key={item.stylistName}>
                  <span>{item.stylistName}</span>
                  <span>{toBangla(item.count)}</span>
                </BreakdownRow>
              ))}
            </Breakdown>
          )}
        </>
      )}

      <ConfirmDialog
        isOpen={showCancelDialog}
        title={t.salesRecords.cancelSale}
        message={t.salesRecords.cancelConfirm}
        confirmLabel={t.salesRecords.yesCancel}
        cancelLabel={t.salesRecords.no}
        onConfirm={handleConfirmCancel}
        onCancel={() => setShowCancelDialog(false)}
        variant="danger"
      />
    </Page>
  );
};
