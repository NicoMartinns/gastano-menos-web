import test from 'node:test'
import assert from 'node:assert/strict'
import { signedAmount, netExpense, sumAmounts } from '../src/utils/transactionAmounts.js'

test('forms send signed purchases and positive refunds/income', () => {
  assert.equal(signedAmount('100.25', 'EXPENSE', 'purchase'), -100.25)
  assert.equal(signedAmount('30.25', 'EXPENSE', 'refund'), 30.25)
  assert.equal(signedAmount('1000', 'INCOME', 'purchase'), 1000)
})

for (const [name, refund, expected] of [
  ['purchase only', 0, 100],
  ['partial refund', 30, 70],
  ['full refund', 100, 0],
  ['excess credit', 150, -50],
]) {
  test(name, () => {
    const transactions = [
      { Type: 'INCOME', Amount: 1000 },
      { Type: 'EXPENSE', Amount: -100 },
      { Type: 'EXPENSE', Amount: refund },
    ]
    assert.equal(netExpense(transactions), expected)
    assert.equal(sumAmounts(transactions, 'INCOME') - netExpense(transactions), 1000 - expected)
  })
}

test('decimal refunds cancel exactly', () => {
  assert.equal(netExpense([-0.1, -0.2, 0.3].map(Amount => ({ Type: 'EXPENSE', Amount }))), 0)
})
