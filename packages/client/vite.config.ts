import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    port: 8080,
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
  plugins: [react()],
  resolve: {
    alias: {
      '@domain': path.resolve(__dirname, './src/domain'),
      '@application': path.resolve(__dirname, './src/application'),
      '@infrastructure': path.resolve(__dirname, './src/infrastructure'),
      '@presentation': path.resolve(__dirname, './src/presentation'),
      '@i18n': path.resolve(__dirname, './src/i18n'),
      '@di': path.resolve(__dirname, './src/di'),
      '@seed': path.resolve(__dirname, './src/seed'),
    },
  },
})
