#!/usr/bin/env python3
"""Builds the sources and methodology workbook from src/data/rates.json.

Run from sites/mortgage-payment-now:  python3 data/build_xlsx.py
Output: data/mortgage-payment-now_sources.xlsx
"""
import json
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment

ROOT = Path(__file__).resolve().parent.parent
r = json.loads((ROOT / 'src/data/rates.json').read_text())
p, f, L = r['pmms'], r['fed'], r['loanLimits']

wb = Workbook()
ws = wb.active
ws.title = 'Figures'
ws.append(['Figure', 'Value', 'As of / period', 'Source URL', 'Verified at primary source?'])
rows = [
    ('30 year fixed, this week (%)', p['thirty']['now'], 'week of ' + p['weekOf'], p['url'], 'Yes (PMMS page)'),
    ('30 year fixed, last week (%)', p['thirty']['lastWeek'], 'prior week', p['url'], 'Yes (PMMS page)'),
    ('30 year fixed, a year ago (%)', p['thirty']['yearAgo'], 'same week 2025', p['url'], 'Yes (PMMS page)'),
    ('15 year fixed, this week (%)', p['fifteen']['now'], 'week of ' + p['weekOf'], p['url'], 'Yes (PMMS page)'),
    ('15 year fixed, last week (%)', p['fifteen']['lastWeek'], 'prior week', p['url'], 'Yes (PMMS page)'),
    ('15 year fixed, a year ago (%)', p['fifteen']['yearAgo'], 'same week 2025', p['url'], 'Yes (PMMS page)'),
    ('Fed target range lower (%)', f['lower'], f['decisionDate'], f['url'], 'Yes'),
    ('Fed target range upper (%)', f['upper'], f['decisionDate'], f['url'], 'Yes'),
    ('2027 baseline conforming limit, 1 unit ($)', L['baseline2027'], L['announced'], L['secondaryUrls'][0], 'No: trade press; check FHFA'),
    ('2026 baseline conforming limit, 1 unit ($)', L['baseline2026'], '2026', L['secondaryUrls'][1], 'No: derived from reported increase'),
    ('2027 high cost ceiling, 1 unit ($)', L['ceiling2027'], L['announced'], L['secondaryUrls'][1], 'No: trade press; check FHFA'),
    ('2026 high cost ceiling, 1 unit ($)', L['ceiling2026'], '2026', L['secondaryUrls'][1], 'No: trade press'),
    ('2027 Alaska/Hawaii baseline ($)', L['akhiBaseline2027'], L['announced'], L['secondaryUrls'][0], 'No: trade press'),
    ('2027 Alaska/Hawaii ceiling ($)', L['akhiCeiling2027'], L['announced'], L['secondaryUrls'][0], 'No: trade press'),
]
for row in rows:
    ws.append(list(row))

ex = wb.create_sheet('Worked examples')
ex.append(['Loan ($)', 'Term (years)', 'Rate a year ago (%)', 'Rate now (%)', 'Payment then ($/mo)', 'Payment now ($/mo)', 'More per month ($)', 'More per year ($)'])
for loan in (200000, 320000, 450000, 600000):
    for term, then, now in ((30, p['thirty']['yearAgo'], p['thirty']['now']), (15, p['fifteen']['yearAgo'], p['fifteen']['now'])):
        n = ex.max_row + 1
        ex.append([loan, term, then, now,
                   f'=PMT(C{n}/1200,B{n}*12,-A{n})', f'=PMT(D{n}/1200,B{n}*12,-A{n})', f'=F{n}-E{n}', f'=G{n}*12'])

m = wb.create_sheet('Methodology')
for line in [
    'Monthly principal and interest = L x i / (1 - (1 + i)^-n), with i = annual rate / 1200 and n = years x 12 (same as Excel PMT).',
    'Excludes property tax, homeowners insurance, HOA dues and mortgage insurance.',
    'Rates are Freddie Mac PMMS national weekly averages for conventional conforming loans, 20% down, strong credit.',
    'Same budget loan = last year\'s payment divided by the payment per dollar at this week\'s rate.',
    'Limit status: at or under baseline = conforming everywhere; between baseline and ceiling = conforming only in high cost counties up to the county limit; over ceiling = jumbo in the lower 48.',
    'Loan limits taken from trade press reports of the FHFA announcement; FHFA site unreachable in the build session. Verify before publishing.',
    'Example loan sizes are illustrations, not national averages.',
    'Checked ' + r['checked'] + '. Public data only.',
]:
    m.append([line])
for sheet in wb.worksheets:
    for c in sheet[1]:
        c.font = Font(bold=True)
    for col in 'ABCDEFGH':
        sheet.column_dimensions[col].width = 26
    for row in sheet.iter_rows():
        for c in row:
            c.alignment = Alignment(wrap_text=True, vertical='top')
wb.save(ROOT / 'data/mortgage-payment-now_sources.xlsx')
print('wrote data/mortgage-payment-now_sources.xlsx')
