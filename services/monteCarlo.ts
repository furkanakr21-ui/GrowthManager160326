import { FinancialInputs, MonteCarloResult } from '../types';
import { getContributionSchedule } from './calculator';

// Box-Muller transform for normal distribution
const randomNormal = (mean: number, stdDev: number): number => {
  const u1 = Math.random();
  const u2 = Math.random();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return mean + stdDev * z;
};

export const runMonteCarloSimulation = (
  inputs: FinancialInputs,
  iterations: number = 1000,
  stdDev?: number
): MonteCarloResult => {
  const {
    initialCapital,
    annualReturnRate,
    annualReturnRateMin,
    annualReturnRateMax,
    useReturnRange,
    months,
    financialGoal = 0,
    isFinancialGoalReal,
    inflationRate,
    customYearlyInflation = {},
  } = inputs;

  // Calculate standard deviation
  let sigma: number;
  if (stdDev !== undefined) {
    sigma = stdDev;
  } else if (useReturnRange && annualReturnRateMin !== undefined && annualReturnRateMax !== undefined) {
    // Treat min/max as ~10th/90th percentile -> range covers ~2.56 std devs
    sigma = (annualReturnRateMax - annualReturnRateMin) / 2.56;
  } else {
    sigma = annualReturnRate * 0.3; // Default: 30% of mean as volatility
  }

  const contributionSchedule = getContributionSchedule(inputs);

  // Store final nominal balances for each iteration at each month
  const allPaths: number[][] = new Array(iterations);
  let goalReachedCount = 0;

  for (let iter = 0; iter < iterations; iter++) {
    const path: number[] = new Array(months + 1);
    let balance = initialCapital;
    let cpi = 1.0;
    path[0] = balance;

    let reachedGoal = false;

    for (let m = 1; m <= months; m++) {
      const yearIndex = Math.ceil(m / 12) - 1;
      const currentYear = yearIndex + 1;

      // Random annual return for this month
      const randomAnnualReturn = randomNormal(annualReturnRate, sigma);
      const monthlyReturn = Math.pow(1 + randomAnnualReturn / 100, 1 / 12) - 1;

      // Inflation
      const annualInf = customYearlyInflation[currentYear] ?? inflationRate;
      const monthlyInf = Math.pow(1 + annualInf / 100, 1 / 12) - 1;

      // Contribution
      const contribution = contributionSchedule[yearIndex] || 0;

      // Update balance
      balance = balance * (1 + monthlyReturn) + contribution;
      cpi *= (1 + monthlyInf);

      path[m] = balance;

      // Goal check
      if (!reachedGoal && financialGoal > 0) {
        const checkValue = isFinancialGoalReal ? balance / cpi : balance;
        if (checkValue >= financialGoal) {
          reachedGoal = true;
        }
      }
    }

    allPaths[iter] = path;
    if (reachedGoal) goalReachedCount++;
  }

  // Calculate percentiles at each month
  const p10: number[] = new Array(months + 1);
  const p25: number[] = new Array(months + 1);
  const p50: number[] = new Array(months + 1);
  const p75: number[] = new Array(months + 1);
  const p90: number[] = new Array(months + 1);

  for (let m = 0; m <= months; m++) {
    const values: number[] = new Array(iterations);
    for (let i = 0; i < iterations; i++) {
      values[i] = allPaths[i][m];
    }
    values.sort((a, b) => a - b);

    p10[m] = values[Math.floor(iterations * 0.1)];
    p25[m] = values[Math.floor(iterations * 0.25)];
    p50[m] = values[Math.floor(iterations * 0.5)];
    p75[m] = values[Math.floor(iterations * 0.75)];
    p90[m] = values[Math.floor(iterations * 0.9)];
  }

  return {
    percentiles: { p10, p25, p50, p75, p90 },
    goalProbability: (goalReachedCount / iterations) * 100,
    iterations,
    months,
  };
};
