import { FinancialInputs, SimulationResult, YearData, AssetAllocation } from '../types';

/**
 * Calculates the weighted average annual return based on asset allocations.
 * Returns the arithmetic weighted average for the portfolio mix.
 */
export const calculateWeightedAverageReturn = (allocations: AssetAllocation[]): number => {
  const totalWeight = allocations.reduce((sum, asset) => sum + asset.percentage, 0);
  if (totalWeight === 0) return 0;

  const weightedSum = allocations.reduce((sum, asset) => {
    return sum + (asset.percentage * asset.expectedReturn);
  }, 0);

  return weightedSum / 100;
};

/**
 * Generates the monthly contribution schedule based on annual increase rates.
 */
export const getContributionSchedule = (inputs: FinancialInputs): number[] => {
  const {
    monthlyContribution,
    contributionIncreaseRate,
    months,
    customYearlyContributions = {},
    customYearlyInflation = {},
    inflationRate,
    autoMatchContributionToInflation = false
  } = inputs;

  const totalYears = Math.ceil(Math.max(months, 1) / 12);
  const schedule: number[] = [];

  let currentContribution = monthlyContribution;

  for (let year = 1; year <= totalYears; year++) {
    const customValue = customYearlyContributions[year];

    if (typeof customValue === 'number') {
      currentContribution = customValue;
    } else if (year > 1) {
      // If auto-match is on, use that year's inflation rate as the increase rate
      const increaseRate = autoMatchContributionToInflation
        ? (customYearlyInflation[year] ?? inflationRate)
        : contributionIncreaseRate;
      currentContribution = currentContribution * (1 + increaseRate / 100);
    } else {
      currentContribution = monthlyContribution; // Year 1 default
    }

    schedule.push(currentContribution);
  }

  return schedule;
};

/**
 * Core Wealth Calculation Logic
 */
