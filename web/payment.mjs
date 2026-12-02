import {intervals, paymentComparison} from './model.mjs';
import {el, money, tag} from './ui.mjs';
import {presets} from './presets.mjs';

const form = el('fee-form');
const fields = ['amount', 'period', 'autoPercent', 'autoFixed', 'manualPercent', 'manualFixed', 'minutes'];
const output = el('fee-output');
for (const [value, [label]] of Object.entries(intervals)) {
  form.elements.period.add(new Option(label, value));
}

function show() {
  try {
    const values = Object.fromEntries(fields.map(key => [key, form.elements[key].value.trim()]));
    const data = paymentComparison(values);
    function item(caption, value) {
      const box = tag('div');
      box.append(tag('span',caption), tag('strong',money(value)));
      return box;
    }
    const totals = tag('div',undefined,'totals');
    totals.append(item('Automatic · annual total',data.autoTotal), item('Manual · annual total',data.manualTotal));
    const count = data.payments === 1 ? 'payment' : 'payments';
    const fees = tag('p', data.payments + ' ' + count + ' per budget year. Added fee per payment is '
      + money(data.automaticFee) + ' automatically or ' + money(data.manualFee) + ' manually.');
    let difference = 'Both methods have the same annual cash cost.';
    if (data.annualSavings > 0) difference = 'Paying manually saves ' + money(data.annualSavings) + ' per year in fees.';
    if (data.annualSavings < 0) difference = 'Paying automatically saves ' + money(-data.annualSavings) + ' per year in fees.';
    const elements = [totals, fees, tag('p', difference)];
    if (data.annualMinutes) {
      const hours = Math.floor(data.annualMinutes / 60);
      const minutes = data.annualMinutes % 60;
      const time = [hours ? hours + (hours === 1 ? ' hour' : ' hours') : '', minutes ? minutes + (minutes === 1 ? ' minute' : ' minutes') : ''].filter(Boolean).join(' ');
      let note = 'Additional time spent paying manually is ' + time + ' per year.';
      if (data.breakEvenHourly !== null)
        note += ' The fee savings work out to ' + money(data.breakEvenHourly) + ' per hour of that time.';
      elements.push(tag('p', note));
    }
    output.replaceChildren(...elements);
  } catch (error) {
    output.replaceChildren(tag('p', error.message));
  }
}
form.addEventListener('submit', event => { event.preventDefault(); show(); });
form.addEventListener('input', () => {
  if (output.childElementCount) output.textContent = 'Figures changed. Select Compare payment methods to update.';
});
export function compareBill(row) {
  form.elements.amount.value = row.amount;
  form.elements.period.value = row.period;
  output.replaceChildren();
  form.elements.amount.focus();
}

const key = new URLSearchParams(location.search).get('example');
const example = Object.hasOwn(presets,key) && presets[key].payment;
if (example) {
  for (const field of fields) form.elements[field].value = example[field];
  show();
}
