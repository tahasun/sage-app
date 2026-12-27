import React, { useState } from 'react';
import styled from 'styled-components';
import { Price } from '@domain/value-objects/Price';

const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  box-sizing: border-box;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background: white;
  border-radius: 12px;
  padding: 20px 16px 16px;
  max-width: 400px;
  width: 100%;
  max-height: calc(100dvh - 32px);
  overflow-y: auto;
  box-sizing: border-box;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;

const Title = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin: 0;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 24px;
  color: #888;
  cursor: pointer;
  padding: 0;
  line-height: 1;

  &:hover {
    color: #333;
  }
`;

const ServiceName = styled.p`
  font-size: 16px;
  color: #666;
  margin: 0 0 8px 0;
`;

const PriceRange = styled.p`
  font-size: 14px;
  color: #888;
  margin: 0 0 24px 0;
`;

const PriceInputWrapper = styled.div`
  position: relative;
  margin-bottom: 16px;
`;

const PriceInput = styled.input`
  width: 100%;
  padding: 16px 50px 16px 16px;
  font-size: 24px;
  font-weight: 600;
  text-align: center;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  outline: none;
  transition: border-color 0.15s;

  &:focus {
    border-color: #5c7a52;
  }

  &::placeholder {
    color: #ccc;
  }
`;

const CurrencySymbol = styled.span`
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 20px;
  color: #888;
`;

const QuickPrices = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 24px;
`;

const QuickPriceButton = styled.button<{ $active: boolean }>`
  padding: 8px 16px;
  border: 1px solid ${(props) => (props.$active ? '#5c7a52' : '#e0e0e0')};
  border-radius: 20px;
  background: ${(props) => (props.$active ? '#f0f7ed' : 'white')};
  font-size: 14px;
  color: ${(props) => (props.$active ? '#5c7a52' : '#333')};
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    border-color: #5c7a52;
  }
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 12px;
`;

const CancelButton = styled.button`
  flex: 1;
  padding: 14px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: white;
  font-size: 14px;
  font-weight: 500;
  color: #666;
  cursor: pointer;

  &:hover {
    border-color: #999;
  }
`;

const ConfirmButton = styled.button`
  flex: 1;
  padding: 14px;
  border: none;
  border-radius: 8px;
  background: #5c7a52;
  font-size: 14px;
  font-weight: 500;
  color: white;
  cursor: pointer;

  &:hover {
    background: #4a6342;
  }

  &:disabled {
    background: #ccc;
    cursor: not-allowed;
  }
`;

interface PriceConfirmModalProps {
  serviceName: string;
  serviceNameBn: string;
  priceMin: number;
  priceMax?: number;
  onConfirm: (price: number) => void;
  onCancel: () => void;
}

export const PriceConfirmModal: React.FC<PriceConfirmModalProps> = ({
  serviceName,
  serviceNameBn,
  priceMin,
  priceMax,
  onConfirm,
  onCancel,
}) => {
  const [price, setPrice] = useState<string>(String(priceMin));

  const priceNum = parseInt(price, 10);
  const isValidPrice = !isNaN(priceNum) && priceNum >= priceMin && (!priceMax || priceNum <= priceMax);

  // Generate quick price options based on the range
  const generateQuickPrices = (): number[] => {
    const prices: number[] = [priceMin];
    if (priceMax) {
      const step = Math.round((priceMax - priceMin) / 4);
      for (let p = priceMin + step; p < priceMax; p += step) {
        prices.push(Math.round(p / 100) * 100); // Round to nearest 100
      }
      prices.push(priceMax);
    } else {
      // If no max, generate some common increments
      const increments = [500, 1000, 1500, 2000];
      increments.forEach((inc) => {
        const p = priceMin + inc;
        if (p <= priceMin * 3) prices.push(p);
      });
    }
    return [...new Set(prices)].sort((a, b) => a - b);
  };

  const quickPrices = generateQuickPrices();

  const handleConfirm = () => {
    if (isValidPrice) {
      onConfirm(priceNum);
    }
  };

  const formatPriceRange = () => {
    const minFormatted = new Price(priceMin).formatBangla();
    if (priceMax) {
      const maxFormatted = new Price(priceMax).formatBangla();
      return `মূল্য সীমা: ${minFormatted} - ${maxFormatted}`;
    }
    return `সর্বনিম্ন মূল্য: ${minFormatted}`;
  };

  return (
    <ModalOverlay onClick={onCancel}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <Title>মূল্য নিশ্চিত করুন</Title>
          <CloseButton onClick={onCancel}>&times;</CloseButton>
        </ModalHeader>

        <ServiceName>{serviceNameBn}</ServiceName>
        <PriceRange>{formatPriceRange()}</PriceRange>

        <PriceInputWrapper>
          <PriceInput
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder={String(priceMin)}
            min={priceMin}
            max={priceMax}
          />
          <CurrencySymbol>৳</CurrencySymbol>
        </PriceInputWrapper>

        <QuickPrices>
          {quickPrices.map((qp) => (
            <QuickPriceButton
              key={qp}
              $active={priceNum === qp}
              onClick={() => setPrice(String(qp))}
            >
              {new Price(qp).formatBangla()}
            </QuickPriceButton>
          ))}
        </QuickPrices>

        <ActionButtons>
          <CancelButton onClick={onCancel}>বাতিল</CancelButton>
          <ConfirmButton onClick={handleConfirm} disabled={!isValidPrice}>
            যোগ করুন
          </ConfirmButton>
        </ActionButtons>
      </ModalContent>
    </ModalOverlay>
  );
};
