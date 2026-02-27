export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}'
  ],
  theme: {
    extend: {
      colors: {
        curio: {
          900: '#0a0f1f',
          800: '#10182b',
          700: '#18233f',
          600: '#223053',
          500: '#2d3e69'
        }
      },
      fontFamily: {
        display: ['Space Grotesk', 'ui-sans-serif', 'system-ui'],
        body: ['Manrope', 'ui-sans-serif', 'system-ui']
      },
      boxShadow: {
        glow: '0 0 35px rgba(93, 196, 255, 0.35)'
      },
      backdropBlur: {
        glass: '18px'
      }
    }
  },
  plugins: []
};
