# Contexto General y Especificación de Insumos: Sistema Web de Control de Catequesis

Este documento es el **archivo maestro de contexto** del proyecto. Recopila la estructura exacta de carpetas y archivos locales en la computadora, el inventario de insumos disponibles, el origen de cada archivo Excel, las reglas de negocio y los lineamientos técnicos y visuales para construir la **aplicación web de control administrativo** de la catequesis de **Primera Comunión** y **Confirmación**.

---

## 1. Información Institucional, Alcance y Perfil de Uso

* **Parroquia:** Parroquia San Francisco de Asís, Villada.
* **Ubicación:** San Juan de Aragón #53, Col. Vicente Villada, Ciudad Nezahualcóyotl, Estado de México.
* **Ciclo Escolar Principal:** Mayo 2026 – Abril 2027 (`2026-2027`), con integración de expedientes del ciclo previo (`2025-A`).
* **Usuario Objetivo:** **Exclusivamente para el Administrador** (herramienta de gestión interna, sin portales complejos para padres ni múltiples roles por ahora).
* **Filosofía del Desarrollo:** Interfaz **fácil, sencilla, rápida y optimizada** para operación diaria desde escritorio o móvil.
* **Alcance de Grupos (10 en total):**
  * **Comunión (7 grupos):** Ángel, Ceci (Cecilia Zamora), Dulce/Andy/Vale, Lulú (María de Lourdes), Lupita/Esther, Meche (Mercedes Cruz) y Sharon.
  * **Confirmación (3 grupos):** Carmen (Carmelita — *directora de Confirmación*), Gabriel y Carlos, y Leticia (Leti).
* **Disponibilidad de Calendarios (Importante):**
  * **Comunión:** Cuenta con calendario completo (`Calendario_Catequesis_Comunion_2026_2027-v2.xlsx`).
  * **Confirmación:** **Por el momento NO se cuenta con el calendario de actividades de Confirmación.** La aplicación web deberá operar el calendario activo para Comunión y dejar el apartado de Confirmación preparado/en espera para cargarse posteriormente.

---

## 2. Estructura Local Real de Carpetas y Archivos

Esta es la estructura exacta en la computadora donde se construirá el proyecto web y desde donde se consumirán los insumos:

