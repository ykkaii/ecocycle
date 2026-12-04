/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Брендбук ЭкоЦикл
        pine: '#173F35',
        olive: '#788B4A',
        'olive-dark': '#5F7038',
        leaf: '#A9C66A',
        lime: '#EAF3D7',
        milk: '#F6F7F1',
        surface: '#FFFFFF',
        ink: '#1F302B',
        muted: '#65736C',
        teal: '#2D7775',
        line: '#DDE5D8',
        // алиасы для существующего кода
        cream: '#F6F7F1',
        dark: '#173F35',
        text: '#1F302B',
        sage: '#788B4A',
        'sage-dark': '#5F7038',
        'sage-light': '#EAF3D7',
      },
      fontFamily: {
        sans: ['Manrope', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Manrope', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'card': '16px',
        'btn': '10px',
        'pill': '999px',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(23, 63, 53, 0.04)',
        hover: '0 2px 8px rgba(23, 63, 53, 0.06)',
        elevated: '0 4px 16px rgba(23, 63, 53, 0.08)',
      },
      letterSpacing: {
        tightest: '-0.02em',
      },
    },
  },
  plugins: [],
}
