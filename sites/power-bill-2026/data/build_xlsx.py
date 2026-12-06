#!/usr/bin/env python3
"""Builds the companion sources and methodology workbook from the page's own data files.

Run from sites/power-bill-2026:  python3 data/build_xlsx.py
Output: public/power-bill-2026_sources.xlsx (served with the page)
"""
import json
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parent.parent
data = json.loads((ROOT / 'src/data/prices.json').read_text())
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


wb = Workbook()
wb.remove(wb.active)
rows = [[s['code'], s['name'], s['sep2026'], s['yoyPct'], s['sep2025'], s['sep2025Basis'], None, None, None, None] for s in data['states']]
ws = sheet(wb, 'Prices', ['Code', 'State', 'Residential price Sep 2026 (cents/kWh)', 'One-year change %', 'Published Sep 2025 price',
                          'Year-ago basis', 'Year-ago price used', 'Bill at 900 kWh Sep 2026 ($)', 'Bill at 900 kWh Sep 2025 ($)', 'Yearly difference at 900 kWh ($)'],
           rows, [6, 22, 18, 14, 16, 12, 16, 16, 16, 18])
for i in range(2, len(rows) + 2):
    ws[f'G{i}'] = f'=IF(E{i}="",ROUND(C{i}/(1+D{i}/100),1),E{i})'
    ws[f'H{i}'] = f'=ROUND(900*C{i}/100,2)'
    ws[f'I{i}'] = f'=ROUND(900*G{i}/100,2)'
    ws[f'J{i}'] = f'=(H{i}-I{i})*12'

u, s = data['us'], data['steo']
sheet(wb, 'National', ['Item', 'Value'], [
    ['U.S. residential price, Sep 2026 (cents/kWh)', u['sep2026']], ['U.S. one-year change %', u['yoyPct']],
    ['STEO release', s['release']], ['STEO 2025 residential (cents/kWh)', s['res2025']],
    ['STEO 2026 forecast', s['res2026']], ['STEO 2027 forecast', s['res2027']], ['2026 to 2027 growth', '=B7/B6-1']], [44, 16])
sheet(wb, 'Sources', ['ID', 'Source', 'URL', 'Used for', 'Update cadence'],
      [[x['id'], x['label'], x['url'], x['used'], x['cadence']] for x in sources], [14, 60, 60, 60, 24])
sheet(wb, 'Methodology', ['Item', 'Detail'], [
    ['Scope', 'Average residential retail price of electricity, 50 states and DC, September 2026 versus September 2025.'],
    ['State prices', 'EIA Electric Power Monthly Table 5.6.A, residential column, September 2026 and September 2025, cents per kWh to two decimals, read Dec 6, 2026. 2026 values are EIA preliminary estimates. ElectricRates.org rounded figures matched for all 51 rows (cross-check).'],
    ['U.S. figure', 'EIA Electric Power Monthly end-use update: 18.17 cents, +0.7%.'],
    ['Year-ago price', 'Published September 2025 value from EIA Table 5.6.A for every state. One-year change = Sep 2026 / Sep 2025 - 1, rounded to 0.1%.'],
    ['Monthly cost', 'kWh x price / 100. Average price already spreads fixed charges and taxes over all kWh, so real bills differ.'],
    ['2027 illustration', 'Applies the STEO national 2026 to 2027 growth to the state bill. Not a state forecast.'],
    ['As of', data['asOf']]], [18, 110])
out = ROOT / 'public/power-bill-2026_sources.xlsx'
wb.save(out)
print(f'wrote {out.relative_to(ROOT)}')
