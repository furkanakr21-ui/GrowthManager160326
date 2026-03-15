import { FinancialInputs } from '../types';

export type ValidationErrors = Partial<Record<string, string>>;

export const validateInputs = (inputs: FinancialInputs): ValidationErrors => {
  const errors: ValidationErrors = {};

  if (inputs.initialCapital < 0) {
    errors.initialCapital = 'Başlangıç sermayesi negatif olamaz';
  }

  if (inputs.monthlyContribution < 0) {
    errors.monthlyContribution = 'Aylık tasarruf negatif olamaz';
  }

  if (inputs.contributionIncreaseRate < -100) {
    errors.contributionIncreaseRate = 'Artış oranı %-100\'den düşük olamaz';
  } else if (inputs.contributionIncreaseRate > 1000) {
    errors.contributionIncreaseRate = 'Artış oranı %1000\'i aşamaz';
  }

  if (inputs.contributionDay < 1 || inputs.contributionDay > 30) {
    errors.contributionDay = 'Yatırım günü 1-30 arasında olmalı';
  }

  if (inputs.annualReturnRate < -100) {
    errors.annualReturnRate = 'Getiri oranı %-100\'den düşük olamaz';
  } else if (inputs.annualReturnRate > 1000) {
    errors.annualReturnRate = 'Getiri oranı %1000\'i aşamaz';
  }

  if (inputs.useReturnRange) {
    if (inputs.annualReturnRateMin !== undefined && inputs.annualReturnRateMax !== undefined) {
      if (inputs.annualReturnRateMin > inputs.annualReturnRateMax) {
        errors.annualReturnRateMin = 'Min değer Max\'tan büyük olamaz';
      }
    }
  }

  if (inputs.inflationRate < 0) {
    errors.inflationRate = 'Enflasyon oranı negatif olamaz';
  } else if (inputs.inflationRate > 1000) {
    errors.inflationRate = 'Enflasyon oranı %1000\'i aşamaz';
  }

  if (inputs.months < 1) {
    errors.months = 'Vade en az 1 ay olmalı';
  } else if (inputs.months > 600) {
    errors.months = 'Vade 600 ayı aşamaz';
  }

  if (inputs.financialGoal !== undefined && inputs.financialGoal < 0) {
    errors.financialGoal = 'Hedef negatif olamaz';
  }

  if (inputs.isUsingAssetAllocation && inputs.assetAllocations.length > 0) {
    const totalPercentage = inputs.assetAllocations.reduce((sum, a) => sum + a.percentage, 0);
    if (Math.abs(totalPercentage - 100) > 0.01) {
      errors.assetAllocations = `Toplam dağılım %100 olmalı (şu an: %${totalPercentage.toFixed(1)})`;
    }
  }

  return errors;
};

export const hasErrors = (errors: ValidationErrors): boolean => {
  return Object.keys(errors).length > 0;
};
