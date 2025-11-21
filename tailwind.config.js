/** @type {import('tailwindcss').Config} */
    export default {
      content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
      ],
      darkMode: 'class', // <--- THIS IS THE MISSING MAGIC LINE
      theme: {
        extend: {},
      },
      plugins: [],
    }