import test from 'node:test';
import assert from 'node:assert/strict';
import { annualCost, cents, costPerUse, paymentComparison, validRows } from '../web/model.mjs';
import { readFileSync } from 'node:fs';
const examples = JSON.parse(readFileSync(new URL('../web/examples.json', import.meta.url)));
test('decimal charges are exact and malformed bills are rejected', () => {
  assert.equal(cents('19.99'), 1999);
  for (const input of ['-1', '1e3', '9.999', '', '0', '90000000']) assert.throws(() => cents(input));
});
test('all recurring periods and fractional monthly usage', () => {
  for (const [period,n] of Object.entries({weekly:52, biweekly:26, fourweekly:13, monthly:12, quarterly:4, semiannual:2, annual:1})) {
    assert.equal(annualCost({amount:'1.01',period}), 101*n);
  }
  assert.equal(costPerUse({amount:'9',period:'monthly',uses:'1.5'}),600);
  assert.equal(costPerUse({amount:'9',period:'monthly',uses:''}),null);
});
test('all worked examples reconcile with their published annual values', () => {
  assert.ok(examples.every(e => validRows(e.state)));
  assert.deepEqual(examples.map(e => e.state.map(annualCost)), [[19200,10800],[12000,14400],[41600],[300000]]);
  assert.deepEqual(examples[0].state.map(costPerUse),[800,150]);
  assert.equal(validRows([{name:'X',amount:'1',period:'constructor',uses:''}]),false);
});

test('payment fees and manual time in the editable example', () => {
  const preset = examples.find(e => e.payment).payment;
  assert.deepEqual(paymentComparison(preset), {payments:12, automaticFee:600, manualFee:0,
    autoTotal:307200, manualTotal:300000, annualSavings:7200, annualMinutes:120, breakEvenHourly:3600});
  const tiny = {...preset,amount:'0.50',autoPercent:'1',autoFixed:'0.01',period:'fourweekly',minutes:''};
  const result = paymentComparison(tiny);
  assert.equal(result.automaticFee,2);
  assert.equal(result.annualSavings,26);
  assert.equal(result.breakEvenHourly,null);
  assert.equal(paymentComparison({...preset,autoPercent:'',manualFixed:'1.25'}).annualSavings,-1500);
  assert.equal(paymentComparison({...preset,manualFixed:'6.00'}).breakEvenHourly,null);
  for (const override of [{autoPercent:'100.01'},{manualFixed:'-1'},{minutes:'-1'},{minutes:'2.5'},
    {period:'__proto__'},{amount:'0'},{autoPercent:'0.001'}])
    assert.throws(()=>paymentComparison({...preset,...override}));
});

test('a preview can exclude just one of two identical bills', async () => {
  const {previewBudget} = await import('../web/model.mjs');
  const bill = {name:'A', amount:'11.99', period:'monthly', uses:''};
  const twin = {...bill};
  assert.deepEqual(previewBudget([bill, twin], new Set([twin])), {annual:14388, savings:14388});
});
