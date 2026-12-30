import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // Component tests only: the .test.ts files run under Node's own test runner.
  test: { environment: 'jsdom', include: ['tests/**/*.test.tsx'] },
})
