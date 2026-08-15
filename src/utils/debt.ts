import { Expense, Settlement, User, BalanceSummary } from '../types';
import { paiseToRupees, rupeesToPaise } from './money';

export interface SimplifiedDebt {
  id: string;
  fromUserId: string;
  fromUserName: string;
  toUserId: string;
  toUserName: string;
  amountPaise: number;
  amount: number;
}

export interface HouseholdBalanceData {
  memberBalances: Record<string, {
    userId: string;
    userName: string;
    totalPaidPaise: number;
    totalOwedPaise: number;
    settlementsPaidPaise: number;
    settlementsReceivedPaise: number;
    expenseNetPaise: number;
    netBalancePaise: number;
    totalPaidRupees: number;
    totalOwedRupees: number;
    settlementsPaidRupees: number;
    settlementsReceivedRupees: number;
    expenseNetRupees: number;
    netBalanceRupees: number;
  }>;
  simplifiedDebts: SimplifiedDebt[];
  totalOutstandingPaise: number;
  totalOutstandingRupees: number;
  isAllSettled: boolean;
}

/**
 * Calculates net balances and generates simplified "Who Owes Whom" transactions
 * using zero-loss integer paise arithmetic.
 */
export function calculateHouseholdBalances(
  members: User[],
  expenses: Expense[],
  settlements: Settlement[] = []
): HouseholdBalanceData {
  // Initialize balances map
  const balanceMap: Record<
    string,
    {
      userId: string;
      userName: string;
      totalPaidPaise: number;
      totalOwedPaise: number;
      settlementsPaidPaise: number;
      settlementsReceivedPaise: number;
      netBalancePaise: number;
    }
  > = {};

  members.forEach((member) => {
    balanceMap[member.id] = {
      userId: member.id,
      userName: member.name,
      totalPaidPaise: 0,
      totalOwedPaise: 0,
      settlementsPaidPaise: 0,
      settlementsReceivedPaise: 0,
      netBalancePaise: 0,
    };
  });

  // 1. Process active expenses
  expenses.forEach((expense) => {
    if (expense.isDeleted) return;

    const payerId = expense.paidBy.userId;
    const amountPaise = expense.amountPaise || rupeesToPaise(expense.amount);

    if (balanceMap[payerId]) {
      balanceMap[payerId].totalPaidPaise += amountPaise;
      balanceMap[payerId].netBalancePaise += amountPaise;
    }

    expense.splits.forEach((split) => {
      const sharePaise = split.owedAmountPaise || rupeesToPaise(split.owedAmount);
      if (balanceMap[split.userId]) {
        balanceMap[split.userId].totalOwedPaise += sharePaise;
        balanceMap[split.userId].netBalancePaise -= sharePaise;
      }
    });
  });

  // 2. Process completed settlements
  settlements.forEach((settlement) => {
    if (settlement.status !== 'completed') return;

    const amtPaise = settlement.amountPaise || rupeesToPaise(settlement.amount);
    const fromId = settlement.fromUserId;
    const toId = settlement.toUserId;

    // The person who paid increases net balance (they resolved their debt)
    if (balanceMap[fromId]) {
      balanceMap[fromId].settlementsPaidPaise += amtPaise;
      balanceMap[fromId].netBalancePaise += amtPaise;
    }

    // The person who received decreases net balance (they received payment)
    if (balanceMap[toId]) {
      balanceMap[toId].settlementsReceivedPaise += amtPaise;
      balanceMap[toId].netBalancePaise -= amtPaise;
    }
  });

  // 3. Convert to formatted member balances
  const memberBalances: HouseholdBalanceData['memberBalances'] = {};
  Object.keys(balanceMap).forEach((id) => {
    const item = balanceMap[id];
    const expenseNetPaise = item.totalPaidPaise - item.totalOwedPaise;
    memberBalances[id] = {
      ...item,
      expenseNetPaise,
      totalPaidRupees: paiseToRupees(item.totalPaidPaise),
      totalOwedRupees: paiseToRupees(item.totalOwedPaise),
      settlementsPaidRupees: paiseToRupees(item.settlementsPaidPaise),
      settlementsReceivedRupees: paiseToRupees(item.settlementsReceivedPaise),
      expenseNetRupees: paiseToRupees(expenseNetPaise),
      netBalanceRupees: paiseToRupees(item.netBalancePaise),
    };
  });

  // 4. Compute Simplified Debts (Minimizing transactions)
  // Positive netBalance = Creditor (is owed money)
  // Negative netBalance = Debtor (owes money)
  const creditors: { id: string; name: string; amountPaise: number }[] = [];
  const debtors: { id: string; name: string; amountPaise: number }[] = [];

  Object.values(balanceMap).forEach((b) => {
    if (b.netBalancePaise > 0) {
      creditors.push({ id: b.userId, name: b.userName, amountPaise: b.netBalancePaise });
    } else if (b.netBalancePaise < 0) {
      debtors.push({ id: b.userId, name: b.userName, amountPaise: Math.abs(b.netBalancePaise) });
    }
  });

  // Sort descending
  creditors.sort((a, b) => b.amountPaise - a.amountPaise);
  debtors.sort((a, b) => b.amountPaise - a.amountPaise);

  const simplifiedDebts: SimplifiedDebt[] = [];
  let debtorIndex = 0;
  let creditorIndex = 0;

  while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
    const debtor = debtors[debtorIndex];
    const creditor = creditors[creditorIndex];

    const matchAmountPaise = Math.min(debtor.amountPaise, creditor.amountPaise);

    if (matchAmountPaise > 0) {
      simplifiedDebts.push({
        id: `debt_${debtor.id}_to_${creditor.id}_${Date.now()}_${simplifiedDebts.length}`,
        fromUserId: debtor.id,
        fromUserName: debtor.name,
        toUserId: creditor.id,
        toUserName: creditor.name,
        amountPaise: matchAmountPaise,
        amount: paiseToRupees(matchAmountPaise),
      });

      debtor.amountPaise -= matchAmountPaise;
      creditor.amountPaise -= matchAmountPaise;
    }

    if (debtor.amountPaise === 0) debtorIndex++;
    if (creditor.amountPaise === 0) creditorIndex++;
  }

  const totalOutstandingPaise = simplifiedDebts.reduce((sum, d) => sum + d.amountPaise, 0);

  return {
    memberBalances,
    simplifiedDebts,
    totalOutstandingPaise,
    totalOutstandingRupees: paiseToRupees(totalOutstandingPaise),
    isAllSettled: simplifiedDebts.length === 0,
  };
}
