#!/usr/bin/env python3
"""Builds the companion sources and methodology workbook from the page's own data files.

Run from sites/new-deductions-2026:  python3 data/build_xlsx.py
Output: public/new-deductions-2026_sources.xlsx (served with the page)
"""
import json
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parent.parent
data = json.loads((ROOT / 'src/data/deductions.json').read_text())
sources = json.loads((ROOT / 'src/data/sources.json').read_text())
BOLD, HEAD, WRAP = Font(bold=True), PatternFill('solid', fgColor='E2E8F0'), Alignment(wrap_text=True, vertical='top')


def sheet(wb, title, header, rows, widths):
    ws = wb.create_sheet(title)
    ws.append(header)
    for c in ws[1]:
        c.font, c.fill = BOLD, HEAD
    for r in rows:
        ws.append(r)
    for i, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = 'A2'
    return ws


wb = Workbook()
wb.remove(wb.active)

rows = []
for key, d in data['deductions'].items():
    for st, label in data['statuses'].items():
        cap = d['cap'][st] if 'cap' in d else d['perPerson'] * d['maxPeople'][st]
        rows.append([d['label'], label, cap, d['phaseStart'][st], d['cutPer1000'], d['years'], ', '.join(d['sources']), d['rule']])
sheet(wb, 'Deductions', ['Deduction', 'Filing status', 'Most it can be ($)', 'Phaseout starts at MAGI ($)', 'Cut per $1,000 over ($)', 'Years', 'Source IDs', 'Rule'], rows, [26, 26, 16, 20, 16, 16, 26, 80])

t = data['tax2026']
rows = []
for st, label in data['statuses'].items():
    tops = t['upperBounds'][st]
    for rate, lo, hi in zip(t['rates'], [0] + tops, tops + [None]):
        rows.append([label, rate, lo, hi if hi is not None else 'no limit', t['source']])
ws = sheet(wb, 'Brackets 2026', ['Filing status', 'Rate', 'Taxable income over', 'Not over', 'Source ID'], rows, [28, 8, 20, 14, 10])
for r in ws.iter_rows(min_row=2, min_col=2, max_col=2):
    r[0].number_format = '0%'

# Worked examples, single filer, live formulas.
tops = t['upperBounds']['single']
def tax_formula(cell):
    parts = []
    for rate, lo, hi in zip(t['rates'], [0] + tops, tops + [None]):
        cap = f'MIN({cell},{hi})' if hi is not None else cell
        parts.append(f'MAX(0,{cap}-{lo})*{rate}')
    return '+'.join(parts)
sd = t['standardDeduction']['single']
ex = wb.create_sheet('Worked examples (single)')
ex.append(['Case', 'Income (AGI)', 'Tips', 'Overtime premium', 'Tips deduction', 'Overtime deduction', 'Taxable before', 'Tax before', 'Taxable after', 'Tax after', 'Tax saved'])
for c in ex[1]:
    c.font, c.fill = BOLD, HEAD
cases = [('Server', 45000, 12000, 0), ('Warehouse', 70000, 0, 3000), ('Bartender, high earner', 160000, 30000, 0), ('Mechanic', 95000, 0, 14000)]
for i, (name, inc, tips, ot) in enumerate(cases, start=2):
    ex.append([name, inc, tips, ot,
               f'=MAX(0,MIN(C{i},25000)-MAX(0,B{i}-150000)*0.1)',
               f'=MAX(0,MIN(D{i},12500)-MAX(0,B{i}-150000)*0.1)',
               f'=MAX(0,B{i}-{sd})', '=' + tax_formula(f'G{i}'),
               f'=MAX(0,G{i}-E{i}-F{i})', '=' + tax_formula(f'I{i}'), f'=H{i}-J{i}'])
for col in 'ABCDEFGHIJK':
    ex.column_dimensions[col].width = 16

sheet(wb, 'Sources', ['ID', 'Source', 'URL', 'Used for', 'Update cadence'],
      [[s['id'], s['label'], s['url'], s['used'], s['cadence']] for s in sources], [12, 60, 70, 60, 20])

meth = [
    ['Scope', 'Federal individual income tax only, tax year 2026, regular tax, standard deduction. Not state tax, payroll tax, AMT or credits.'],
    ['Formula', 'Taxable before = max(0, AGI - standard deduction - extra amount per person 65+). Taxable after = max(0, taxable before - sum of the four new deductions). Tax saved = tax(before) - tax(after) on the 2026 brackets.'],
    ['Each deduction', 'min(amount, cap) minus cut-per-$1,000 x (MAGI - start) / 1,000, not below zero. Senior: $6,000 x people 65+ minus 6% of MAGI over the start.'],
    ['Overtime', 'Only the FLSA premium (the extra half of time and a half) qualifies. If the reader enters total overtime pay, the page assumes it was all paid at 1.5x and uses one third.'],
    ['Per-deduction savings', 'Each deduction alone against the same baseline, so the four can add to slightly more or less than the combined saving when they cross a bracket line.'],
    ['MAGI', data['notes']['magi']],
    ['Rounding', data['notes']['phaseRounding']],
    ['Car loan, MFS', data['notes']['carLoanMfs']],
    ['Secondary sources', 'Phaseout rates come from tax-practitioner summaries of IRC 224, 225 and the car loan and senior provisions; IRS pages checked state only the start points. Confirm against the 2026 Schedule 1-A instructions when published.'],
    ['Check', '2026 single bracket base amounts computed by the formula match amounts derived from the Rev. Proc. 2025-32 bracket tops (unit test).'],
    ['As of', data['asOf']],
]
sheet(wb, 'Methodology', ['Item', 'Detail'], meth, [22, 120])
for ws in wb.worksheets:
    for row in ws.iter_rows(min_row=2):
        for c in row:
            c.alignment = WRAP

out = ROOT / 'public/new-deductions-2026_sources.xlsx'
wb.save(out)
print(f'wrote {out.relative_to(ROOT)}')
