import { defineConfig } from '@playwright/test';

// Accounts made by the tests go to their own database and API (port 4010). The one on port 4000 may hold real families.
const testApi = {
  DATABASE_URL: process.env.TEST_DATABASE_URL ?? 'postgresql://pelangi:pelangi-dev@localhost:5433/pelangi_test',
  JWT_SECRET: 'test-secret-test-secret-test-secret!', PORT: '4010', WEB_ORIGINS: 'http://localhost:3100', LOGIN_LIMIT: '100',
};

export default defineConfig({
  testDir: 'e2e',
  testIgnore: 'offline.spec.ts',
  timeout: 75_000,
  workers: 3,
  fullyParallel: true,
  reporter: 'list',
  outputDir: 'e2e/.results',
  use: { baseURL: 'http://localhost:3100', channel: 'chrome', actionTimeout: 15_000, contextOptions: { reducedMotion: 'reduce' }, launchOptions: { args: ['--use-angle=metal', '--enable-gpu', '--mute-audio'] } },
  webServer: [
    // Never reused: a game started by hand talks to the API on port 4000.
    { command: 'npm run dev', env: { NEXT_PUBLIC_API_URL: 'http://localhost:4010' }, url: 'http://localhost:3100' },
    { command: 'npm run db -w @pelangi/api && npm start -w @pelangi/api', env: testApi, url: 'http://localhost:4010/api/v1/health', timeout: 120_000 }, // needs: docker compose up -d
    // Served like the public site, with the same security headers. Its own port and folder, so it may run next to the public one.
    { command: 'npm run build && npx vite preview --config scripts/tunnel.vite.mjs --bypass-lock', env: { NEXT_PUBLIC_API_URL: 'http://localhost:3101', OUT_DIR: 'out', WEB_PORT: '3101', API_URL: 'http://127.0.0.1:4010' }, url: 'http://localhost:3101', timeout: 180_000 },
  ],
  projects: [
    { name: 'offline', testIgnore: [], testMatch: 'offline.spec.ts', use: { baseURL: 'http://localhost:3101', viewport: { width: 844, height: 390 } } }, // the production build
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true } },
    { name: 'phone-landscape', use: { viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true } },
  ],
});
