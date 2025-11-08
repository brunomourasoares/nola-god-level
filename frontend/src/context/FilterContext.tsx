import React, { createContext, useState, useContext, useMemo } from 'react';
import type { FilterParams, FilterContextType } from '../types';

const FilterContext = createContext<FilterContextType | undefined>(undefined);

const defaultFilters: FilterParams = {
  startDate: undefined,
  endDate: undefined,
  storeId: undefined,
  channelId: undefined,
  saleStatus: 'ALL',
  paymentTypeId: undefined,
  dayOfWeek: undefined,
  hourMin: undefined,
  hourMax: undefined,
  limit: 50,
  offset: 0,
  sortBy: undefined,
  sortOrder: 'asc' as const,
};

export const FilterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [filters, setFilters] = useState<FilterParams>(defaultFilters);
  const [tempFilters, setTempFilters] = useState<FilterParams>(defaultFilters);

  const updateFilter = (key: keyof FilterParams, value: any) => {
    setTempFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const applyFilters = () => {
    setFilters(tempFilters);
  };

  const clearFilters = () => {
    setTempFilters(defaultFilters);
    setFilters(defaultFilters);
  };

  const contextValue = useMemo(() => ({ filters, tempFilters, setFilters, updateFilter, applyFilters, clearFilters }), [filters, tempFilters]);

  return (
    <FilterContext.Provider value={contextValue}>
      {children}
    </FilterContext.Provider>
  );
};

export const useFilter = () => {
  const context = useContext(FilterContext);
  if (!context) {
    throw new Error('useFilter must be used within FilterProvider');
  }
  return context;
};
