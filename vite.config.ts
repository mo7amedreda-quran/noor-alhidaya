import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command }) => ({
  // على GitHub Pages يخدم المشروع من /noor-alhidayah/، وفي التطوير من الجذر
  base: command === 'build' ? '/noor-alhidaya/' : '/',
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  build: {
    target: 'es2020',
    sourcemap: false,
    rollupOptions: {
      output: {
        // فصل مكتبات الأساس عن كود الموقع: تخزين أفضل وتحميل أول أسرع
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          icons: ['lucide-react'],
        },
      },
    },
  },
}))
