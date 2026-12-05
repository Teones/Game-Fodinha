import { defineConfig } from 'vitest/config'

// Estes testes precisam do emulador do Firestore: use "npm run test:regras".
export default defineConfig({
  test: {
    include: ['regras/**/*.test.ts'],
    // Os arquivos dividem o mesmo banco do emulador, então rodam um de cada vez.
    fileParallelism: false,
    testTimeout: 20_000,
  },
})
