import { defineConfig } from '@playwright/test';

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
    { command: 'npm run dev', url: 'http://localhost:3100', reuseExistingServer: true },
    { command: 'npm run dev -w @pelangi/api', env: { LOGIN_LIMIT: '100' }, url: 'http://localhost:4000/api/v1/health', reuseExistingServer: true }, // needs: docker compose up -d && npm run db
    { command: 'npm run build && npx vite preview --outDir apps/web/out --port 3101 --strictPort', env: { NEXT_PUBLIC_API_URL: 'http://localhost:4000' }, url: 'http://localhost:3101', reuseExistingServer: true, timeout: 180_000 },
  ],
  projects: [
    { name: 'offline', testIgnore: [], testMatch: 'offline.spec.ts', use: { baseURL: 'http://localhost:3101', viewport: { width: 844, height: 390 } } }, // the production build
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true } },
    { name: 'phone-landscape', use: { viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true } },
  ],
});
