/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: '1rem',
      screens: {
        '2xl': '1280px',
      },
    },
    extend: {
      fontFamily: {
        sans: ['Roboto', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        telugu: ['"Noto Sans Telugu"', 'Mandali', 'sans-serif'],
        mandali: ['Mandali', '"Noto Sans Telugu"', 'sans-serif'],
        roboto: ['Roboto', 'sans-serif'],
      },
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        btvred: {
          DEFAULT: '#E31B23',
          hover: '#C5131B',
          dark: '#7C0A20',
          500: '#E31B23',
          600: '#C5131B',
          700: '#991B1B',
        },
        btvblue: {
          DEFAULT: '#2563EB',
          dark: '#0B1FD8',
          light: '#60A5FA',
        },
        btvgold: {
          DEFAULT: '#F3C74A',
          dark: '#B45309',
        },
        navy: {
          950: '#040817',
          900: '#070D24',
          850: '#0B1230',
          800: '#0F1D4A',
          700: '#142566',
        },
        primary: {
          DEFAULT: '#E31B23',
          foreground: '#FFFFFF',
          50: '#fef2f2',
          100: '#fee2e2',
          500: '#E31B23',
          600: '#C5131B',
          700: '#991B1B',
          800: '#7F1D1D',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: '#EF4444',
          foreground: '#FFFFFF',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [],
};
