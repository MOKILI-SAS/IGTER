/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        igter: {
          blue: '#0b76e5',
          'dark-blue': '#001838',
          navy: '#002250',
          gold: '#f5e025',
          'dark-gold': '#c9b500',
          red: '#ec1e0a',
          green: '#009A3D',
          yellow: '#f5e025',
          'light-blue': '#EAF3FD',
          cream: '#F8FAFC',
        },
        rdc: {
          blue: '#0b76e5',
          red: '#ec1e0a',
          yellow: '#f5e025',
        },
      },
      fontFamily: {
        sans: ['"Open Sans"', 'system-ui', 'sans-serif'],
        heading: ['"Poppins"', '"Open Sans"', 'system-ui', 'sans-serif'],
        serif: ['Georgia', 'serif'],
      },
      backgroundImage: {
        'hero-pattern': "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-in-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      boxShadow: {
        card: '0 4px 20px rgba(0, 34, 80, 0.08)',
        'card-hover': '0 8px 30px rgba(0, 34, 80, 0.16)',
        gold: '0 4px 15px rgba(245, 224, 37, 0.25)',
      },
    },
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: [
      {
        igter: {
          primary: "#0b76e5",
          "primary-content": "#ffffff",
          secondary: "#f5e025",
          "secondary-content": "#002250",
          accent: "#ec1e0a",
          "accent-content": "#ffffff",
          neutral: "#002250",
          "neutral-content": "#ffffff",
          "base-100": "#ffffff",
          "base-200": "#f8fafc",
          "base-300": "#e2e8f0",
          "base-content": "#0f172a",
          info: "#0b76e5",
          success: "#009A3D",
          warning: "#f5e025",
          error: "#ec1e0a",
        },
      },
    ],
    base: true,
    styled: true,
    utils: true,
    logs: false,
  },
};
