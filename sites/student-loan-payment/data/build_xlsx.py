"""Builds the companion workbook from sources.csv and src/data/rules.json. Run: python3 data/build_xlsx.py"""
import csv, json, pathlib
from openpyxl import Workbook
from openpyxl.styles import Font

here = pathlib.Path(__file__).resolve().parent
rules = json.loads((here.parent / "src/data/rules.json").read_text())
wb = Workbook()
ws = wb.active; ws.title = "Sources"
with open(here / "sources.csv", newline="") as f:
    for row in csv.reader(f): ws.append(row)
ws2 = wb.create_sheet("RAP brackets")
ws2.append(["AGI from (exclusive)", "AGI to (inclusive)", "Share of whole AGI"])
lo = rules["rap"]["zeroPctAtOrBelow"]; ws2.append([0, lo, "0% ($10 minimum)"])
for b in rules["rap"]["brackets"]:
    ws2.append([lo, b["upTo"] if b["upTo"] else "no cap", b["pct"]]); lo = b["upTo"]
ws3 = wb.create_sheet("Poverty 2026")
ws3.append(["Region", "First person", "Each additional"])
for k in ("contiguous", "alaska", "hawaii"):
    p = rules["poverty2026"][k]; ws3.append([k, p["first"], p["each"]])
ws4 = wb.create_sheet("Tiered Standard")
ws4.append(["Balance under", "Years"])
for t in rules["tieredStandard"]["terms"]: ws4.append([t["under"] or "100000 or more", t["years"]])
ws5 = wb.create_sheet("Method")
for line in [
    "RAP monthly = max($10, AGI x bracket share / 12 - $50 x dependents). Share applies to the whole AGI, not marginally.",
    "IBR monthly = min(share x max(0, AGI - 1.5 x poverty line for household) / 12, 10 year standard payment). Share 15% pre July 2014 borrowers, else 10%.",
    "Standard = 10 year amortization at the average rate. Tiered Standard = amortization over 10/15/20/25 years by balance.",
    "Eligibility: any loan or consolidation on/after July 1, 2026 limits all loans to RAP or Tiered Standard.",
    "Not modeled: RAP principal match and interest waiver effect on balance, Parent PLUS, FFEL, spousal income, PAYE/ICR, total cost over time.",
    "Rules as of 2026-11-27. No sample data: every rule comes from the listed sources; user inputs drive all results.",
]: ws5.append([line])
for s in wb.worksheets:
    for c in s[1]: c.font = Font(bold=True)
wb.save(here / "student-loan-payment_sources.xlsx")
print("wrote", here / "student-loan-payment_sources.xlsx")
