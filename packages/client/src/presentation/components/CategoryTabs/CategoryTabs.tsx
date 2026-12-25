import React from 'react';
import styled from 'styled-components';
import { CategoryType } from '@domain/value-objects/Category';
import { t } from '@i18n';
import { theme } from '../../theme';

interface CategoryTabsProps {
  categories: CategoryType[];
  activeCategory?: CategoryType | null;
  selectedCategory?: CategoryType | 'all';
  onCategorySelect?: (category: CategoryType) => void;
  onSelectCategory?: (category: CategoryType | 'all') => void;
  showAll?: boolean;
}

const TabsContainer = styled.div<{ $count: number }>`
  display: grid;
  grid-template-columns: repeat(${(p) => Math.min(p.$count, 5)}, 1fr);
  gap: 8px;
  margin: 16px 0;
`;

const Tab = styled.button<{ $isActive: boolean }>`
  min-height: 44px;
  border-radius: 12px;
  border: 1px solid ${(p) => (p.$isActive ? theme.dark : theme.line)};
  background: ${(p) => (p.$isActive ? theme.dark : theme.card)};
  color: ${(p) => (p.$isActive ? '#fff' : theme.ink)};
  font-size: 15px;
  font-weight: 600;
`;

const categoryLabels: Record<CategoryType, string> = {
  hair: t.categories.hair,
  skin: t.categories.skin,
  nail: t.categories.nail,
  makeup: t.categories.makeup,
};

export const CategoryTabs: React.FC<CategoryTabsProps> = ({
  categories,
  activeCategory,
  selectedCategory,
  onCategorySelect,
  onSelectCategory,
  showAll = false,
}) => {
  const currentCategory = selectedCategory ?? activeCategory;
  const handleSelect = (category: CategoryType | 'all') => {
    if (category === 'all') {
      onSelectCategory?.('all');
    } else {
      onCategorySelect?.(category);
      onSelectCategory?.(category);
    }
  };

  const tabCount = categories.length + (showAll ? 1 : 0);

  return (
    <TabsContainer $count={tabCount}>
      {showAll && (
        <Tab $isActive={currentCategory === 'all'} onClick={() => handleSelect('all')}>
          {t.catalog.all}
        </Tab>
      )}
      {categories.map((category) => (
        <Tab
          key={category}
          $isActive={currentCategory === category}
          onClick={() => handleSelect(category)}
        >
          {categoryLabels[category]}
        </Tab>
      ))}
    </TabsContainer>
  );
};
