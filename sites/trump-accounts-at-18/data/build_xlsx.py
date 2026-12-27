#!/usr/bin/env python3
"""Builds the companion workbook and example CSV from the page's own data files.

Run from sites/trump-accounts-at-18:  python3 data/build_xlsx.py
"""
import csv
import json
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parent.parent
rules = json.loads((ROOT / 'src/data/rules.json').read_text())
sources = json.loads((ROOT / 'src/data/sources.json').read_text())
BOLD, HEAD = Font(bold=True), PatternFill('solid', fgColor='E2E8F0')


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


def project(birth, one_time, monthly, employer, rate):
    months = max(0, (birth + 18 - 2026) * 12 - 6)
    rm = (1 + rate) ** (1 / 12) - 1
    bal = put = 0.0
    for m in range(months):
        bal *= 1 + rm
        dep = monthly + employer / 12 + (one_time if m == 0 else 0)
        bal += dep
        put += dep
    return months, put, bal


wb = Workbook()
wb.remove(wb.active)
sheet(wb, 'Rules', ['Rule', 'Value', 'Source ID', 'Note'], [
    ['Yearly limit (family, friends, employers)', rules['annualLimit']['amount'], 'irs-notice', rules['annualLimit']['note']],
    ['Employer limit (counts toward yearly limit)', rules['employerLimit']['amount'], 'irs-notice', 'Not taxable income to the employee.'],
    ['Contributions allowed from', '2026-07-04', 'irs-notice', ''],
    ['$1,000 seed', rules['seed']['amount'], 'treasury-autoenroll', f"Born {rules['seed']['bornFrom']} to {rules['seed']['bornThrough']}; {rules['seed']['requires']}"],
    ['Dell pledge per child', rules['dellPledge']['amount'], 'joa-notice', rules['dellPledge']['note']],
    ['Withdrawals', '', 'irs-notice', rules['withdrawals']['rule']],
    ['Investments', '', 'irs-notice', rules['investments']['rule']],
    ['Auto-enrollment', rules['autoEnrollment']['date'], 'treasury-autoenroll', rules['autoEnrollment']['rule']],
], [42, 14, 20, 100])

ex = sheet(wb, 'Example (formulas)', ['Input', 'Value'], [
    ['Birth year', 2026], ['One-time deposit (July 2026)', 1000], ['Monthly family deposit', 25],
    ['Employer per year', 0], ['Yearly return', 0.06],
    ['Months to payout', '=(B2+18-2026)*12-6'], ['Monthly rate', '=(1+B6)^(1/12)-1'],
    ['Per-month deposit', '=B4+B5/12'],
    ['Balance at payout', '=B3*(1+B8)^(B7-1)+IF(B8=0,B9*B7,B9*((1+B8)^B7-1)/B8)'],
    ['Total put in', '=B3+B9*B7']], [34, 16])
ex['B6'].number_format = '0.0%'

rows = []
for birth in (2026, 2025, 2018, 2012):
    seed = rules['seed']['amount'] if 2025 <= birth <= 2028 else 0
    dell = rules['dellPledge']['amount'] if not seed and 2026 - birth <= 10 else 0
    for monthly, employer in ((0, 0), (25, 0), (50, 500), (5000 / 12, 0)):
        for s in rules['returnScenarios']:
            months, put, bal = project(birth, seed + dell, monthly, employer, s['rate'])
            rows.append([birth, seed + dell, round(monthly, 2), employer, s['rate'], months, round(put, 2), round(bal, 2)])
hdr = ['Birth year', 'One-time (seed or Dell)', 'Monthly', 'Employer per year', 'Yearly return', 'Months', 'Put in', 'Balance at payout']
sheet(wb, 'Projections', hdr, rows, [12, 20, 10, 16, 12, 10, 14, 18])
with open(ROOT / 'data/projection_examples.csv', 'w', newline='') as f:
    w = csv.writer(f)
    w.writerow(hdr)
    w.writerows(rows)

sheet(wb, 'Sources', ['ID', 'Source', 'URL', 'Used for', 'Update cadence'],
      [[s['id'], s['label'], s['url'], s['used'], s['cadence']] for s in sources], [18, 70, 60, 60, 20])
sheet(wb, 'Methodology', ['Item', 'Detail'], [
    ['Timeline', 'Deposits from July 2026 to Jan 1 of the year the child turns 18 (birth year + 18).'],
    ['Compounding', 'Monthly, at (1 + yearly rate)^(1/12) - 1. Each month grows first, then receives that month\'s deposit.'],
    ['Limit', 'Family plus employer deposits capped at $5,000 a year, held flat (the real limit is indexed after 2027).'],
    ['Returns', rules['returnNote']],
    ['Left out', 'Fund fees, inflation, taxes at withdrawal, state or charity general contributions other than the Dell pledge.'],
    ['Open', 'Whether the $1,000 seed and charity general contributions count toward the $5,000 limit (treated as outside it here).'],
    ['As of', rules['asOf']]], [16, 110])
out = ROOT / 'public/trump-accounts-at-18_sources.xlsx'
wb.save(out)
print(f'wrote {out.relative_to(ROOT)} and data/projection_examples.csv ({len(rows)} rows)')
