import type { Config } from "tailwindcss";

export default {
	// Modifier darkMode de "class" à ["class", "[data-theme='dark']"]
	// Cela permet de conserver le mode sombre comme option, mais le mode clair sera le mode par défaut
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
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
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				projang: {
					50: '#f0f7ff',
					100: '#e0efff',
					200: '#bae0ff',
					300: '#7bcaff',
					400: '#38acff',
					500: '#127dff',
					600: '#1061ff',
					700: '#0048df',
					800: '#0039b2',
					900: '#00348e',
					950: '#001e53',
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				},
				// Couleurs pastel pour les matières et cartes
				pastel: {
					green: '#F2FCE2',
					yellow: '#FEF7CD',
					orange: '#FEC6A1',
					purple: '#E5DEFF',
					pink: '#FFDEE2',
					peach: '#FDE1D3',
					blue: '#D3E4FD',
					gray: '#F1F0FB',
					// Versions sombres pour le thème dark
					darkGreen: '#193324',
					darkYellow: '#333124',
					darkOrange: '#332819',
					darkPurple: '#221A33',
					darkPink: '#331A1F',
					darkPeach: '#332219',
					darkBlue: '#162930',
					darkGray: '#222133',
				}
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				'accordion-down': {
					from: {
						height: '0'
					},
					to: {
						height: 'var(--radix-accordion-content-height)'
					}
				},
				'accordion-up': {
					from: {
						height: 'var(--radix-accordion-content-height)'
					},
					to: {
						height: '0'
					}
				},
				'fade-in': {
					'0%': { opacity: '0' },
					'100%': { opacity: '1' }
				},
				'slide-in': {
					'0%': { transform: 'translateY(10px)', opacity: '0' },
					'100%': { transform: 'translateY(0)', opacity: '1' }
				},
				'pulse-soft': {
					'0%, 100%': { opacity: '1' },
					'50%': { opacity: '0.8' }
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'fade-in': 'fade-in 0.3s ease-out',
				'slide-in': 'slide-in 0.4s ease-out',
				'pulse-soft': 'pulse-soft 3s ease-in-out infinite'
			},
			backgroundImage: {
				'gradient-pastel': 'linear-gradient(to bottom right, #F0F7FF, #E2D1C3)',
				'gradient-warm': 'linear-gradient(90deg, #FEC6A1 0%, #FFDEE2 100%)',
				'gradient-cool': 'linear-gradient(90deg, #D3E4FD 0%, #E5DEFF 100%)',
				'gradient-card': 'linear-gradient(180deg, white 0%, rgba(240, 240, 245, 0.5) 100%)',
			}
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
