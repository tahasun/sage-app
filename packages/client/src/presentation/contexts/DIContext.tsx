import React, { createContext, useContext, ReactNode } from 'react';
import { DIContainer } from '@di/container';

// Context for Dependency Injection
const DIContext = createContext<DIContainer | null>(null);

interface DIProviderProps {
  children: ReactNode;
}

export const DIProvider: React.FC<DIProviderProps> = ({ children }) => {
  const container = DIContainer.getInstance();

  return <DIContext.Provider value={container}>{children}</DIContext.Provider>;
};

export const useDI = (): DIContainer => {
  const context = useContext(DIContext);
  if (!context) {
    throw new Error('useDI must be used within a DIProvider');
  }
  return context;
};
