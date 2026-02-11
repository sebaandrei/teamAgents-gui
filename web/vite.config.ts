import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@shared/types/events': path.resolve(__dirname, '../shared/types/events.ts'),
      '@shared/types/entities': path.resolve(__dirname, '../shared/types/entities.ts'),
      '@shared/types/api': path.resolve(__dirname, '../shared/types/api.ts'),
      '@shared/types': path.resolve(__dirname, '../shared/types'),
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/events': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
