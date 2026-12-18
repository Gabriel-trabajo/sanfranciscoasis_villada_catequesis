#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Script de ingesta Open Source (openpyxl, licencia MIT).

Lee TODOS los archivos .xlsx reales de Archivos_excel/Catequesis2026_2027/ y
genera src/data/catequesis_data.json, que la aplicación carga como estado inicial.

REGLA CRÍTICA: no inventa alumnos ni fechas. Solo transcribe lo que existe en los
Excel y deriva banderas (alerta médica, PDF faltante) a partir de los textos reales.

Uso:
    python scripts/ingest_excel.py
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
BASE = ROOT / "Archivos_excel" / "Catequesis2026_2027"
OUT = ROOT / "src" / "data" / "catequesis_data.json"

# ---------------------------------------------------------------------------
# Metadatos de grupos (carpeta -> catequistas / apodo), según el doc maestro.
# ---------------------------------------------------------------------------
GRUPOS_META = [
    # sacramento, carpeta, catequistas, apodo
    ("Comunión", "Angel",             "Ángel Santillán Ortiz",                     "Ángel"),
    ("Comunión", "Ceci_Cecilia",      "Cecilia Zamora Alvarado",                   "Ceci"),
    ("Comunión", "Dulce_Andy_Vale",   "Dulce Andrea Castillo y Valeria Medina",    "Dulce / Andy / Vale"),
    ("Comunión", "Lulu_Maria_Lourdes","María de Lourdes Medel",                    "Lulú"),
    ("Comunión", "Lupita_Esther",     "Guadalupe Méndez y Esther Johana",          "Lupita / Esther"),
    ("Comunión", "Meche_Mercedes",    "Mercedes Cruz García",                      "Meche"),
    ("Comunión", "Sharon",            "Sharon Santillán Ortiz",                    "Sharon"),
    ("Confirmación", "Carmen_Carmelita", "María del Carmen Rocío González",        "Carmelita (Directora)"),
    ("Confirmación", "Gabriel_Carlos",   "Carlos y Gabriel",                       "Gabriel y Carlos"),
    ("Confirmación", "Leticia_Leti",     "Leticia Flores",                         "Leti"),
]

MESES = {
    "May": ("2026-05", "Mayo 2026"), "Jun": ("2026-06", "Junio 2026"),
    "Jul": ("2026-07", "Julio 2026"), "Ago": ("2026-08", "Agosto 2026"),
    "Sep": ("2026-09", "Septiembre 2026"), "Oct": ("2026-10", "Octubre 2026"),
    "Nov": ("2026-11", "Noviembre 2026"), "Dic": ("2026-12", "Diciembre 2026"),
    "Ene": ("2027-01", "Enero 2027"), "Feb": ("2027-02", "Febrero 2027"),
    "Mar": ("2027-03", "Marzo 2027"), "Abr": ("2027-04", "Abril 2027"),
}
DIAS_SEMANA = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"]

VACIO = {"", "n/d", "s/d", "nd", "sd", "na", "n/a", "-", "sin dato", "sin datos"}


def norm(v) -> str:
    if v is None:
        return ""
    if isinstance(v, (datetime, date)):
        return v.strftime("%d/%m/%Y")
    return str(v).strip()


