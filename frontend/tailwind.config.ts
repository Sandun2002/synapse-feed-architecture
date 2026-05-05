// FILE: frontend/tailwind.config.ts
// (This is the full code for this file)

import type { Config } from "tailwindcss";
import { fontFamily } from "tailwindcss/defaultTheme";
// 1. Import the typography plugin at the top
import typography from "@tailwindcss/typography";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: ["class", "class"],
  theme: {
  	extend: {
  		fontFamily: {
  			sans: [
  				'var(--font-lexend)',
                    ...fontFamily.sans
                ]
  		},
  		colors: {
  			background: {
  				primary: 'rgb(var(--color-bg-primary) / <alpha-value>)',
  				secondary: 'rgb(var(--color-bg-secondary) / <alpha-value>)'
  			},
  			text: {
  				primary: 'rgb(var(--color-text-primary) / <alpha-value>)',
  				secondary: 'rgb(var(--color-text-secondary) / <alpha-value>)',
  				accent: 'rgb(var(--color-text-accent) / <alpha-value>)'
  			},
  			border: 'hsl(var(--border))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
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
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			}
  		},
  		backdropBlur: {
  			xs: '2px'
  		},
  		keyframes: {
  			'float-in': {
  				'0%': {
  					opacity: '0',
  					transform: 'translateY(10px)'
  				},
  				'100%': {
  					opacity: '1',
  					transform: 'translateY(0px)'
  				}
  			}
  		},
  		animation: {
  			'float-in': 'float-in 0.5s ease-out forwards'
  		},
  		backgroundImage: {
  			'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
  			'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))'
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		}
  	},
  	keyframes: {
  		'scroll-infinite': {
  			'0%': {
  				transform: 'translateX(0)'
  			},
  			'100%': {
  				transform: 'translateX(-50%)'
  			}
  		}
  	},
  	animation: {
  		'scroll-infinite': 'scroll-infinite 40s linear infinite'
  	}
  },
  // 2. Add the imported plugin here
  plugins: [
    typography, // Use the imported variable
      require("tailwindcss-animate")
],
};
export default config;