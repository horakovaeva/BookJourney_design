import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
base: '/BookJourney_design/'

export default defineConfig({
  base: './',
  plugins: [react()],
  css: {
    preprocessorOptions: {
      scss: {
        // Bootstrap 5.3 ještě používá @import a starší Sass funkce
        quietDeps: true,
        silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'if-function'],
      },
    },
  },
});