```text
control_web/
├── contexto_e_insumos_para_web_de_control_de_catequesis (2).md   ← Doc maestro del proyecto
│
└── Archivos_excel/
    └── Catequesis2026_2027/
        │
        ├── 01_Calendario_Asistencia_General/
        │   ├── Calendario_Catequesis_Comunion_2026_2027-v2.xlsx
        │   └── contexto_de_extracci_n_calendario_de_catequesis_2026_2027.md
        │
        ├── Comunión/              ← 7 grupos de catequistas
        │   ├── Angel/
        │   │   ├── Control_Catequesis_Ángel.xlsx
        │   │   ├── Control_Divino_Nino_Ángel.xlsx
        │   │   └── contexto_de_extracci_n_ngel_santill_n_ortiz.md
        │   ├── Ceci_Cecilia/
        │   │   ├── Control_Catequesis_Cecilia_Zamora.xlsx
        │   │   ├── Control_Divino_Nino_Cecilia_Zamora.xlsx
        │   │   └── contexto_extracci_n_cecilia_zamora.md
        │   ├── Dulce_Andy_Vale/
        │   │   ├── Control_Catequesis_Dulce_Andrea_y_Valeria.xlsx
        │   │   ├── Control_Divino_Nino_Dulce_Andrea_y_Valeria.xlsx
        │   │   └── contexto_de_extracci_n_dulce_andrea_y_valeria.md
        │   ├── Lulu_Maria_Lourdes/
        │   │   ├── Control_Catequesis_Maria_de_Lourdes.xlsx
        │   │   ├── Control_Divino_Nino_Maria_de_Lourdes.xlsx
        │   │   └── contexto_de_extracci_n_mar_a_de_lourdes_lul.md
        │   ├── Lupita_Esther/
        │   │   ├── Control_Catequesis_Guadalupe_y_Esther.xlsx
        │   │   ├── Control_Divino_Nino_Guadalupe_y_Esther.xlsx
        │   │   └── contexto_de_extracci_n_grupo_lupita_guadalupe_y_esther.md
        │   ├── Meche_Mercedes/
        │   │   ├── Control_Catequesis_Mercedes_Cruz_Garcia.xlsx
        │   │   ├── Control_Divino_Nino_Mercedes_Cruz_Garcia.xlsx
        │   │   └── contexto_de_extracci_n_mercedes_cruz_garc_a_meche.md
        │   └── Sharon/
        │       ├── Control_Catequesis_Sharon.xlsx
        │       ├── Control_Divino_Nino.xlsx
        │       └── contexto_de_extracci_n_y_control_grupo_sharon_santill_n_ortiz.md
        │
        └── Confirmación/          ← 3 grupos de catequistas
            ├── Carmen_Carmelita/
            │   ├── Control_Catequesis_Carmen.xlsx
            │   ├── Control_Divino_Nino_Carmen.xlsx
            │   └── contexto_de_extracci_n_carmen_confirmaci_n.md
            ├── Gabriel_Carlos/
            │   ├── Control_Catequesis_Carlos_y_Gabriel.xlsx
            │   ├── Control_Divino_Nino_Carlos_y_Gabriel.xlsx
            │   └── contexto_de_extracci_n_carlos_y_gabriel_confirmaci_n.md
            └── Leticia_Leti/
                ├── Control_Catequesis_Leticia_Flores.xlsx
                ├── Control_Divino_Nino_Leticia_Flores.xlsx
                └── contexto_de_extracci_n_leticia_flores_confirmaci_n.md
```

### Patrones Clave de la Estructura
* **Patrón por grupo (3 archivos por carpeta):**
  1. `Control_Catequesis_*.xlsx` → Control principal del grupo (Pestaña 1: `Directorio y Datos`; Pestaña 2: `Lista Asistencia`).
  2. `Control_Divino_Nino_*.xlsx` → Control de rotación semanal de imágenes del Divino Niño (`Grande` y `Chica`).
  3. `contexto_*.md` → Documento de trazabilidad que detalla de qué fotos/PDFs se extrajo la información, discrepancias detectadas y consideraciones de OCR.
* **Carpeta General:** `01_Calendario_Asistencia_General/` contiene el calendario de Comunión en formato cuadrícula mensual (`v2`) y su archivo `.md` de contexto.

---

## 3. Inventario Detallado de Insumos y Alertas por Grupo

### 3.1. `01_Calendario_Asistencia_General/`
* **`Calendario_Catequesis_Comunion_2026_2027-v2.xlsx`** *(Solo Comunión)*
  * *Origen:* Digitalizado y corregido desde el PDF original de 12 páginas.
  * *Estructura:* Pestaña `Índice y Leyenda` + 12 pestañas mensuales en cuadrícula (`May 2026` a `Abr 2027`).
  * *Contexto:* `contexto_de_extracci_n_calendario_de_catequesis_2026_2027.md`.
  * *Nota:* No incluye aún calendario específico de Confirmación.

### 3.2. `Comunión/` (7 Grupos)

