#!/usr/bin/env python3
"""Builds the companion sources and methodology workbook from the page's own data files.

Run from sites/medicare-drug-costs:  python3 data/build_xlsx.py
Output: public/medicare-drug-costs_sources.xlsx (served with the page)
"""
import json
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parent.parent
benefit = json.loads((ROOT / 'src/data/benefit.json').read_text())
drugs = json.loads((ROOT / 'src/data/drugs.json').read_text())
sources = json.loads((ROOT / 'src/data/sources.json').read_text())

BOLD = Font(bold=True)
HEAD = PatternFill('solid', fgColor='E2E8F0')
WRAP = Alignment(wrap_text=True, vertical='top')


def sheet(wb, title, header, rows, widths):
    ws = wb.create_sheet(title)
    ws.append(header)
    for c in ws[1]:
        c.font = BOLD
        c.fill = HEAD
    for r in rows:
        ws.append(r)
    for i, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(i)].width = w
    for row in ws.iter_rows(min_row=2):
        for c in row:
            c.alignment = WRAP
    ws.freeze_panes = 'A2'
    return ws


wb = Workbook()
wb.remove(wb.active)

keys = ['deductible', 'outOfPocketCap', 'coinsurance', 'avgStandalonePremium', 'avgMaPdDrugPremium', 'baseBeneficiaryPremium']
rows = [[k, benefit['years']['2026'][k], benefit['years']['2027'][k]] for k in keys]
rows.append(['insulinMonthlyCap', benefit['insulinMonthlyCap'], benefit['insulinMonthlyCap']])
sheet(wb, 'Benefit parameters', ['Parameter', '2026', '2027'], rows, [28, 14, 14])

ws = sheet(wb, 'Negotiated drugs', ['Drug', 'Treats', 'List price 30-day (2024 WAC)', 'Negotiated price 30-day (2027)', 'Discount'],
           [[d['name'], d['treats'], d['list'], d['negotiated'], None] for d in drugs['drugs']], [30, 44, 22, 24, 12])
for i in range(2, len(drugs['drugs']) + 2):
    ws.cell(row=i, column=5, value=f'=1-D{i}/C{i}').number_format = '0%'

# Worked examples with live formulas tied to the parameter sheet.
ex = wb.create_sheet('Worked examples')
ex.append(['Monthly drug cost', 'Annual drug cost', 'You pay 2026', 'You pay 2027', 'Change'])
for c in ex[1]:
    c.font = BOLD
    c.fill = HEAD
P = "'Benefit parameters'!"
for i, m in enumerate([40, 400, 959, 2000, 13000], start=2):
    ex.append([m, f'=A{i}*12',
               f'=MIN({P}B3,IF(B{i}<={P}B2,B{i},{P}B2+{P}B4*(B{i}-{P}B2)))',
               f'=MIN({P}C3,IF(B{i}<={P}C2,B{i},{P}C2+{P}C4*(B{i}-{P}C2)))',
               f'=D{i}-C{i}'])
for col, w in zip('ABCDE', [18, 18, 14, 14, 12]):
    ex.column_dimensions[col].width = w

sheet(wb, 'Sources', ['ID', 'Source', 'URL', 'Used for', 'Update cadence'],
      [[s['id'], s['label'], s['url'], s['used'], s['cadence']] for s in sources], [12, 50, 60, 50, 20])

meth = [
    ['Scope', 'Medicare Part D defined standard benefit (post Inflation Reduction Act redesign). Not any specific plan.'],
    ['Formula', 'Out of pocket = total cost if at or below deductible; otherwise deductible + 25% x (total cost - deductible); capped at the annual out-of-pocket threshold.'],
    ['Cap threshold', 'Total drug cost at which you reach the cap = deductible + (cap - deductible) / 25%. 2027: $7,500. 2026: $6,555.'],
    ['Monthly view', 'Assumes the same monthly drug cost every month, starting in January.'],
    ['Payment plan', 'Medicare Prescription Payment Plan estimate = annual out of pocket / 12 for a full-year enrollee.'],
    ['Excluded', 'Premiums (not counted toward the cap), Extra Help cost sharing, plan-specific copays and tiers, non-covered drugs.'],
    ['Deductible 2027', benefit['notes']['deductible2027']],
    ['Cap 2027', benefit['notes']['cap2027']],
    ['Premiums', benefit['notes']['premiums']],
    ['Base beneficiary premium', benefit['notes']['bbp']],
    ['Drug prices', drugs['source']],
    ['As of', benefit['asOf']],
]
sheet(wb, 'Methodology', ['Item', 'Detail'], meth, [26, 110])

out = ROOT / 'public/medicare-drug-costs_sources.xlsx'
wb.save(out)
print(f'wrote {out.relative_to(ROOT)}')
