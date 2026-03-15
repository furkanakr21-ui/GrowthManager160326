import React from 'react';
import { YearData } from '../types';
import { formatCurrency } from '../services/calculator';

interface DetailedTableProps {
  data: YearData[];
}

const HeaderTooltip = ({ text }: { text: string }) => (
  <div className="group/tooltip relative ml-1.5 inline-flex">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 text-slate-400 opacity-60 hover:opacity-100 cursor-help transition-opacity">
      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM8.94 6.94a.75.75 0 11-1.061-1.061 3 3 0 112.871 5.026v.345a.75.75 0 01-1.5 0v-.5c0-.72.57-1.172 1.081-1.287A1.5 1.5 0 108.94 6.94zM10 15a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
    </svg>
    {/* Tooltip positioned BELOW the icon (top-full) to avoid being clipped by the container's top edge */}
    <div className="absolute top-full mt-2 right-0 w-48 p-2.5 bg-slate-800 text-xs text-white font-normal normal-case rounded-lg shadow-xl opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all z-50 text-center leading-relaxed border border-slate-700">
       {text}
       {/* Arrow pointing UP */}
       <div className="absolute -top-1 right-1.5 w-2 h-2 bg-slate-800 border-t border-l border-slate-700 rotate-45"></div>
    </div>
  </div>
);

export const DetailedTable: React.FC<DetailedTableProps> = ({ data }) => {
  return (
    <div className="bg-white dark:bg-dark-800/50 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-dark-700 shadow-xl overflow-hidden animate-fade-in-up flex flex-col max-h-[600px]">
      
      {/* Table Header Container */}
      <div className="px-6 py-4 border-b border-slate-200 dark:border-dark-700 bg-slate-50/50 dark:bg-dark-800/50 flex justify-between items-center shrink-0">
        <div>
           <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-primary-500">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 01-1.125-1.125M3.375 19.5h7.5c.621 0 1.125-.504 1.125-1.125m-9.75 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125m0 3.75h-7.5A1.125 1.125 0 0112 18.375m9.75-12.75c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125m19.5 0v1.5c0 .621-.504 1.125-1.125 1.125M2.25 5.625v1.5c0 .621.504 1.125 1.125 1.125m0 0h17.25m-17.25 0h7.5c.621 0 1.125.504 1.125 1.125M3.375 8.25c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125m17.25-3.75h-7.5c-.621 0-1.125.504-1.125 1.125m8.625-1.125c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125M12 10.875v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 10.875c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125M13.125 12h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125M20.625 10.875v1.5m0-1.5c0 .621-.504 1.125-1.125 1.125M20.625 10.875c.621 0 1.125.504 1.125 1.125m-1.125 0c.621 0 1.125.504 1.125 1.125m-18.375 0h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125M12 13.5v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 13.5c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125M13.125 14.625h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125M20.625 13.5v1.5m0-1.5c0 .621-.504 1.125-1.125 1.125" />
            </svg>
            Aylık Detaylı Döküm
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Her ayın detaylı faiz ve birikim hareketleri</p>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-md bg-slate-200 dark:bg-dark-700 text-slate-600 dark:text-slate-300 font-bold tabular-nums">
          {data.length} Kayıt
        </span>
      </div>

      {/* Table Body Container with Scroll */}
      <div className="overflow-auto custom-scrollbar flex-1 bg-white dark:bg-dark-800">
        <table className="min-w-full divide-y divide-slate-100 dark:divide-dark-700 text-sm">
          <thead className="bg-slate-50 dark:bg-dark-800 sticky top-0 z-20 shadow-sm ring-1 ring-black/5 dark:ring-white/5">
            <tr>
              <th scope="col" className="px-4 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider sticky left-0 bg-slate-50 dark:bg-dark-800 z-10">Zaman</th>
              <th scope="col" className="px-4 py-4 text-right text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider hidden sm:table-cell">
                <div className="flex items-center justify-end">
                  Aylık Yatırım
                </div>
              </th>
              <th scope="col" className="px-4 py-4 text-right text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                 <div className="flex items-center justify-end">
                   Nominal Maliyet
                   <HeaderTooltip text="Cebinizden çıkan toplam nakit miktarı." />
                 </div>
              </th>
              <th scope="col" className="px-4 py-4 text-right text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider hidden md:table-cell">
                 <div className="flex items-center justify-end">
                   Reel Maliyet
                   <HeaderTooltip text="Yatırdığınız paraların, yatırıldığı gündeki alım gücü toplamı." />
                 </div>
              </th>
              <th scope="col" className="px-4 py-4 text-right text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                 <div className="flex items-center justify-end">
                  Reel Değer
                  <HeaderTooltip text="Hesabınızdaki paranın bugünkü alım gücü." />
                 </div>
              </th>
              <th scope="col" className="px-4 py-4 text-right text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                 <div className="flex items-center justify-end">
                  Reel Kazanç
                  <HeaderTooltip text="Reel Değer - Reel Maliyet. Gerçek zenginleşme miktarınız." />
                 </div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-dark-700/50">
            {data.map((row) => {
               const displayTime = row.month === 0 
                ? 'Başlangıç' 
                : `${Math.ceil(row.month / 12)}. Yıl - ${(row.month - 1) % 12 + 1}. Ay`;
              
              const isYearlyMarker = row.month % 12 === 0 && row.month !== 0;

              return (
                <tr 
                  key={row.month} 
                  className={`
                    group hover:bg-slate-50 dark:hover:bg-dark-750 transition-colors
                    ${isYearlyMarker ? 'bg-slate-50/50 dark:bg-dark-750/30' : ''}
                  `}
                >
                  <td className="px-4 py-3.5 whitespace-nowrap text-slate-700 dark:text-slate-300 font-medium sticky left-0 bg-inherit z-10 border-r border-transparent group-hover:border-slate-100 dark:group-hover:border-slate-800">
                    <div className="flex items-center gap-2">
                      {isYearlyMarker && <div className="w-1.5 h-1.5 rounded-full bg-primary-500"></div>}
                      {displayTime}
                    </div>
                  </td>
                   <td className="px-4 py-3.5 whitespace-nowrap text-right text-slate-500 dark:text-slate-400 font-mono text-xs sm:text-sm hidden sm:table-cell">
                    {formatCurrency(row.monthlyContribution)}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-right text-slate-500 dark:text-slate-400 font-mono text-xs sm:text-sm">
                    {formatCurrency(row.totalInvested)}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-right text-slate-500 dark:text-slate-400 font-mono text-xs sm:text-sm hidden md:table-cell">
                    {formatCurrency(row.totalRealInvested)}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-right font-medium text-blue-600 dark:text-blue-400 font-mono text-xs sm:text-sm">
                    {formatCurrency(row.realBalance)}
                  </td>
                  <td className={`px-4 py-3.5 whitespace-nowrap text-right font-bold font-mono text-xs sm:text-sm ${row.realGain > 0 ? 'text-emerald-600 dark:text-emerald-500' : 'text-slate-400'}`}>
                    {row.realGain > 0 ? '+' : ''}{formatCurrency(row.realGain)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};