| Carpeta | Catequista(s) | Archivos Excel y Contexto | Padrón y Alertas Clave |
| :--- | :--- | :--- | :--- |
| **`Angel/`** | Ángel | `Control_Catequesis_Ángel.xlsx`<br>`Control_Divino_Nino_Ángel.xlsx`<br>`contexto_de_extracci_n_ngel_santill_n_ortiz.md` | **10 activos, 1 baja** (Ricardo Rodríguez). 2 activos sin PDF. **Alerta médica:** Valentina Nicole García Miranda (*Displasia Renal, permiso para salir al baño*). |
| **`Ceci_Cecilia/`** | Cecilia Zamora Alvarado (Ceci) | `Control_Catequesis_Cecilia_Zamora.xlsx`<br>`Control_Divino_Nino_Cecilia_Zamora.xlsx`<br>`contexto_extracci_n_cecilia_zamora.md` | **6 activos, 1 baja** (Luis Santiago Pablo Ortega). Falta PDF de Joshua Alexander Sierra Aguilar. Mezcla `2025-A` / `2026-2027`. |
| **`Dulce_Andy_Vale/`** | Dulce Andrea Castillo y Valeria Medina | `Control_Catequesis_Dulce_Andrea_y_Valeria.xlsx`<br>`Control_Divino_Nino_Dulce_Andrea_y_Valeria.xlsx`<br>`contexto_de_extracci_n_dulce_andrea_y_valeria.md` | **8 activos, 2 bajas** sin PDF. **Alertas médicas:** Liam Ronaldo Carlo (*Asma*), Lea Elizabeth Rodríguez (*TDAH*), Cecilia Ayelen García (*Rinitis*). |
| **`Lulu_Maria_Lourdes/`** | María de Lourdes Medel (Lulú) | `Control_Catequesis_Maria_de_Lourdes.xlsx`<br>`Control_Divino_Nino_Maria_de_Lourdes.xlsx`<br>`contexto_de_extracci_n_mar_a_de_lourdes_lul.md` | **6 activos, 2 bajas** sin PDF. Sin notas médicas. Mezcla `2025-A` / `2026-2027`. |
| **`Lupita_Esther/`** | Guadalupe Méndez (Lupita) y Esther Johana | `Control_Catequesis_Guadalupe_y_Esther.xlsx`<br>`Control_Divino_Nino_Guadalupe_y_Esther.xlsx`<br>`contexto_de_extracci_n_grupo_lupita_guadalupe_y_esther.md` | **4 activos, 1 baja temporal** (Lizbeth Joseline Bravo). Faltan 4 expedientes PDF (vacío médico del 80%). |
| **`Meche_Mercedes/`** | Mercedes Cruz García (Meche) | `Control_Catequesis_Mercedes_Cruz_Garcia.xlsx`<br>`Control_Divino_Nino_Mercedes_Cruz_Garcia.xlsx`<br>`contexto_de_extracci_n_mercedes_cruz_garc_a_meche.md` | **3 activos, 0 bajas**. Todos en `2025-A`. Expedientes completos y sin notas médicas. |
| **`Sharon/`** | Sharon Santillán Ortiz | `Control_Catequesis_Sharon.xlsx`<br>`Control_Divino_Nino.xlsx`<br>`contexto_de_extracci_n_y_control_grupo_sharon_santill_n_ortiz.md` | **10 activos, 3 bajas**. **Alerta médica:** gemelas Daniela y Dennis Ruiz (*hipotiroidismo congénito*, bajas). Mezcla `2025-A` / `2026-2027`. |

### 3.3. `Confirmación/` (3 Grupos)

| Carpeta | Catequista(s) | Archivos Excel y Contexto | Padrón y Alertas Clave |
| :--- | :--- | :--- | :--- |
| **`Carmen_Carmelita/`** | María del Carmen Rocío González (Carmen / Carmelita — *Directora de Confirmación*) | `Control_Catequesis_Carmen.xlsx`<br>`Control_Divino_Nino_Carmen.xlsx`<br>`contexto_de_extracci_n_carmen_confirmaci_n.md` | **9 activos, 5 bajas** sin PDF. **Alertas médicas:** Anna Sophia Aguilar Serrano (*Autismo*) y Roberto Antonio Sánchez Rivera (*Colitis nerviosa*). |
| **`Gabriel_Carlos/`** | Carlos y Gabriel | `Control_Catequesis_Carlos_y_Gabriel.xlsx`<br>`Control_Divino_Nino_Carlos_y_Gabriel.xlsx`<br>`contexto_de_extracci_n_carlos_y_gabriel_confirmaci_n.md` | **12 activos, 2 bajas**. 4 activos sin PDF. **Alertas:** Karol Edain Aguilar (*Escoliosis*); Luna Zayuri Tapia (*se distrae fácil*, baja). |
| **`Leticia_Leti/`** | Leticia Flores (Leti) | `Control_Catequesis_Leticia_Flores.xlsx`<br>`Control_Divino_Nino_Leticia_Flores.xlsx`<br>`contexto_de_extracci_n_leticia_flores_confirmaci_n.md` | **4 activos, 1 baja**. **Alerta médica:** Brissia Esther Mishel Del Castillo (*Artritis idiopática juvenil*). Mezcla `2025-A` / `2026-2027`. |

