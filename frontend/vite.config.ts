import { defineConfig } from 'vite'
import { configDefaults } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(dirname, './src'),
    },
  },
  server: {
    // Fixed, not "whatever's free" - CORS_ALLOWED_ORIGINS on the backend is
    // an explicit allow-list keyed to this exact port. A silent bump to
    // 5174 on conflict would fail CORS with a confusing browser-only error.
    port: 5173,
    strictPort: true,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: true,
    // Vitest's default include glob (**/*.{test,spec}.*) otherwise also
    // picks up e2e/*.spec.ts - those are Playwright tests (import test
    // from '@playwright/test', run against a real browser), not Vitest
    // ones, and the two test runners' globals collide when both try to
    // claim the same file.
    exclude: [...configDefaults.exclude, 'e2e/**'],
  },
})
