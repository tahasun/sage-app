import React from 'react';
import styled from 'styled-components';
import { t } from '@i18n';
import { theme } from '../../theme';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  variant?: 'danger' | 'default';
}

const Overlay = styled.div<{ $isOpen: boolean }>`
  position: fixed;
  inset: 0;
  background-color: rgba(28, 28, 28, 0.28);
  display: ${(props) => (props.$isOpen ? 'flex' : 'none')};
  align-items: flex-end;
  justify-content: center;
  z-index: 1000;
`;

const Dialog = styled.div`
  background-color: ${theme.card};
  border-radius: 20px 20px 0 0;
  padding: 20px 16px calc(16px + env(safe-area-inset-bottom));
  width: min(100%, ${theme.phone});
  max-height: 80dvh;
  overflow-y: auto;
  box-sizing: border-box;
`;

const Title = styled.h3`
  font-size: 20px;
  font-weight: 800;
  margin: 0 0 8px;
`;

const Message = styled.p`
  font-size: 14px;
  color: ${theme.muted};
  margin: 0 0 20px;
  line-height: 1.5;
`;

const ButtonRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
`;

const Button = styled.button<{ $variant: 'danger' | 'default' | 'secondary' }>`
  min-height: 48px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 700;

  ${(props) => {
    switch (props.$variant) {
      case 'danger':
        return `
          background-color: ${theme.danger};
          color: white;
          border: none;
        `;
      case 'secondary':
        return `
          background-color: ${theme.card};
          color: ${theme.ink};
          border: 1px solid ${theme.line};
        `;
      default:
        return `
          background-color: ${theme.sage};
          color: white;
          border: none;
        `;
    }
  }}
`;

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = t.common.confirm,
  cancelLabel = t.common.cancel,
  onConfirm,
  onCancel,
  variant = 'default',
}) => {
  if (!isOpen) return null;

  return (
    <Overlay $isOpen={isOpen} onClick={onCancel}>
      <Dialog onClick={(e) => e.stopPropagation()}>
        <Title>{title}</Title>
        <Message>{message}</Message>
        <ButtonRow>
          <Button $variant="secondary" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button $variant={variant} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </ButtonRow>
      </Dialog>
    </Overlay>
  );
};