---

## 4. Identidad Visual y Lineamientos de Diseño (Estilo Franciscano)

La página web debe reflejar la identidad de la **Parroquia San Francisco de Asís** con una estética sobria, elegante, legible y sin distracciones:

* **Paleta de Colores (Negros y Cafés de Frailes Franciscanos):**
  * **Fondo principal / Sidebar oscuro:** Negro carbón (`#14110F`) y Café espresso profundo (`#231A15`).
  * **Color primario (Hábito Franciscano):** Café hábito (`#5C3A21`) y Café madera cálido (`#7A4E2D`) para encabezados, botones principales y elementos activos.
  * **Superficies y Tarjetas (Modo claro limpio para lectura de tablas):** Pergamino / Crema muy suave (`#FAF6F0` / `#F3ECE1`) con bordes arena (`#DFD3C3`) para evitar fatiga visual al consultar listas largas.
  * **Acentos funcionales:**
    * Dorado / Ocre sutil (`#B8860B` / `#C69749`) para destacados y estatus de imagen *Grande* del Divino Niño.
    * Verde oliva sobrio (`#2F5D3A`) para *Activos*, *Asistencias (A)* e imagen *Chica*.
    * Terracota / Vino oscuro (`#8B2626`) para *Bajas*, *Faltas (F)* y **Alertas Médicas**.
* **Principios de UX (Solo Administrador):**
  * Navegación lateral fija y minimalista (máximo 5 secciones principales).
  * Cero pasos innecesarios: búsqueda instantánea de alumnos, filtros rápidos por sacramento/grupo y acciones en 1 o 2 clics.
  * Optimizada para cargar rápido desde los archivos locales o una base de datos ligera (SQLite / JSON local).

---

## 5. Módulos Principales de la Página Web (Administrador)

### 5.1. Panel Principal (Dashboard)
* Resumen rápido en tarjetas: Total de alumnos activos/bajas (Comunión vs. Confirmación), **Alertas médicas activas**, Expedientes PDF faltantes, y **Estado actual de las imágenes del Divino Niño** (quién las tiene esta semana y cuáles están pendientes de devolución).

### 5.2. Administración de Control del Divino Niño *(Módulo Prioritario)*
Gestión centralizada de la rotación semanal de las imágenes para los **10 grupos**:
* **Control por Grupo:** Visualización clara de las **2 imágenes** (`Grande` y `Chica`) que rotan a razón de **2 alumnos activos por semana**.
* **Acciones rápidas del Administrador:**
  * Marcar **Entregado**, **Devuelto** o **Pendiente** con registro automático de fecha de entrega y devolución.
  * Ver en un vistazo **qué alumno tiene actualmente cada imagen** y si hay retrasos en la devolución.
  * Reprogramar turnos (si un niño falta ese sábado) y generar la siguiente ronda alternando tamaños (`Grande` ↔ `Chica`).
  * Exportar o imprimir la hoja de firmas semanal por grupo.

### 5.3. Directorio de Alumnos y Grupos
* Vista filtrable por Sacramento (`Comunión` / `Confirmación`), Catequista, Estatus (`Activo` / `Baja`), Alerta Médica y Expediente incompleto.
* Ficha rápida del alumno con contactos de emergencia, personas autorizadas para recoger y banner destacado si tiene condición médica.
* Edición directa (altas, bajas, corrección de nombres y carga de datos faltantes).

