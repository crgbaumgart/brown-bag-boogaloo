#!/usr/bin/env python3
"""
Regenerate src/data/bag-items.yaml from the Brown Bag Boogaloo spreadsheet.

You normally DON'T need this: bag-items.yaml is now the source of truth and can be
edited directly. It's here for when prices get re-researched in a spreadsheet.

    pip install openpyxl pyyaml
    python scripts/spreadsheet_to_yaml.py "Brown Bag Boogaloo.xlsx" > src/data/bag-items.yaml

Expected columns (row 1): Item, Bag Quantity, Total Price, Quantity per Box,
Size/Weight, Seller, Essential?, Link  (plus an optional "Category" column).
After running, copy the comment header back from git history if you want it.
"""
import sys

import openpyxl
import yaml

GUESS = {
    "bag": "packaging", "zip": "packaging", "sock": "warmth", "postcard": "connection",
    "stamp": "connection", "pen": "connection", "dollar": "cash", "band": "first-aid",
    "tuna": "food", "cracker": "food", "candy": "food", "water": "food", "slim": "food", "granola": "food",
}


def category(name: str, given) -> str:
    if given:
        return str(given).strip().lower()
    low = name.lower()
    return next((c for k, c in GUESS.items() if k in low), "hygiene")


def main(path: str) -> None:
    ws = openpyxl.load_workbook(path, data_only=True).active
    rows = ws.iter_rows(values_only=True)
    header = [str(h).strip() if h else "" for h in next(rows)]
    items = []
    for row in rows:
        r = dict(zip(header, row))
        name, price, qty = r.get("Item"), r.get("Total Price"), r.get("Quantity per Box")
        if not name or str(name).lower().startswith("total") or not price or not qty:
            continue  # skip totals, blanks and items with no price yet
        item = {
            "name": str(name).strip(),
            "category": category(str(name), r.get("Category")),
            "per_bag": r.get("Bag Quantity") or 1,
            "pack_price": float(price),
            "pack_qty": int(qty),
        }
        for src, dst in (("Size/Weight", "size"), ("Seller", "seller"), ("Link", "link")):
            if r.get(src) not in (None, "", 0, "N/a"):
                item[dst] = str(r[src]).strip()
        item["essential"] = str(r.get("Essential?", "Yes")).strip().lower().startswith("y")
        items.append(item)
    yaml.safe_dump({"prices_as_of": "UPDATE ME", "items": items}, sys.stdout, sort_keys=False, allow_unicode=True)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
