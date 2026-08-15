/**
 * Precise money and currency calculation helpers using integer paise.
 * 1 Rupee = 100 Paise.
 * Prevents floating point errors and guarantees split sums match exactly.
 */

export function rupeesToPaise(rupees: number | string): number {
  if (typeof rupees === 'string') {
    const cleaned = rupees.replace(/[^0-9.-]+/g, '');
    const num = parseFloat(cleaned);
    if (isNaN(num)) return 0;
    return Math.round(num * 100);
  }
  if (isNaN(rupees)) return 0;
  return Math.round(rupees * 100);
}

export function paiseToRupees(paise: number): number {
  if (isNaN(paise)) return 0;
  return paise / 100;
}

export function formatPaise(paise: number, currency: string = '₹'): string {
  if (isNaN(paise)) return `${currency}0.00`;
  const isNegative = paise < 0;
  const absRupees = Math.abs(paise) / 100;
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(absRupees);

  return `${isNegative ? '-' : ''}${currency}${formatted}`;
}

export function formatRupees(rupees: number, currency: string = '₹'): string {
  if (isNaN(rupees)) return `${currency}0.00`;
  const isNegative = rupees < 0;
  const absRupees = Math.abs(rupees);
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(absRupees);

  return `${isNegative ? '-' : ''}${currency}${formatted}`;
}

export interface SplitMember {
  userId: string;
  userName: string;
}

export interface CalculatedSplit {
  userId: string;
  userName: string;
  owedAmountPaise: number;
  owedAmount: number;
  percentage: number;
}

/**
 * Calculates equal splits for any number of members.
 * Distributes remainder paise so sum(splits.owedAmountPaise) === totalPaise.
 */
export function calculateEqualSplits(
  totalPaise: number,
  members: SplitMember[]
): CalculatedSplit[] {
  if (members.length === 0 || totalPaise <= 0) return [];

  const count = members.length;
  const baseShare = Math.floor(totalPaise / count);
  const remainder = totalPaise % count;

  // Remainder is distributed to the last members so earlier members get clean numbers if possible
  // E.g., for ₹100 (10000 paise) and 3 members: 3333, 3333, 3334 (Parth: 33.33, Himanshu: 33.33, Rudra: 33.34)
  const splits: CalculatedSplit[] = members.map((member, index) => {
    // If remainder is 1, give to last member (index === count - 1)
    // If remainder is 2, give to last 2 members (index >= count - remainder)
    const extra = index >= count - remainder ? 1 : 0;
    const sharePaise = baseShare + extra;
    const shareRupees = paiseToRupees(sharePaise);
    const percentage = totalPaise > 0 ? (sharePaise / totalPaise) * 100 : 0;

    return {
      userId: member.userId,
      userName: member.userName,
      owedAmountPaise: sharePaise,
      owedAmount: shareRupees,
      percentage: Number(percentage.toFixed(2)),
    };
  });

  return splits;
}

/**
 * Validates whether custom split shares match total paise exactly.
 */
export function validateCustomSplits(
  totalPaise: number,
  sharesPaise: number[]
): {
  isValid: boolean;
  sumPaise: number;
  differencePaise: number;
  sumRupees: number;
  differenceRupees: number;
} {
  const sumPaise = sharesPaise.reduce((acc, curr) => acc + (isNaN(curr) ? 0 : curr), 0);
  const differencePaise = totalPaise - sumPaise;

  return {
    isValid: sumPaise === totalPaise && totalPaise > 0,
    sumPaise,
    differencePaise,
    sumRupees: paiseToRupees(sumPaise),
    differenceRupees: paiseToRupees(differencePaise),
  };
}
