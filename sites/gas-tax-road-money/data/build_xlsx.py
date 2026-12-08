#!/usr/bin/env python3
"""Builds the sources and methodology workbook from src/data/roads.json.

Run from sites/gas-tax-road-money:  python3 data/build_xlsx.py
Output: data/gas-tax-road-money_sources.xlsx
"""
import json
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment

ROOT = Path(__file__).resolve().parent.parent
d = json.loads((ROOT / 'src/data/roads.json').read_text())
ft, ext, tf = d['fuelTax'], d['extension'], d['trustFund']

wb = Workbook()
ws = wb.active
ws.title = 'Figures'
ws.append(['Figure', 'Value', 'As of / period', 'Source URL'])
for row in [
    ('Federal excise tax, gasoline (cents per gallon)', ft['gasolineCents'], f"unchanged since {ft['unchangedSince']}", ft['url']),
    ('Federal excise tax, diesel (cents per gallon)', ft['dieselCents'], f"unchanged since {ft['unchangedSince']}", ft['url']),
    ('Average state taxes, gasoline (cents per gallon)', ft['stateAvgGasolineCents'], ft['stateAvgAsOf'], ft['stateAvgUrl']),
    ('Average state taxes, diesel (cents per gallon)', ft['stateAvgDieselCents'], ft['stateAvgAsOf'], ft['stateAvgUrl']),
    ('Extension period', f"{ext['start']} to {ext['end']}", f"{ext['days']} days", ext['url']),
    ('Authorized for extension period ($)', ext['authorizedTotal'], ext['notice'], ext['url']),
    ('Annualized authorization ($)', ext['annualizedTotal'], ext['notice'], ext['url']),
    ('Apportioned total, Table 1 ($)', ext['apportionedTotal'], ext['notice'], ext['url']),
    ('Highway Trust Fund balances exhausted (year)', tf['exhaustedYear'], tf['source'], tf['url']),
]:
    ws.append(list(row))

st = wb.create_sheet('States')
st.append(['State', 'Extension apportionment, Oct 1 to Dec 11, 2026 ($)', 'Annualized ($)', 'Per day ($)', 'Share of total'])
n0 = 2
for s in d['states']:
    n = st.max_row + 1
    st.append([s['name'], s['extension'], f"=B{n}*365/{ext['days']}", f"=B{n}/{ext['days']}", f"=B{n}/B{n0 + len(d['states'])}"])
tot = st.max_row + 1
st.append(['Total', f'=SUM(B{n0}:B{tot - 1})', f"=B{tot}*365/{ext['days']}", f"=B{tot}/{ext['days']}", f'=SUM(E{n0}:E{tot - 1})'])
st.append(['FHWA Table 1 apportioned total', ext['apportionedTotal']])
st.append(['Check (should be 0)', f'=B{tot}-B{tot + 1}'])

ex = wb.create_sheet('Worked examples')
ex.append(['Driver', 'Miles a year', 'MPG', 'Federal cents/gal', 'Gallons', 'Federal tax a year ($)', 'Per month ($)'])
for name, miles, mpg, cents in (('Gas car', 12000, 25, ft['gasolineCents']), ('Pickup', 15000, 18, ft['gasolineCents']), ('Diesel truck, light use', 10000, 20, ft['dieselCents'])):
    n = ex.max_row + 1
    ex.append([name, miles, mpg, cents, f'=B{n}/C{n}', f'=E{n}*D{n}/100', f'=F{n}/12'])

m = wb.create_sheet('Methodology')
for line in [
    'Your Gas Tax, Your Road Money: methodology',
    'Driver tax = miles / mpg * federal cents per gallon / 100. State tax uses the EIA national average of state taxes, not the reader\'s own state rate.',
    'State money = FHWA Notice N 4510.916 Table 1 apportioned total for the 72 day extension (Oct 1 to Dec 11, 2026), nine formula programs, before post-apportionment set-asides, penalties and sequestration.',
    'Annualized = extension amount * 365 / 72, matching how FHWA annualizes the national total in the same notice.',
    'Table 1 rows were transcribed from the FHWA notice page; they sum exactly to the published apportioned total of $11,206,606,654 (see States sheet check).',
    'Out of scope: transit, discretionary grants, IIJA Division J advance appropriations (not extended past Sept 30, 2026), donor/donee comparisons, Puerto Rico and territories.',
    'Not every cent of the federal fuel tax goes to the Highway Trust Fund highway account; 0.1 cent goes to the Leaking Underground Storage Tank fund and part goes to the mass transit account. The page does not split these.',
    f"Checked {d['checked']}. Update when Congress passes a new extension or a multi-year bill.",
]:
    m.append([line])
m['A1'].font = Font(bold=True)
m.column_dimensions['A'].width = 120
for r in m.iter_rows():
    for c in r:
        c.alignment = Alignment(wrap_text=True)
for sh in (ws, st, ex):
    for c in sh[1]:
        c.font = Font(bold=True)
ws.column_dimensions['A'].width = 48; ws.column_dimensions['D'].width = 70
st.column_dimensions['A'].width = 30; st.column_dimensions['B'].width = 26

out = ROOT / 'data/gas-tax-road-money_sources.xlsx'
wb.save(out)
print('wrote', out)
