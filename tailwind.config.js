/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: '#1f2328',
        canvas: '#f5f7fa',
        sand: '#e6ebf1',
        accent: '#355a7a',
        accentDark: '#27425a',
      },
      boxShadow: {
        soft: '0 18px 40px -28px rgba(15, 23, 42, 0.35)',
        glow: '0 20px 45px -30px rgba(53, 90, 122, 0.4)',
      },
    },
  },
  plugins: [],
}

