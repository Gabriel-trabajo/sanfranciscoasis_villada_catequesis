// Verificación de responsive móvil: abre cada ruta a 390x844, detecta scroll
// horizontal (overflow) y captura screenshots en scripts/_mobile/.
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { mkdirSync } from 'node:fs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const outDir = resolve(__dirname, '_mobile')
mkdirSync(outDir, { recursive: true })

const BASE = process.env.BASE || 'http://localhost:5173'
const rutas = [
  ['dashboard', '/#/'],
  ['divino-nino', '/#/divino-nino'],
  ['directorio', '/#/directorio'],
  ['asistencia', '/#/asistencia'],
  ['calendario', '/#/calendario'],
  ['respaldo', '/#/respaldo'],
]

const browser = await chromium.launch()
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
})
const page = await ctx.newPage()
const errores = []
page.on('console', (m) => { if (m.type() === 'error') errores.push(`[console] ${m.text()}`) })
page.on('pageerror', (e) => errores.push(`[pageerror] ${e.message}`))

let fallas = 0
for (const [nombre, ruta] of rutas) {
  await page.goto(BASE + ruta, { waitUntil: 'networkidle' })
  await page.waitForTimeout(400)
  const m = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
    bodyH: document.body.scrollHeight,
  }))
  const overflow = m.sw - m.cw
  const ok = overflow <= 1
  if (!ok) fallas++
  await page.screenshot({ path: resolve(outDir, `${nombre}.png`), fullPage: true })
  console.log(
    `${ok ? 'OK ' : 'XX '} ${nombre.padEnd(13)} scrollW=${m.sw} clientW=${m.cw} ` +
    `overflowX=${overflow}px altura=${m.bodyH}px`,
  )
}

// Prueba de interacción: abrir el menú lateral móvil (hamburguesa)
await page.goto(BASE + '/#/', { waitUntil: 'networkidle' })
const btnMenu = page.locator('header button[aria-label="Abrir menú"]')
if (await btnMenu.count()) {
  await btnMenu.click()
  await page.waitForTimeout(300)
  await page.screenshot({ path: resolve(outDir, 'menu-abierto.png') })
  console.log('OK  menu-movil    se abre el drawer lateral')
} else {
  console.log('XX  menu-movil    no se encontró el botón de menú')
  fallas++
}

console.log('\nErrores de consola/JS:', errores.length ? '\n - ' + errores.join('\n - ') : 'ninguno')
console.log(fallas === 0 ? '\nRESULTADO: sin overflow horizontal en ninguna ruta.' : `\nRESULTADO: ${fallas} ruta(s) con problema.`)

await browser.close()
process.exit(fallas === 0 && errores.length === 0 ? 0 : 1)
