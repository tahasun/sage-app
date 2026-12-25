import React from 'react';
import styled from 'styled-components';
import { theme } from '../../theme';

const Banner = styled.div`
  background: #fdecea;
  color: ${theme.danger};
  border: 1px solid #f0c2bc;
  border-radius: 12px;
  padding: 12px 14px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.45;
  margin: 0 0 14px;
`;

export const ErrorBanner: React.FC<{ message: string | null | undefined }> = ({ message }) => {
  if (!message) return null;
  return <Banner role="alert">{message}</Banner>;
};
