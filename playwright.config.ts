import { defineConfig } from '@playwright/test'

const port = Number(process.env.E2E_PORT || 3100)

export default defineConfig({
  testDir: './e2e',
  outputDir: './test-results',
  use: { baseURL: 'http://localhost:' + port },
  webServer: {
    command: 'pnpm start -p ' + port,
    url: 'http://localhost:' + port,
    reuseExistingServer: true,
    timeout: 120_000,
  },
})
