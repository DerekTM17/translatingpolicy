#!/usr/bin/env python3
"""Builds the sources and methodology workbook from src/data/prices.json.

Run from sites/grocery-cart:  python3 data/build_xlsx.py
Output: data/grocery-cart_sources.xlsx
"""
import json
from pathlib import Path
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment

ROOT = Path(__file__).resolve().parent.parent
d = json.loads((ROOT / 'src/data/prices.json').read_text())
cats = d['categories']

wb = Workbook()
ws = wb.active
ws.title = 'Prices'
ws.append(['Item', 'Unit', 'Sep 2026 avg price ($)', 'Oct 2026 avg price ($)', 'USDA food group', 'Group change Oct 2026 vs Sep 2025 (%)',
           'Est. price a year ago ($)', 'Starter qty', 'Starter cost now ($)', 'Starter cost a year ago ($)', 'Price source'])
for it in d['items']:
    n = ws.max_row + 1
    ch = cats[it['cat']]['change']
    ago = f'=D{n}/(1+F{n}/100)' if ch is not None else 'n/a'
    ago_cost = f'=G{n}*H{n}' if ch is not None else 'n/a'
    ws.append([it['name'], it['unit'], it['sep2026'], it['oct2026'], cats[it['cat']]['label'], ch if ch is not None else 'n/a',
               ago, it['qty'], f'=D{n}*H{n}', ago_cost, d['priceSource']['url']])
last = ws.max_row
ws.append(['Starter cart total', '', '', '', '', '', '', '', f'=SUM(I2:I{last})', f'=SUM(J2:J{last})', ''])

c = wb.create_sheet('Food groups')
c.append(['Food group', 'Change Oct 2026 vs Sep 2025 (%)', 'Source'])
for v in cats.values():
    c.append([v['label'], v['change'] if v['change'] is not None else 'not given', d['changeSource']['url']])
o = d['outlook']
c.append(['Food at home, 2026 forecast', o['foodAtHome2026'], d['changeSource']['url']])
c.append(['Food at home, 2027 forecast', o['foodAtHome2027'], d['changeSource']['url']])
c.append(['Food at home, 2027 range', f"{o['foodAtHome2027Low']} to {o['foodAtHome2027High']}", d['changeSource']['url']])
c.append(['Food away from home, 2027 forecast', o['foodAway2027'], d['changeSource']['url']])

m = wb.create_sheet('Methodology')
for line in [
    'Prices: ' + d['priceSource']['name'] + ', ' + d['priceMonth'] + '.',
    'Year-ago price = Oct 2026 price / (1 + food group change / 100). Group change from ' + d['changeSource']['name'] + '.',
    d['changeSource']['note'],
    'Items whose group has no USDA figure (cereals and bakery, beans, chips) are left out of the year-ago comparison.',
    'Yearly difference = weekly difference x 52. 2027 estimate = weekly cost x (1 + USDA 2027 food-at-home forecast).',
    'Starter quantities are an illustration, not a typical household basket.',
    'Next update: ' + d['nextRelease']['label'] + ', ' + d['nextRelease']['date'] + '.',
    'Checked ' + d['checked'] + '. Public BLS and USDA data only.',
]:
    m.append([line])
for sheet in wb.worksheets:
    for cell in sheet[1]:
        cell.font = Font(bold=True)
    for col in 'ABCDEFGHIJK':
        sheet.column_dimensions[col].width = 24
    for row in sheet.iter_rows():
        for cell in row:
            cell.alignment = Alignment(wrap_text=True, vertical='top')
wb.save(ROOT / 'data/grocery-cart_sources.xlsx')
print('wrote data/grocery-cart_sources.xlsx')
