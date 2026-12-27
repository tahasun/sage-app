import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { theme } from '../../theme';

const Bar = styled.nav`
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  width: min(100%, ${theme.phone});
  margin: 0 auto;
  box-sizing: border-box;
  height: calc(${theme.navHeight} + env(safe-area-inset-bottom));
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0;
  padding: 0 0 env(safe-area-inset-bottom);
  background: ${theme.bg};
  z-index: 40;

  @media print {
    display: none !important;
  }
`;

const Item = styled(NavLink)<{ $active: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  min-height: 0;
  border-radius: 0;
  border: 1px solid ${(p) => (p.$active ? theme.dark : theme.line)};
  background: ${(p) => (p.$active ? theme.dark : theme.card)};
  color: ${(p) => (p.$active ? '#fff' : theme.ink)};
  font-size: 15px;
  font-weight: 600;
`;

const items = [
  { to: '/', label: 'বিক্রয়', match: (path: string) => path === '/' || path.startsWith('/edit') },
  { to: '/sales', label: 'রেকর্ড', match: (path: string) => path.startsWith('/sales') },
  { to: '/catalog', label: 'ক্যাটালগ', match: (path: string) => path.startsWith('/catalog') },
  { to: '/offers', label: 'অফার', match: (path: string) => path.startsWith('/offers') },
];

export const BottomNav: React.FC = () => {
  const location = useLocation();

  if (location.pathname.startsWith('/invoice')) {
    return null;
  }

  return (
    <Bar>
      {items.map((item) => (
        <Item key={item.to} to={item.to} $active={item.match(location.pathname)}>
          {item.label}
        </Item>
      ))}
    </Bar>
  );
};
