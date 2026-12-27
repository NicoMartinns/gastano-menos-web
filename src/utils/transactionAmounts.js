// The form accepts magnitudes; only purchases are sent as negative amounts.
export function signedAmount(value, type, expenseKind) {
  const magnitude = Math.abs(Number(value))
  return type === 'EXPENSE' && expenseKind === 'purchase' ? -magnitude : magnitude
}

// Sum cents to avoid displaying floating-point residues after full refunds.
export function sumAmounts(transactions, type) {
  return transactions
    .filter(t => t.Type === type)
    .reduce((total, t) => total + Math.round(t.Amount * 100), 0) / 100
}

export function netExpense(transactions) {
  return -sumAmounts(transactions, 'EXPENSE') || 0
}
