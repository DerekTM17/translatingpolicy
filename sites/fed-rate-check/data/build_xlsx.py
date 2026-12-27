#!/usr/bin/env python3
"""Builds the sources and methodology workbook from src/data/rates.json.

Run from sites/fed-rate-check:  python3 data/build_xlsx.py
Output: data/fed-rate-check_sources.xlsx
"""
import json
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment

ROOT = Path(__file__).resolve().parent.parent
r = json.loads((ROOT / 'src/data/rates.json').read_text())

wb = Workbook()
ws = wb.active
ws.title = 'Figures'
ws.append(['Figure', 'Value', 'As of / period', 'Source URL'])
rows = [
    ('Fed funds target range, lower bound (%)', r['fedFunds']['lower'], 'since ' + r['fedFunds']['since'], r['fedFunds']['urls'][0]),
    ('Fed funds target range, upper bound (%)', r['fedFunds']['upper'], 'held 2026-10-28', r['fedFunds']['urls'][1]),
    ('Effective fed funds rate (%)', r['effectiveFedFunds']['value'], r['effectiveFedFunds']['asOf'], r['effectiveFedFunds']['url']),
    ('Bank prime loan rate (%)', r['prime']['value'], r['prime']['asOf'], r['prime']['url']),
    ('Credit card APR, accounts assessed interest (%)', r['creditCard']['assessedInterest'], r['creditCard']['period'], r['creditCard']['url']),
    ('Credit card APR, all accounts (%)', r['creditCard']['allAccounts'], r['creditCard']['period'], r['creditCard']['url']),
    ('Next decision', r['meeting']['decisionDate'], r['meeting']['dates'] + ', ' + r['meeting']['decisionTimeET'] + ' ET', r['meeting']['url']),
    ('October minutes signal', r['minutesSignal']['text'], 'Oct 27-28, 2026', r['minutesSignal']['url']),
]
for row in rows:
    ws.append(list(row))

ex = wb.create_sheet('Worked examples')
ex.append(['Balance type', 'Balance ($)', 'Change (points)', 'Extra per month ($)', 'Extra per year ($)'])
for kind, bal in (('Credit card', 6000), ('HELOC', 50000)):
    for ch in (0, 0.25, 0.5):
        n = ex.max_row + 1
        ex.append([kind, bal, ch, f'=B{n}*C{n}/100/12', f'=D{n}*12'])

m = wb.create_sheet('Methodology')
for line in [
    'Prime = top of the Fed target range + 3 points (matches H.15 7.00% on 2026-12-03).',
    'Most credit cards and HELOCs are priced at prime + a fixed margin, so a Fed move passes one for one to the APR.',
    'Extra monthly interest = balance x change in points / 100 / 12. Simple interest on a steady balance; compounding ignored.',
    'Savings: extra yearly interest = balance x change x pass-through share. Pass-through is the reader\'s own assumption.',
    'Out of scope: fixed rate mortgages, car loans and federal student loans already taken out.',
    'Example balances ($6,000 card, $50,000 HELOC) are illustrations, not national averages.',
    'Checked ' + r['checked'] + '. Public Federal Reserve data only.',
]:
    m.append([line])
for sheet in wb.worksheets:
    for c in sheet[1]:
        c.font = Font(bold=True)
    for col in 'ABCDE':
        sheet.column_dimensions[col].width = 34
    for row in sheet.iter_rows():
        for c in row:
            c.alignment = Alignment(wrap_text=True, vertical='top')
wb.save(ROOT / 'data/fed-rate-check_sources.xlsx')
print('wrote data/fed-rate-check_sources.xlsx')
