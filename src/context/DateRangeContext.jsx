import React, { createContext, useContext, useState } from 'react';
import { DATE_RANGES, rangeLabel } from '../utils/selectors';

const DateRangeContext = createContext(null);

export const DateRangeProvider = ({ children }) => {
  const [range, setRange] = useState('6m');

  return (
    <DateRangeContext.Provider
      value={{
        range,
        setRange,
        rangeLabel: rangeLabel(range),
        options: DATE_RANGES,
      }}
    >
      {children}
    </DateRangeContext.Provider>
  );
};

export const useDateRange = () => {
  const ctx = useContext(DateRangeContext);
  if (!ctx) {
    throw new Error('useDateRange must be used inside DateRangeProvider');
  }
  return ctx;
};
