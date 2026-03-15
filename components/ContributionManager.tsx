import React from 'react';
import { FinancialInputs } from '../types';
import { getContributionSchedule, formatCurrency } from '../services/calculator';

interface ContributionManagerProps {
  isOpen: boolean;
  onClose: () => void;
  inputs: FinancialInputs;
  onUpdate: (newCustomContributions: Record<number, number>) => void;
}

export const ContributionManager: React.FC<ContributionManagerProps> = ({
  isOpen,
  onClose,
  inputs,
  onUpdate,
}) => {
  if (!isOpen) return null;

  const totalYears = Math.ceil(inputs.months / 12);
  const effectiveSchedule = getContributionSchedule(inputs);

  const handleCustomChange = (year: number, valueStr: string) => {
    const newVal = parseFloat(valueStr);
    const updated = { ...inputs.customYearlyContributions };

    if (isNaN(newVal) || valueStr === '') {
      delete updated[year];
    } else {
      updated[year] = newVal;
    }
    onUpdate(updated);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-6 bg-slate-900/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-none sm:rounded-2xl shadow-2xl w-full max-w-2xl flex flex-col h-[100dvh] sm:h-auto sm:max-h-[90vh] border-0 sm:border border-slate-200 dark:border-slate-800 overflow-hidden ring-1 ring-white/10">
        
        {/* Header */}
        <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shrink-0 z-20">
          <div>
            <h3 className="text-base sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400 shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 sm:w-5 sm:h-5">
                  <path d="M21.731 2.269a2.625 2.625 0 00-3.712 0l-1.157 1.157 3.712 3.712 1.157-1.157a2.625 2.625 0 000-3.712zM19.513 8.199l-3.712-3.712-12.15 12.15a5.25 5.25 0 00-1.32 2.214l-.8 2.685a.75.75 0 00.933.933l2.685-.8a5.25 5.25 0 002.214-1.32L19.513 8.2z" />
                </svg>
              </div>
              Yıllık Katkı Planı
            </h3>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Info Banner */}
        <div className="px-4 py-3 sm:px-6 bg-blue-50/80 dark:bg-blue-900/20 border-b border-blue-100 dark:border-blue-800/30 flex gap-3 shrink-0 items-start">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z" clipRule="evenodd" />
          </svg>
          <p className="text-xs sm:text-sm text-blue-800 dark:text-blue-200 leading-relaxed">
            Buraya gireceğiniz değer, o yılın <strong>yeni başlangıç tutarı</strong> olur.
          </p>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar bg-slate-50/50 dark:bg-[#0b1120]">
          <div className="relative">
             {/* Timeline Line - Perfectly centered with nodes */}
             <div className="absolute left-[2.45rem] top-4 bottom-4 w-0.5 bg-slate-200 dark:bg-slate-800 rounded-full z-0"></div>

             <div className="space-y-3 relative z-10">
              {Array.from({ length: totalYears }).map((_, idx) => {
                const year = idx + 1;
                const isCustom = inputs.customYearlyContributions[year] !== undefined;
                const effectiveValue = effectiveSchedule[idx];

                return (
                  <div key={year} className="flex items-center gap-3 sm:gap-4 group">
                    
                    {/* Year Label (Timeline Node) */}
                    <div className={`
                      w-20 h-8 sm:h-9 shrink-0 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold border-[3px] transition-all z-10
                      ${isCustom 
                        ? 'bg-blue-100 border-white dark:border-slate-900 text-blue-700 dark:bg-blue-900 dark:text-blue-300 ring-1 ring-blue-500 shadow-md' 
                        : 'bg-white border-slate-100 text-slate-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400'
                      }
                    `}>
                      {year}. Yıl
                    </div>
                    
                    {/* Input Field Area */}
                    <div className={`flex-1 flex items-center gap-2 sm:gap-3 p-1 sm:p-1.5 pr-2 sm:pr-3 rounded-xl border transition-all duration-200 ${
                       isCustom 
                       ? 'bg-white dark:bg-slate-800 border-blue-200 dark:border-blue-800 shadow-sm' 
                       : 'bg-transparent border-transparent hover:bg-white/60 dark:hover:bg-slate-800/60 hover:border-slate-200 dark:hover:border-slate-700'
                    }`}>
                      <div className="relative flex-1 group/input h-8 sm:h-9 flex items-center">
                        <input
                          type="number"
                          placeholder="" 
                          value={isCustom ? inputs.customYearlyContributions[year] : ''}
                          onChange={(e) => handleCustomChange(year, e.target.value)}
                          className={`
                            block w-full h-full rounded-lg px-2 sm:px-3 text-xs sm:text-sm transition-all outline-none font-medium tabular-nums
                            ${isCustom 
                              ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-900 dark:text-blue-100 placeholder-blue-300' 
                              : 'bg-transparent text-slate-900 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-800 focus:ring-1 focus:ring-blue-500'
                            }
                          `}
                        />
                         {/* Ghost Text for Default Value - Only shown when not custom */}
                         {!isCustom && (
                             <div className="absolute inset-0 px-2 sm:px-3 flex items-center pointer-events-none">
                                <span className="text-slate-400/80 text-xs sm:text-sm group-focus-within/input:hidden truncate">
                                  {formatCurrency(effectiveValue)}
                                </span>
                             </div>
                         )}
                      </div>

                      {/* Read-only value or Remove Button */}
                      <div className="text-right min-w-[50px] sm:min-w-[70px] flex justify-end items-center gap-1 sm:gap-2">
                        {isCustom ? (
                           <button 
                              onClick={() => handleCustomChange(year, '')}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                              title="Özelleştirmeyi Kaldır"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                                <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                              </svg>
                            </button>
                        ) : (
                           <span className="text-[10px] sm:text-xs font-mono text-slate-400 dark:text-slate-600 hidden sm:inline">Otomatik</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
             </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between items-center shrink-0 mb-safe-area">
           <div className="text-[10px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full">
             Toplam {totalYears} Yıl
           </div>
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/30 transition-all active:scale-95 text-xs sm:text-sm"
          >
            Kaydet
          </button>
        </div>
      </div>
    </div>
  );
};