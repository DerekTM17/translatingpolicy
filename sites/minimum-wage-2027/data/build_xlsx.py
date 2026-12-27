#!/usr/bin/env python3
"""Builds the companion sources and methodology workbook from the page's own data files.

Run from sites/minimum-wage-2027:  python3 data/build_xlsx.py
Output: public/minimum-wage-2027_sources.xlsx (served with the page)
"""
import json
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parent.parent
data = json.loads((ROOT / 'src/data/wages.json').read_text())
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
rows = [[s['code'], s['name'], s['state2026'], s['state2027'], None, None, None, None, s['jan2027'], s['source2027'], s['note']] for s in data['states']]
ws = sheet(wb, 'Rates', ['Code', 'State', 'State rate 2026 (blank = none)', 'State rate Jan 1 2027', 'Effective 2026', 'Effective 2027',
                         'Hourly raise', 'Full-time yearly raise (40h x 52)', 'Jan 2027 status', 'Source ID', 'Note'],
           rows, [6, 20, 16, 16, 12, 12, 12, 18, 12, 12, 60])
for i in range(2, len(rows) + 2):
    ws[f'E{i}'] = f'=MAX(IF(C{i}="",0,C{i}),7.25)'
    ws[f'F{i}'] = f'=MAX(IF(D{i}="",0,D{i}),7.25)'
    ws[f'G{i}'] = f'=F{i}-E{i}'
    ws[f'H{i}'] = f'=G{i}*40*52'

f = data['federal']
fed = sheet(wb, 'Federal', ['Item', 'Value'], [
    ['Federal minimum wage', f['rate']], ['In effect since', f['since']],
    ['CPI-U July 2009', f['cpiJul2009']], [f"CPI-U {f['cpiLatestMonth']}", f['cpiLatest']],
    ['$7.25 in latest dollars', '=B2*B5/B4'], ['Buying power lost', '=1-B4/B5']], [34, 16])
fed['B7'].number_format = '0.0%'
fed['B6'].number_format = '$0.00'

sheet(wb, 'Sources', ['ID', 'Source', 'URL', 'Used for', 'Update cadence'],
      [[s['id'], s['label'], s['url'], s['used'], s['cadence']] for s in sources], [12, 60, 60, 50, 20])
sheet(wb, 'Methodology', ['Item', 'Detail'], [
    ['Scope', 'Main statewide basic minimum wage for 50 states and DC. Local (city/county), tipped, youth and training rates are excluded.'],
    ['Effective rate', 'Higher of the state rate and the federal $7.25, which applies to FLSA-covered employers.'],
    ['Tiered states', 'Where a state has tiers (employer size or revenue), the larger-employer rate is used; the note column says so.'],
    ['Statuses', 'verified = state agency or DOL page; secondary = ADP roundup, Nov 9, 2026, still to verify; none = no Jan 1, 2027 change listed by DOL.'],
    ['Yearly pay', 'Rate x weekly hours x 52 weeks, before taxes.'],
    ['Inflation', '$7.25 x CPI-U latest / CPI-U July 2009 (BLS series CUUR0000SA0, not seasonally adjusted).'],
    ['As of', data['asOf']]], [18, 110])
out = ROOT / 'public/minimum-wage-2027_sources.xlsx'
wb.save(out)
print(f'wrote {out.relative_to(ROOT)}')
