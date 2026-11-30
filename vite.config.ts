import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' lets the same build work on GitHub Pages (served from /TNP/) and locally.
export default defineConfig({
  base: './',
  plugins: [react()],
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
} as never)
