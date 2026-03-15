import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceDot,
  Label
} from 'recharts';
import { calculateWealth, formatCurrency, formatNumber, calculateWeightedAverageReturn } from './services/calculator';
import { exportToExcel } from './services/exporter';
import { exportToPDF } from './services/pdfExporter';
import { InputGroup } from './components/InputGroup';
import { ResultCard } from './components/ResultCard';
import { ThemeToggle } from './components/ThemeToggle';
import { DetailedTable } from './components/DetailedTable';
import { ContributionManager } from './components/ContributionManager';
import { AssetAllocationModal } from './components/AssetAllocationModal';
import { GuideModal } from './components/GuideModal';
import { InflationManager } from './components/InflationManager';
import { ReturnManager } from './components/ReturnManager';
import { ChartTooltip } from './components/ChartTooltip';
import { MilestoneTimeline } from './components/MilestoneTimeline';
import { validateInputs } from './services/validation';
import { usePersistedState } from './hooks/usePersistedState';
import { HistoricalDataModal } from './components/HistoricalDataModal';
import { MonteCarloPanel } from './components/MonteCarloPanel';
import { ScenarioManager } from './components/ScenarioManager';
import { FinancialInputs, AssetAllocation, MonteCarloResult } from './types';

// Icons
const ChartBarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
  </svg>
);

const ScaleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v17.25m0 0c-1.472 0-2.882.265-4.185.75M12 20.25c1.472 0 2.882.265 4.185.75M18.75 4.97A47.654 47.654 0 0112 3a47.654 47.654 0 016.75 1.97M6.375 4.285c1.78-.648 3.657-1.025 5.625-1.025s3.844.377 5.625 1.025M18.75 4.971v12.54a22.15 22.15 0 01-6.75 2.385m0 0a22.14 22.14 0 01-6.75-2.385V4.97m0 0a47.532 47.532 0 00-5.625 1.058m0 0c0 1.118-.335 2.01-.913 2.583m9.134-3.642a47.534 47.534 0 01-5.625-1.058" />
  </svg>
);

const BanknotesIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 5.25h-.75a.75.75 0 01-.75-.75V4.5a.75.75 0 01.75-.75h.75a.75.75 0 01.75.75zm0 0h.75a.75.75 0 01.75.75v.75a.75.75 0 01-.75.75H3.75a.75.75 0 01-.75-.75V5.25a.75.75 0 01.75-.75zm0 0v1.5m0 0c0 .414.336.75.75.75h.75a.75.75 0 00.75-.75v-1.5a.75.75 0 00-.75-.75H4.5a.75.75 0 00-.75.75zm0 7.5v.75a.75.75 0 01-.75.75h-.75a.75.75 0 01-.75-.75v-.75a.75.75 0 01.75-.75h.75a.75.75 0 01.75.75zm0 0h.75a.75.75 0 01.75.75v.75a.75.75 0 01-.75.75H3.75a.75.75 0 01-.75-.75V12.75a.75.75 0 01.75-.75zm0 0v1.5m0 0c0 .414.336.75.75.75h.75a.75.75 0 00.75-.75v-1.5a.75.75 0 00-.75-.75H8.25a.75.75 0 00-.75.75zM7.5 4.5v.75a.75.75 0 01-.75.75h-.75a.75.75 0 01-.75-.75V4.5a.75.75 0 01.75-.75h.75a.75.75 0 01.75.75zm0 0h.75a.75.75 0 01.75.75v.75a.75.75 0 01-.75.75H7.5a.75.75 0 01-.75-.75V5.25a.75.75 0 01.75-.75zm0 0v1.5m0 0c0 .414.336.75.75.75h.75a.75.75 0 00.75-.75v-1.5a.75.75 0 00-.75-.75H8.25a.75.75 0 00-.75.75zM7.5 12v.75c0 .414.336.75.75.75h.75a.75.75 0 00.75-.75V12.75a.75.75 0 00-.75-.75H8.25a.75.75 0 00-.75.75zM7.5 12h.75a.75.75 0 01.75.75v.75a.75.75 0 01-.75.75H7.5a.75.75 0 01-.75-.75V12.75a.75.75 0 01.75-.75zm0 0v1.5m0 0c0 .414.336.75.75.75h.75a.75.75 0 00.75-.75v-1.5a.75.75 0 00-.75-.75H8.25a.75.75 0 00-.75.75z" />
  </svg>
);

const MoneyIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
        <path fillRule="evenodd" d="M1 4a1 1 0 011-1h16a1 1 0 011 1v8a1 1 0 01-1 1H2a1 1 0 01-1-1V4zm12 4a3 3 0 11-6 0 3 3 0 016 0zM4 9a1 1 0 100-2 1 1 0 000 2zm13-1a1 1 0 11-2 0 1 1 0 012 0zM1.75 14.5a.75.75 0 000 1.5c4.417 0 8.693.603 12.749 1.73 1.111.309 2.251-.512 2.251-1.696v-.784a.75.75 0 00-1.5 0v.784a.272.272 0 01-.35.25A49.043 49.043 0 001.75 14.5z" clipRule="evenodd" />
    </svg>
)

const PercentIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
        <path fillRule="evenodd" d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 9a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zm7-10a1 1 0 01.707.293l3 3a1 1 0 010 1.414l-3 3a1 1 0 01-1.414-1.414L12.586 5H10a1 1 0 010-2h1.586l-1.293-1.293A1 1 0 0112 .293zM10 15a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
    </svg>
)

const CalendarIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
        <path fillRule="evenodd" d="M5.75 2a.75.75 0 01.75.75V4h7V2.75a.75.75 0 011.5 0V4h.25A2.75 2.75 0 0118 6.75v8.5A2.75 2.75 0 0115.25 18H4.75A2.75 2.75 0 012 15.25v-8.5A2.75 2.75 0 014.75 4H5V2.75A.75.75 0 015.75 2zm-1 5.5c-.69 0-1.25.56-1.25 1.25v6.5c0 .69.56 1.25 1.25 1.25h10.5c.69 0 1.25-.56 1.25-1.25v-6.5c0-.69-.56-1.25-1.25-1.25H4.75z" clipRule="evenodd" />
    </svg>
)

const TrendingUpIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
        <path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd" />
    </svg>
)

const GoalTargetIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM6.75 9.25a.75.75 0 000 1.5h6.5a.75.75 0 000-1.5h-6.5z" clipRule="evenodd" />
    </svg>
)

const DownloadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
    <path d="M10.75 2.75a.75.75 0 00-1.5 0v8.614L6.295 8.235a.75.75 0 10-1.09 1.03l4.25 4.5a.75.75 0 001.09 0l4.25-4.5a.75.75 0 00-1.09-1.03l-2.955 3.129V2.75z" />
    <path d="M3.5 12.75a.75.75 0 00-1.5 0v2.5A2.75 2.75 0 004.75 18h10.5A2.75 2.75 0 0018 15.25v-2.5a.75.75 0 00-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z" />
  </svg>
);

const defaultAllocations: AssetAllocation[] = [
  { id: '1', name: 'Hisse Senedi (Borsa)', percentage: 40, expectedReturn: 25, color: '#3b82f6' },
  { id: '2', name: 'Tahvil / Bono', percentage: 20, expectedReturn: 15, color: '#10b981' },
  { id: '3', name: 'Gayrimenkul', percentage: 20, expectedReturn: 10, color: '#f59e0b' },
  { id: '4', name: 'Altın / Emtia', percentage: 20, expectedReturn: 5, color: '#eab308' },
];

const DEFAULT_INPUTS: FinancialInputs = {
  initialCapital: 100000,
  monthlyContribution: 10000,
  contributionIncreaseRate: 10,
  contributionDay: 15,
  annualReturnRate: 25,
  annualReturnRateMin: 20,
  annualReturnRateMax: 30,
  useReturnRange: false,
  customYearlyReturns: {},
  inflationRate: 15,
  months: 120,
  customYearlyContributions: {},
  customYearlyInflation: {},
  assetAllocations: defaultAllocations,
  isUsingAssetAllocation: false,
  financialGoal: 0,
  isFinancialGoalReal: false,
  autoMatchContributionToInflation: false,
};

