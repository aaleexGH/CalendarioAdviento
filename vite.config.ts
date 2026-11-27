import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Base relativa './' para compatibilidad directa tanto en Cloudflare Pages (raíz '/')
// como en GitHub Pages ('/CalendarioAdviento/') sin rutas rotas.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
});
