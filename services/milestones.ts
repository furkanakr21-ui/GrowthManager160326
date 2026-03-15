import { YearData, Milestone } from '../types';
import { formatNumber } from './calculator';

const THRESHOLD_BASES = [100000, 250000, 500000, 1000000, 2500000, 5000000, 10000000, 25000000, 50000000, 100000000, 250000000, 500000000, 1000000000];

const formatMilestoneAmount = (amount: number): string => {
  if (amount >= 1000000000) return `${(amount / 1000000000).toFixed(amount % 1000000000 === 0 ? 0 : 1)}B`;
  if (amount >= 1000000) return `${(amount / 1000000).toFixed(amount % 1000000 === 0 ? 0 : 1)}M`;
  if (amount >= 1000) return `${(amount / 1000).toFixed(0)}K`;
  return formatNumber(amount);
};

export const computeMilestones = (data: YearData[]): Milestone[] => {
  if (data.length < 2) return [];

  const finalNominal = data[data.length - 1].nominalBalance;
  const finalReal = data[data.length - 1].realBalance;
  const maxVal = Math.max(finalNominal, finalReal);

  // Filter thresholds to relevant range
  const relevantThresholds = THRESHOLD_BASES.filter(t => t <= maxVal && t > data[0].nominalBalance);

  const milestones: Milestone[] = [];

  for (const threshold of relevantThresholds) {
    // Find first month where nominal crosses threshold
    for (let i = 1; i < data.length; i++) {
      if (data[i].nominalBalance >= threshold && data[i - 1].nominalBalance < threshold) {
        milestones.push({
          amount: threshold,
          month: data[i].month,
          type: 'nominal',
          label: formatMilestoneAmount(threshold),
        });
        break;
      }
    }

    // Find first month where real crosses threshold
    for (let i = 1; i < data.length; i++) {
      if (data[i].realBalance >= threshold && data[i - 1].realBalance < threshold) {
        milestones.push({
          amount: threshold,
          month: data[i].month,
          type: 'real',
          label: formatMilestoneAmount(threshold),
        });
        break;
      }
    }
  }

  // Sort by month
  milestones.sort((a, b) => a.month - b.month);

  return milestones;
};
