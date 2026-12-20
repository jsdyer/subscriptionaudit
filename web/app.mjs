import { compareBill } from './payment.mjs';
import { annualCost, cents, costPerUse, intervals, previewBudget, validRows } from './model.mjs';
import { action, changed, el, localDraft, money, tag } from './ui.mjs';

const rows = localDraft('subscriptionaudit', [], validRows);
const omitted = new Set();
let editIndex = null;
for (const [id, [label]] of Object.entries(intervals)) el('period').add(new Option(label, id));

function newEntry() {
  editIndex = null;
  el('form').reset();
  for (const id of ['name', 'amount', 'uses']) el(id).setCustomValidity('');
  el('form-title').textContent = 'Add a subscription';
  el('add').textContent = 'Add subscription';
  el('cancel').hidden = true;
}
function edit(i) {
  editIndex = i;
  for (const id of ['name', 'amount', 'uses']) el(id).setCustomValidity('');
  const row = rows[i];
  for (const field of ['name','amount','period','uses']) el(field).value = row[field];
  el('form-title').textContent = 'Edit subscription';
  el('add').textContent = 'Update subscription';
  el('cancel').hidden = false;
  el('name').focus();
}
function updateTotals() {
  const {annual, savings} = previewBudget(rows, omitted);
  el('scenario').hidden = !rows.length;
  el('difference').textContent = savings
    ? money(savings) + ' less per year with ' + omitted.size + ' left out. Saving keeps all entries.'
    : 'Uncheck a bill to preview a year without it. Your entries stay intact.';
  el('restore').hidden = !savings;
  el('annual').textContent = money(annual);
  el('monthly').textContent = money(annual / 12);
}
el('restore').addEventListener('click', () => {
  omitted.clear();
  render();
  el('records').querySelector('input')?.focus();
});

function render() {
  updateTotals();
  el('empty').hidden = rows.length > 0;
  el('records').replaceChildren(...rows.map((row, i) => {
    const li = tag('li', undefined, 'entry');
    const text = tag('div');
    const perUse = costPerUse(row);
    const include = tag('input');
    include.type = 'checkbox';
    include.checked = !omitted.has(row);
    include.addEventListener('change', () => {
      if (include.checked) omitted.delete(row);
      else omitted.add(row);
      updateTotals();
    });
    const label = tag('label', undefined, 'include');
    label.append(include, tag('strong', row.name));
    text.append(label, tag('span', money(cents(row.amount)) + ' · ' + intervals[row.period][0], 'detail'),
      tag('span', money(annualCost(row)) + '/year' + (perUse === null ? '' : ' · ' + money(perUse) + '/use'), 'detail'));
    const controls = tag('div', undefined, 'actions');
    controls.append(action('Compare fees', () => compareBill(row)), action('Edit', () => edit(i)), action('Remove', () => {
      omitted.delete(row);
      rows.splice(i, 1); newEntry(); changed(); render();
    }));
    li.append(text, controls);
    return li;
  }));
}
el('form').addEventListener('submit', event => {
  event.preventDefault();
  const row = Object.fromEntries(['name','amount','period','uses'].map(field => [field, el(field).value.trim()]));
  if (!row.name) { el('name').setCustomValidity('Enter a subscription name.'); el('name').reportValidity(); return; }
  try { cents(row.amount); } catch (error) { el('amount').setCustomValidity(error.message); el('amount').reportValidity(); return; }
  if (row.uses !== '') row.uses = String(Number(row.uses));
  if (!validRows([row])) { el('uses').setCustomValidity('Enter a positive number with up to two decimal places.'); el('uses').reportValidity(); return; }
  if (editIndex === null) rows.push(row); else {
    if (omitted.delete(rows[editIndex])) omitted.add(row);
    rows[editIndex] = row;
  }
  newEntry(); changed(); render(); el('name').focus();
});
for (const field of ['name', 'amount', 'uses']) el(field).addEventListener('input', () => el(field).setCustomValidity(''));
el('cancel').addEventListener('click', newEntry);
render();
