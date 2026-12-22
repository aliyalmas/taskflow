/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FAF6F0',
        card: '#FFFFFF',
        sidebar: '#3D4535',
        sage: {
          DEFAULT: '#6B7F5E',
          hover: '#5A6C4F',
        },
        terracotta: '#B86F52',
        ink: '#2E2620',
        muted: '#6E625A',
        border: '#E6DCCF',
        status: {
          todo: '#E8DFD3',
          progress: '#F2D9A6',
          done: '#D9E0CF',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        card: '12px',
      },
      boxShadow: {
        card: '0 2px 10px -2px rgba(46, 38, 32, 0.06), 0 1px 3px rgba(46, 38, 32, 0.04)',
      },
    },
  },
  plugins: [],
};
