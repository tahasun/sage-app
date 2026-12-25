import React from 'react';
import styled from 'styled-components';
import { SectionInfo, SectionType } from '@domain/value-objects/Category';

const ListContainer = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const SectionItem = styled.div<{ $active: boolean }>`
  display: flex;
  align-items: center;
  padding: 10px 12px;
  font-size: 14px;
  font-weight: 500;
  color: ${(props) => (props.$active ? '#5c7a52' : '#333')};
  background: ${(props) => (props.$active ? '#f0f7ed' : 'transparent')};
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    background: ${(props) => (props.$active ? '#f0f7ed' : '#f5f5f5')};
  }
`;

const SectionName = styled.span`
  flex: 1;
`;

const ServiceCount = styled.span`
  font-size: 12px;
  color: #888;
  background: #f0f0f0;
  padding: 2px 6px;
  border-radius: 10px;
`;

const PackagesItem = styled.div<{ $active: boolean }>`
  display: flex;
  align-items: center;
  padding: 10px 12px;
  font-size: 14px;
  font-weight: 500;
  color: ${(props) => (props.$active ? 'white' : '#333')};
  background: ${(props) => (props.$active ? '#5c7a52' : 'transparent')};
  border-radius: 6px;
  cursor: pointer;
  margin-bottom: 8px;
  transition: all 0.15s;

  &:hover {
    background: ${(props) => (props.$active ? '#5c7a52' : '#f5f5f5')};
  }
`;

interface SectionTreeProps {
  sections: Array<SectionInfo & { serviceCount: number }>;
  activeSection: SectionType | null;
  onSelectSection: (section: SectionType | null) => void;
}

export const SectionTree: React.FC<SectionTreeProps> = ({
  sections,
  activeSection,
  onSelectSection,
}) => {
  return (
    <ListContainer>
      <PackagesItem $active={activeSection === null} onClick={() => onSelectSection(null)}>
        প্যাকেজ
      </PackagesItem>

      {sections.map((section) => (
        <SectionItem
          key={section.id}
          $active={activeSection === section.id}
          onClick={() => onSelectSection(section.id)}
        >
          <SectionName>{section.nameBn}</SectionName>
          {section.serviceCount > 0 && <ServiceCount>{section.serviceCount}</ServiceCount>}
        </SectionItem>
      ))}
    </ListContainer>
  );
};
