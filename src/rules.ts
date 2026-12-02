export interface Pillar3aYearLimits {
  year: number;
  withPK: number;       // Kleiner Säule-3a-Beitrag (mit Pensionskasse)
  withoutPK: number;    // Grosser Säule-3a-Beitrag (ohne PK, max. 20% Nettoerwerbseinkommen)
  retroCap: number;     // Maximaler nachträglicher Einkauf pro Kalenderjahr (= kleiner Beitrag)
  gapEligible: boolean; // Lücken ab 2025 sind nachzahlbar
}

export const PILLAR_3A_YEARS: Record<number, Pillar3aYearLimits> = {
  2025: {
    year: 2025,
    withPK: 7258,
    withoutPK: 36288,
    retroCap: 7258,
    gapEligible: true,
  },
  2026: {
    year: 2026,
    withPK: 7258,
    withoutPK: 36288,
    retroCap: 7258,
    gapEligible: true,
  },
  2027: {
    year: 2027,
    withPK: 7373,
    withoutPK: 36864,
    retroCap: 7373,
    gapEligible: true,
  },
};

export const BVV3_RULES = {
  firstGapYear: 2025,
  firstBuyInYear: 2026,
  lookbackYears: 10,
  requiresFullCurrentYearFirst: true,
  singlePaymentPerGapYear: true,
  wefWithdrawalRestrictionNote:
    'Nach einem ordentlichen Altersbezug aus der Säule 3a (ab 5 Jahre vor Referenzalter) sind keine Einkäufe mehr erlaubt.',
  sources: {
    bsv3a: 'https://www.bsv.admin.ch/de/beitrag-3-sauele',
    admin2027: 'https://www.admin.ch/de/newnsb/6ck3kzVxBNQ4',
  },
};

export const INCOME_TIERS = [
  60000,
  80000,
  100000,
  120000,
  140000,
  150000,
  180000,
  200000,
  250000,
  300000,
] as const;

export const MATRIX_INCOME_TIERS = [80000, 100000, 120000, 150000, 200000] as const;
