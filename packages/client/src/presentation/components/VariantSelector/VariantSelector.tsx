import React, { useState } from 'react';
import styled from 'styled-components';
import { VariantConfig, VariantOption, HairLengthKey, HAIR_LENGTH_LABELS } from '@domain/entities/Service';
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
  max-width: 480px;
  width: 100%;
  max-height: calc(100dvh - 32px);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const ModalBody = styled.div`
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  min-height: 0;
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
  margin: 0 0 24px 0;
`;

const Prompt = styled.p`
  font-size: 14px;
  color: #888;
  margin: 0 0 16px 0;
`;

// Length selector - Hybrid stepper with tiles
const LengthSelector = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const LengthStepper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-bottom: 8px;
`;

const StepperButton = styled.button`
  width: 40px;
  height: 40px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: white;
  font-size: 20px;
  color: #333;
  cursor: pointer;
  transition: all 0.15s;

  &:hover:not(:disabled) {
    border-color: #5c7a52;
    background: #f0f7ed;
  }

  &:disabled {
    color: #ccc;
    cursor: not-allowed;
  }
`;

const StepperValue = styled.div`
  min-width: 100px;
  text-align: center;
`;

const StepperLabel = styled.div`
  font-size: 18px;
  font-weight: 600;
  color: #333;
`;

const StepperSubLabel = styled.div`
  font-size: 12px;
  color: #888;
`;

const LengthTiles = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
`;

const LengthTile = styled.button<{ $active: boolean }>`
  padding: 12px 8px;
  border: 2px solid ${(props) => (props.$active ? '#5c7a52' : '#e0e0e0')};
  border-radius: 8px;
  background: ${(props) => (props.$active ? '#f0f7ed' : 'white')};
  cursor: pointer;
  transition: all 0.15s;
  text-align: center;

  &:hover {
    border-color: #5c7a52;
  }
`;

const TileNumber = styled.div<{ $active: boolean }>`
  font-size: 20px;
  font-weight: 600;
  color: ${(props) => (props.$active ? '#5c7a52' : '#333')};
`;

const TileLabel = styled.div`
  font-size: 11px;
  color: #888;
  margin-top: 2px;
`;

const TilePrice = styled.div<{ $active: boolean }>`
  font-size: 12px;
  font-weight: 500;
  color: ${(props) => (props.$active ? '#5c7a52' : '#666')};
  margin-top: 4px;
`;

// Duration selector - Chips
const DurationChips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
`;

const DurationChip = styled.button<{ $active: boolean }>`
  padding: 12px 20px;
  border: 2px solid ${(props) => (props.$active ? '#5c7a52' : '#e0e0e0')};
  border-radius: 24px;
  background: ${(props) => (props.$active ? '#f0f7ed' : 'white')};
  cursor: pointer;
  transition: all 0.15s;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;

  &:hover {
    border-color: #5c7a52;
  }
`;

const ChipLabel = styled.span<{ $active: boolean }>`
  font-size: 14px;
  font-weight: 500;
  color: ${(props) => (props.$active ? '#5c7a52' : '#333')};
`;

const ChipPrice = styled.span<{ $active: boolean }>`
  font-size: 12px;
  color: ${(props) => (props.$active ? '#5c7a52' : '#666')};
`;

// Selected price display
const SelectedPrice = styled.div`
  margin-top: 24px;
  padding: 16px;
  background: #f8f8f8;
  border-radius: 8px;
  text-align: center;
`;

const PriceLabel = styled.div`
  font-size: 12px;
  color: #888;
  margin-bottom: 4px;
`;

const PriceValue = styled.div`
  font-size: 24px;
  font-weight: 600;
  color: #5c7a52;
`;

// Action buttons
const ActionButtons = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 16px;
  flex-shrink: 0;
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

interface VariantSelectorProps {
  serviceName: string;
  serviceNameBn: string;
  variants: VariantConfig;
  onSelect: (option: VariantOption) => void;
  onCancel: () => void;
}

export const VariantSelector: React.FC<VariantSelectorProps> = ({
  serviceName,
  serviceNameBn,
  variants,
  onSelect,
  onCancel,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  const selectedOption = variants.options[selectedIndex];
  const isLength = variants.type === 'length';

  const handlePrev = () => {
    if (selectedIndex > 0) {
      setSelectedIndex(selectedIndex - 1);
    }
  };

  const handleNext = () => {
    if (selectedIndex < variants.options.length - 1) {
      setSelectedIndex(selectedIndex + 1);
    }
  };

  const handleConfirm = () => {
    if (selectedOption) {
      onSelect(selectedOption);
    }
  };

  const formatPrice = (price: number) => new Price(price).formatBangla();

  return (
    <ModalOverlay onClick={onCancel}>
      <ModalContent onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <Title>মূল্য নির্ধারণ</Title>
          <CloseButton onClick={onCancel}>&times;</CloseButton>
        </ModalHeader>

        <ModalBody>
        <ServiceName>{serviceNameBn}</ServiceName>
        <Prompt>{variants.promptBn}</Prompt>

        {isLength ? (
          <LengthSelector>
            <LengthStepper>
              <StepperButton onClick={handlePrev} disabled={selectedIndex === 0}>
                −
              </StepperButton>
              <StepperValue>
                <StepperLabel>
                  {HAIR_LENGTH_LABELS[selectedOption.key as HairLengthKey]?.short || selectedIndex + 1}
                </StepperLabel>
                <StepperSubLabel>{selectedOption.labelBn}</StepperSubLabel>
              </StepperValue>
              <StepperButton onClick={handleNext} disabled={selectedIndex === variants.options.length - 1}>
                +
              </StepperButton>
            </LengthStepper>

            <LengthTiles>
              {variants.options.map((option, index) => (
                <LengthTile
                  key={option.key}
                  $active={selectedIndex === index}
                  onClick={() => setSelectedIndex(index)}
                >
                  <TileNumber $active={selectedIndex === index}>
                    {HAIR_LENGTH_LABELS[option.key as HairLengthKey]?.short || index + 1}
                  </TileNumber>
                  <TileLabel>{option.labelBn}</TileLabel>
                  <TilePrice $active={selectedIndex === index}>{formatPrice(option.price)}</TilePrice>
                </LengthTile>
              ))}
            </LengthTiles>
          </LengthSelector>
        ) : (
          <DurationChips>
            {variants.options.map((option, index) => (
              <DurationChip
                key={option.key}
                $active={selectedIndex === index}
                onClick={() => setSelectedIndex(index)}
              >
                <ChipLabel $active={selectedIndex === index}>{option.labelBn}</ChipLabel>
                <ChipPrice $active={selectedIndex === index}>{formatPrice(option.price)}</ChipPrice>
              </DurationChip>
            ))}
          </DurationChips>
        )}

        <SelectedPrice>
          <PriceLabel>নির্বাচিত মূল্য</PriceLabel>
          <PriceValue>{formatPrice(selectedOption.price)}</PriceValue>
        </SelectedPrice>
        </ModalBody>

        <ActionButtons>
          <CancelButton onClick={onCancel}>বাতিল</CancelButton>
          <ConfirmButton onClick={handleConfirm}>যোগ করুন</ConfirmButton>
        </ActionButtons>
      </ModalContent>
    </ModalOverlay>
  );
};
