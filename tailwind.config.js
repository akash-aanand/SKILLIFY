/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          900: '#0F4A28',
          700: '#166534',
          600: '#15803D',
          500: '#22A04B',
          200: '#BFE5C8',
          100: '#DFF3E3',
          50: '#F0FAF2',
        },
        sidebar: {
          bg: '#1B2B27',
        },
        ink: '#0F1A14',
        muted: '#5B6B63',
        border: '#E4EBE6',
        page: '#F7FAF8',
        status: {
          success: '#10B981', // green-500
          warning: '#F59E0B', // amber-500
          danger: '#EF4444',  // red-500
          info: '#3B82F6',    // blue-500
        }
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'sans-serif'],
      },
      borderRadius: {
        'xl': '0.75rem',
      }
    },
  },
  plugins: [],
}
