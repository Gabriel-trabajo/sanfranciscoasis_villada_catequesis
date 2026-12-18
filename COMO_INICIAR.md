# Cómo iniciar la app de Control de Catequesis

Guía rápida para usar la aplicación **localmente** (sin internet). Paz y bien.

---

## 1. Iniciar la aplicación

Abre una terminal (PowerShell) en esta carpeta y ejecuta:

```powershell
npm run serve
```

Deja esa ventana abierta: mientras siga abierta, la app está encendida.
Para apagarla, cierra la ventana o presiona `Ctrl + C`.

---

## 2. Abrir la app

**En esta computadora:**

- http://localhost:4173/

**Desde el celular o tablet (conectados al mismo WiFi):**

- http://192.168.5.221:4173/
- (alternativa, si la anterior no abre) http://192.168.148.63:4173/

> La terminal también muestra la dirección **Network:** al iniciar; usa esa.
> Si las IP cambiaron, averígualas con: `ipconfig` (busca "Dirección IPv4").
> La **primera vez** que entres desde el celular, Windows puede pedir permiso
> del Firewall: elige **Permitir acceso** en redes privadas.

---

## 3. Entrar

- **Usuario:** `Admin`
- **Contraseña:** `paxetbonum`

---

## 4. Sin internet

La app funciona **100% sin conexión**: datos, tipografía, logo y todo lo demás
están incluidos en tu equipo. Solo se necesita que la PC y el celular estén en
el mismo WiFi (ese WiFi no requiere tener internet).

---

## 5. Respaldar y mover datos entre dispositivos

Los cambios (asistencias, Divino Niño, edición de alumnos) se guardan en el
navegador de **cada dispositivo por separado**. Para moverlos:

1. En el dispositivo con los datos: menú **Respaldo → Exportar respaldo (.json)**.
2. En el otro dispositivo: **Respaldo → Importar respaldo** y elige ese archivo.

> **Restaurar datos base:** en **Respaldo → Restaurar desde Excel iniciales**
> vuelves a los datos originales (se descartan los cambios hechos en la app).

---

## 6. (Opcional) Regenerar los datos desde los Excel

Si actualizas los archivos de `Archivos_excel/` y quieres recargarlos:

```powershell
npm run ingest   # relee los Excel y regenera los datos
npm run build    # recompila la app
npm run serve    # inicia de nuevo
```

---

## Resumen de 3 pasos

1. `npm run serve`
2. Abrir http://localhost:4173/ (o la IP de red en el celular)
3. Entrar con `Admin` / `paxetbonum`