### 5.4. Control de Asistencia
* Pase de lista ágil por grupo con claves `A` (Asistencia), `F` (Falta), `J` (Justificada) y `R` (Retardo).
* Vinculado a las fechas del calendario de Comunión; para Confirmación permite crear/registrar fechas manualmente mientras se recibe su calendario oficial.
* Exportación rápida a vista imprimible (PDF horizontal).

### 5.5. Calendario de Actividades
* **Comunión:** Calendario completo 2026–2027 (temas 1–28, evaluaciones, jueves de formación, papás y padrinos, cumpleaños y fechas clave).
* **Confirmación:** Sección en estado *"Pendiente de cargar calendario oficial"* con opción para que el administrador agregue fechas clave o cargue el Excel en cuanto esté disponible.

---

## 6. Modelo de Datos Simplificado (Optimizado para App Local)

```text
grupos (
  id, sacramento: 'Comunión' | 'Confirmación', nombre_carpeta, catequistas,
  ruta_excel_control, ruta_excel_divino_nino, ruta_contexto_md
)
alumnos (
  id, grupo_id, nombre_completo, estatus: 'Activo' | 'Baja', ciclo_origen,
  fecha_nacimiento, domicilio, telefono, madre_padre, autorizado_recoger,
  tiene_alerta_medica, notas_medicas, tiene_pdf_inscripcion
)
divino_nino_rotacion (
  id, grupo_id, alumno_id, semana_num, tipo_imagen: 'Grande' | 'Chica',
  fecha_entrega, fecha_devolucion, estatus: 'Pendiente' | 'Entregado' | 'Devuelto' | 'Retrasado',
  observaciones
)
calendario_eventos (
  id, sacramento: 'Comunión' | 'Confirmación', fecha, dia, categoria,
  titulo, notas, estatus: 'Pendiente' | 'Por confirmar' | 'Realizado' | 'Cancelado'
)
asistencias (
  id, grupo_id, alumno_id, fecha_sesion, clave: 'A' | 'F' | 'J' | 'R', observaciones
)
```

---

## 7. Pendientes Operativos por Resolver
1. **Calendario de Confirmación:** Obtener y cargar las fechas oficiales de actividades de Confirmación cuando estén disponibles.
2. **Calendario de Comunión:** Completar los 16 títulos de temas truncados (`...`) y confirmar fechas marcadas como *Por confirmar* (cumpleaños duplicado de Hna. María Elena, Corpus Christi y jueves de abril 2027).
3. **Expedientes PDF faltantes:** Recabar los formatos de inscripción pendientes en los grupos de *Gabriel y Carlos* (4), *Lupita y Esther* (4), *Ángel* (2 activos), *Leticia* (1) y *Ceci* (1).

---

## 8. Estado de Implementación (actualizado 2026-12-07)

La aplicación ya está construida y en uso **local**. Esta sección documenta lo realmente implementado (complementa, no reemplaza, la especificación anterior).

### 8.1. Stack y arquitectura
* **Frontend estático (SPA):** React 18 + Vite 5 + Tailwind CSS 3 + lucide-react. Enrutamiento con `HashRouter`; `vite.config.js` con `base: './'`.
* **100% Open Source** (MIT/Apache/ISC/SIL OFL). Tipografía **Inter autoalojada** (`@fontsource/inter`) → la app funciona **100% sin internet**.
* **Local-first:** el estado del administrador se guarda en `localStorage`. Respaldo portátil export/import `.json` y "Restaurar datos base".
* **Ingesta (Python + openpyxl):** `scripts/ingest_excel.py` y `scripts/ingest_reposicion.py` leen los Excel reales y generan `src/data/catequesis_data.json` y `src/data/reposicion_data.json`. Comando combinado: `npm run ingest`. **No se modifican los Excel originales.**
* **Ejecución local:** `npm run serve` (Vite preview en `http://localhost:4173`, accesible en la red local para móvil). Guía en `COMO_INICIAR.md`.

