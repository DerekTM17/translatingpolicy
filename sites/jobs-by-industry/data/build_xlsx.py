#!/usr/bin/env python3
"""Builds the sources and methodology workbook from the page's own data file.

Run from sites/jobs-by-industry:  python3 data/build_xlsx.py
Output: data/jobs-by-industry_sources.xlsx
"""
import json
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font

ROOT = Path(__file__).resolve().parent.parent
d = json.loads((ROOT / 'src/data/jobs.json').read_text())
M = d['release']['months']

wb = Workbook()
ws = wb.active
ws.title = 'Jobs (thousands, SA)'
ws.append(['id', 'Industry', 'Plain description'] + M + ['Nov change', 'Year change', 'Year %', 'Pay row used'])
for r in d['industries']:
    j = r['jobs']
    yc = j[M[3]] - j[M[0]]
    ws.append([r['id'], r['name'], r['plain']] + [j[m] for m in M] +
              [round(j[M[3]] - j[M[2]], 1), round(yc, 1), round(yc / j[M[0]] * 100, 1),
               d['wages'][r['wageId']]['row'] if r['wageId'] else 'none published'])

ws2 = wb.create_sheet('Avg hourly pay (SA)')
ws2.append(['id', 'BLS row'] + M + ['Year %', 'Yearly raise at 2080 h', 'Raise needed to match CPI'])
cpi = d['prices']['cpi12mo']
for k, w in d['wages'].items():
    h = w['hourly']
    ws2.append([k, w['row']] + [h[m] for m in M] +
               [round((h[M[3]] - h[M[0]]) / h[M[0]] * 100, 1), round((h[M[3]] - h[M[0]]) * 2080),
                round(h[M[0]] * cpi / 100 * 2080)])

ws3 = wb.create_sheet('Headline and prices')
for k, v in d['headline'].items():
    ws3.append([k, v])
for k, v in d['prices'].items():
    ws3.append(['prices.' + k, v])
for k, v in d['release'].items():
    ws3.append(['release.' + k, json.dumps(v) if isinstance(v, list) else v])

ws4 = wb.create_sheet('Sources')
ws4.append(['Source', 'URL', 'Update cadence'])
for s in d['sources']:
    ws4.append([s['label'], s['url'], s['cadence']])

ws5 = wb.create_sheet('Method')
for line in [
    'Job counts: BLS Current Employment Statistics, Table B-1, seasonally adjusted, thousands. Oct and Nov 2026 preliminary.',
    'Pay: BLS Table B-3 average hourly earnings of all private employees. Health care and social assistance use Private education and health services; restaurants and hotels use Leisure and hospitality.',
    'Government has no B-3 pay row; page shows Not published.',
    'Yearly dollars: hourly change x 2,080 hours (40 h x 52 weeks).',
    'Prices: CPI-U 3.4% for 12 months ending Aug 2026, newest 12-month figure verified; Oct 2026 12-month change not published by BLS.',
    'Chart excludes total nonfarm and the leisure parent row to avoid double counting.',
]:
    ws5.append([line])

for sh in wb.worksheets:
    for c in sh[1]:
        c.font = Font(bold=True)
wb.save(ROOT / 'data/jobs-by-industry_sources.xlsx')
print('wrote data/jobs-by-industry_sources.xlsx')
