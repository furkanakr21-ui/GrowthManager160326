import React, { useState, useMemo } from 'react';
import { Scenario, FinancialInputs, SimulationResult } from '../types';
import { loadScenarios, saveScenario, deleteScenario } from '../services/scenarioStorage';
import { formatCurrency } from '../services/calculator';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface ScenarioManagerProps {
  isOpen: boolean;
  onClose: () => void;
  currentInputs: FinancialInputs;
  currentResults: SimulationResult;
  onLoadScenario: (inputs: FinancialInputs) => void;
}

const SCENARIO_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export const ScenarioManager: React.FC<ScenarioManagerProps> = ({
  isOpen,
  onClose,
  currentInputs,
  currentResults,
  onLoadScenario,
}) => {
  const [scenarios, setScenarios] = useState<Scenario[]>(() => loadScenarios());
  const [newName, setNewName] = useState('');
  const [showComparison, setShowComparison] = useState(false);

  const handleSave = () => {
    const name = newName.trim() || `Senaryo ${scenarios.length + 1}`;
    const updated = saveScenario(name, currentInputs);
    setScenarios(updated);
    setNewName('');
  };

  const handleDelete = (id: string) => {
    const updated = deleteScenario(id);
    setScenarios(updated);
  };

  const handleLoad = (scenario: Scenario) => {
    onLoadScenario(scenario.inputs);
    onClose();
  };

  // Build comparison chart data
  const comparisonChartData = useMemo(() => {
    if (scenarios.length === 0) return [];

    const maxMonths = Math.max(
      currentResults.monthlyData.length,
      ...scenarios.map(s => s.results.monthlyData.length)
    );

    const data: any[] = [];
    for (let m = 0; m < maxMonths; m++) {
      const point: any = { month: m };

      // Current
      if (m < currentResults.monthlyData.length) {
        point['Mevcut'] = currentResults.monthlyData[m].nominalBalance;
      }

      scenarios.forEach((s, i) => {
        if (m < s.results.monthlyData.length) {
          point[s.name] = s.results.monthlyData[m].nominalBalance;
        }
      });

      // Filter: yearly for long data
      if (maxMonths > 60) {
        if (m % 12 === 0 || m === 0) data.push(point);
      } else if (maxMonths > 24) {
        if (m % 3 === 0 || m === 0) data.push(point);
      } else {
        data.push(point);
      }
    }

    return data;
  }, [scenarios, currentResults]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 border border-gray-100 dark:border-dark-700" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                <path d="M2 4.25A2.25 2.25 0 014.25 2h11.5A2.25 2.25 0 0118 4.25v8.5A2.25 2.25 0 0115.75 15h-3.105a3.501 3.501 0 001.1 1.677A.75.75 0 0113.26 18H6.74a.75.75 0 01-.484-1.323A3.501 3.501 0 007.355 15H4.25A2.25 2.25 0 012 12.75v-8.5z" />
              </svg>
            </div>
            Senaryo Yoneticisi
          </h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-dark-700 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 text-slate-500">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Save Current */}
        <div className="flex gap-2 mb-6">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Senaryo adi (ornegin: Agresif Plan)"
            className="flex-1 rounded-xl border border-slate-200 dark:border-dark-700 bg-white dark:bg-dark-800 py-2.5 px-4 text-sm text-slate-800 dark:text-white placeholder:text-slate-400"
          />
          <button
            onClick={handleSave}
            disabled={scenarios.length >= 5}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white text-sm font-bold rounded-xl shadow-md transition-all"
          >
            Kaydet
          </button>
        </div>

        {scenarios.length === 0 ? (
          <div className="text-center py-8 text-slate-400 dark:text-slate-500 text-sm">
            Henuz kaydedilmis senaryo yok. Mevcut parametreleri kaydedin ve farkli senaryolarla karsilastirin.
          </div>
        ) : (
          <>
            {/* Scenario Cards */}
            <div className="space-y-3 mb-6">
              {scenarios.map((s, i) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between p-4 rounded-xl border border-slate-100 dark:border-dark-700 bg-slate-50/50 dark:bg-dark-900/30 hover:bg-slate-50 dark:hover:bg-dark-900/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: SCENARIO_COLORS[i % SCENARIO_COLORS.length] }}></div>
                    <div>
                      <div className="text-sm font-bold text-slate-800 dark:text-white">{s.name}</div>
                      <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                        {new Date(s.createdAt).toLocaleDateString('tr-TR')} | {(s.inputs.months / 12).toFixed(0)} Yil | %{s.inputs.annualReturnRate} Getiri
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-xs font-bold text-blue-600 dark:text-blue-400">
                        {formatCurrency(s.results.summary.finalNominal)}
                      </div>
                      <div className="text-[10px] text-emerald-600 dark:text-emerald-400">
                        Reel: {formatCurrency(s.results.summary.finalReal)}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleLoad(s)}
                        className="p-1.5 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/20 text-blue-600 dark:text-blue-400 transition-colors"
                        title="Bu senaryoyu yukle"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                          <path d="M10.75 2.75a.75.75 0 00-1.5 0v8.614L6.295 8.235a.75.75 0 10-1.09 1.03l4.25 4.5a.75.75 0 001.09 0l4.25-4.5a.75.75 0 00-1.09-1.03l-2.955 3.129V2.75z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(s.id)}
                        className="p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/20 text-red-500 dark:text-red-400 transition-colors"
                        title="Sil"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                          <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.807a2.75 2.75 0 002.742-2.53l.841-10.519.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Comparison Toggle */}
            <button
              onClick={() => setShowComparison(!showComparison)}
              className="w-full py-3 text-sm font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/10 rounded-xl border border-indigo-100 dark:border-indigo-800/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/20 transition-colors mb-4"
            >
              {showComparison ? 'Grafigi Gizle' : 'Senaryolari Grafik Uzerinde Karsilastir'}
            </button>

            {/* Comparison Chart */}
            {showComparison && comparisonChartData.length > 0 && (
              <div className="bg-slate-50 dark:bg-dark-900/30 rounded-xl p-4 h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={comparisonChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: '#94a3b8', fontSize: 10 }}
                      tickFormatter={(val) => val % 12 === 0 ? `${val / 12}y` : ''}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tick={{ fill: '#94a3b8', fontSize: 10 }}
                      tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`}
                      tickLine={false}
                      axisLine={false}
                      width={55}
                    />
                    <Tooltip
                      formatter={(value: number, name: string) => [
                        formatCurrency(value),
                        name
                      ]}
                      contentStyle={{
                        backgroundColor: 'rgba(30, 41, 59, 0.95)',
                        borderColor: '#334155',
                        borderRadius: '8px',
                        color: '#f8fafc',
                        fontSize: '12px',
                      }}
                    />
                    {/* Current */}
                    <Area
                      type="monotone"
                      dataKey="Mevcut"
                      stroke="#6366f1"
                      strokeWidth={2}
                      fill="none"
                      strokeDasharray="5 5"
                    />
                    {/* Saved Scenarios */}
                    {scenarios.map((s, i) => (
                      <Area
                        key={s.id}
                        type="monotone"
                        dataKey={s.name}
                        stroke={SCENARIO_COLORS[i % SCENARIO_COLORS.length]}
                        strokeWidth={2}
                        fill="none"
                      />
                    ))}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
