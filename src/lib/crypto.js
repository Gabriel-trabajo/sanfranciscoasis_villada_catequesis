// Descifra un archivo .enc.json usando Web Crypto API nativa del navegador.
// Lanza un error si la contraseña es incorrecta o el archivo no existe.

async function derivarClave(password, saltBytes) {
  const enc = new TextEncoder()
  const keyMaterial = await crypto.subtle.importKey(
    'raw', enc.encode(password), 'PBKDF2', false, ['deriveKey'],
  )
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: saltBytes, iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false, ['decrypt'],
  )
}

export async function descifrarArchivo(url, password) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`No se pudo obtener ${url} (${res.status})`)
  const { salt, iv, datos } = await res.json()

  const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
  const key = await derivarClave(password, fromB64(salt))

  const plaintext = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: fromB64(iv) },
    key,
    fromB64(datos),
  )
  return JSON.parse(new TextDecoder().decode(plaintext))
}
