/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'chat-bg-light': '#ffffff',
        'chat-bg-dark': '#343541',
        'sidebar-light': '#f7f7f8',
        'sidebar-dark': '#202123',
        'user-msg-light': '#f7f7f8',
        'user-msg-dark': '#444654',
        'assistant-msg-light': '#ffffff',
        'assistant-msg-dark': '#343541',
      },
    },
  },
  plugins: [],
}
