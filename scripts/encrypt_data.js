// Cifra los JSON de datos con AES-GCM (clave derivada con PBKDF2).
// Uso: node scripts/encrypt_data.js <contraseña>
//      node scripts/encrypt_data.js  (lee de CATEQUESIS_CLAVE env)

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

// En Node.js 19+ globalThis.crypto está disponible sin imports adicionales.
const { subtle } = globalThis.crypto
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

async function cifrar(plaintext, password) {
  const enc = new TextEncoder()
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16))
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12))

  const keyMaterial = await subtle.importKey(
    'raw', enc.encode(password), 'PBKDF2', false, ['deriveKey'],
  )
  const key = await subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false, ['encrypt'],
  )

  const ciphertext = await subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(plaintext))
  const b64 = (buf) => Buffer.from(buf).toString('base64')
  return { salt: b64(salt), iv: b64(iv), datos: b64(ciphertext) }
}

async function main() {
  const password = process.argv[2] || process.env.CATEQUESIS_CLAVE
  if (!password) {
    console.error('Uso: node scripts/encrypt_data.js <contraseña>')
    console.error('  o: set CATEQUESIS_CLAVE=<contraseña> && npm run encrypt')
    process.exit(1)
  }

  const archivos = [
    ['src/data/catequesis_data.json', 'public/data/catequesis_data.enc.json'],
    ['src/data/reposicion_data.json', 'public/data/reposicion_data.enc.json'],
  ]

  const outDir = join(ROOT, 'public', 'data')
  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true })

  for (const [src, out] of archivos) {
    const srcPath = join(ROOT, src)
    const outPath = join(ROOT, out)
    if (!existsSync(srcPath)) {
      console.warn(`Omitiendo (no encontrado): ${src}`)
      continue
    }
    const cifrado = await cifrar(readFileSync(srcPath, 'utf-8'), password)
    writeFileSync(outPath, JSON.stringify(cifrado))
    console.log(`Cifrado: ${out}`)
  }
  console.log('\nListo. Ahora: npm run build  (o git add public/data && git push)')
}

main()
