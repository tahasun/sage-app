import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { t } from '@i18n';
import {
  ApiError,
  checkHealth,
  clearStoredPin,
  getStoredPin,
  setStoredPin,
  verifyPin,
} from '@infrastructure/http/client';
import { theme } from '../../theme';
import { ErrorBanner } from '../ErrorBanner/ErrorBanner';

const Page = styled.div`
  min-height: 100dvh;
  padding: 48px 20px 32px;
  display: flex;
  flex-direction: column;
  justify-content: center;
`;

const Title = styled.h1`
  margin: 0 0 8px;
  font-size: 28px;
  font-weight: 800;
`;

const Subtitle = styled.p`
  margin: 0 0 24px;
  color: ${theme.muted};
  font-size: 15px;
  line-height: 1.5;
`;

const Label = styled.label`
  display: block;
  font-size: 14px;
  color: ${theme.muted};
  margin-bottom: 8px;
`;

const Input = styled.input`
  width: 100%;
  min-height: 52px;
  border-radius: 12px;
  border: 1px solid ${theme.line};
  padding: 0 14px;
  background: ${theme.card};
  font-size: 22px;
  letter-spacing: 0.28em;
  text-align: center;
`;

const Button = styled.button`
  width: 100%;
  min-height: 52px;
  margin-top: 16px;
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

const Status = styled.div`
  padding: 48px 16px;
  text-align: center;
  color: ${theme.muted};
`;

interface PinGateProps {
  children: React.ReactNode;
}

export const PinGate: React.FC<PinGateProps> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const restore = async () => {
      try {
        await checkHealth();
        const stored = getStoredPin();
        if (!stored) {
          setReady(true);
          return;
        }
        await verifyPin(stored);
        setUnlocked(true);
      } catch (err) {
        clearStoredPin();
        if (err instanceof ApiError && err.status === 401) {
          setError(t.auth.invalidPin);
        } else {
          setError(t.auth.serverUnavailable);
        }
      } finally {
        setReady(true);
      }
    };

    void restore();
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextPin = pin.trim();
    if (nextPin.length < 4) {
      setError(t.auth.pinRequired);
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      await checkHealth();
      await verifyPin(nextPin);
      setStoredPin(nextPin);
      setUnlocked(true);
    } catch (err) {
      clearStoredPin();
      if (err instanceof ApiError && err.status === 401) {
        setError(t.auth.invalidPin);
      } else {
        setError(t.auth.serverUnavailable);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!ready) {
    return <Status>{t.common.loading}</Status>;
  }

  if (unlocked) {
    return <>{children}</>;
  }

  return (
    <Page>
      <Title>{t.auth.title}</Title>
      <Subtitle>{t.auth.subtitle}</Subtitle>
      <ErrorBanner message={error} />
      <form onSubmit={handleSubmit}>
        <Label htmlFor="sage-pin">{t.auth.pinLabel}</Label>
        <Input
          id="sage-pin"
          type="password"
          inputMode="numeric"
          autoComplete="one-time-code"
          value={pin}
          onChange={(event) => setPin(event.target.value)}
          placeholder={t.auth.pinPlaceholder}
        />
        <Button type="submit" disabled={submitting}>
          {submitting ? t.auth.checking : t.auth.unlock}
        </Button>
      </form>
    </Page>
  );
};
