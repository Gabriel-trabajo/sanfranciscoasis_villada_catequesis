#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Ingesta del Excel "Calendario_Asistencia_por_Catequista_2026_2027.xlsx" para el
módulo de Reposición de Clases y Temas Pendientes (openpyxl, MIT).

Genera src/data/reposicion_data.json con:
  - catalogo: sesiones del ciclo (codigo, fecha, titulo)
  - grupos:   catequista + sacramento por hoja
  - alumnos:  por alumno su matriz de claves A/F/J/R (celdas no vacías)

NO modifica el Excel maestro. Regla de corte (PR/PD) la aplica la app con
meta.corte = 2026-12-05.
"""
from __future__ import annotations

import json
import re
import sys
import unicodedata
from datetime import datetime, date
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent.parent
XLSX = (ROOT / "Archivos_excel" / "Catequesis2026_2027"
        / "Calendario_asistencia_20206_2027"
        / "Calendario_Asistencia_por_Catequista_2026_2027.xlsx")
OUT = ROOT / "src" / "data" / "reposicion_data.json"
CORTE = "2026-12-05"

CLAVES_VALIDAS = {"A", "F", "J", "R"}
MES_ABBR = {
    "ene": 1, "feb": 2, "mar": 3, "abr": 4, "may": 5, "jun": 6,
    "jul": 7, "ago": 8, "sep": 9, "oct": 10, "nov": 11, "dic": 12,
}


def strip_accents(s: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


def norm(s) -> str:
    return re.sub(r"\s+", " ", strip_accents(str(s or "")).lower()).strip()


def slug(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", norm(s)).strip("_")


def cell(v) -> str:
    if v is None:
        return ""
    if isinstance(v, (datetime, date)):
        return v.strftime("%Y-%m-%d")
    return str(v).strip()


def fecha_iso(v) -> str | None:
    if v is None or v == "":
        return None
    if isinstance(v, (datetime, date)):
        return v.strftime("%Y-%m-%d")
    t = str(v).strip()
    m = re.match(r"^(\d{1,2})/(\d{1,2})/(\d{4})$", t)
    if m:
        return f"{m[3]}-{int(m[2]):02d}-{int(m[1]):02d}"
    m = re.match(r"^(\d{4})-(\d{2})-(\d{2})", t)
    if m:
        return t[:10]
    return None


def leer_indice(wb):
    """Mapa hoja -> {catequista, sacramento}."""
    ws = wb["Índice de Catequistas"]
    grupos = {}
    for r in ws.iter_rows(min_row=5, values_only=True):
        vals = [cell(x) for x in r]
        if len(vals) < 4 or not vals[1] or vals[0].upper().startswith("TOTAL"):
            continue
        catequista, sacramento, hoja = vals[1], vals[2], vals[3]
        if hoja:
            grupos[hoja] = {"catequista": catequista, "sacramento": sacramento}
    return grupos


def leer_catalogo(wb):
    ws = wb["Catálogo de Temas"]
    # localiza fila de encabezado (ID, Mes, Fecha, Código, Tema)
    filas = list(ws.iter_rows(values_only=True))
    hdr = None
    for i, r in enumerate(filas):
        vals = [norm(x) for x in r]
        if "codigo" in vals and ("tema / actividad" in vals or "tema" in " ".join(vals)):
            hdr = i
            break
    if hdr is None:
        hdr = 2
    cat = []
    orden = 0
    for r in filas[hdr + 1:]:
        vals = [cell(x) for x in r]
        if len(vals) < 5:
            continue
        _id, mes, fecha, codigo, titulo = vals[0], vals[1], vals[2], vals[3], vals[4]
        if not codigo:
            continue
        orden += 1
        cat.append({
            "codigo": codigo,
            "mes": mes,
            "fecha": fecha_iso(fecha),
            "titulo": titulo,
            "orden": orden,
        })
    return cat


def leer_grupo(ws, cat_fechas):
    """Devuelve (lista_alumnos_celdas, col->codigo)."""
    filas = list(ws.iter_rows(values_only=True))
    # fila de encabezado de alumnos: contiene 'No.' y 'Nombre Completo'
    hdr_idx = None
    for i, r in enumerate(filas):
        vals = [norm(x) for x in r[:3]]
        if vals and vals[0] == "no." and "nombre completo" in (vals[1] if len(vals) > 1 else ""):
            hdr_idx = i
            break
    if hdr_idx is None:
        return []
    # fila de códigos: la siguiente que empiece con 'Código de Tema'
    cod_idx = hdr_idx + 1
    col_codigo = {}
    cod_row = filas[cod_idx]
    for ci, v in enumerate(cod_row):
        c = cell(v)
        if ci >= 2 and c and norm(c) != "codigo de tema (ver catalogo de temas)":
            col_codigo[ci] = c
    alumnos = []
    for r in filas[cod_idx + 1:]:
        vals = [cell(x) for x in r]
        if not vals:
            continue
        nombre = vals[1] if len(vals) > 1 else ""
        if not nombre or norm(nombre).startswith("ninos que tomaron"):
            if norm(vals[0] if vals else "").startswith("ninos que tomaron"):
                break
            continue
        celdas = {}
        for ci, codigo in col_codigo.items():
            clave = vals[ci].upper() if ci < len(vals) else ""
            if clave in CLAVES_VALIDAS:
                celdas[codigo] = clave
        alumnos.append({
            "no": vals[0],
            "nombre_completo": nombre,
            "celdas": celdas,
        })
    return alumnos


def main():
    if not XLSX.exists():
        print(f"! No se encontró el Excel: {XLSX}", file=sys.stderr)
        sys.exit(1)
    wb = openpyxl.load_workbook(XLSX, data_only=True, read_only=True)

    indice = leer_indice(wb)
    catalogo = leer_catalogo(wb)
    cat_fechas = {c["codigo"]: c["fecha"] for c in catalogo}

    grupos, alumnos = [], []
    for hoja in wb.sheetnames:
        if hoja not in indice:
            continue
        meta = indice[hoja]
        grupo_key = slug(hoja)
        grupos.append({
            "grupo_key": grupo_key,
            "hoja": hoja,
            "catequista": meta["catequista"],
            "sacramento": meta["sacramento"],
        })
        for a in leer_grupo(wb[hoja], cat_fechas):
            aid = f"rep::{grupo_key}::{slug(a['nombre_completo'])}"
            alumnos.append({
                "id": aid,
                "grupo_key": grupo_key,
                "catequista": meta["catequista"],
                "sacramento": meta["sacramento"],
                "no": a["no"],
                "nombre_completo": a["nombre_completo"],
                "celdas": a["celdas"],
            })
    wb.close()

    # Totales de pendientes (F) para control
    total_f = sum(sum(1 for v in a["celdas"].values() if v == "F") for a in alumnos)
    data = {
        "meta": {
            "generado_en": datetime.now().isoformat(timespec="seconds"),
            "corte": CORTE,
            "fuente": str(XLSX.relative_to(ROOT)).replace("\\", "/"),
            "totales": {
                "grupos": len(grupos),
                "alumnos": len(alumnos),
                "sesiones_catalogo": len(catalogo),
                "faltas_F": total_f,
            },
        },
        "catalogo": catalogo,
        "grupos": grupos,
        "alumnos": alumnos,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    t = data["meta"]["totales"]
    print(f"OK -> {OUT.relative_to(ROOT)}")
    print(f"   Grupos: {t['grupos']} | Alumnos: {t['alumnos']} | "
          f"Sesiones catálogo: {t['sesiones_catalogo']} | Faltas (F): {t['faltas_F']}")


if __name__ == "__main__":
    main()
