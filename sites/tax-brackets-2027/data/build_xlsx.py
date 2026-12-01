#!/usr/bin/env python3
"""Builds the companion sources and methodology workbook from the page's own data files.

Run from sites/tax-brackets-2027:  python3 data/build_xlsx.py
Output: public/tax-brackets-2027_sources.xlsx (served with the page)
"""
import json
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parent.parent
data = json.loads((ROOT / 'src/data/tax.json').read_text())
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
for year, y in data['years'].items():
    for st, label in data['statuses'].items():
        tops = y['upperBounds'][st] + [None]
        lows = [0] + y['upperBounds'][st]
        for rate, lo, hi in zip(data['rates'], lows, tops):
            rows.append([int(year), label, rate, lo, hi if hi is not None else 'no limit', y['source']])
ws = sheet(wb, 'Brackets', ['Tax year', 'Filing status', 'Rate', 'Taxable income over', 'Not over', 'Source ID'], rows, [10, 28, 8, 20, 14, 10])
for r in ws.iter_rows(min_row=2, min_col=3, max_col=3):
    r[0].number_format = '0%'

p = []
for st, label in data['statuses'].items():
    a, b = data['years']['2026']['standardDeduction'][st], data['years']['2027']['standardDeduction'][st]
    p.append([f'Standard deduction, {label}', a, b])
for k in ['married', 'unmarried']:
    p.append([f'Extra deduction per person 65+ or blind ({k})', data['years']['2026']['agedBlindExtra'][k], data['years']['2027']['agedBlindExtra'][k]])
p.append(['Child tax credit per child', data['years']['2026']['childTaxCredit'], data['years']['2027']['childTaxCredit']])
p.append(['Child tax credit refundable portion per child', data['years']['2026']['childTaxCreditRefundable'], data['years']['2027']['childTaxCreditRefundable']])
ws = sheet(wb, 'Parameters', ['Parameter', '2026', '2027', 'Change'], p, [50, 12, 12, 12])
for i in range(2, len(p) + 2):
    ws.cell(row=i, column=4, value=f'=C{i}/B{i}-1').number_format = '0.0%'

# Worked examples, single filer, live formulas on the 2026 and 2027 single brackets.
s26, s27 = data['years']['2026']['upperBounds']['single'], data['years']['2027']['upperBounds']['single']
def tax_formula(cell, tops):
    lows = [0] + tops
    parts = []
    for rate, lo, hi in zip(data['rates'], lows, tops + [None]):
        cap = f'MIN({cell},{hi})' if hi is not None else cell
        parts.append(f'MAX(0,{cap}-{lo})*{rate}')
    return '=' + '+'.join(parts)
ex = wb.create_sheet('Worked examples (single)')
ex.append(['Income (AGI)', 'Taxable 2026', 'Tax 2026', 'Taxable 2027', 'Tax 2027', 'Change'])
for c in ex[1]:
    c.font, c.fill = BOLD, HEAD
sd26, sd27 = data['years']['2026']['standardDeduction']['single'], data['years']['2027']['standardDeduction']['single']
for i, inc in enumerate([30000, 45000, 60000, 80000, 120000, 250000], start=2):
    ex.append([inc, f'=MAX(0,A{i}-{sd26})', tax_formula(f'B{i}', s26), f'=MAX(0,A{i}-{sd27})', tax_formula(f'D{i}', s27), f'=E{i}-C{i}'])
for col in 'ABCDEF':
    ex.column_dimensions[col].width = 16

sheet(wb, 'Sources', ['ID', 'Source', 'URL', 'Used for', 'Update cadence'],
      [[s['id'], s['label'], s['url'], s['used'], s['cadence']] for s in sources], [12, 60, 70, 50, 20])

meth = [
    ['Scope', 'Federal individual income tax only, regular tax, standard deduction. Not state tax, payroll tax or AMT.'],
    ['Formula', 'Taxable income = max(0, AGI - standard deduction - extra amount per person 65+). Tax = sum over brackets of rate x slice of taxable income in that bracket.'],
    ['Child tax credit', 'Per-child amount minus $50 per $1,000 (or part) of AGI over $200,000 ($400,000 married filing jointly); applied against tax down to zero. Refundable part not estimated.'],
    ['Check', 'Bracket base amounts computed by the formula match the "tax" column of Rev. Proc. 2026-35 section .01 for all four filing statuses (unit test).'],
    ['Break-even raise', 'Income at which 2027 tax equals 2026 tax on the current income, found by bisection.'],
    ['Excluded', 'Itemized deductions; senior, tips, overtime and car-loan deductions; EITC and other credits; dependents filing their own return; blindness (only age is modeled).'],
    ['Phaseout note', data['ctcPhaseout']['note']],
    ['As of', data['asOf']],
]
sheet(wb, 'Methodology', ['Item', 'Detail'], meth, [22, 120])
for ws in wb.worksheets:
    for row in ws.iter_rows(min_row=2):
        for c in row:
            c.alignment = WRAP

out = ROOT / 'public/tax-brackets-2027_sources.xlsx'
wb.save(out)
print(f'wrote {out.relative_to(ROOT)}')
