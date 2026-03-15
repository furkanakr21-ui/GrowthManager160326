import React from 'react';
import { formatCurrency } from '../services/calculator';

interface ChartTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: number;
  months: number;
}

export const ChartTooltip: React.FC<ChartTooltipProps> = ({ active, payload, label, months }) => {
  if (!active || !payload || payload.length === 0) return null;

  const data = payload[0]?.payload;
  if (!data) return null;

  const month = data.month;
  const years = Math.floor(month / 12);
  const remainingMonths = month % 12;

  let periodLabel = 'BAŞLANGIÇ';
  if (month > 0) {
    periodLabel = remainingMonths === 0
      ? `${years}. YIL SONU`
      : `${years > 0 ? `${years} Yıl ` : ''}${remainingMonths}. Ay`;
  }

  const nominal = data.nominalBalance;
  const real = data.realBalance;
  const invested = data.totalInvested;
  const contribution = data.monthlyContribution;

  const nominalGain = nominal - invested;
  const nominalGainPct = invested > 0 ? ((nominalGain / invested) * 100).toFixed(1) : '0';

  return (
    <div className="bg-slate-900/95 backdrop-blur-sm text-white rounded-xl p-4 shadow-2xl border border-slate-700/50 min-w-[220px]">
      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 pb-2 border-b border-slate-700/50">
        {periodLabel}
      </div>

      <div className="space-y-2.5">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
            <span className="text-xs text-slate-300">Nominal</span>
          </div>
          <span className="text-xs font-bold text-blue-400">{formatCurrency(nominal)}</span>
        </div>

        <div className="flex justify-between items-center">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="text-xs text-slate-300">Reel</span>
          </div>
          <span className="text-xs font-bold text-emerald-400">{formatCurrency(real)}</span>
        </div>

        <div className="flex justify-between items-center">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-slate-400"></span>
            <span className="text-xs text-slate-300">Yatırılan</span>
          </div>
          <span className="text-xs font-bold text-slate-300">{formatCurrency(invested)}</span>
        </div>

        {data.nominalBalanceMin !== undefined && data.nominalBalanceMax !== undefined && data.nominalBalanceMin !== data.nominalBalanceMax && (
          <div className="pt-1.5 border-t border-slate-700/50">
            <div className="flex justify-between items-center">
              <span className="text-[10px] text-slate-400">Aralık</span>
              <span className="text-[10px] text-slate-400">
                {formatCurrency(data.nominalBalanceMin)} — {formatCurrency(data.nominalBalanceMax)}
              </span>
            </div>
          </div>
        )}

        <div className="pt-1.5 border-t border-slate-700/50">
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-slate-400">Net Kazanç</span>
            <span className={`text-[10px] font-bold ${nominalGain >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {nominalGain >= 0 ? '+' : ''}{formatCurrency(nominalGain)} ({nominalGainPct}%)
            </span>
          </div>
          {contribution > 0 && month > 0 && (
            <div className="flex justify-between items-center mt-1">
              <span className="text-[10px] text-slate-400">Aylık Katkı</span>
              <span className="text-[10px] text-slate-300">{formatCurrency(contribution)}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
