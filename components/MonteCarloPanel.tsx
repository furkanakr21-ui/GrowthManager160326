import React, { useState, useMemo, useCallback } from 'react';
import { FinancialInputs, MonteCarloResult } from '../types';
import { runMonteCarloSimulation } from '../services/monteCarlo';
import { getHistoricalStdDev } from '../data/historicalReturns';

interface MonteCarloPanelProps {
  inputs: FinancialInputs;
  onResult: (result: MonteCarloResult | null) => void;
  result: MonteCarloResult | null;
}

export const MonteCarloPanel: React.FC<MonteCarloPanelProps> = ({ inputs, onResult, result }) => {
  const [isEnabled, setIsEnabled] = useState(false);
  const [iterations, setIterations] = useState(1000);
  const [isRunning, setIsRunning] = useState(false);

  const runSimulation = useCallback(() => {
    setIsRunning(true);
    setTimeout(() => {
      const mcResult = runMonteCarloSimulation(inputs, iterations);
      onResult(mcResult);
      setIsRunning(false);
    }, 10);
  }, [inputs, iterations, onResult]);

  const handleToggle = () => {
    if (isEnabled) {
      setIsEnabled(false);
      onResult(null);
    } else {
      setIsEnabled(true);
      setIsRunning(true);
      setTimeout(() => {
        const mcResult = runMonteCarloSimulation(inputs, iterations);
        onResult(mcResult);
        setIsRunning(false);
      }, 10);
    }
  };

  return (
    <div className="bg-white dark:bg-dark-800/50 backdrop-blur-md rounded-2xl border border-gray-200 dark:border-dark-750 shadow-lg transition-colors duration-300">
      <div className="flex items-center justify-between px-5 py-3.5">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-purple-100 dark:bg-purple-500/10 flex items-center justify-center text-purple-600 dark:text-purple-400">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5">
              <path d="M15.98 1.804a1 1 0 00-1.96 0l-.24 1.192a1 1 0 01-.784.785l-1.192.238a1 1 0 000 1.962l1.192.238a1 1 0 01.785.785l.238 1.192a1 1 0 001.962 0l.238-1.192a1 1 0 01.785-.785l1.192-.238a1 1 0 000-1.962l-1.192-.238a1 1 0 01-.785-.785l-.238-1.192zM6.949 5.684a1 1 0 00-1.898 0l-.683 2.051a1 1 0 01-.633.633l-2.051.683a1 1 0 000 1.898l2.051.684a1 1 0 01.633.632l.683 2.051a1 1 0 001.898 0l.683-2.051a1 1 0 01.633-.633l2.051-.683a1 1 0 000-1.898l-2.051-.683a1 1 0 01-.633-.633L6.95 5.684zM13.949 13.684a1 1 0 00-1.898 0l-.184.551a1 1 0 01-.632.633l-.551.183a1 1 0 000 1.898l.551.183a1 1 0 01.633.633l.183.551a1 1 0 001.898 0l.184-.551a1 1 0 01.632-.633l.551-.183a1 1 0 000-1.898l-.551-.184a1 1 0 01-.633-.632l-.183-.551z" />
            </svg>
          </div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-white">Monte Carlo</h3>
        </div>

        <div className="flex items-center gap-3">
          {isEnabled && (
            <div className="flex items-center gap-2">
              <select
                value={iterations}
                onChange={(e) => setIterations(Number(e.target.value))}
                className="rounded-lg border border-slate-200 dark:border-dark-700 bg-white dark:bg-dark-800 py-1 px-2 text-xs text-slate-800 dark:text-white"
              >
                <option value={100}>100</option>
                <option value={500}>500</option>
                <option value={1000}>1.000</option>
                <option value={5000}>5.000</option>
              </select>
              <button
                onClick={runSimulation}
                disabled={isRunning}
                className="text-[10px] font-bold uppercase px-2 py-1 rounded-lg bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-800 hover:bg-purple-200 dark:hover:bg-purple-900/40 transition-colors disabled:opacity-50"
              >
                {isRunning ? '...' : 'Calistir'}
              </button>
            </div>
          )}
          <button
            onClick={handleToggle}
            className={`relative w-10 h-5 rounded-full transition-colors duration-300 ${
              isEnabled ? 'bg-purple-500' : 'bg-slate-300 dark:bg-dark-700'
            }`}
          >
            <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-md transition-transform duration-300 ${
              isEnabled ? 'translate-x-5' : 'translate-x-0.5'
            }`}></div>
          </button>
        </div>
      </div>

      {isEnabled && result && (
        <div className="px-5 pb-4 pt-1">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="bg-red-50 dark:bg-red-900/10 rounded-lg p-2.5 text-center border border-red-100 dark:border-red-800/30">
              <div className="text-[10px] font-bold text-red-400 uppercase">P10</div>
              <div className="text-xs font-extrabold text-red-600 dark:text-red-400">
                {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(result.percentiles.p10[result.months])}
              </div>
            </div>
            <div className="bg-amber-50 dark:bg-amber-900/10 rounded-lg p-2.5 text-center border border-amber-100 dark:border-amber-800/30">
              <div className="text-[10px] font-bold text-amber-400 uppercase">P25</div>
              <div className="text-xs font-extrabold text-amber-600 dark:text-amber-400">
                {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(result.percentiles.p25[result.months])}
              </div>
            </div>
            <div className="bg-emerald-50 dark:bg-emerald-900/10 rounded-lg p-2.5 text-center border border-emerald-100 dark:border-emerald-800/30">
              <div className="text-[10px] font-bold text-emerald-400 uppercase">P75</div>
              <div className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(result.percentiles.p75[result.months])}
              </div>
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/10 rounded-lg p-2.5 text-center border border-blue-100 dark:border-blue-800/30">
              <div className="text-[10px] font-bold text-blue-400 uppercase">P90</div>
              <div className="text-xs font-extrabold text-blue-600 dark:text-blue-400">
                {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(result.percentiles.p90[result.months])}
              </div>
            </div>
            {(inputs.financialGoal || 0) > 0 && (
              <div className="col-span-full bg-purple-50 dark:bg-purple-900/10 rounded-lg p-2.5 text-center border border-purple-100 dark:border-purple-800/30">
                <div className="text-[10px] font-bold text-purple-400 uppercase">Hedefe Ulasma Olasiligi</div>
                <div className="text-xl font-extrabold text-purple-600 dark:text-purple-400">
                  %{result.goalProbability.toFixed(1)}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
