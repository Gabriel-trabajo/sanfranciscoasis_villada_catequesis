# Control de Catequesis · Parroquia San Francisco de Asís, Villada

Aplicación web **estática** (SPA) de control administrativo de la catequesis de
**Primera Comunión** y **Confirmación**, ciclo **2026–2027**. 100% Open Source, pensada
para desplegarse gratis en **GitHub Pages** y funcionar **sin servidor** (local-first).

> Uso exclusivo del **Administrador**. Interfaz sobria de estética franciscana (negros y cafés),
> rápida, responsive y optimizada para escritorio y móvil.

## Stack (todo Open Source)

| Pieza | Tecnología | Licencia |
| :-- | :-- | :-- |
| UI | React 18 + Vite 5 | MIT |
| Estilos | Tailwind CSS 3 | MIT |
| Íconos | lucide-react | ISC |
| Export/Import Excel | ExcelJS (carga diferida) | MIT |
| Tipografía | Inter | SIL OFL |
| Ingesta de datos | Python + openpyxl | MIT |

## Cómo funciona con los datos

1. Los Excel reales viven en `Archivos_excel/Catequesis2026_2027/` y **no se modifican**.
2. `scripts/ingest_excel.py` los lee y genera `src/data/catequesis_data.json` (estado inicial).
   No inventa alumnos ni fechas: solo transcribe y deriva banderas (alerta médica, PDF faltante).
3. La app carga ese JSON y guarda los cambios del administrador en `localStorage`.
   Para mover datos entre dispositivos usa **Respaldo → Exportar/Importar .json**, o
   **Restaurar datos base** para volver a los Excel originales.

## Módulos

- **Panel Principal** — KPIs (activos por sacramento, alertas médicas, PDF faltantes),
  estado del Divino Niño, próximas actividades y accesos directos.
- **Divino Niño** *(prioritario)* — quién tiene la imagen Grande/Chica, entrega/devolución en
  1 clic, alerta automática +7 días, sugeridor de la siguiente ronda y hoja de firmas imprimible.
- **Grupos y Directorio** — buscador global, filtros (sacramento/grupo/estatus/alerta/PDF),
  ficha editable, altas y cambio de estatus.
- **Asistencia** — pase de lista A/F/J/R por sesión, % automático, concentrado imprimible y export.
- **Calendario** — Comunión (vista mes y lista filtrable); Confirmación en espera con importación
  de Excel o alta manual de eventos.
- **Respaldo** — export/import `.json`, export `.xlsx`/`.csv` y restaurar datos base.

## Desarrollo local

```bash
# 1) (Opcional) Regenerar el JSON desde los Excel
python scripts/ingest_excel.py        # o: npm run ingest

# 2) Instalar dependencias
npm install

# 3) Servidor de desarrollo
npm run dev

# 4) Compilar para producción
npm run build        # genera dist/
npm run preview      # previsualiza el build
```

## Publicar en GitHub Pages

El repositorio incluye `.github/workflows/deploy.yml` (GitHub Actions oficial) que compila y
publica automáticamente en cada `push` a `main`.

```bash
# Desde la carpeta control_web/
git init
git add .
git commit -m "Aplicación de control de catequesis"
git branch -M main
git remote add origin https://github.com/<tu-usuario>/<tu-repo>.git
git push -u origin main
```

Luego en GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
Al terminar el workflow, la app queda en `https://<tu-usuario>.github.io/<tu-repo>/`.

> `vite.config.js` usa `base: './'` (rutas relativas) y la app usa `HashRouter`, por lo que
> funciona en cualquier subruta de GitHub Pages sin errores 404 al recargar.
