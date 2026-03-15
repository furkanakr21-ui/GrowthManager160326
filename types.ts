
export interface AssetAllocation {
  id: string;
  name: string;
  percentage: number; // 0-100
  expectedReturn: number; // Annual % return for this specific asset
  color: string;
}

export interface FinancialInputs {
  initialCapital: number;
  monthlyContribution: number;
  contributionIncreaseRate: number; // Annual % increase of the contribution
  contributionDay: number; // Day of the month the contribution is made (1-30)
  annualReturnRate: number; // % (Base/Average)
  annualReturnRateMin?: number; // % (Pessimistic)
  annualReturnRateMax?: number; // % (Optimistic)
  useReturnRange: boolean; // Toggle to enable range calculation
  customYearlyReturns: Record<number, number>; // Map of Year number (1-based) to annual return percentage
  inflationRate: number; // %
  months: number; // Duration in months
  customYearlyContributions: Record<number, number>; // Map of Year number (1-based) to monthly amount
  customYearlyInflation: Record<number, number>; // Map of Year number (1-based) to inflation percentage
  assetAllocations: AssetAllocation[]; // List of assets
  isUsingAssetAllocation: boolean; // Toggle to determine if we use the weighted average
  financialGoal?: number; // Target amount to reach
  isFinancialGoalReal: boolean; // Toggle: If true, goal is purchasing power. If false, goal is nominal number.
  autoMatchContributionToInflation: boolean; // Toggle: auto-sync contribution increase to inflation rate
}

export interface Milestone {
  amount: number;
  month: number;
  type: 'nominal' | 'real';
  label: string;
}

export type HistoricalAssetClass = 'bist100' | 'gold' | 'usdtry' | 'deposit';

export interface MonteCarloResult {
  percentiles: {
    p10: number[];
    p25: number[];
    p50: number[];
    p75: number[];
    p90: number[];
  };
  goalProbability: number; // 0-100%
  iterations: number;
  months: number;
}

export interface Scenario {
  id: string;
  name: string;
  createdAt: number;
  inputs: FinancialInputs;
  results: SimulationResult;
}

export interface YearData {
  year: number;
  month: number;
  totalInvested: number;
  totalRealInvested: number; // New: Cumulative Real Cost
  nominalBalance: number;
  nominalBalanceMin?: number; // Pessimistic outcome
  nominalBalanceMax?: number; // Optimistic outcome
  realBalance: number;
  realGain: number; // New: Real Balance - Real Cost
  monthlyContribution: number;
}

export interface SimulationResult {
  monthlyData: YearData[];
  summary: {
    finalNominal: number;
    finalNominalMin?: number;
    finalNominalMax?: number;
    finalReal: number;
    totalInvested: number; // Nominal Total Invested
    totalRealInvested: number; // Inflation Adjusted Total Invested (Real Cost Basis)
    nominalInterest: number;
    realGain: number; // Real value - Total Real Invested (True purchasing power gain)
    // New Metrics
    nominalTotalReturnPercent: number; // Overall ROI %
    realTotalReturnPercent: number; // Overall Real ROI %
    nominalCAGR: number; // Compound Annual Growth Rate %
    realCAGR: number; // Real CAGR %
    
    // Goal Analysis
    goalTimeline: {
      reachedMonth: number | null; // The specific month the SELECTED goal type was reached
      progressPercent: number; // 0-100% based on selected goal type
      
      // Detailed stats
      nominalMonths: number | null;
      realMonths: number | null;
      
      // Extrapolation Fields
      predictedReachMonth: number | null; // Month index if projected to reach later (based on selected type)
      
      // Insight Value
      // If Goal is Nominal -> This is the Real Value at that time
      // If Goal is Real -> This is the Nominal Value needed at that time
      alternativeValueAtGoal: number | null; 
    };
  };
}