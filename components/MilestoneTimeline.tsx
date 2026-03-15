import React, { useMemo, useState } from 'react';
import { YearData } from '../types';
import { computeMilestones } from '../services/milestones';
import { formatCurrency } from '../services/calculator';

interface MilestoneTimelineProps {
  monthlyData: YearData[];
  totalMonths: number;
}

export const MilestoneTimeline: React.FC<MilestoneTimelineProps> = ({ monthlyData, totalMonths }) => {
  const milestones = useMemo(() => computeMilestones(monthlyData), [monthlyData]);
  const [isOpen, setIsOpen] = useState(false);

  if (milestones.length === 0) return null;

  const getTimeLabel = (month: number) => {
    const y = Math.floor(month / 12);
    const m = month % 12;
    if (y > 0 && m > 0) return `${y}y ${m}a`;
    if (y > 0) return `${y} yıl`;
    return `${m} ay`;
  };

  return (
    <div className="bg-white dark:bg-dark-800/50 backdrop-blur-md rounded-2xl border border-gray-200 dark:border-dark-750 shadow-lg transition-colors duration-300">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors rounded-2xl"
      >
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-amber-100 dark:bg-amber-500/10 flex items-center justify-center text-amber-600 dark:text-amber-400">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
              <path fillRule="evenodd" d="M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.381c-.833.067-1.171 1.107-.536 1.651l3.62 3.102-1.106 4.637c-.194.813.691 1.456 1.405 1.02L10 15.591l4.069 2.485c.713.436 1.598-.207 1.404-1.02l-1.106-4.637 3.62-3.102c.635-.544.297-1.584-.536-1.65l-4.752-.382-1.831-4.401z" clipRule="evenodd" />
            </svg>
          </div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-white">Kilometre Taslari</h3>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded-full">{milestones.length}</span>
        </div>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
          className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
      </button>

      {isOpen && (
        <div className="px-5 pb-4 pt-1">
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
            {milestones.map((m, i) => (
              <div
                key={`${m.type}-${m.amount}-${i}`}
                className={`flex-shrink-0 rounded-xl px-4 py-2.5 border min-w-[130px] transition-colors ${
                  m.type === 'nominal'
                    ? 'bg-blue-50/50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-800/30'
                    : 'bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-800/30'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${m.type === 'nominal' ? 'bg-blue-500' : 'bg-emerald-500'}`}></span>
                  <span className={`text-[10px] font-bold uppercase tracking-wide ${
                    m.type === 'nominal' ? 'text-blue-500 dark:text-blue-400' : 'text-emerald-500 dark:text-emerald-400'
                  }`}>
                    {m.type === 'nominal' ? 'Nominal' : 'Reel'}
                  </span>
                </div>
                <div className={`text-base font-extrabold ${
                  m.type === 'nominal' ? 'text-blue-700 dark:text-blue-300' : 'text-emerald-700 dark:text-emerald-300'
                }`}>
                  {m.label} ₺
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                  {getTimeLabel(m.month)} sonra
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
