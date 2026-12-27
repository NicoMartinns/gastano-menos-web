import { test } from 'node:test'
import assert from 'node:assert/strict'
import { netExpense, sumAmounts } from './transactionAmounts.js'

test('purchases and refunds produce net expenses and the correct balance', () => {
  const expenses = [{ Type: 'EXPENSE', Amount: -100 }, { Type: 'EXPENSE', Amount: 30 }]
  const total = netExpense(expenses)
  assert.equal(total, 70)
  assert.equal(1000 - total, 930)
})

test('chart shows purchases as spending and preserves refund signs', () => {
  assert.equal(netExpense([{ Type: 'EXPENSE', Amount: -100 }]), 100)
  assert.equal(netExpense([{ Type: 'EXPENSE', Amount: 30 }]), -30)
  assert.equal(sumAmounts([{ Type: 'INCOME', Amount: 1000 }], 'INCOME'), 1000)
})
