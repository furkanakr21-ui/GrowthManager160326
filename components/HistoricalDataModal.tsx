import React, { useState, useMemo } from 'react';
import { historicalReturns, historicalInflation, assetClassLabels, assetClassColors, getAvailableYears } from '../data/historicalReturns';
import { FinancialInputs } from '../types';

interface HistoricalDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (customReturns: Record<number, number>, customInflation: Record<number, number>, months: number) => void;
}

export const HistoricalDataModal: React.FC<HistoricalDataModalProps> = ({ isOpen, onClose, onApply }) => {
  const availableYears = useMemo(() => getAvailableYears(), []);
  const minYear = availableYears[0];
  const maxYear = availableYears[availableYears.length - 1];

  const [selectedAsset, setSelectedAsset] = useState<string>('bist100');
  const [startYear, setStartYear] = useState(2010);
  const [endYear, setEndYear] = useState(maxYear);

  const selectedYears = useMemo(() => {
    return availableYears.filter(y => y >= startYear && y <= endYear);
  }, [startYear, endYear, availableYears]);

  const previewData = useMemo(() => {
    const returns = historicalReturns[selectedAsset] || {};
    return selectedYears.map(y => ({
      year: y,
      returnRate: returns[y] ?? 0,
      inflation: historicalInflation[y] ?? 0,
    }));
  }, [selectedAsset, selectedYears]);

  const avgReturn = useMemo(() => {
    if (previewData.length === 0) return 0;
    return previewData.reduce((s, d) => s + d.returnRate, 0) / previewData.length;
  }, [previewData]);

  const avgInflation = useMemo(() => {
    if (previewData.length === 0) return 0;
    return previewData.reduce((s, d) => s + d.inflation, 0) / previewData.length;
  }, [previewData]);

  const handleApply = () => {
    const customReturns: Record<number, number> = {};
    const customInflation: Record<number, number> = {};
    const returns = historicalReturns[selectedAsset] || {};

    selectedYears.forEach((y, i) => {
      customReturns[i + 1] = returns[y] ?? 0;
      customInflation[i + 1] = historicalInflation[y] ?? 0;
    });

    const months = selectedYears.length * 12;
    onApply(customReturns, customInflation, months);
    onClose();
  };

  if (!isOpen) return null;

  const maxAbsReturn = Math.max(...previewData.map(d => Math.abs(d.returnRate)), 1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 border border-gray-100 dark:border-dark-700" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-500/10 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                <path fillRule="evenodd" d="M1 2.75A.75.75 0 011.75 2h16.5a.75.75 0 010 1.5H18v8.75A2.75 2.75 0 0115.25 15h-1.072l.798 3.06a.75.75 0 01-1.452.38L13.41 18H6.59l-.114.44a.75.75 0 01-1.452-.38L5.822 15H4.75A2.75 2.75 0 012 12.25V3.5h-.25A.75.75 0 011 2.75z" clipRule="evenodd" />
              </svg>
            </div>
            Tarihsel Veri
          </h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-dark-700 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-slate-500">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Asset Selection */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
          {Object.entries(assetClassLabels).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setSelectedAsset(key)}
              className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                selectedAsset === key
                  ? 'border-blue-300 dark:border-blue-700 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 shadow-sm'
                  : 'border-slate-200 dark:border-dark-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-dark-700'
              }`}
            >
              <div className="w-2 h-2 rounded-full mb-1 mx-auto" style={{ backgroundColor: assetClassColors[key] }}></div>
              {label}
            </button>
          ))}
        </div>

        {/* Year Range */}
        <div className="flex gap-4 mb-6">
          <div className="flex-1">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1 block">Baslangic</label>
            <select
              value={startYear}
              onChange={(e) => setStartYear(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 dark:border-dark-700 bg-white dark:bg-dark-800 py-2 px-3 text-sm text-slate-800 dark:text-white"
            >
              {availableYears.filter(y => y < endYear).map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div className="flex-1">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1 block">Bitis</label>
            <select
              value={endYear}
              onChange={(e) => setEndYear(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 dark:border-dark-700 bg-white dark:bg-dark-800 py-2 px-3 text-sm text-slate-800 dark:text-white"
            >
              {availableYears.filter(y => y > startYear).map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-slate-50 dark:bg-dark-900/50 rounded-xl p-3 text-center">
            <div className="text-[10px] font-bold text-slate-400 uppercase">Sure</div>
            <div className="text-lg font-extrabold text-slate-800 dark:text-white">{selectedYears.length} Yil</div>
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/10 rounded-xl p-3 text-center">
            <div className="text-[10px] font-bold text-blue-400 uppercase">Ort. Getiri</div>
            <div className="text-lg font-extrabold text-blue-700 dark:text-blue-300">%{avgReturn.toFixed(1)}</div>
          </div>
          <div className="bg-orange-50 dark:bg-orange-900/10 rounded-xl p-3 text-center">
            <div className="text-[10px] font-bold text-orange-400 uppercase">Ort. Enflasyon</div>
            <div className="text-lg font-extrabold text-orange-700 dark:text-orange-300">%{avgInflation.toFixed(1)}</div>
          </div>
        </div>

        {/* Bar Chart Preview */}
        <div className="mb-6 bg-slate-50 dark:bg-dark-900/30 rounded-xl p-4">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-3 uppercase tracking-wide">Yillik Getiriler</div>
          <div className="flex items-end gap-1 h-32">
            {previewData.map(d => {
              const heightPct = Math.abs(d.returnRate) / maxAbsReturn * 100;
              const isNeg = d.returnRate < 0;
              return (
                <div key={d.year} className="flex-1 flex flex-col items-center justify-end h-full relative group">
                  {/* Tooltip */}
                  <div className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 text-white text-[9px] px-1.5 py-0.5 rounded whitespace-nowrap z-10">
                    {d.year}: %{d.returnRate.toFixed(1)}
                  </div>
                  <div
                    className={`w-full rounded-t transition-all ${isNeg ? 'bg-red-400 dark:bg-red-500' : ''}`}
                    style={{
                      height: `${heightPct}%`,
                      minHeight: '2px',
                      backgroundColor: isNeg ? undefined : assetClassColors[selectedAsset],
                      opacity: 0.8,
                    }}
                  ></div>
                  <div className="text-[8px] text-slate-400 mt-1 transform -rotate-45 origin-left">{d.year}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-dark-700 rounded-lg transition-colors"
          >
            Iptal
          </button>
          <button
            onClick={handleApply}
            className="px-6 py-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold rounded-lg shadow-md transition-all"
          >
            Verileri Uygula ({selectedYears.length} Yil)
          </button>
        </div>
      </div>
    </div>
  );
};
