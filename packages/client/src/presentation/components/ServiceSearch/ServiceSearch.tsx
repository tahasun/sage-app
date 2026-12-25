import React, { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { ServiceDTO } from '@application/dto/ServiceDTO';
import { t } from '@i18n';
import { theme } from '../../theme';

const Container = styled.div`
  position: relative;
`;

const SearchInput = styled.input`
  width: 100%;
  min-height: 52px;
  padding: 0 16px;
  font-size: 15px;
  border: 1.5px dashed ${theme.line};
  border-radius: ${theme.radius};
  outline: none;
  background: ${theme.card};
  color: ${theme.ink};
  text-align: center;

  &:focus {
    border-color: ${theme.sage};
    border-style: solid;
    text-align: left;
  }
`;

const Dropdown = styled.div`
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  margin-top: 4px;
  background: ${theme.card};
  border: 1px solid ${theme.line};
  border-radius: ${theme.radius};
  max-height: 240px;
  overflow-y: auto;
  z-index: 10;
`;

const DropdownItem = styled.button`
  width: 100%;
  padding: 12px 16px;
  font-size: 15px;
  background: none;
  border: none;
  display: flex;
  justify-content: space-between;
  text-align: left;
`;

const NoResults = styled.div`
  padding: 16px;
  text-align: center;
  color: ${theme.muted};
  font-size: 14px;
`;

interface ServiceSearchProps {
  services: ServiceDTO[];
  excludeIds: string[];
  onSelect: (service: ServiceDTO) => void;
  placeholder?: string;
}

export const ServiceSearch: React.FC<ServiceSearchProps> = ({
  services,
  excludeIds,
  onSelect,
  placeholder = t.catalog.searchServices,
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const availableServices = services.filter((s) => !excludeIds.includes(s.id));

  const filteredServices = query.trim()
    ? availableServices.filter(
        (s) =>
          s.titleBn.toLowerCase().includes(query.toLowerCase()) ||
          s.title.toLowerCase().includes(query.toLowerCase())
      )
    : availableServices;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (service: ServiceDTO) => {
    onSelect(service);
    setQuery('');
    setIsOpen(false);
  };

  return (
    <Container ref={containerRef}>
      <SearchInput
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setIsOpen(true)}
        placeholder={placeholder}
      />

      {isOpen && (
        <Dropdown>
          {filteredServices.length > 0 ? (
            filteredServices.map((service) => (
              <DropdownItem key={service.id} type="button" onClick={() => handleSelect(service)}>
                <span>{service.titleBn}</span>
                <span>{service.displayPriceFormatted}</span>
              </DropdownItem>
            ))
          ) : (
            <NoResults>কোনো সেবা পাওয়া যায়নি</NoResults>
          )}
        </Dropdown>
      )}
    </Container>
  );
};
