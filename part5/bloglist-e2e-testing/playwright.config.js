import { defineConfig } from '@playwright/test'

const workspaceRoot = new URL('../..', import.meta.url).pathname

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:5173',
    trace: 'on-first-retry',
  },
  webServer: [
    {
      command: 'npm start',
      cwd: `${workspaceRoot}/part4/bloglist`,
      env: {
        ...process.env,
        NODE_ENV: 'test',
        PORT: '3003',
      },
      url: 'http://127.0.0.1:3003/api/blogs',
      reuseExistingServer: false,
      timeout: 30_000,
    },
    {
      command: 'npm run dev -- --host 127.0.0.1',
      cwd: `${workspaceRoot}/part5/bloglist-frontend`,
      url: 'http://127.0.0.1:5173',
      reuseExistingServer: false,
      timeout: 30_000,
    },
  ],
})
