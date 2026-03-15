// Turkish market historical annual returns (approximate %, nominal)
// Sources: TCMB, BIST, Investing.com historical data

export const historicalReturns: Record<string, Record<number, number>> = {
  bist100: {
    2005: 59.3, 2006: -1.7, 2007: 42.0, 2008: -51.6, 2009: 96.6,
    2010: 24.9, 2011: -22.3, 2012: 52.6, 2013: -13.3, 2014: 26.4,
    2015: -16.3, 2016: 8.9, 2017: 47.6, 2018: -20.7, 2019: 25.4,
    2020: 29.1, 2021: 25.8, 2022: 196.6, 2023: 37.0, 2024: 34.0,
  },
  gold: {
    2005: 21.0, 2006: 40.0, 2007: 20.0, 2008: 30.0, 2009: 12.0,
    2010: 25.0, 2011: 17.0, 2012: 5.0, 2013: 14.0, 2014: 16.0,
    2015: 22.0, 2016: 28.0, 2017: 14.0, 2018: 33.0, 2019: 42.0,
    2020: 36.0, 2021: 51.0, 2022: 78.0, 2023: 55.0, 2024: 50.0,
  },
  usdtry: {
    2005: -5.0, 2006: 5.0, 2007: -17.0, 2008: 30.0, 2009: -1.5,
    2010: -3.0, 2011: 22.0, 2012: -6.0, 2013: 20.0, 2014: 9.0,
    2015: 25.0, 2016: 17.0, 2017: 7.0, 2018: 40.0, 2019: 11.0,
    2020: 24.0, 2021: 78.0, 2022: 42.0, 2023: 37.0, 2024: 20.0,
  },
  deposit: {
    2005: 16.0, 2006: 15.0, 2007: 17.0, 2008: 18.0, 2009: 11.0,
    2010: 8.0, 2011: 9.5, 2012: 9.0, 2013: 8.0, 2014: 9.5,
    2015: 10.5, 2016: 10.0, 2017: 12.0, 2018: 20.0, 2019: 18.0,
    2020: 12.0, 2021: 17.0, 2022: 25.0, 2023: 42.0, 2024: 45.0,
  },
};

export const historicalInflation: Record<number, number> = {
  2005: 7.7, 2006: 9.7, 2007: 8.4, 2008: 10.1, 2009: 6.5,
  2010: 6.4, 2011: 10.4, 2012: 6.2, 2013: 7.4, 2014: 8.2,
  2015: 8.8, 2016: 8.5, 2017: 11.9, 2018: 20.3, 2019: 11.8,
  2020: 14.6, 2021: 36.1, 2022: 64.3, 2023: 64.8, 2024: 44.4,
};

export const assetClassLabels: Record<string, string> = {
  bist100: 'BIST 100 (Borsa)',
  gold: 'Altin (TL)',
  usdtry: 'Dolar (USD/TRY)',
  deposit: 'Mevduat Faizi',
};

export const assetClassColors: Record<string, string> = {
  bist100: '#3b82f6',
  gold: '#eab308',
  usdtry: '#10b981',
  deposit: '#8b5cf6',
};

export const getAvailableYears = (): number[] => {
  return Object.keys(historicalInflation).map(Number).sort((a, b) => a - b);
};

export const getHistoricalStdDev = (assetClass: string, startYear: number, endYear: number): number => {
  const data = historicalReturns[assetClass];
  if (!data) return 10;

  const years = Object.keys(data).map(Number).filter(y => y >= startYear && y <= endYear);
  if (years.length < 2) return 10;

  const returns = years.map(y => data[y]);
  const mean = returns.reduce((s, v) => s + v, 0) / returns.length;
  const variance = returns.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / (returns.length - 1);

  return Math.sqrt(variance);
};
