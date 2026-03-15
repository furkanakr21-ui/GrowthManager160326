import { Scenario, FinancialInputs, SimulationResult } from '../types';
import { calculateWealth } from './calculator';

const STORAGE_KEY = 'gm-scenarios';
const MAX_SCENARIOS = 5;

export const loadScenarios = (): Scenario[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch {
    return [];
  }
};

export const saveScenario = (name: string, inputs: FinancialInputs): Scenario[] => {
  const scenarios = loadScenarios();

  // Recalculate results to ensure freshness
  const results = calculateWealth(inputs);

  const newScenario: Scenario = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name,
    createdAt: Date.now(),
    inputs: { ...inputs },
    results,
  };

  // Keep max scenarios
  const updated = [newScenario, ...scenarios].slice(0, MAX_SCENARIOS);

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // localStorage full
  }

  return updated;
};

export const deleteScenario = (id: string): Scenario[] => {
  const scenarios = loadScenarios();
  const updated = scenarios.filter(s => s.id !== id);

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }

  return updated;
};

export const recomputeScenarioResults = (scenarios: Scenario[]): Scenario[] => {
  return scenarios.map(s => ({
    ...s,
    results: calculateWealth(s.inputs),
  }));
};