def strip_accents(s: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


def es_vacio(txt: str) -> bool:
    return strip_accents(txt).strip().lower() in VACIO


def falta_documento(notas: str, fecha_nac: str) -> bool:
    low = strip_accents(notas).lower()
    if re.search(r"(falta|sin|elimin).*(formato|formulario|expediente|inscrip|lista)", low):
        return True
    if "sin expediente" in low:
        return True
    return es_vacio(fecha_nac)


def es_alerta_medica(notas: str) -> bool:
    low = strip_accents(notas).strip().lower()
    if low in ({"", "ninguna", "sin enfermedad cronica"} | VACIO):
        return False
    # Notas administrativas (no médicas)
    if re.search(r"(falta|sin|elimin).*(formato|formulario|expediente|inscrip|lista)", low):
        return False
    if "baja" in low or "eliminado" in low or "sin expediente" in low:
        return False
    return True


def normaliza_estatus(txt: str) -> str:
    low = strip_accents(txt).lower()
    if low.startswith("baja"):
        return "Baja"
    return "Activo"


def normaliza_ciclo(txt: str) -> str | None:
    t = txt.strip()
    if es_vacio(t):
        return None
    return t


def encontrar(folder: Path, patron: str) -> Path | None:
    for f in folder.glob("*.xlsx"):
        if patron in f.name:
            return f
    return None


def leer_directorio(path: Path):
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    ws = None
    for cand in wb.worksheets:
        if "directorio" in strip_accents(cand.title).lower():
            ws = cand
            break
    if ws is None:
        ws = wb.worksheets[0]
    alumnos = []
    for r in ws.iter_rows(min_row=2, values_only=True):
        cells = [norm(c) for c in r]
        while len(cells) < 10:
            cells.append("")
        num, nombre, estatus, fnac, domicilio, tel, madre_padre, autorizado, notas, curso = cells[:10]
        if es_vacio(nombre) or nombre == "":
            continue
        alumnos.append({
            "nombre_completo": nombre,
            "estatus": normaliza_estatus(estatus),
            "fecha_nacimiento": "" if es_vacio(fnac) else fnac,
            "domicilio": "" if es_vacio(domicilio) else domicilio,
            "telefono": "" if es_vacio(tel) else tel,
            "madre_padre": "" if es_vacio(madre_padre) else madre_padre,
            "autorizado_recoger": "" if es_vacio(autorizado) else autorizado,
            "notas_medicas": "" if strip_accents(notas).lower() in ({"ninguna"} | VACIO) else notas,
            "ciclo_origen": normaliza_ciclo(curso),
            "tiene_alerta_medica": es_alerta_medica(notas),
            "tiene_pdf_inscripcion": not falta_documento(notas, fnac),
        })
    wb.close()
    return alumnos


def leer_divino_nino(path: Path):
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    ws = wb.worksheets[0]
    filas = []
    for r in ws.iter_rows(min_row=2, values_only=True):
        cells = [norm(c) for c in r]
        while len(cells) < 7:
            cells.append("")
        semana, nombre, imagen, f_ent, f_dev, estatus, obs = cells[:7]
        if nombre == "":
            continue
        m = re.search(r"(\d+)", semana)
        filas.append({
            "semana_num": int(m.group(1)) if m else None,
            "semana_label": semana,
            "alumno_nombre": nombre,
            "tipo_imagen": imagen if imagen else "Grande",
            "fecha_entrega": "" if es_vacio(f_ent) else f_ent,
            "fecha_devolucion": "" if es_vacio(f_dev) else f_dev,
            "estatus": estatus if estatus else "Pendiente",
            "observaciones": "" if es_vacio(obs) else obs,
        })
    wb.close()
    return filas


def categoriza_evento(texto: str) -> tuple[str, str]:
    """Devuelve (categoria, estatus) inferidos del texto del evento."""
    low = strip_accents(texto).lower()
    estatus = "Por confirmar" if ("por confirmar" in low or "tentativo" in low) else "Pendiente"
    if "tema" in low:
        return "Catequesis", estatus
    if "evaluaci" in low:
        return "Evaluación", estatus
    if "formacion general" in low or "formacion de catequistas" in low:
        return "Formación de Catequistas", estatus
    if "papas" in low or "padrinos" in low:
        return "Papás y Padrinos", estatus
    if "cumplea" in low:
        return "Cumpleaños", estatus
    if "divino" in low:
        return "Divino Niño", estatus
    if any(k in low for k in ["comunion", "comuniones", "confirmaci", "misa", "retiro",
                              "bienvenida", "vacaciones", "festividad", "transito", "procesion",
                              "corpus", "guadalupe", "ensayo", "inscripci", "convivencia", "vocacional"]):
        return "Fecha Clave", estatus
    return "Actividad", estatus


def leer_calendario(path: Path):
    wb = openpyxl.load_workbook(path, data_only=True)
    eventos = []
    for sheet in wb.sheetnames:
        pref = sheet.split()[0] if sheet.split() else ""
        if pref not in MESES:
            continue
        ym, _mes_label = MESES[pref]
        anio, mes = ym.split("-")
        ws = wb[sheet]
        rows = list(ws.iter_rows(min_row=1, values_only=True))
        # Localiza fila de encabezado de días (Domingo..Sábado)
        header_idx = None
        for i, r in enumerate(rows):
            vals = [strip_accents(norm(c)).lower() for c in r[:7]]
            if "domingo" in vals and "sabado" in vals:
                header_idx = i
                break
        if header_idx is None:
            continue
        i = header_idx + 1
        while i < len(rows):
            fila_dias = rows[i]
            nums = []
            hay_dia = False
            for col in range(7):
                v = norm(fila_dias[col]) if col < len(fila_dias) else ""
                if v.isdigit():
                    nums.append(int(v))
                    hay_dia = True
                else:
                    nums.append(None)
            if not hay_dia:
                i += 1
                continue
            fila_ev = rows[i + 1] if i + 1 < len(rows) else ()
            for col in range(7):
                dia_num = nums[col]
                texto = norm(fila_ev[col]) if col < len(fila_ev) else ""
                if dia_num is None or texto == "":
                    continue
                partes = [p.strip(" •\t") for p in texto.replace("\r", "\n").split("\n") if p.strip(" •\t")]
                titulo = partes[0] if partes else texto
                notas = " / ".join(partes[1:]) if len(partes) > 1 else ""
                categoria, estatus = categoriza_evento(texto)
                fecha = f"{anio}-{mes}-{dia_num:02d}"
                try:
                    dia_sem = DIAS_SEMANA[date(int(anio), int(mes), dia_num).weekday() + 1 if date(int(anio), int(mes), dia_num).weekday() < 6 else 0]
                except ValueError:
                    dia_sem = DIAS_SEMANA[col]
                eventos.append({
                    "sacramento": "Comunión",
                    "fecha": fecha,
                    "dia": DIAS_SEMANA[col],
                    "categoria": categoria,
                    "titulo": titulo,
                    "notas": notas,
                    "estatus": estatus,
                })
            i += 2
    wb.close()
    eventos.sort(key=lambda e: e["fecha"])
    return eventos


def main():
    grupos, alumnos, divino, calendario = [], [], [], []
    alumno_seq = 0
    divino_seq = 0

    for sacramento, carpeta, catequistas, apodo in GRUPOS_META:
        folder = BASE / sacramento / carpeta
        if not folder.exists():
            print(f"  ! Carpeta no encontrada: {folder}", file=sys.stderr)
            continue
        ctrl = encontrar(folder, "Control_Catequesis")
        dn = encontrar(folder, "Control_Divino_Nino") or encontrar(folder, "Control_Divino_Niño")
        grupo_id = f"{sacramento[:3].lower()}_{carpeta.lower()}"
        grupos.append({
            "id": grupo_id,
            "sacramento": sacramento,
            "nombre_carpeta": carpeta,
            "catequistas": catequistas,
            "apodo": apodo,
            "ruta_excel_control": str(ctrl.relative_to(ROOT)).replace("\\", "/") if ctrl else None,
            "ruta_excel_divino_nino": str(dn.relative_to(ROOT)).replace("\\", "/") if dn else None,
        })

        nombre_a_id = {}
        if ctrl:
            for a in leer_directorio(ctrl):
                alumno_seq += 1
                aid = f"al_{alumno_seq:03d}"
                a["id"] = aid
                a["grupo_id"] = grupo_id
                alumnos.append(a)
                nombre_a_id[strip_accents(a["nombre_completo"]).lower()] = aid

        if dn:
            for fila in leer_divino_nino(dn):
                divino_seq += 1
                key = strip_accents(fila["alumno_nombre"]).lower()
                fila["id"] = f"dn_{divino_seq:03d}"
                fila["grupo_id"] = grupo_id
                fila["alumno_id"] = nombre_a_id.get(key)
                divino.append(fila)

    cal_file = (BASE / "01_Calendario_Asistencia_General"
                / "Calendario_Catequesis_Comunion_2026_2027-v2.xlsx")
    if cal_file.exists():
        calendario = leer_calendario(cal_file)
    else:
        print(f"  ! Calendario no encontrado: {cal_file}", file=sys.stderr)

    activos = [a for a in alumnos if a["estatus"] == "Activo"]
    data = {
        "meta": {
            "generado_en": datetime.now().isoformat(timespec="seconds"),
            "parroquia": "Parroquia San Francisco de Asís, Villada",
            "ciclo": "2026-2027",
            "fuente": "Archivos_excel/Catequesis2026_2027/ (ingesta openpyxl)",
            "totales": {
                "grupos": len(grupos),
                "alumnos": len(alumnos),
                "activos": len(activos),
                "bajas": len(alumnos) - len(activos),
                "alertas_medicas": len([a for a in activos if a["tiene_alerta_medica"]]),
                "pdf_faltantes": len([a for a in activos if not a["tiene_pdf_inscripcion"]]),
                "eventos_calendario": len(calendario),
            },
        },
        "grupos": grupos,
        "alumnos": alumnos,
        "divino_nino": divino,
        "calendario": calendario,
    }

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    t = data["meta"]["totales"]
    print(f"OK -> {OUT.relative_to(ROOT)}")
    print(f"   Grupos: {t['grupos']} | Alumnos: {t['alumnos']} "
          f"(Activos {t['activos']}, Bajas {t['bajas']})")
    print(f"   Alertas médicas (activos): {t['alertas_medicas']} | "
          f"PDF faltantes (activos): {t['pdf_faltantes']}")
    print(f"   Rotación Divino Niño: {len(divino)} registros | "
          f"Eventos calendario: {t['eventos_calendario']}")


if __name__ == "__main__":
    main()
