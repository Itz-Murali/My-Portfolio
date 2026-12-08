import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  content: ['./src/**/*.{html,svelte,ts}'],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        surface: 'hsl(var(--surface) / <alpha-value>)',
        edge: 'hsl(var(--edge) / <alpha-value>)',
        tint: 'hsl(var(--tint) / <alpha-value>)',
        'tint-strong': 'hsl(var(--tint-strong) / <alpha-value>)',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))'
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))'
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))'
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))'
        },
        coral: 'hsl(var(--coral))',
        lavender: 'hsl(var(--lavender))',
        mint: 'hsl(var(--mint))',
        sky: 'hsl(var(--sky))',
        peach: 'hsl(var(--peach))',
        rose: 'hsl(var(--rose))'
      },
      fontFamily: {
        display: ['Cinzel', 'serif'],
        name: ['Lugrasimo', 'cursive'],
        body: ['Nunito', 'sans-serif'],
        code: ['Fira Code', 'monospace'],
        script: ['Satisfy', 'cursive'],
        elegant: ['Lora', 'serif']
      },
      borderRadius: {
        lg: 'var(--radius)'
      }
    }
  }
} satisfies Config;
