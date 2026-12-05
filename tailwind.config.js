/** EchoDeck JP — Tailwind 설정 (index.html 의 클래스를 스캔해 assets/app.css 를 만듭니다) */
module.exports = {
  content: ['./index.html'],
  darkMode: 'class',
  theme: {
    screens: { xs: '360px', sm: '640px', md: '768px', lg: '1024px', xl: '1280px', '2xl': '1536px' },
    extend: {
      fontFamily: {
        sans: ['Inter', 'EchoDeck CJK', '-apple-system', 'BlinkMacSystemFont', 'Apple SD Gothic Neo', 'Malgun Gothic', 'sans-serif'],
        jp: ['EchoDeck CJK', 'Hiragino Sans', 'Yu Gothic', 'Meiryo', 'sans-serif'],
      },
      colors: {
        indigojp: {
          50: '#eef2ff',
          100: '#e0e7ff',
          500: '#4f46e5',
          600: '#3730a3',
          700: '#312e81',
          900: '#1e1b4b',
        },
        sakura: {
          500: '#e11d48',
          600: '#be123c',
        },
      },
    },
  },
};
