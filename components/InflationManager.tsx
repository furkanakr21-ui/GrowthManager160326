import React from 'react';
import { FinancialInputs } from '../types';

interface InflationManagerProps {
  isOpen: boolean;
  onClose: () => void;
  inputs: FinancialInputs;
  onUpdate: (newCustomInflation: Record<number, number>) => void;
}

export const InflationManager: React.FC<InflationManagerProps> = ({
  isOpen,
  onClose,
  inputs,
  onUpdate,
}) => {
  if (!isOpen) return null;

  const totalYears = Math.ceil(inputs.months / 12);

  const handleCustomChange = (year: number, valueStr: string) => {
    const newVal = parseFloat(valueStr);
    const updated = { ...inputs.customYearlyInflation };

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
               <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-orange-100 dark:bg-orange-500/10 flex items-center justify-center text-orange-600 dark:text-orange-400 shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 sm:w-5 sm:h-5">
                  <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm-2.625 6c-.54 0-.828.419-.936.634a6.75 6.75 0 00-.162.471l-.145.485a7.436 7.436 0 00-.058.291l-.004.024v.01c0 .021.006.044.02.059.014.015.037.024.067.024h1.75c.029 0 .052-.009.066-.024.014-.015.02-.038.02-.06v-.006l.004-.025a1.88 1.88 0 01.06-.29l.144-.486a5.25 5.25 0 01.163-.47c.058-.117.135-.194.272-.194.39 0 .625.337.625.903v.038c0 .26-.063.504-.188.729-.125.224-.319.45-.584.717l-1.603 1.62c-.524.53-.788.853-.941 1.25-.152.395-.23.896-.23 1.503v.023c0 .02.006.044.02.059.014.015.037.024.067.024h1.75c.03 0 .053-.009.067-.024.014-.015.02-.039.02-.06v-.022c0-.363.042-.647.126-.852.083-.205.234-.407.452-.605l1.623-1.485c.34-.31.602-.59.785-.842.184-.25.276-.554.276-.91v-.038c0-1.167-.625-1.903-1.625-1.903zM12 15.75a1.125 1.125 0 100 2.25 1.125 1.125 0 000-2.25z" clipRule="evenodd" />
                </svg>
              </div>
              Yıllık Enflasyon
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
        <div className="px-4 py-3 sm:px-6 bg-orange-50/80 dark:bg-orange-900/20 border-b border-orange-100 dark:border-orange-800/30 flex gap-3 shrink-0 items-start">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-orange-600 dark:text-orange-400 shrink-0 mt-0.5">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z" clipRule="evenodd" />
          </svg>
          <p className="text-xs sm:text-sm text-orange-800 dark:text-orange-200 leading-relaxed">
            Boş bıraktığınız yıllar için varsayılan %{inputs.inflationRate} oranı geçerli olur.
          </p>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar bg-slate-50/50 dark:bg-[#0b1120]">
           <div className="relative">
             {/* Timeline Line */}
             <div className="absolute left-[2.45rem] top-4 bottom-4 w-0.5 bg-slate-200 dark:bg-slate-800 rounded-full z-0"></div>
             
             <div className="space-y-3 relative z-10">
              {Array.from({ length: totalYears }).map((_, idx) => {
                const year = idx + 1;
                const isCustom = inputs.customYearlyInflation[year] !== undefined;

                return (
                  <div key={year} className="flex items-center gap-3 sm:gap-4 group">
                    
                     {/* Year Label (Timeline Node) */}
                    <div className={`
                      w-20 h-8 sm:h-9 shrink-0 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold border-[3px] transition-all z-10
                      ${isCustom 
                        ? 'bg-orange-100 border-white dark:border-slate-900 text-orange-700 dark:bg-orange-900 dark:text-orange-300 ring-1 ring-orange-500 shadow-md' 
                        : 'bg-white border-slate-100 text-slate-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400'
                      }
                    `}>
                      {year}. Yıl
                    </div>
                    
                    {/* Input Field Area */}
                    <div className={`flex-1 flex items-center gap-2 sm:gap-3 p-1 sm:p-1.5 pr-2 sm:pr-3 rounded-xl border transition-all duration-200 ${
                       isCustom 
                       ? 'bg-white dark:bg-slate-800 border-orange-200 dark:border-orange-800 shadow-sm' 
                       : 'bg-transparent border-transparent hover:bg-white/60 dark:hover:bg-slate-800/60 hover:border-slate-200 dark:hover:border-slate-700'
                    }`}>
                      <div className="relative flex-1 group/input h-8 sm:h-9 flex items-center">
                        <input
                          type="number"
                          placeholder=""
                          value={isCustom ? inputs.customYearlyInflation[year] : ''}
                          onChange={(e) => handleCustomChange(year, e.target.value)}
                          className={`
                             block w-full h-full rounded-lg px-2 sm:px-3 text-xs sm:text-sm transition-all outline-none font-medium tabular-nums
                            ${isCustom 
                              ? 'bg-orange-50 dark:bg-orange-900/20 text-orange-900 dark:text-orange-100 placeholder-orange-300' 
                              : 'bg-transparent text-slate-900 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-800 focus:ring-1 focus:ring-orange-500'
                            }
                          `}
                        />
                        {/* Ghost Text for Default Value - Only shown when not custom */}
                         {!isCustom && (
                             <div className="absolute inset-0 px-2 sm:px-3 flex items-center pointer-events-none">
                                <span className="text-slate-400/80 text-xs sm:text-sm group-focus-within/input:hidden">
                                  %{inputs.inflationRate}
                                </span>
                             </div>
                         )}

                         {isCustom && (
                           <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-orange-500 pointer-events-none">%</span>
                         )}
                      </div>
                      
                      {/* Reset Button */}
                      <div className="text-right min-w-[30px] flex justify-end">
                          {isCustom && (
                            <button 
                              onClick={() => handleCustomChange(year, '')}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                              title="Sıfırla"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                                <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                              </svg>
                            </button>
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
            className="px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-xl shadow-lg shadow-orange-500/30 transition-all active:scale-95 text-xs sm:text-sm"
          >
            Kaydet
          </button>
        </div>
      </div>
    </div>
  );
};