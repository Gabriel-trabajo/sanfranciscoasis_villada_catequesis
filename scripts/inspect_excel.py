#!/usr/bin/env python3
"""Inspecciona la estructura (hojas, dimensiones, primeras filas) de todos los
archivos .xlsx de insumo para diseñar el script de ingesta. Solo lectura."""
import sys
from pathlib import Path
import openpyxl

ROOT = Path(__file__).resolve().parent.parent
BASE = ROOT / "Archivos_excel" / "Catequesis2026_2027"


def dump(path: Path):
    print("\n" + "=" * 100)
    print("FILE:", path.relative_to(ROOT))
    try:
        wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    except Exception as e:
        print("  ERROR abriendo:", e)
        return
    for ws in wb.worksheets:
        print(f"  -- HOJA: {ws.title!r}  dims={ws.max_row}x{ws.max_column}")
        rows = list(ws.iter_rows(min_row=1, max_row=min(ws.max_row, 8), values_only=True))
        for i, r in enumerate(rows, 1):
            vals = ["" if v is None else str(v) for v in r]
            # recorta columnas vacías al final
            while vals and vals[-1] == "":
                vals.pop()
            print(f"     fila{i}: {vals}")
    wb.close()


def main():
    files = sorted(BASE.rglob("*.xlsx"))
    print(f"Total archivos: {len(files)}")
    for f in files:
        dump(f)


if __name__ == "__main__":
    main()
