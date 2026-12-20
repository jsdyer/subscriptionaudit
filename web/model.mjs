export const intervals = {
  monthly: ['Monthly', 12], annual: ['Annually', 1], weekly: ['Weekly', 52],
  biweekly: ['Every two weeks', 26], fourweekly: ['Every four weeks', 13],
  quarterly: ['Every three months', 4], semiannual: ['Every six months', 2]
};

export function cents(amount) {
  if (typeof amount !== 'string' || !/^\d{1,7}(\.\d{1,2})?$/.test(amount)) throw Error('Enter an amount from $0.01 to $9,999,999.99 with up to two decimal places.');
  const [whole, fraction = ''] = amount.split('.');
  const value = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  if (value <= 0) throw Error('Enter an amount greater than zero.');
  return value;
}
export function annualCost(record) { return cents(record.amount) * intervals[record.period][1]; }
export function costPerUse(record) {
  return record.uses === '' ? null : annualCost(record) / (12 * Number(record.uses));
}
export function validRows(rows) {
  if (!Array.isArray(rows)) return false;
  try {
    return rows.every(row => row && typeof row.name === 'string' && row.name.trim() && row.name.length <= 100
      && Object.hasOwn(intervals, row.period) && cents(row.amount) > 0 && typeof row.uses === 'string'
      && (row.uses === '' || (/^\d+(\.\d{1,2})?$/.test(row.uses) && Number(row.uses) > 0 && Number(row.uses) <= 1e6)));
  } catch { return false; }
}

function feeCents(amount, rate, fixed) {
  const percent = rate.trim() || '0';
  const flat = fixed.trim() || '0';
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(percent) || Number(percent) > 100)
    throw Error('Enter each percentage fee from 0 to 100 with up to two decimal places.');
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(flat))
    throw Error('Enter each fixed fee in Canadian dollars with up to two decimal places.');
  const basisPoints = Number(percent) === 0 ? 0 : cents(percent);
  const fixedCents = Number(flat) === 0 ? 0 : cents(flat);
  return Math.floor((amount * basisPoints + 5000) / 10000) + fixedCents;
}

export function paymentComparison({amount, period, autoPercent, autoFixed, manualPercent, manualFixed, minutes}) {
  if (!Object.hasOwn(intervals, period)) throw Error('Choose a valid billing interval.');
  if (!/^\d{1,4}$/.test(minutes || '0') || Number(minutes) > 1440)
    throw Error('Enter additional manual time as 0 to 1,440 whole minutes per payment.');
  const bill = cents(amount);
  const payments = intervals[period][1];
  const automaticFee = feeCents(bill, autoPercent, autoFixed);
  const manualFee = feeCents(bill, manualPercent, manualFixed);
  const annualSavings = (automaticFee - manualFee) * payments;
  const annualMinutes = Number(minutes) * payments;
  return {payments, automaticFee, manualFee, autoTotal: (bill + automaticFee) * payments,
    manualTotal: (bill + manualFee) * payments, annualSavings, annualMinutes,
    breakEvenHourly: annualSavings > 0 && annualMinutes > 0 ? annualSavings * 60 / annualMinutes : null};
}

export function previewBudget(rows, omitted) {
  let annual = 0, savings = 0;
  for (const row of rows) {
    if (omitted.has(row)) savings += annualCost(row);
    else annual += annualCost(row);
  }
  return {annual, savings};
}
