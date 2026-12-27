// Purchases are negative; refunds are positive in the API.
export const expenseTotal = (transaction) => -transaction.Amount

export const chartAmount = (transaction) =>
  transaction.Type === 'EXPENSE' ? expenseTotal(transaction) : transaction.Amount
