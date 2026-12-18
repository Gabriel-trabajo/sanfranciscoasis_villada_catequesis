/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Paleta Franciscana (negros y cafés de hábito)
        carbon: '#12100E',
        habito: '#1A1614',
        espresso: '#231A15',
        cafe: {
          DEFAULT: '#4A3525',
          claro: '#6B4C35',
          madera: '#8C6A4A',
        },
        pergamino: '#F7F3EB',
        crema: '#EFE7D8',
        arena: '#DFD3C3',
        // Acentos semánticos
        oliva: '#3B5E3A',
        ocre: '#B8860B',
        terracota: '#8B2626',
      },
      fontFamily: {
        sans: ['Inter', '"Source Sans 3"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        suave: '0 1px 3px rgba(26,22,20,0.12), 0 1px 2px rgba(26,22,20,0.08)',
      },
    },
  },
  plugins: [],
}
