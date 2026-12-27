"""Builds winter-heating-bill_sources.xlsx and sources.csv from src/data/heating.json.
Run: python3 data/build_xlsx.py  (from sites/winter-heating-bill)"""
import csv, json, pathlib
from openpyxl import Workbook
from openpyxl.styles import Font

here = pathlib.Path(__file__).parent
d = json.loads((here.parent / "src/data/heating.json").read_text())
bold = Font(bold=True)
wb = Workbook()
label = {f["id"]: f["label"] for f in d["fuels"]}

ws = wb.active; ws.title = "Expenditure"
ws.append(["Fuel", "Region", "Nov-Mar spending ($)", "Change vs last winter (%)", "Last winter, back-calculated ($)", "Source id"])
for fid, rows in d["expenditure"].items():
    for region, (v, p) in rows.items():
        ws.append([label[fid], region, v, p, round(v / (1 + p / 100), 2), d["expenditureSource"]])

ws = wb.create_sheet("Prices")
ws.append(["Fuel", "Unit", "Region", "Winter average price", "Change (%)", "Source id"])
units = {f["id"]: f["unit"] for f in d["fuels"]}
for fid, rows in d["price"].items():
    for region, (v, p) in rows.items():
        ws.append([label[fid], units[fid], region, v, p, d["expenditureSource"]])

ws = wb.create_sheet("US monthly")
ws.append(["Fuel"] + d["months"] + ["Sum", "Season total"])
for fid, m in d["usMonthly"].items():
    ws.append([label[fid]] + m + [sum(m), d["expenditure"][fid]["US"][0]])

ws = wb.create_sheet("Households by fuel")
ws.append(["Fuel", "Households 2026 (thousands)", "Source id", "Note"])
for f in d["fuels"]:
    ws.append([f["label"], f["households"], d["expenditureSource"], d["householdsNote"]])

ws = wb.create_sheet("LIHEAP")
L = d["liheap"]
ws.append(["Item", "Base ($B)", "Emergency ($B)", "Status", "Source id"])
for p in L["positions"]:
    ws.append([p["who"], p["billions"], p["extraBillions"], p["status"], p["source"]])
ws.append(["Released Oct 13, 2026", L["releasedBillions"], 0, L["releasedNote"], L["releasedSource"]])
ws.append(["Households served (millions, " + L["householdsServedQualifier"] + ")", L["householdsServedMillions"], "", L["householdsServedNote"], L["householdsServedSource"]])
ws.append(["Funding deadline", L["deadline"], "", "Current stopgap expires", L["deadlineSource"]])

ws = wb.create_sheet("State to region")
ws.append(["State", "Census region", "Source id"])
for region, states in d["stateRegion"].items():
    for s in states: ws.append([s, region, d["stateRegionSource"]])

ws = wb.create_sheet("Sources")
ws.append(["Id", "Name", "URL", "Kind", "What it cites"])
for s in d["sources"]:
    ws.append([s["id"], s["name"], s["url"], s["kind"], s["cites"]])

ws = wb.create_sheet("Methodology")
for line in [
    "Spending is EIA's base-case forecast of average Nov to Mar household expenditure for homes heating primarily with each fuel (Winter Fuels Outlook, Oct 2026 STEO).",
    "Last winter = this winter / (1 + percent change / 100). EIA rounds the percent change, so this is approximate.",
    "States are mapped to the four Census regions EIA reports. Heating oil has a U.S. figure only; propane has no West figure. Those cases show the U.S. average and say so.",
    "Monthly bars are U.S. averages; EIA does not publish monthly regional figures in this table. Monthly values sum to the season total within $1 of rounding.",
    "FY2026 LIHEAP level is implied: House FY2027 level ($4.055B) minus its stated $10 million increase.",
    "LIHEAP figures come from trade press and a member press release; replace with HHS ACF notices and bill text before publication.",
]:
    ws.append([line])

for w in wb.worksheets:
    for cell in w[1]: cell.font = bold
wb.save(here / "winter-heating-bill_sources.xlsx")
with open(here / "sources.csv", "w", newline="") as f:
    wr = csv.writer(f); wr.writerow(["id", "name", "url", "kind", "cites"])
    for s in d["sources"]: wr.writerow([s["id"], s["name"], s["url"], s["kind"], s["cites"]])
print("wrote xlsx and csv")
