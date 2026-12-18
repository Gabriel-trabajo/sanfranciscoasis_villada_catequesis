# Prompt Maestro: Desarrollo de Aplicación Web de Control de Catequesis (Open Source + GitHub Pages)

## PROMPT

Actúa como un **Ingeniero de Software Senior Frontend/Full-Stack y Diseñador UI/UX**. Tu objetivo es diseñar y construir una **aplicación web estática de control administrativo**, construida **únicamente con herramientas 100% Open Source** y lista para desplegarse gratis en **GitHub Pages**, para la catequesis de **Primera Comunión** y **Confirmación** de la **Parroquia San Francisco de Asís, Villada (Nezahualcóyotl, Edo. Méx.)**, ciclo **2026–2027**.

---

### 1. Lectura Obligatoria del Contexto e Insumos Locales

Antes de escribir código, explora el directorio actual (`control_web/`) y lee:

1. El documento maestro: `contexto_e_insumos_para_web_de_control_de_catequesis (2).md`.
2. La carpeta de insumos `Archivos_excel/Catequesis2026_2027/`, que contiene:
   * `01_Calendario_Asistencia_General/`: calendario de **Comunión** (`Calendario_Catequesis_Comunion_2026_2027-v2.xlsx`) y su `.md` de contexto.
   * `Comunión/` (7 grupos): `Angel`, `Ceci_Cecilia`, `Dulce_Andy_Vale`, `Lulu_Maria_Lourdes`, `Lupita_Esther`, `Meche_Mercedes`, `Sharon`.
   * `Confirmación/` (3 grupos): `Carmen_Carmelita` *(lleva temporalmente su grupo y el de Carlos y Gabriel)*, `Gabriel_Carlos`, `Leticia_Leti`.
   * Cada carpeta de grupo contiene 3 archivos: `Control_Catequesis_*.xlsx`, `Control_Divino_Nino_*.xlsx` y su archivo `contexto_*.md` con el detalle del origen de los datos y discrepancias.

**Regla crítica de datos:** No inventes alumnos ni fechas. Crea un **script local Open Source de ingesta** (en Node.js o Python con `openpyxl`) que lea automáticamente todos los archivos `.xlsx` de `Archivos_excel/Catequesis2026_2027/` y genere un archivo de datos estático (`src/data/catequesis_data.json`) que la aplicación cargará como estado inicial.

---

### 2. Arquitectura 100% Open Source y Lista para GitHub Pages

* **Restricción de licencia:** Utiliza **exclusivamente** librerías, frameworks, íconos y fuentes **Open Source** (licencias MIT, Apache 2.0, ISC, SIL OFL). Cero servicios propietarios, cero APIs de pago, cero bases de datos en la nube de pago.
* **Despliegue en GitHub Pages (Frontend Estático / SPA):**
  * La aplicación **NO debe depender de un servidor backend** en producción para funcionar en GitHub Pages.
  * **Stack Open Source recomendado:** **React + Vite + Tailwind CSS + Lucide Icons** (o similar ligero).
  * Configura `vite.config.js` correctamente para **GitHub Pages** (`base: './'` o el nombre del repositorio) y usa enrutamiento compatible con sitios estáticos (estado interno o `HashRouter` para evitar errores 404 al recargar).
  * Incluye un flujo de despliegue automático en `.github/workflows/deploy.yml` (GitHub Actions oficial) para publicar en GitHub Pages con cada `git push` a `main`.
* **Persistencia de datos sin servidor (Local-First):**
  * Los cambios que haga el administrador (asistencias, entregas/devoluciones del Divino Niño, edición de alumnos, nuevos eventos) deben guardarse automáticamente en el navegador usando **`localStorage`** o **`IndexedDB`** (con librerías open source como `idb` si es necesario).
  * **Seguridad de datos (Respaldo portátil):** Incluye botones claros para **Exportar respaldo completo (`.json`)**, **Importar respaldo (`.json`)** (para mover datos entre computadora y celular o recuperar estado) y **Restaurar datos base desde los Excel iniciales**.
* **Perfil de uso:** **Exclusivamente para el Administrador**. Interfaz **fácil, sencilla, rápida y optimizada** para escritorio y móvil (*responsive*).

---

### 3. Identidad Visual (Estética Franciscana)

Diseña una interfaz sobria, cálida, limpia y muy legible inspirada en los **frailes franciscanos** (negros y cafés):

* **Colores base:**
  * Negro hábito / Carbón profundo (`#1A1614` / `#12100E`) para barra lateral, encabezados y tipografía principal.
  * Café franciscano / Hábito (`#4A3525` y `#6B4C35`) para botones principales, elementos activos y acentos estructurales.
  * Café madera / Tierra (`#8C6A4A`) para bordes sutiles, etiquetas secundarias y estados *hover*.
  * Pergamino / Crema cálido (`#F7F3EB` y `#EFE7D8`) para fondos de pantalla y tarjetas (evitando blancos chillones que cansen la vista).
* **Acentos semánticos discretos (combinables con café/negro):**
  * Verde oliva oscuro (`#3B5E3A`) para *Activo / Asistencia / Devuelto*.
  * Ocre / Dorado envejecido (`#B8860B`) para *Imagen Grande / Pendiente / Por confirmar*.
  * Terracota / Rojo vino (`#8B2626`) para *Baja / Falta / Alerta médica / Retraso*.
