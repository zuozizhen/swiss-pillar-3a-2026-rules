import { CANTON_MAP, type CantonTaxData } from './cantons.ts';
import { PILLAR_3A_YEARS } from './rules.ts';

export type MaritalStatus = 'single' | 'married';

/**
 * Format Swiss currency with apostrophe thousands separator (e.g. CHF 14'516).
 */
export function formatCHF(amount: number, includeCurrency = true): string {
  const rounded = Math.round(amount);
  const absStr = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, "'");
  const sign = rounded < 0 ? '-' : '';
  return includeCurrency ? `${sign}CHF ${absStr}` : `${sign}${absStr}`;
}

/**
 * Linearly interpolate marginal tax rate (%) for a given canton, taxable income, marital status, and church tax flag.
 */
export function getMarginalTaxRate(
  canton: CantonTaxData,
  taxableIncome: number,
  maritalStatus: MaritalStatus = 'single',
  withChurchTax = false
): number {
  const curve = canton.curve;
  const clampedIncome = Math.max(20000, taxableIncome);

  let baseRate: number;
  if (clampedIncome <= curve[0].income) {
    // Taper gently below CHF 50'000
    const ratio = clampedIncome / curve[0].income;
    baseRate = curve[0][maritalStatus] * (0.55 + 0.45 * ratio);
  } else if (clampedIncome >= curve[curve.length - 1].income) {
    baseRate = curve[curve.length - 1][maritalStatus];
  } else {
    baseRate = curve[0][maritalStatus];
    for (let i = 0; i < curve.length - 1; i++) {
      const p1 = curve[i];
      const p2 = curve[i + 1];
      if (clampedIncome >= p1.income && clampedIncome <= p2.income) {
        const t = (clampedIncome - p1.income) / (p2.income - p1.income);
        baseRate = p1[maritalStatus] + t * (p2[maritalStatus] - p1[maritalStatus]);
        break;
      }
    }
  }

  const total = baseRate + (withChurchTax ? canton.churchTaxAddOn : 0);
  return Math.round(total * 10) / 10;
}

/**
 * Compute progressive deduction tax savings by integrating marginal rates across the deduction slice.
 * Because deducting CHF 14'516 moves taxable income down slightly, integrating in 5 steps is more accurate than flat rate.
 */
export function calculateDeductionSavings(
  canton: CantonTaxData,
  taxableIncome: number,
  deductionAmount: number,
  maritalStatus: MaritalStatus = 'single',
  withChurchTax = false
): {
  savingsCHF: number;
  effectiveMarginalRate: number;
  estimatedWithdrawalTaxCHF: number;
  netTaxAdvantageCHF: number;
} {
  if (deductionAmount <= 0 || taxableIncome <= 0) {
    return {
      savingsCHF: 0,
      effectiveMarginalRate: 0,
      estimatedWithdrawalTaxCHF: 0,
      netTaxAdvantageCHF: 0,
    };
  }

  const steps = 6;
  const stepSize = Math.min(deductionAmount, taxableIncome) / steps;
  let totalSavings = 0;

  for (let i = 0; i < steps; i++) {
    const midIncome = taxableIncome - (i + 0.5) * stepSize;
    const rate = getMarginalTaxRate(canton, midIncome, maritalStatus, withChurchTax);
    totalSavings += stepSize * (rate / 100);
  }

  const effectiveMarginalRate = Math.round((totalSavings / deductionAmount) * 1000) / 10;
  const estimatedWithdrawalTaxCHF = Math.round(
    deductionAmount * (canton.capitalWithdrawalTax100k / 100)
  );
  const netTaxAdvantageCHF = Math.round(totalSavings - estimatedWithdrawalTaxCHF);

  return {
    savingsCHF: Math.round(totalSavings),
    effectiveMarginalRate,
    estimatedWithdrawalTaxCHF,
    netTaxAdvantageCHF,
  };
}

export function getCantonComparisonRows(
  taxableIncome: number,
  year: 2026 | 2027 = 2026,
  maritalStatus: MaritalStatus = 'single',
  withChurchTax = false
) {
  const limits = PILLAR_3A_YEARS[year];
  const ordinary = limits.withPK;
  const doubleMax = limits.withPK + limits.retroCap;

  return Object.values(CANTON_MAP)
    .map((canton) => {
      const ord = calculateDeductionSavings(canton, taxableIncome, ordinary, maritalStatus, withChurchTax);
      const dbl = calculateDeductionSavings(canton, taxableIncome, doubleMax, maritalStatus, withChurchTax);
      return {
        canton,
        ordinarySavings: ord.savingsCHF,
        doubleSavings: dbl.savingsCHF,
        extraBuyInSavings: dbl.savingsCHF - ord.savingsCHF,
        effectiveRate: dbl.effectiveMarginalRate,
        netAdvantage: dbl.netTaxAdvantageCHF,
      };
    })
    .sort((a, b) => b.doubleSavings - a.doubleSavings);
}
