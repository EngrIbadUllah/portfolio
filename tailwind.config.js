/** @type {import('tailwindcss').Config} */
module.exports = {
	content: [
		"./app/**/*.{js,ts,jsx,tsx,mdx}",
		"./pages/**/*.{js,ts,jsx,tsx,mdx}",
		"./components/**/*.{js,ts,jsx,tsx,mdx}",
		"./src/**/*.{js,ts,jsx,tsx,mdx}",
	],
	theme: {
		extend: {
			fontFamily: {
				sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
				heading: ['var(--font-space-grotesk)', '"Space Grotesk"', 'Inter', 'sans-serif'],
				mono: ['var(--font-jetbrains-mono)', '"JetBrains Mono"', 'monospace'],
			},
			colors: {
				cobalt: {
					DEFAULT: '#4263EB',
					50:  '#edf2ff',
					100: '#dbe4ff',
					200: '#bac8ff',
					300: '#91a7ff',
					400: '#748ffc',
					500: '#4263EB',
					600: '#3b5bdb',
					700: '#364fc7',
					800: '#2b3a8c',
					900: '#1c2559',
					glow: 'rgba(66, 99, 235, 0.15)',
				},
				obsidian: {
					DEFAULT:  '#0b0c0e',
					950:      '#050608',
					900:      '#0b0c0e',
					800:      '#121316',
					700:      '#18191e',
					600:      '#23252d',
					500:      '#32353f',
					border:   'rgba(255, 255, 255, 0.08)',
					card:     '#121316',
					elevated: '#18191e',
				},
				platinum: {
					DEFAULT: '#ffffff',
					50:      '#fafbfc',
					100:     '#f8f9fa',
					200:     '#f1f3f5',
					300:     '#e9ecef',
					400:     '#dee2e6',
					border:  'rgba(0, 0, 0, 0.08)',
				},
				graphite: {
					DEFAULT: '#212529',
					light:   '#343a40',
					muted:   '#495057',
					subtle:  '#6c757d',
					dark:    '#1a1d20',
				},
				// Legacy brand tokens mapped to cobalt for compatibility
				brand: {
					50:  '#edf2ff',
					100: '#dbe4ff',
					200: '#bac8ff',
					300: '#91a7ff',
					400: '#748ffc',
					500: '#4263EB',
					600: '#3b5bdb',
					700: '#364fc7',
					800: '#2b3a8c',
					900: '#1c2559',
				},
				// Matte & navy surfaces mapped to obsidian
				matte: {
					DEFAULT:  '#0b0c0e',
					surface:  '#121316',
					card:     '#18191e',
					elevated: '#23252d',
					border:   'rgba(255, 255, 255, 0.08)',
				},
				navy: {
					DEFAULT:  '#0b0c0e',
					light:    '#121316',
					surface:  '#121316',
					card:     '#18191e',
					elevated: '#23252d',
				},
			},
			spacing: {
				'section': '8rem',
				'section-sm': '5rem',
			},
			borderRadius: {
				'xl': '0.75rem',
				'2xl': '1rem',
				'3xl': '1.5rem',
				'4xl': '2rem',
			},
			animation: {
				'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
				'float': 'float 6s ease-in-out infinite',
			},
			keyframes: {
				float: {
					'0%, 100%': { transform: 'translateY(0)' },
					'50%':      { transform: 'translateY(-6px)' },
				},
			},
			backgroundImage: {
				'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
			},
		},
	},
	plugins: [
		require('tailwind-scrollbar')({ nocompatible: true }),
	],
}