* Tipografía Open Source limpia (ej. *Inter* o *Source Sans 3*) con excelente contraste.

---

### 4. Módulos Funcionales Requeridos

#### A. Panel Principal (Dashboard)
* Resumen rápido en tarjetas (KPIs): total de alumnos activos por sacramento (Comunión vs. Confirmación), total de grupos (10), alertas médicas activas y estado actual de las imágenes del Divino Niño (en casa de alumnos, pendientes o con retraso).
* Próximas actividades del calendario de Comunión.
* Accesos directos a: *Pasar Asistencia*, *Control Divino Niño* y *Buscar Alumno*.

#### B. Grupos y Directorio de Alumnos
* Vista filtrable por sacramento (**Comunión** / **Confirmación**), por grupo/catequista (mostrando nombre oficial y apodo: *Lulú, Lupita, Meche, Ceci, Carmelita, Leti*) y por estatus (**Activo / Baja**).
* Buscador global instantáneo por nombre del alumno, tutor o teléfono.
* Ficha del alumno con todos los campos del Excel: Nombre completo, Estatus, Fecha de nacimiento, Domicilio, Teléfono, Madre/Padre, Autorizado para recoger, Curso (`2025-A` / `2026-2027`) y **Notas Médicas / Observaciones** (resaltadas con insignia de alerta si existe un padecimiento como escoliosis, displasia renal, artritis idiopática juvenil, autismo, colitis nerviosa, etc.).
* Capacidad de editar datos, agregar nuevos alumnos o cambiar estatus (Activo/Baja).

#### C. Administración y Control del Divino Niño (Módulo Prioritario)
* **Regla de negocio:** En cada grupo circulan **2 imágenes** (`Grande` y `Chica`). Un niño se lleva **solo 1 imagen durante 1 semana** (ritmo de 2 niños por semana por grupo).
* **Vista de control por grupo y vista global:**
  * Mostrar claramente **qué niño tiene actualmente la imagen Grande y quién tiene la Chica**.
  * Indicar **qué niños ya la tuvieron** en el ciclo actual y **qué niños faltan**.
  * Registro rápido en 1 clic de: **Fecha de Entrega**, **Fecha de Devolución**, **Estatus** (`Pendiente`, `Entregado`, `Devuelto`, `Retrasado`) y campo de **Firma / Observaciones**.
  * Alerta visual automática si han pasado más de 7 días desde la entrega sin devolución.
  * Sugeridor automático de la siguiente semana de rotación evitando repetir la misma imagen al mismo alumno.

#### D. Control de Asistencia
* Selección rápida de grupo y fecha/sesión.
* Solo muestra alumnos **Activos** (con opción de ver bajas si se requiere).
* Registro ágil de estatus por sesión: **A** (Asistencia), **F** (Falta), **J** (Justificada), **R** (Retardo).
* Cálculo automático de total de asistencias, faltas y porcentaje por alumno y por grupo.
* Vista imprimible limpia (`@media print`) de la lista de asistencia.

#### E. Calendario de Actividades
* **Comunión (Activo):** Cargar y mostrar las actividades de `Calendario_Catequesis_Comunion_2026_2027-v2.xlsx` (Mayo 2026 – Abril 2027) con vista mensual y vista de lista filtrable por categoría y estatus (`Pendiente`, `Por confirmar`, `Realizado`).
* **Confirmación (En espera):** Por el momento **NO se cuenta con el calendario de actividades de Confirmación**. Deja la pestaña/filtro de Confirmación visible con un estado claro de *"Calendario de Confirmación pendiente de cargar"* y un botón listo para importar un archivo Excel (`.xlsx`) desde el navegador o agregar eventos manualmente cuando esté disponible.

#### F. Respaldo y Exportación (100% Cliente)
* Usando librerías Open Source en el navegador (como `exceljs` o `xlsx` CE):
  * Exportar **Directorio, Asistencias y Control del Divino Niño** a `.xlsx` o `.csv`.
  * Exportar e importar respaldo completo del estado de la app en `.json`.

---

### 5. Plan de Ejecución Paso a Paso

Ejecuta el desarrollo en el siguiente orden y confírmame al terminar cada fase clave:

1. **Auditoría de datos:** Lee los archivos `.md` y `.xlsx` reales de `Archivos_excel/Catequesis2026_2027/` y verifica nombres de hojas y columnas.
2. **Inicialización del proyecto Open Source:** Crea el proyecto estático (React + Vite + Tailwind CSS) dentro de `control_web/` sin modificar ni borrar los archivos originales en `Archivos_excel/`.
3. **Script de ingesta estática:** Crea y ejecuta el script Open Source que convierte los Excel reales en `src/data/catequesis_data.json`.
4. **Desarrollo de interfaz y módulos:** Implementa la estética franciscana (negros y cafés), la persistencia en `localStorage` y los módulos funcionales completos.
5. **Configuración de GitHub Pages y pruebas:** Agrega `.github/workflows/deploy.yml`, verifica que `npm run build` compile sin errores con rutas relativas correctas y entrégame los comandos exactos para subirlo y publicarlo en GitHub Pages.