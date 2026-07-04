import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // /myapp 配下で配信するため
  base: '/myapp/',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
    dedupe: ['react', 'react-dom'],
  },
  optimizeDeps: {
    include: ['lucide-react'],
  },
  server: {
    port: 3000,
    strictPort: true,
    proxy: {
      '/myapp/graphql': {
        target: 'http://localhost:12000',
        changeOrigin: true,
      },
      '/v1': {
        target: 'http://localhost:12000',
        changeOrigin: true,
      },
    },
  },
});