export default function App() {
  const [isDarkMode, setIsDarkMode] = usePersistedState<boolean>('gm-dark-mode', true);
  const [showDetails, setShowDetails] = useState(false);
  const [showContributionManager, setShowContributionManager] = useState(false);
  const [showInflationManager, setShowInflationManager] = useState(false);
  const [showReturnManager, setShowReturnManager] = useState(false);
  const [showAssetManager, setShowAssetManager] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showHistoricalData, setShowHistoricalData] = useState(false);
  const [showScenarioManager, setShowScenarioManager] = useState(false);
  const [monteCarloResult, setMonteCarloResult] = useState<MonteCarloResult | null>(null);

  const chartContainerRef = useRef<HTMLDivElement>(null);

  // Initialize theme from HTML class or preference could go here
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const [inputs, setInputs] = usePersistedState<FinancialInputs>('gm-inputs', DEFAULT_INPUTS);

  const results = useMemo(() => calculateWealth(inputs), [inputs]);
  const validationErrors = useMemo(() => validateInputs(inputs), [inputs]);

  const chartData = useMemo(() => {
    // Adapt filtering based on the total duration to keep chart readable
    if (inputs.months <= 24) {
      return results.monthlyData; // Show every month for short term
    } else if (inputs.months <= 60) {
      return results.monthlyData.filter((d) => d.month % 3 === 0 || d.month === 0); // Quarterly
    }
    // Yearly for long term
    return results.monthlyData.filter((d) => d.month % 12 === 0 || d.month === 0);
  }, [results, inputs.months]);

  const handleInputChange = (field: keyof FinancialInputs, value: any) => {
    setInputs((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const activeCustomContributionCount = Object.keys(inputs.customYearlyContributions).length;
  const activeCustomInflationCount = Object.keys(inputs.customYearlyInflation).length;
  const activeCustomReturnsCount = Object.keys(inputs.customYearlyReturns).length;

  const handleAssetAllocationUpdate = (newAllocations: AssetAllocation[], useAllocation: boolean) => {
    const weightedReturn = calculateWeightedAverageReturn(newAllocations);
    
    setInputs(prev => ({
      ...prev,
      assetAllocations: newAllocations,
      isUsingAssetAllocation: useAllocation,
      // Only update the main rate if the user chose to use the allocation strategy
      annualReturnRate: useAllocation ? parseFloat(weightedReturn.toFixed(2)) : prev.annualReturnRate,
      // If using allocation, disable manual range for now to keep things simple, or we could add range support to assets later
      useReturnRange: useAllocation ? false : prev.useReturnRange
    }));
  };

  const [isPdfExporting, setIsPdfExporting] = useState(false);

  const handleExportExcel = () => {
    exportToExcel(results);
  };

  const handleHistoricalDataApply = (customReturns: Record<number, number>, customInflation: Record<number, number>, months: number) => {
    setInputs(prev => ({
      ...prev,
      customYearlyReturns: customReturns,
      customYearlyInflation: customInflation,
      months,
    }));
  };

  // Monte Carlo chart data overlay
  const monteCarloChartData = useMemo(() => {
    if (!monteCarloResult) return null;
    const { percentiles, months: mcMonths } = monteCarloResult;
    // Map percentile arrays to chart data aligned with chartData months
    return chartData.map(d => {
      const m = d.month;
      if (m > mcMonths) return d;
      return {
        ...d,
        mcP10: percentiles.p10[m],
        mcP25: percentiles.p25[m],
        mcP75: percentiles.p75[m],
        mcP90: percentiles.p90[m],
      };
    });
  }, [chartData, monteCarloResult]);

  const handleExportPDF = async () => {
    setIsPdfExporting(true);
    try {
      await exportToPDF(results, inputs, chartContainerRef.current);
    } catch (err) {
      console.error('PDF export failed:', err);
    } finally {
      setIsPdfExporting(false);
    }
  };

  const getPredictedDate = (months: number | null) => {
    if (months === null) return "Çok Uzun Vade";
    const date = new Date();
    date.setMonth(date.getMonth() + months);
    return date.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
  };
  
  const getRemainingTimeText = (months: number | null) => {
     if (months === null) return "Bu parametrelerle hedefe ulaşılamıyor.";
     if (months === 0) return "Hedefe zaten ulaşıldı.";
     
     const y = Math.floor(months / 12);
     const m = months % 12;
     
     if (y > 0 && m > 0) return `${y} Yıl ${m} Ay sonra`;
     if (y > 0) return `${y} Yıl sonra`;
     return `${m} Ay sonra`;
  };

  // Find the chart data point closest to where goal was reached
  const goalIntersection = useMemo(() => {
    if (!inputs.financialGoal || inputs.financialGoal <= 0) return null;
    const reachedMonth = inputs.isFinancialGoalReal
      ? results.summary.goalTimeline.realMonths
      : results.summary.goalTimeline.nominalMonths;
    if (reachedMonth === null || reachedMonth > inputs.months) return null;
    const dataPoint = chartData.find(d => d.month >= reachedMonth);
    if (!dataPoint) return null;
    return {
      month: dataPoint.month,
      value: inputs.isFinancialGoalReal ? dataPoint.realBalance : dataPoint.nominalBalance,
    };
  }, [chartData, inputs.financialGoal, inputs.isFinancialGoalReal, results.summary.goalTimeline, inputs.months]);

  const goalReachedMonth = results.summary.goalTimeline.reachedMonth;
  const isGoalReachedWithinTimeframe = goalReachedMonth !== null && goalReachedMonth <= inputs.months;
  const isGoalProjected = goalReachedMonth !== null && goalReachedMonth > inputs.months;
  const alternativeValueAtGoal = results.summary.goalTimeline.alternativeValueAtGoal;

  return (
    <div className="min-h-screen font-sans bg-gray-50 dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 p-4 sm:p-6 lg:p-10 transition-colors duration-500">
      <div className="max-w-[1400px] mx-auto space-y-8">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end md:justify-between border-b border-gray-200 dark:border-dark-750 pb-6 transition-colors duration-300">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-400">Growth</span> 
              <span className="dark:text-white text-slate-800"> Manager</span>
            </h1>
            <p className="mt-2 text-slate-500 dark:text-slate-400 text-sm sm:text-base max-w-lg leading-relaxed">
              Geleceğinizi bugünden planlayın: Yatırımlarınızın reel getirisini analiz edin ve hedeflerinize emin adımlarla ilerleyin.
            </p>
          </div>
          <div className="mt-6 md:mt-0 flex items-center gap-2 flex-wrap">
             <button
               onClick={() => setShowScenarioManager(true)}
               className="flex items-center gap-2 px-3 py-2 bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400 hover:bg-violet-100 dark:hover:bg-violet-900/40 rounded-lg text-sm font-medium transition-colors"
             >
               <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                 <path d="M2 4.25A2.25 2.25 0 014.25 2h11.5A2.25 2.25 0 0118 4.25v8.5A2.25 2.25 0 0115.75 15h-3.105a3.501 3.501 0 001.1 1.677A.75.75 0 0113.26 18H6.74a.75.75 0 01-.484-1.323A3.501 3.501 0 007.355 15H4.25A2.25 2.25 0 012 12.75v-8.5z" />
               </svg>
               Senaryolar
             </button>
             <button
               onClick={() => setShowHistoricalData(true)}
               className="flex items-center gap-2 px-3 py-2 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/40 rounded-lg text-sm font-medium transition-colors"
             >
               <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                 <path fillRule="evenodd" d="M1 2.75A.75.75 0 011.75 2h16.5a.75.75 0 010 1.5H18v8.75A2.75 2.75 0 0115.25 15h-1.072l.798 3.06a.75.75 0 01-1.452.38L13.41 18H6.59l-.114.44a.75.75 0 01-1.452-.38L5.822 15H4.75A2.75 2.75 0 012 12.25V3.5h-.25A.75.75 0 011 2.75z" clipRule="evenodd" />
               </svg>
               Tarihsel
             </button>
             <button
               onClick={() => setShowGuide(true)}
               className="flex items-center gap-2 px-3 py-2 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 rounded-lg text-sm font-medium transition-colors"
             >
               <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                 <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM8.94 6.94a.75.75 0 11-1.061-1.061 3 3 0 112.871 5.026v.345a.75.75 0 01-1.5 0v-.5c0-.72.57-1.172 1.081-1.287A1.5 1.5 0 108.94 6.94zM10 15a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
               </svg>
               Rehber
             </button>
            <ThemeToggle isDark={isDarkMode} toggle={() => setIsDarkMode(!isDarkMode)} />
          </div>
        </header>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          
          {/* Left Column: Inputs */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white dark:bg-dark-800/80 backdrop-blur-xl rounded-2xl p-6 border border-gray-100 dark:border-dark-750 shadow-xl shadow-gray-200/50 dark:shadow-none transition-all duration-300">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mr-3">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                      <path fillRule="evenodd" d="M2 3.75A.75.75 0 012.75 3h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 3.75zm0 4.167a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75a.75.75 0 01-.75-.75zm0 4.166a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75a.75.75 0 01-.75-.75zm0 4.167a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75a.75.75 0 01-.75-.75z" clipRule="evenodd" />
                    </svg>
                  </div>
                  Parametreler
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setInputs(DEFAULT_INPUTS)}
                    className="text-[10px] font-bold uppercase tracking-wide text-slate-400 hover:text-red-500 dark:hover:text-red-400 flex items-center gap-1 transition-colors px-2 py-0.5 rounded bg-slate-50 dark:bg-dark-800 border border-slate-200 dark:border-dark-700 hover:border-red-200 dark:hover:border-red-800"
                    title="Varsayılanlara Dön"
                  >
                    Sıfırla
                  </button>
                <button onClick={() => setShowGuide(true)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                     <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM8.94 6.94a.75.75 0 11-1.061-1.061 3 3 0 112.871 5.026v.345a.75.75 0 01-1.5 0v-.5c0-.72.57-1.172 1.081-1.287A1.5 1.5 0 108.94 6.94zM10 15a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                  </svg>
                </button>
                </div>
              </div>
              
              <div className="space-y-6">
                <InputGroup
                  label="Başlangıç Sermayesi"
                  value={inputs.initialCapital}
                  onChange={(v) => handleInputChange('initialCapital', v)}
                  unit="TL"
                  icon={<MoneyIcon />}
                  min={0}
                  error={validationErrors.initialCapital}
                />
                
                <div className="grid grid-cols-1 gap-5">
                  <InputGroup
                    label="Aylık Tasarruf"
                    value={inputs.monthlyContribution}
                    onChange={(v) => handleInputChange('monthlyContribution', v)}
                    unit="TL"
                    icon={<MoneyIcon />}
                    min={0}
                    error={validationErrors.monthlyContribution}
                  />
                  
                  <div>
                    <InputGroup
                      label="Tasarruf Artışı (Yıllık)"
                      value={inputs.autoMatchContributionToInflation ? inputs.inflationRate : inputs.contributionIncreaseRate}
                      onChange={(v) => handleInputChange('contributionIncreaseRate', v)}
                      unit="%"
                      icon={<TrendingUpIcon />}
                      min={0}
                      tooltip="Maaş zammı gibi her yıl düzenli artış"
                      error={validationErrors.contributionIncreaseRate}
                      disabled={inputs.autoMatchContributionToInflation}
                    />
                    <div className="flex items-center gap-1.5 mt-1.5">
                       <button
                        onClick={() => handleInputChange('autoMatchContributionToInflation', !inputs.autoMatchContributionToInflation)}
                        className={`text-[10px] font-bold uppercase tracking-wide flex items-center gap-1 transition-all px-2 py-0.5 rounded border ${
                          inputs.autoMatchContributionToInflation
                          ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800 text-orange-600 dark:text-orange-400'
                          : 'bg-slate-50 dark:bg-dark-800 border-slate-200 dark:border-dark-700 text-slate-400 hover:text-slate-500 dark:hover:text-slate-300'
                        }`}
                        title="Enflasyona göre otomatik artır"
                       >
                         {inputs.autoMatchContributionToInflation ? 'Enf. Eşle ✓' : 'Enf. Eşle'}
                       </button>
                       <button
                        onClick={() => setShowContributionManager(true)}
                        className="text-[10px] font-bold uppercase tracking-wide text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 dark:hover:text-emerald-300 flex items-center gap-1 transition-colors px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800"
                       >
                         {activeCustomContributionCount > 0 ? `${activeCustomContributionCount} Yıl Özel` : 'Özelleştir'}
                         <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                           <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
                         </svg>
                       </button>
                    </div>
                  </div>
                </div>

                <InputGroup
                  label="Yatırım Günü"
                  value={inputs.contributionDay}
                  onChange={(v) => handleInputChange('contributionDay', v)}
                  unit=". Gün"
                  icon={<CalendarIcon />}
                  min={1}
                  max={30}
                  tooltip="Ayın kaçıncı günü yatırım yapıyorsunuz? (1-30)"
                  error={validationErrors.contributionDay}
                />

                <div className="relative">
                  <div className="flex justify-between items-center mb-1.5">
                     <label className="text-sm font-medium text-slate-600 dark:text-slate-300">
                        Finansal Hedef
                     </label>
                     {/* Goal Type Toggle */}
                     <button
                        onClick={() => handleInputChange('isFinancialGoalReal', !inputs.isFinancialGoalReal)}
                        className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-md border flex items-center gap-1 transition-all ${
                           inputs.isFinancialGoalReal 
                           ? 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800'
                           : 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800'
                        }`}
                        title="Hedefinizin tipi"
                     >
                        {inputs.isFinancialGoalReal ? 'Reel (Alım Gücü)' : 'Nominal (Tutar)'}
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                           <path fillRule="evenodd" d="M10 3a.75.75 0 01.55.24l3.25 3.5a.75.75 0 11-1.1 1.02L10 4.852 7.3 7.76a.75.75 0 01-1.1-1.02l3.25-3.5A.75.75 0 0110 3zm-3.76 9.2a.75.75 0 011.06.04l2.7 2.908 2.7-2.908a.75.75 0 111.1 1.02l-3.25 3.5a.75.75 0 01-1.1 0l-3.25-3.5a.75.75 0 01.04-1.06z" clipRule="evenodd" />
                        </svg>
                     </button>
                  </div>
                  <div className="relative rounded-xl shadow-sm transition-all duration-200">
                     <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                        <GoalTargetIcon />
                     </div>
                     <input
                        type="number"
                        value={inputs.financialGoal || 0}
                        onChange={(e) => handleInputChange('financialGoal', parseFloat(e.target.value) || 0)}
                        className={`block w-full rounded-xl border-0 bg-white dark:bg-dark-800 py-3 pl-10 pr-12 text-slate-900 dark:text-white ring-1 ring-inset placeholder:text-slate-400 focus:ring-2 focus:ring-inset sm:text-sm sm:leading-6 transition-all shadow-sm ${
                           inputs.isFinancialGoalReal 
                           ? 'ring-emerald-200 dark:ring-emerald-900/50 focus:ring-emerald-500' 
                           : 'ring-slate-200 dark:ring-dark-700 focus:ring-primary-500'
                        }`}
                        min={0}
                     />
                     <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                        <span className="text-slate-400 font-medium sm:text-xs bg-slate-100 dark:bg-dark-700 px-2 py-0.5 rounded text-[10px] tracking-wide uppercase">TL</span>
                     </div>
                  </div>
                  <p className="mt-1 text-[10px] text-slate-400 dark:text-slate-500">
                     {inputs.isFinancialGoalReal 
                       ? "Bugünün parasıyla ulaşmak istediğiniz alım gücü."
                       : "Ulaşmak istediğiniz hesap bakiyesi."
                     }
                  </p>
                </div>
                
                <div className="h-px bg-gradient-to-r from-transparent via-gray-200 dark:via-dark-700 to-transparent my-6" />

                <div className="space-y-3">
                  {/* Header Row for Return Rate with Buttons aligned */}
                  <div className="flex flex-wrap justify-between items-center gap-2">
                     <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                        {inputs.useReturnRange ? 'Yatırım Getirisi (Ortalama)' : 'Yıllık Yatırım Getirisi'}
                     </span>
                     
                     <div className="flex items-center gap-2">
                        {/* Custom Return Button */}
                        <button
                          onClick={() => setShowReturnManager(true)}
                          className={`text-[10px] font-bold uppercase tracking-wide flex items-center gap-1 transition-all px-2 py-1 rounded-md border shadow-sm ${
                            activeCustomReturnsCount > 0
                            ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800 text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300'
                            : 'bg-slate-50 dark:bg-dark-800 border-slate-200 dark:border-dark-700 text-slate-500 hover:text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-dark-700'
                          }`}
                        >
                          {activeCustomReturnsCount > 0 ? `${activeCustomReturnsCount} Yıl Özel` : 'Özelleştir'}
                          {activeCustomReturnsCount === 0 && (
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                              <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
                            </svg>
                          )}
                        </button>

                         {!inputs.isUsingAssetAllocation && (
                           <button
                             onClick={() => handleInputChange('useReturnRange', !inputs.useReturnRange)}
                             className={`text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-md border transition-all ${
                               inputs.useReturnRange 
                               ? 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800 shadow-sm' 
                               : 'bg-slate-50 text-slate-500 border-slate-200 dark:bg-dark-800 dark:text-slate-400 dark:border-dark-700 hover:bg-slate-100 dark:hover:bg-dark-700'
                             }`}
                           >
                             {inputs.useReturnRange ? 'Aralık Modu' : 'Aralık Ekle'}
                           </button>
                         )}

                         <button
                            onClick={() => setShowAssetManager(true)}
                            className={`text-[10px] font-bold uppercase tracking-wide flex items-center gap-1 transition-all px-2 py-1 rounded-md border shadow-sm ${
                              inputs.isUsingAssetAllocation 
                              ? 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800 text-purple-600 hover:text-purple-500 dark:text-purple-400 dark:hover:text-purple-300' 
                              : 'bg-slate-50 dark:bg-dark-800 border-slate-200 dark:border-dark-700 text-slate-500 hover:text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-dark-700'
                            }`}
                           >
                             {inputs.isUsingAssetAllocation ? 'Aktif Dağılım' : 'Varlık Dağılımı'}
                             <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                               <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                             </svg>
                           </button>
                     </div>
                  </div>
                  
                  <div className={`transition-opacity duration-300 ${inputs.isUsingAssetAllocation ? 'opacity-80' : 'opacity-100'}`}>
                    {/* Main Return Input */}
                    <div className="relative rounded-xl shadow-sm transition-all duration-200">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                         <PercentIcon />
                      </div>
                      <input
                        type="number"
                        value={inputs.annualReturnRate}
                        onChange={(e) => {
                          if (inputs.isUsingAssetAllocation) setInputs(prev => ({ ...prev, isUsingAssetAllocation: false }));
                          handleInputChange('annualReturnRate', parseFloat(e.target.value))
                        }}
                        className="block w-full rounded-xl border-0 bg-white dark:bg-dark-800 py-3 pl-10 pr-12 text-slate-900 dark:text-white ring-1 ring-inset ring-slate-200 dark:ring-dark-700 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-primary-500 sm:text-sm sm:leading-6 transition-all shadow-sm"
                      />
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                        <span className="text-slate-400 font-medium sm:text-xs bg-slate-100 dark:bg-dark-700 px-2 py-0.5 rounded text-[10px] tracking-wide uppercase">%</span>
                      </div>
                    </div>

                    {/* Range Inputs */}
                    {inputs.useReturnRange && !inputs.isUsingAssetAllocation && (
                       <div className="grid grid-cols-2 gap-3 mt-3 animate-fade-in-up">
                          <div className="group">
                             <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1 block pl-1">Min Getiri</label>
                             <div className="relative rounded-lg">
                               <input 
                                 type="number" 
                                 value={inputs.annualReturnRateMin}
                                 onChange={(e) => handleInputChange('annualReturnRateMin', parseFloat(e.target.value))}
                                 className="block w-full rounded-lg border-0 bg-slate-50 dark:bg-dark-900/50 py-2 pl-3 pr-8 text-slate-700 dark:text-slate-300 ring-1 ring-inset ring-slate-200 dark:ring-dark-700 text-xs focus:ring-2 focus:ring-primary-500"
                               />
                               <span className="pointer-events-none absolute right-3 top-2 text-xs text-slate-400">%</span>
                             </div>
                          </div>
                          <div className="group">
                             <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1 block pl-1">Max Getiri</label>
                             <div className="relative rounded-lg">
                               <input 
                                 type="number" 
                                 value={inputs.annualReturnRateMax}
                                 onChange={(e) => handleInputChange('annualReturnRateMax', parseFloat(e.target.value))}
                                 className="block w-full rounded-lg border-0 bg-slate-50 dark:bg-dark-900/50 py-2 pl-3 pr-8 text-slate-700 dark:text-slate-300 ring-1 ring-inset ring-slate-200 dark:ring-dark-700 text-xs focus:ring-2 focus:ring-primary-500"
                               />
                               <span className="pointer-events-none absolute right-3 top-2 text-xs text-slate-400">%</span>
                             </div>
                          </div>
                       </div>
                    )}
                  </div>
                </div>

                <div className="relative">
                  <InputGroup
                    label="Beklenen Enflasyon"
                    value={inputs.inflationRate}
                    onChange={(v) => handleInputChange('inflationRate', v)}
                    unit="%"
                    icon={<PercentIcon />}
                    tooltip="Paranın alım gücünü hesaplamak için"
                    error={validationErrors.inflationRate}
                  />
                  {/* Custom Inflation Button */}
                  <div className="absolute right-0 top-0">
                     <button
                      onClick={() => setShowInflationManager(true)}
                      className="text-[10px] font-bold uppercase tracking-wide text-orange-600 hover:text-orange-500 dark:text-orange-400 dark:hover:text-orange-300 flex items-center gap-1 transition-colors px-2 py-0.5 rounded bg-orange-50 dark:bg-orange-900/20 border border-orange-100 dark:border-orange-800"
                     >
                       {activeCustomInflationCount > 0 ? `${activeCustomInflationCount} Yıl Özel` : 'Özelleştir'}
                       <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                         <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
                       </svg>
                     </button>
                  </div>
                </div>

                <div className="pt-2">
                   <div className="flex justify-between items-center mb-2">
                    <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Vade</label>
                    <span className="text-sm font-bold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20 px-2 py-0.5 rounded">
                      {inputs.months} Ay
                    </span>
                  </div>
                  <div className="relative group">
                    <input
                      type="range"
                      min="1"
                      max="600"
                      value={inputs.months}
                      onChange={(e) => handleInputChange('months', parseInt(e.target.value))}
                      className="w-full h-2 bg-slate-200 dark:bg-dark-700 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] uppercase font-bold text-slate-400 mt-2 tracking-wider">
                      <span>1 Ay</span>
                      <span>25 Yıl</span>
                      <span>50 Yıl</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Visualization & Results */}
          <div className="lg:col-span-8 space-y-6" id="report-content">
            
            {/* Top Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <ResultCard
                title="Nominal Servet"
                value={formatCurrency(results.summary.finalNominal)}
                subValue={`+${formatCurrency(results.summary.nominalInterest)}`}
                subLabel="Getiri"
                icon={<ChartBarIcon />}
                variant="secondary"
                tooltipText="Yatırım hesabınızda göreceğiniz, enflasyonun düşülmediği toplam rakamsal değer. (Anapara + Getiri)"
                roi={results.summary.nominalTotalReturnPercent}
                cagr={results.summary.nominalCAGR}
              />
              <ResultCard
                title="Reel Servet (Alım Gücü)"
                value={formatCurrency(results.summary.finalReal)}
                subValue={results.summary.realGain > 0 ? `+${formatCurrency(results.summary.realGain)}` : formatCurrency(results.summary.realGain)}
                subLabel="Reel Kazanç"
                icon={<ScaleIcon />}
                variant="primary"
                tooltipText={`Reel Servet: ${formatCurrency(results.summary.finalReal)}\n - Reel Yatırım Maliyeti: ${formatCurrency(results.summary.totalRealInvested)}\n = Reel Kazanç: ${formatCurrency(results.summary.realGain)}\n\nBu hesaplama, yatırdığınız paranın o günkü alım gücüne kıyasla ne kadar kazandığınızı gösterir.`}
                roi={results.summary.realTotalReturnPercent}
                cagr={results.summary.realCAGR}
              />
              <ResultCard
                title="Toplam Yatırılan"
                value={formatCurrency(results.summary.totalInvested)}
                subValue={`${(inputs.months / 12).toFixed(1)} Yıl`}
                subLabel="Süre"
                icon={<BanknotesIcon />}
                variant="neutral"
                tooltipText={`Toplam Nominal: ${formatCurrency(results.summary.totalInvested)}\nEnflasyondan Arındırılmış Maliyet (Reel): ${formatCurrency(results.summary.totalRealInvested)}\n\nParanızın zaman içindeki alım gücü maliyeti, enflasyon nedeniyle nominal tutardan daha düşüktür.`}
              />
            </div>

            {/* Goal Analysis Section - Compact */}
            {(inputs.financialGoal || 0) > 0 && (
               <div className={`bg-white dark:bg-dark-800/80 backdrop-blur-md rounded-2xl p-5 border shadow-lg relative overflow-hidden transition-colors duration-500
                  ${inputs.isFinancialGoalReal
                    ? 'border-emerald-100 dark:border-emerald-900/30'
                    : 'border-blue-100 dark:border-blue-900/30'
                  }
               `}>
                  {/* Header + Progress inline */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 relative z-10">
                     {/* Left: Title + Progress */}
                     <div className="flex-1">
                        <div className="flex items-center gap-2 mb-3">
                           <div className={`p-1 rounded-lg ${inputs.isFinancialGoalReal ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'}`}>
                              <GoalTargetIcon />
                           </div>
                           <span className="text-sm font-bold text-slate-800 dark:text-white">
                              {inputs.isFinancialGoalReal ? 'Reel Hedef' : 'Nominal Hedef'}:
                           </span>
                           <span className={`text-sm font-bold ${inputs.isFinancialGoalReal ? 'text-emerald-600 dark:text-emerald-400' : 'text-blue-600 dark:text-blue-400'}`}>
                              {formatCurrency(inputs.financialGoal || 0)}
                           </span>
                           <span className={`text-xs font-bold px-2 py-0.5 rounded-full ml-auto ${
                              isGoalReachedWithinTimeframe
                              ? (inputs.isFinancialGoalReal ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-800 dark:text-emerald-200' : 'bg-blue-100 text-blue-700 dark:bg-blue-800 dark:text-blue-200')
                              : isGoalProjected
                                ? 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-200'
                                : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                           }`}>
                              {isGoalReachedWithinTimeframe ? 'Ulasılabilir' : isGoalProjected ? 'Projeksiyon' : 'Ulasılamıyor'}
                           </span>
                        </div>

                        {/* Progress bar */}
                        <div className="flex items-center gap-3">
                           <div className={`flex-1 rounded-full h-2 ${
                              isGoalReachedWithinTimeframe
                              ? (inputs.isFinancialGoalReal ? 'bg-emerald-200/50 dark:bg-emerald-900/30' : 'bg-blue-200/50 dark:bg-blue-900/30')
                              : isGoalProjected ? 'bg-amber-200/50 dark:bg-amber-900/30' : 'bg-slate-200 dark:bg-slate-700'
                           }`}>
                              <div
                                className={`h-2 rounded-full transition-all duration-1000 ease-out ${
                                   isGoalReachedWithinTimeframe
                                   ? (inputs.isFinancialGoalReal ? 'bg-emerald-500' : 'bg-blue-500')
                                   : isGoalProjected ? 'bg-amber-500' : 'bg-slate-500'
                                }`}
                                style={{ width: `${Math.min(100, results.summary.goalTimeline.progressPercent)}%` }}
                              ></div>
                           </div>
                           <span className={`text-lg font-extrabold tabular-nums ${
                              isGoalReachedWithinTimeframe
                              ? (inputs.isFinancialGoalReal ? 'text-emerald-600 dark:text-emerald-400' : 'text-blue-600 dark:text-blue-400')
                              : isGoalProjected ? 'text-amber-600 dark:text-amber-400' : 'text-slate-600 dark:text-slate-400'
                           }`}>
                              {results.summary.goalTimeline.progressPercent.toFixed(0)}%
                           </span>
                        </div>
                     </div>
                  </div>

                  {/* Bottom row: Timeline + Alternative value */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 relative z-10">
                     <div className="flex items-center justify-between text-sm bg-slate-50/50 dark:bg-slate-800/30 rounded-lg px-3 py-2 border border-slate-100 dark:border-slate-700/50">
                        <span className="text-slate-500 dark:text-slate-400 text-xs">Tahmini Tarih:</span>
                        <span className="font-bold text-slate-800 dark:text-white text-xs">
                           {getPredictedDate(results.summary.goalTimeline.predictedReachMonth)} ({getRemainingTimeText(results.summary.goalTimeline.predictedReachMonth)})
                        </span>
                     </div>
                     {alternativeValueAtGoal !== null && (
                        <div className={`flex items-center justify-between rounded-lg px-3 py-2 border ${
                           inputs.isFinancialGoalReal
                           ? 'bg-blue-50/50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-800/30'
                           : 'bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-100 dark:border-emerald-800/30'
                        }`}>
                           <span className={`text-xs ${inputs.isFinancialGoalReal ? 'text-blue-600 dark:text-blue-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                              {inputs.isFinancialGoalReal ? 'Gereken Nominal:' : 'O Gunun Alım Gucu:'}
                           </span>
                           <span className={`text-sm font-extrabold ${inputs.isFinancialGoalReal ? 'text-blue-700 dark:text-blue-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
                              {formatCurrency(alternativeValueAtGoal)}
                           </span>
                        </div>
                     )}
                  </div>
               </div>
            )}

            {/* Milestone Timeline */}
            <MilestoneTimeline monthlyData={results.monthlyData} totalMonths={inputs.months} />

            {/* Monte Carlo Panel */}
            <MonteCarloPanel inputs={inputs} onResult={setMonteCarloResult} result={monteCarloResult} />

            {/* Chart */}
            <div ref={chartContainerRef} className="bg-white dark:bg-dark-800/50 backdrop-blur-md rounded-2xl p-6 border border-gray-200 dark:border-dark-750 shadow-xl flex flex-col transition-colors duration-300 relative overflow-hidden">
               {/* Background grid pattern */}
               <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] pointer-events-none" 
                    style={{ backgroundImage: 'radial-gradient(#64748b 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
               </div>

              <div className="flex justify-between items-start mb-5 relative z-10">
                <div>
                   <h3 className="text-base font-bold text-slate-800 dark:text-white">Varlik Gelisimi</h3>
                   <div className="flex items-center gap-3 mt-1.5 text-[10px] font-semibold">
                     <span className="flex items-center gap-1 text-blue-600 dark:text-blue-400"><span className="w-2 h-2 rounded-full bg-blue-500"></span>Nominal</span>
                     <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400"><span className="w-2 h-2 rounded-full bg-emerald-500"></span>Reel</span>
                     <span className="flex items-center gap-1 text-slate-400"><span className="w-3 border-t border-dashed border-slate-400"></span>Yatirilan</span>
                     {inputs.useReturnRange && (
                       <span className="flex items-center gap-1 text-blue-300"><span className="w-3 border-t border-dashed border-blue-300"></span>Aralik</span>
                     )}
                     {monteCarloResult && (
                       <span className="flex items-center gap-1 text-purple-400"><span className="w-2 h-2 rounded-sm bg-purple-400/30"></span>MC</span>
                     )}
                   </div>
                </div>
              </div>

              {/* Responsive Chart Container with Fixed Height */}
              <div className="w-full min-w-0 relative z-10 h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={monteCarloChartData || chartData}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="colorNominal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorReal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? "#334155" : "#e2e8f0"} vertical={false} opacity={0.5} />
                    <XAxis 
                      dataKey="month" 
                      stroke="#94a3b8" 
                      tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 500 }}
                      tickLine={false}
                      axisLine={false}
                      dy={10}
                      tickFormatter={(val) => {
                        if (inputs.months < 24) return `${val}.Ay`;
                        // Only show full year ticks for longer durations to prevent duplicate integer labels
                        if (val % 12 !== 0) return '';
                        return `${val / 12}.Yıl`;
                      }}
                    />
                    <YAxis 
                      stroke="#94a3b8" 
                      tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 500 }}
                      tickFormatter={(val) => `${(val / 1000).toFixed(0)}k`}
                      tickLine={false}
                      axisLine={false}
                      dx={-10}
                      width={60}
                    />
                    <Tooltip
                      content={<ChartTooltip months={inputs.months} />}
                      cursor={{ stroke: isDarkMode ? '#475569' : '#cbd5e1', strokeDasharray: '4 4' }}
                    />
                    
                    {/* Range Areas (Max first to be behind) */}
                    {inputs.useReturnRange && (
                       <Area
                        type="monotone"
                        dataKey="nominalBalanceMax"
                        stroke="#93c5fd"
                        strokeDasharray="5 5"
                        strokeWidth={2}
                        fill="none" 
                        name="nominalBalanceMax"
                        animationDuration={1000}
                        opacity={0.6}
                      />
                    )}

                    <Area
                      type="monotone"
                      dataKey="nominalBalance"
                      stroke="#3b82f6"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorNominal)"
                      name="nominalBalance"
                      animationDuration={1000}
                    />
                    
                    {inputs.useReturnRange && (
                       <Area
                        type="monotone"
                        dataKey="nominalBalanceMin"
                        stroke="#93c5fd" 
                        strokeDasharray="5 5"
                        strokeWidth={2}
                        fill="none" 
                        name="nominalBalanceMin"
                        animationDuration={1000}
                        opacity={0.6}
                      />
                    )}

                    <Area
                      type="monotone"
                      dataKey="realBalance"
                      stroke="#10b981"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorReal)"
                      name="realBalance"
                      animationDuration={1000}
                    />
                     <Area
                      type="monotone"
                      dataKey="totalInvested"
                      stroke="#94a3b8"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                      fillOpacity={0}
                      name="totalInvested"
                      animationDuration={1000}
                    />

                    {/* Monte Carlo Fan Chart */}
                    {monteCarloResult && (
                      <>
                        <Area type="monotone" dataKey="mcP90" stroke="none" fill="#8b5cf6" fillOpacity={0.08} name="mcP90" animationDuration={500} />
                        <Area type="monotone" dataKey="mcP75" stroke="none" fill="#8b5cf6" fillOpacity={0.1} name="mcP75" animationDuration={500} />
                        <Area type="monotone" dataKey="mcP25" stroke="#8b5cf6" strokeWidth={1} strokeDasharray="3 3" fill="none" name="mcP25" animationDuration={500} opacity={0.5} />
                        <Area type="monotone" dataKey="mcP10" stroke="#8b5cf6" strokeWidth={1} strokeDasharray="3 3" fill="none" name="mcP10" animationDuration={500} opacity={0.3} />
                      </>
                    )}

                    {/* Financial Goal Reference Line */}
                    {(inputs.financialGoal || 0) > 0 && (
                      <ReferenceLine
                        y={inputs.financialGoal}
                        stroke={inputs.isFinancialGoalReal ? "#10b981" : "#3b82f6"}
                        strokeDasharray="3 3"
                        strokeWidth={2}
                        ifOverflow="extendDomain"
                      >
                         <Label
                            value={inputs.isFinancialGoalReal ? "REEL HEDEF" : "NOMİNAL HEDEF"}
                            position="insideTopRight"
                            fill={inputs.isFinancialGoalReal ? "#10b981" : "#3b82f6"}
                            fontSize={10}
                            fontWeight="bold"
                            offset={10}
                          />
                      </ReferenceLine>
                    )}
                    {/* Goal Intersection Dot */}
                    {goalIntersection && (
                      <ReferenceDot
                        x={goalIntersection.month}
                        y={goalIntersection.value}
                        r={6}
                        fill={inputs.isFinancialGoalReal ? "#10b981" : "#3b82f6"}
                        stroke="#fff"
                        strokeWidth={2}
                        ifOverflow="extendDomain"
                      />
                    )}
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Toggle Button for Details & Export - Centered Below Chart */}
              <div className="mt-6 flex justify-center items-center gap-3 z-20">
                  <button
                    onClick={() => setShowDetails(!showDetails)}
                    className="group flex items-center gap-2 px-6 py-2.5 bg-gray-50 dark:bg-dark-700/50 text-slate-600 dark:text-slate-300 text-sm font-semibold rounded-full border border-gray-200 dark:border-dark-600 hover:border-primary-500 dark:hover:border-primary-500 hover:text-primary-600 dark:hover:text-primary-400 transition-all duration-300 shadow-sm hover:shadow-md"
                  >
                    <span>{showDetails ? 'Detayları Gizle' : 'Detaylı Tabloyu İncele'}</span>
                    <svg 
                      xmlns="http://www.w3.org/2000/svg" 
                      fill="none" 
                      viewBox="0 0 24 24" 
                      strokeWidth={2} 
                      stroke="currentColor" 
                      className={`w-4 h-4 transition-transform duration-300 ${showDetails ? 'rotate-180' : ''}`}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    </svg>
                  </button>

                  <div className="h-6 w-px bg-slate-300 dark:bg-slate-700 hidden sm:block"></div>

                  {/* Export Buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={handleExportExcel}
                      className="group flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-full shadow-md shadow-emerald-500/20 transition-all active:scale-95"
                      title="Excel Raporu"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 01-1.125-1.125M3.375 19.5h7.5c.621 0 1.125-.504 1.125-1.125m-9.75 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125m0 3.75h-7.5A1.125 1.125 0 0112 18.375m9.75-12.75c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125m19.5 0v1.5c0 .621-.504 1.125-1.125 1.125M2.25 5.625v1.5c0 .621.504 1.125 1.125 1.125m0 0h17.25m-17.25 0h7.5c.621 0 1.125.504 1.125 1.125M3.375 8.25c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125m17.25-3.75h-7.5c-.621 0-1.125.504-1.125 1.125m8.625-1.125c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125M12 10.875v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 10.875c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125M13.125 12h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125M20.625 10.875v1.5m0-1.5c0 .621-.504 1.125-1.125 1.125M20.625 10.875c.621 0 1.125.504 1.125 1.125m-1.125 0c.621 0 1.125.504 1.125 1.125m-18.375 0h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125M12 13.5v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 13.5c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125M13.125 14.625h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125M20.625 13.5v1.5m0-1.5c0 .621-.504 1.125-1.125 1.125" />
                      </svg>
                      Excel
                    </button>
                    <button
                      onClick={handleExportPDF}
                      disabled={isPdfExporting}
                      className="group flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-bold rounded-full shadow-md shadow-blue-500/20 transition-all active:scale-95 disabled:cursor-wait"
                      title="PDF Raporu"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                      </svg>
                      {isPdfExporting ? 'Hazirlaniyor...' : 'PDF'}
                    </button>
                  </div>
              </div>

              {/* Detailed Table Section Overlay or Expand */}
              {showDetails && (
                <div className="absolute inset-0 z-30 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-md p-6 overflow-hidden flex flex-col rounded-2xl animate-fade-in">
                   <div className="flex justify-between items-center mb-4 shrink-0">
                      <h3 className="font-bold text-slate-900 dark:text-white">Aylık Döküm</h3>
                      <button 
                        onClick={() => setShowDetails(false)}
                        className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-dark-700 transition-colors"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6 text-slate-500">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                   </div>
                   <div className="flex-1 overflow-hidden">
                      <DetailedTable data={results.monthlyData} />
                   </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer / Disclaimer */}
        <footer className="mt-12 py-8 border-t border-slate-200 dark:border-slate-800 text-center animate-fade-in">
           <div className="max-w-3xl mx-auto px-4">
              <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                  YASAL UYARI VE SORUMLULUK REDDİ
              </h4>
              <p className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 leading-relaxed text-justify sm:text-center">
                  Bu uygulama (Wealth Growth & Inflation Pro) yalnızca eğitim, simülasyon ve genel bilgilendirme amaçlı geliştirilmiştir.
                  Sunulan hesaplamalar, grafikler ve projeksiyonlar kesinlik taşımaz ve <strong>yatırım tavsiyesi niteliğinde değildir</strong>.
                  Enflasyon oranları, piyasa getirileri ve diğer finansal değişkenler varsayımlara dayanmaktadır ve gerçek piyasa koşullarında farklılık gösterebilir.
                  Yatırım kararı almadan önce mutlaka Sermaye Piyasası Kurulu (SPK) tarafından yetkilendirilmiş lisanslı kurumlardan ve yatırım danışmanlarından profesyonel destek almanız önerilir.
                  Oluşabilecek maddi veya manevi zararlardan uygulama geliştiricisi sorumlu tutulamaz.
              </p>
              <div className="mt-6 text-[10px] text-slate-300 dark:text-slate-600 font-medium">
                  &copy; {new Date().getFullYear()} Wealth Growth Pro. Tüm hakları saklıdır.
              </div>
           </div>
        </footer>

        {/* Modals */}
        <ContributionManager 
          isOpen={showContributionManager} 
          onClose={() => setShowContributionManager(false)}
          inputs={inputs}
          onUpdate={(custom) => handleInputChange('customYearlyContributions', custom)}
        />

        <InflationManager
          isOpen={showInflationManager}
          onClose={() => setShowInflationManager(false)}
          inputs={inputs}
          onUpdate={(custom) => handleInputChange('customYearlyInflation', custom)}
        />

        <ReturnManager
          isOpen={showReturnManager}
          onClose={() => setShowReturnManager(false)}
          inputs={inputs}
          onUpdate={(custom) => handleInputChange('customYearlyReturns', custom)}
        />

        <AssetAllocationModal
          isOpen={showAssetManager}
          onClose={() => setShowAssetManager(false)}
          allocations={inputs.assetAllocations}
          isUsingAllocation={inputs.isUsingAssetAllocation}
          onSave={handleAssetAllocationUpdate}
        />

        <GuideModal
          isOpen={showGuide}
          onClose={() => setShowGuide(false)}
        />

        <HistoricalDataModal
          isOpen={showHistoricalData}
          onClose={() => setShowHistoricalData(false)}
          onApply={handleHistoricalDataApply}
        />

        <ScenarioManager
          isOpen={showScenarioManager}
          onClose={() => setShowScenarioManager(false)}
          currentInputs={inputs}
          currentResults={results}
          onLoadScenario={(loadedInputs) => setInputs(loadedInputs)}
        />
      </div>
    </div>
  );
}