import { defineConfig } from 'vite'

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        // roboto: ['Roboto', 'sans-serif'],
         sans: ["DM Sans", "sans-serif"],
      },
    },
  },
  plugins: [],
};
