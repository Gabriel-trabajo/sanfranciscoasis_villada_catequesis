import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' -> rutas relativas, compatibles con GitHub Pages en cualquier subruta.
// El enrutamiento usa HashRouter (ver src/main.jsx) para evitar errores 404 al recargar.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 1200,
  },
})
