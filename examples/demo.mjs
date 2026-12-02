import { CANTON_MAP } from '../src/cantons.ts';
import { PILLAR_3A_YEARS } from '../src/rules.ts';
import { calculateDeductionSavings, formatCHF, getCantonComparisonRows } from '../src/taxEngine.ts';

const income = 120000;
const limits = PILLAR_3A_YEARS[2026];
const doubleMax = limits.withPK + limits.retroCap; // CHF 14'516

console.log(`=== 2026 Swiss Pillar 3a Double Deduction (${formatCHF(doubleMax)}) at ${formatCHF(income)} Taxable Income (Single, no church tax) ===\n`);

const rows = getCantonComparisonRows(income, 2026, 'single', false);
console.log('Top 5 Highest Tax Savings Cantons:');
for (const r of rows.slice(0, 5)) {
  console.log(
    `  ${r.canton.code} (${r.canton.nameEn.padEnd(16)}): ${formatCHF(r.doubleSavings).padStart(9)} ` +
    `(eff. ${r.effectiveRate.toFixed(1)}%, net after est. withdrawal tax: ${formatCHF(r.netAdvantage)})`
  );
}

console.log('\nBottom 5 Lowest Tax Savings Cantons:');
for (const r of rows.slice(-5)) {
  console.log(
    `  ${r.canton.code} (${r.canton.nameEn.padEnd(16)}): ${formatCHF(r.doubleSavings).padStart(9)} ` +
    `(eff. ${r.effectiveRate.toFixed(1)}%, net after est. withdrawal tax: ${formatCHF(r.netAdvantage)})`
  );
}

const zh = calculateDeductionSavings(CANTON_MAP['ZH'], income, doubleMax, 'single', false);
console.log(`\nZurich (ZH) breakdown: savings=${formatCHF(zh.savingsCHF)}, estWithdrawalTax=${formatCHF(zh.estimatedWithdrawalTaxCHF)}, netAdvantage=${formatCHF(zh.netTaxAdvantageCHF)}`);
