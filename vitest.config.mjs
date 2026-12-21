import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'

// Unit tests for plain JS (services, utils): no Vue plugins needed.
// Each test file picks its own environment (node, or jsdom when it needs
// DOMParser or other browser globals) with a `// @vitest-environment` comment.
export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('src', import.meta.url)),
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.js'],
  },
})