### 8.2. Acceso (login)
* Login de **Administrador** (usuario `Admin`, contraseña `paxetbonum`) en `src/store/AuthContext.jsx`. Sesión en `sessionStorage`.
* **Advertencia de seguridad vigente:** es una barrera de uso; en un sitio estático NO protege los datos (el JSON y la contraseña viajan en el bundle). Para publicar con datos reales se requiere protección real en el borde (Cloudflare Access / contraseña de Netlify) o desplegar sin datos e importarlos en privado.

### 8.3. Módulos implementados
Además de los de la sección 5 (Dashboard, Divino Niño, Directorio, Asistencia, Calendario, Respaldo), se agregó:

* **5.6. Reposición de Clases y Temas Pendientes** (`src/pages/Reposiciones.jsx`)
  * **Fuente de datos:** nuevo Excel `Archivos_excel/Catequesis2026_2027/Calendario_asistencia_20206_2027/Calendario_Asistencia_por_Catequista_2026_2027.xlsx` (12 hojas: Índice, Catálogo de Temas y 10 hojas por catequista en formato cross-tab A/F/J/R). Es un padrón **más actual** que el directorio original (nombres y rosters varían; se enlazan por nombre de forma aproximada).
  * **Tres vistas:** (1) **Tabla (Excel)** — vista por defecto, cuadrícula editable con fila superior de MES/AÑO y encabezado + columna "Alumno" fijos; clic en celda cicla `A → F → J → R → vacío`. (2) **Por Catequista** — KPIs y lista de pendientes con acción "Reponer". (3) **Búsqueda Global por Niño** — buscador instantáneo con historial completo.
  * **Reglas de negocio acordadas:**
    * Pendiente de reponer = **Falta `F`** + **`PR` (Por revisar)** mezclados. `PR` = sesión vacía en el pasado (anterior al corte **5-dic-2026**) **solo** si el alumno ya tiene asistencia registrada.
    * **`PD` (Por definir)** = sesiones futuras (≥ corte).
    * **`NA` (No Aplica)** = sesiones introductorias **anteriores al 6-jun-2026** (`Bienv, Intro1, Intro2, T01`); **no se contabilizan**. (Constante `NA_HASTA` en `src/lib/reposicion.js`.)
    * `J` (Justificada) cuenta como pendiente solo con un *toggle* opcional (por defecto no).
    * Todas las `F` cuentan (sin filtro por tipo de tema).
  * **Estatus de reposición (`RP`) como capa (overlay):** al marcar "Repuesta" se guarda `{fecha_reposicion, nota}` en `localStorage` + respaldo, **sin tocar la `F` del Excel**. Clave del overlay: `alumno_id::codigo`.
  * **Sincronización:** el Excel maestro es la fuente (solo lectura). Botón **Importar Excel** (lee en el navegador con ExcelJS y refresca el snapshot; el overlay sobrevive). Botón **Guardar cambios** genera un archivo nuevo `Reposiciones_AAAA-MM-DD_HH-MM.xlsx`. La **vista Tabla** sí permite editar la matriz en la app (se guarda en el dispositivo); si luego se reimporta el Excel, éste manda.

### 8.4. Decisiones de despliegue
* Por ahora **solo local** (más seguro: los datos de menores no salen del equipo).
* Pendiente si se decide publicar: elegir entre (a) deploy **sin datos** + importar respaldo, (b) hosting + **Cloudflare Access** (gratis), o (c) Netlify con contraseña (de pago). Repo privado por sí solo **no** hace privado el sitio.

### 8.5. Archivos sensibles (si se publica)
* **Nivel 1 (van en el build):** `src/data/catequesis_data.json`, `src/data/reposicion_data.json`, `dist/` y `src/store/AuthContext.jsx` (contraseña).
* **Nivel 2 (solo si el repo es público):** toda la carpeta `Archivos_excel/` (xlsx + `contexto_*.md`) y `Contexto Desarrollo.md`.