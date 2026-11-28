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
