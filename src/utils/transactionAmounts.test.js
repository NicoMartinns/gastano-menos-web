import { test } from 'node:test'
import assert from 'node:assert/strict'
import { expenseTotal, chartAmount } from './transactionAmounts.js'

test('purchases and refunds produce net expenses and the correct balance', () => {
  const expenses = [{ Amount: -100 }, { Amount: 30 }]
  const total = expenses.reduce((sum, transaction) => sum + expenseTotal(transaction), 0)
  assert.equal(total, 70)
  assert.equal(1000 - total, 930)
})

test('chart shows purchases as spending and preserves refund signs', () => {
  assert.equal(chartAmount({ Type: 'EXPENSE', Amount: -100 }), 100)
  assert.equal(chartAmount({ Type: 'EXPENSE', Amount: 30 }), -30)
  assert.equal(chartAmount({ Type: 'INCOME', Amount: 1000 }), 1000)
})
