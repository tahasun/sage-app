import React from 'react';
import styled from 'styled-components';
import { t } from '@i18n';

export type DateRangeType = 'day' | 'week' | 'month';

interface DateStepperProps {
  date: Date;
  rangeType: DateRangeType;
  salesCount: number;
  onDateChange: (date: Date) => void;
  onRangeTypeChange: (type: DateRangeType) => void;
  onGoToToday: () => void;
}

const Container = styled.div`
  background-color: white;
  border-radius: 8px;
  padding: 16px;
`;

const TabsRow = styled.div`
  display: flex;
  gap: 0;
  margin-bottom: 16px;
`;

const Tab = styled.button<{ $isActive: boolean }>`
  flex: 1;
  padding: 10px 16px;
  font-size: 14px;
  font-weight: 500;
  border: 1px solid #e0e0e0;
  cursor: pointer;
  background-color: ${(props) => (props.$isActive ? '#5c7a52' : 'white')};
  color: ${(props) => (props.$isActive ? 'white' : '#333')};
  transition: all 0.2s ease;

  &:first-child {
    border-radius: 6px 0 0 6px;
  }

  &:last-child {
    border-radius: 0 6px 6px 0;
  }

  &:not(:last-child) {
    border-right: none;
  }
`;

const DateDisplay = styled.div`
  font-size: 14px;
  color: #333;
  margin-bottom: 12px;
`;

const StepperRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
`;

const StepButton = styled.button`
  background-color: white;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 18px;
  color: #333;

  &:hover {
    background-color: #f5f5f5;
  }
`;

const DateText = styled.span`
  flex: 1;
  text-align: center;
  font-size: 14px;
  color: #333;
`;

const TodayButton = styled.button`
  width: 100%;
  padding: 10px;
  background-color: white;
  border: 1px solid #5c7a52;
  border-radius: 6px;
  color: #5c7a52;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: #f0f5ef;
  }
`;

const formatDateBangla = (date: Date): string => {
  const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  const months = [
    'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
    'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
  ];

  const day = date.getDate().toString().split('').map((d) => banglaDigits[parseInt(d)]).join('');
  const month = months[date.getMonth()];
  const year = date.getFullYear().toString().split('').map((d) => banglaDigits[parseInt(d)]).join('');

  return `${day} ${month} ${year}`;
};

const toBanglaNumber = (num: number): string => {
  const banglaDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return num.toString().split('').map((d) => banglaDigits[parseInt(d)] || d).join('');
};

export const DateStepper: React.FC<DateStepperProps> = ({
  date,
  rangeType,
  salesCount,
  onDateChange,
  onRangeTypeChange,
  onGoToToday,
}) => {
  const handlePrevious = () => {
    const newDate = new Date(date);
    switch (rangeType) {
      case 'day':
        newDate.setDate(newDate.getDate() - 1);
        break;
      case 'week':
        newDate.setDate(newDate.getDate() - 7);
        break;
      case 'month':
        newDate.setMonth(newDate.getMonth() - 1);
        break;
    }
    onDateChange(newDate);
  };

  const handleNext = () => {
    const newDate = new Date(date);
    switch (rangeType) {
      case 'day':
        newDate.setDate(newDate.getDate() + 1);
        break;
      case 'week':
        newDate.setDate(newDate.getDate() + 7);
        break;
      case 'month':
        newDate.setMonth(newDate.getMonth() + 1);
        break;
    }
    onDateChange(newDate);
  };

  return (
    <Container>
      <TabsRow>
        <Tab $isActive={rangeType === 'day'} onClick={() => onRangeTypeChange('day')}>
          {t.salesRecords.day}
        </Tab>
        <Tab $isActive={rangeType === 'week'} onClick={() => onRangeTypeChange('week')}>
          {t.salesRecords.week}
        </Tab>
        <Tab $isActive={rangeType === 'month'} onClick={() => onRangeTypeChange('month')}>
          {t.salesRecords.month}
        </Tab>
      </TabsRow>

      <DateDisplay>
        {formatDateBangla(date)} — {toBanglaNumber(salesCount)}{t.salesRecords.salesCount}
      </DateDisplay>

      <StepperRow>
        <StepButton onClick={handlePrevious}>‹</StepButton>
        <DateText>{formatDateBangla(date)}</DateText>
        <StepButton onClick={handleNext}>›</StepButton>
      </StepperRow>

      <TodayButton onClick={onGoToToday}>{t.salesRecords.showToday}</TodayButton>
    </Container>
  );
};