export const calculateWealth = (inputs: FinancialInputs): SimulationResult => {
  const {
    initialCapital,
    contributionDay,
    annualReturnRate,
    annualReturnRateMin,
    annualReturnRateMax,
    useReturnRange,
    customYearlyReturns = {},
    inflationRate,
    months,
    customYearlyInflation = {},
    contributionIncreaseRate,
    financialGoal = 0,
    isFinancialGoalReal = false
  } = inputs;

  const monthlyData: YearData[] = [];
  const contributionSchedule = getContributionSchedule(inputs);

  // --- 1. Rate Helpers (Geometric / CAGR) ---
  const getMonthlyGeometricRate = (annualRatePercent: number) => {
    if (annualRatePercent === 0) return 0;
    return Math.pow(1 + annualRatePercent / 100, 1 / 12) - 1;
  };

  // --- 2. Initialize State ---
  let currentNominalBalance = initialCapital;
  let currentNominalMin = initialCapital;
  let currentNominalMax = initialCapital;
  
  let currentTotalInvested = initialCapital; // Nominal Sum of Liras
  let currentTotalRealInvested = initialCapital; // Sum of Liras adjusted to T=0 purchasing power
  
  // CPI (Consumer Price Index) / Discount Factor. Starts at 1.0.
  let currentCPI = 1.0; 
  
  // Goal Tracking
  let goalReachedNominalMonth: number | null = null;
  let goalReachedRealMonth: number | null = null;
  
  // Check if initial capital already met goal
  if (financialGoal > 0) {
      if (currentNominalBalance >= financialGoal) goalReachedNominalMonth = 0;
      if (currentNominalBalance >= financialGoal) goalReachedRealMonth = 0; // At T=0, Real = Nominal
  }

  const startDate = new Date();

  monthlyData.push({
    year: 0,
    month: 0,
    totalInvested: initialCapital,
    totalRealInvested: initialCapital,
    nominalBalance: initialCapital,
    nominalBalanceMin: initialCapital,
    nominalBalanceMax: initialCapital,
    realBalance: initialCapital,
    realGain: 0,
    monthlyContribution: 0,
  });

  // --- 3. Simulation Loop (Selected Timeframe) ---
  for (let m = 1; m <= months; m++) {
    const yearIndex = Math.ceil(m / 12) - 1;
    const currentYear = yearIndex + 1;
    
    // A. Identify Rates for this specific year
    const annualInf = customYearlyInflation[currentYear] ?? inflationRate;
    const monthlyInf = getMonthlyGeometricRate(annualInf);

    const customAnnualReturn = customYearlyReturns[currentYear];
    
    let effectiveBaseRate = annualReturnRate;
    let effectiveMinRate = useReturnRange && annualReturnRateMin !== undefined ? annualReturnRateMin : annualReturnRate;
    let effectiveMaxRate = useReturnRange && annualReturnRateMax !== undefined ? annualReturnRateMax : annualReturnRate;

    if (customAnnualReturn !== undefined) {
      effectiveBaseRate = customAnnualReturn;
      effectiveMinRate = customAnnualReturn;
      effectiveMaxRate = customAnnualReturn;
    }

    const monthlyReturnRateBase = getMonthlyGeometricRate(effectiveBaseRate);
    const monthlyReturnRateMin = getMonthlyGeometricRate(effectiveMinRate);
    const monthlyReturnRateMax = getMonthlyGeometricRate(effectiveMaxRate);

    // B. Determine Timing & Contributions
    const currentMonthlyContribution = contributionSchedule[yearIndex] || 0;
    
    const targetDate = new Date(startDate.getFullYear(), startDate.getMonth() + m - 1, 1);
    const daysInMonth = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0).getDate();
    const effectiveContributionDay = Math.min(contributionDay, daysInMonth);
    
    const investmentTimeFraction = Math.max(0, daysInMonth - effectiveContributionDay + 1) / daysInMonth;
    const inflationTimeFraction = effectiveContributionDay / daysInMonth;

    // C. Calculate Interest
    const interestBalanceBase = currentNominalBalance * monthlyReturnRateBase;
    const interestBalanceMin = currentNominalMin * monthlyReturnRateMin;
    const interestBalanceMax = currentNominalMax * monthlyReturnRateMax;

    const interestContribBase = currentMonthlyContribution * (Math.pow(1 + monthlyReturnRateBase, investmentTimeFraction) - 1);
    const interestContribMin = currentMonthlyContribution * (Math.pow(1 + monthlyReturnRateMin, investmentTimeFraction) - 1);
    const interestContribMax = currentMonthlyContribution * (Math.pow(1 + monthlyReturnRateMax, investmentTimeFraction) - 1);

    // D. Update Balances
    currentNominalBalance += interestBalanceBase + currentMonthlyContribution + interestContribBase;
    currentNominalMin += interestBalanceMin + currentMonthlyContribution + interestContribMin;
    currentNominalMax += interestBalanceMax + currentMonthlyContribution + interestContribMax;
    
    // E. Update Cost Basis
    currentTotalInvested += currentMonthlyContribution;
    const cpiAtContributionDay = currentCPI * Math.pow(1 + monthlyInf, inflationTimeFraction);
    const realContributionCost = currentMonthlyContribution / cpiAtContributionDay;
    currentTotalRealInvested += realContributionCost;

    // F. Update End-of-Month Inflation & Real Balance
    currentCPI *= (1 + monthlyInf);
    const currentRealBalance = currentNominalBalance / currentCPI;

    // G. Check Goals (In-Timeframe)
    if (financialGoal > 0) {
        if (goalReachedNominalMonth === null && currentNominalBalance >= financialGoal) {
            goalReachedNominalMonth = m;
        }
        if (goalReachedRealMonth === null && currentRealBalance >= financialGoal) {
            goalReachedRealMonth = m;
        }
    }

    monthlyData.push({
      year: Math.floor(m / 12),
      month: m,
      totalInvested: currentTotalInvested,
      totalRealInvested: currentTotalRealInvested,
      nominalBalance: currentNominalBalance,
      nominalBalanceMin: currentNominalMin,
      nominalBalanceMax: currentNominalMax,
      realBalance: currentRealBalance,
      realGain: currentRealBalance - currentTotalRealInvested,
      monthlyContribution: currentMonthlyContribution,
    });
  }

  // --- 4. Extrapolation Logic (If selected goal type not reached) ---
  const isGoalReached = isFinancialGoalReal 
    ? goalReachedRealMonth !== null 
    : goalReachedNominalMonth !== null;

  let predictedReachMonth: number | null = isFinancialGoalReal ? goalReachedRealMonth : goalReachedNominalMonth;
  let alternativeValueAtGoal: number | null = null;
  
  // Calculate alternative value if reached within timeframe
  if (isGoalReached && predictedReachMonth !== null) {
      const reachedData = monthlyData.find(d => d.month === predictedReachMonth);
      if (reachedData) {
          alternativeValueAtGoal = isFinancialGoalReal 
            ? reachedData.nominalBalance // Reaching Real Goal -> Show Nominal
            : reachedData.realBalance;   // Reaching Nominal Goal -> Show Real
      }
  }

  // If NOT reached, extrapolate
  if (financialGoal > 0 && !isGoalReached) {
      let extMonth = months;
      let extNominal = currentNominalBalance;
      let extCPI = currentCPI;
      
      let extContrib = monthlyData[monthlyData.length - 1].monthlyContribution;
      
      const extMonthlyReturn = getMonthlyGeometricRate(annualReturnRate);
      const extMonthlyInflation = getMonthlyGeometricRate(inflationRate);
      
      const maxExtrapolationMonths = 1200; // Cap at 100 years total
      
      while (extMonth < maxExtrapolationMonths) {
          extMonth++;
          
          if (extMonth % 12 === 1) {
             extContrib = extContrib * (1 + contributionIncreaseRate / 100);
          }

          const interest = extNominal * extMonthlyReturn;
          // Approximate partial-month contribution interest (assuming mid-month ~0.5)
          const contribInterest = extContrib * (Math.pow(1 + extMonthlyReturn, 0.5) - 1);
          extNominal += interest + extContrib + contribInterest;
          
          extCPI *= (1 + extMonthlyInflation);
          const extReal = extNominal / extCPI;

          // Check condition based on goal type
          const isMet = isFinancialGoalReal 
            ? extReal >= financialGoal 
            : extNominal >= financialGoal;

          if (isMet) {
              predictedReachMonth = extMonth;
              alternativeValueAtGoal = isFinancialGoalReal ? extNominal : extReal;
              break;
          }
      }
  }

  const finalData = monthlyData[monthlyData.length - 1];
  const totalYears = Math.max(months / 12, 1/12);
  
  // --- 5. Final Metrics ---

  const nominalTotalReturnPercent = finalData.totalInvested > 0 
    ? ((finalData.nominalBalance - finalData.totalInvested) / finalData.totalInvested) * 100 
    : 0;

  const realTotalReturnPercent = currentTotalRealInvested > 0 
    ? ((finalData.realBalance - currentTotalRealInvested) / currentTotalRealInvested) * 100 
    : 0;

  const nominalCAGR = (finalData.totalInvested > 0 && finalData.nominalBalance > 0)
    ? (Math.pow(finalData.nominalBalance / finalData.totalInvested, 1 / totalYears) - 1) * 100
    : 0;

  const realCAGR = (currentTotalRealInvested > 0 && finalData.realBalance > 0)
    ? (Math.pow(finalData.realBalance / currentTotalRealInvested, 1 / totalYears) - 1) * 100
    : 0;
  
  // Calculate progress based on selected goal type
  let progressPercent = 0;
  if (financialGoal > 0) {
      const currentMetric = isFinancialGoalReal ? finalData.realBalance : finalData.nominalBalance;
      progressPercent = Math.min(100, (currentMetric / financialGoal) * 100);
  }

  return {
    monthlyData,
    summary: {
      finalNominal: finalData.nominalBalance,
      finalNominalMin: finalData.nominalBalanceMin,
      finalNominalMax: finalData.nominalBalanceMax,
      finalReal: finalData.realBalance,
      totalInvested: finalData.totalInvested,
      totalRealInvested: currentTotalRealInvested,
      nominalInterest: finalData.nominalBalance - finalData.totalInvested,
      realGain: finalData.realBalance - currentTotalRealInvested, 
      nominalTotalReturnPercent,
      realTotalReturnPercent,
      nominalCAGR,
      realCAGR,
      goalTimeline: {
        reachedMonth: predictedReachMonth,
        progressPercent,
        nominalMonths: goalReachedNominalMonth,
        realMonths: goalReachedRealMonth,
        predictedReachMonth,
        alternativeValueAtGoal
      }
    },
  };
};

export const formatCurrency = (val: number): string => {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0,
  }).format(val);
};

export const formatNumber = (val: number): string => {
  return new Intl.NumberFormat('tr-TR', {
    maximumFractionDigits: 0,
  }).format(val);
};