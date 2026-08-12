export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#ea580c',
          600: '#c2410c',
          700: '#9a3412',
          800: '#7c2d12',
          900: '#431407'
        },
        accent: {
          50: '#eff6ff',
          100: '#dbeafe',
          500: '#2563eb',
          600: '#1d4ed8',
          700: '#1e40af'
        },
        ink: {
          DEFAULT: '#0f172a',
          soft: '#334155',
          mute: '#64748b'
        },
        success: {
          50: '#f0fdf4',
          500: '#10b981',
          600: '#059669'
        },
        warning: {
          50: '#fffbeb',
          500: '#f59e0b'
        },
        danger: {
          50: '#fef2f2',
          500: '#ef4444',
          600: '#dc2626'
        }
      },
      fontFamily: {
        display: ['"Playfair Display SC"', 'serif'],
        sans: ['Karla', 'sans-serif']
      },
      borderRadius: {
        xl2: '22px',
        xl3: '32px'
      },
      boxShadow: {
        float: '0 20px 60px rgba(15, 23, 42, 0.12)',
        warm: '0 18px 40px rgba(234, 88, 12, 0.24)',
        card: '0 12px 32px rgba(15, 23, 42, 0.08)',
        panel: '0 24px 70px rgba(15, 23, 42, 0.14)'
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #ea580c 0%, #f97316 55%, #2563eb 100%)'
      }
    }
  },
  plugins: []
};
