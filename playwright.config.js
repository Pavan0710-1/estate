import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir:'./e2e',
  fullyParallel:true,
  workers:2,
  retries:process.env.CI ? 1 : 0,
  reporter:process.env.GITHUB_ACTIONS ? [['list'],['github']] : 'list',
  use:{
    baseURL:'http://127.0.0.1:4173/estate/',
    reducedMotion:'reduce',
    launchOptions:process.env.ESTATE_CHROMIUM ? {executablePath:process.env.ESTATE_CHROMIUM} : {},
  },
  projects:[
    {name:'desktop',use:{...devices['Desktop Chrome']}},
    {name:'mobile',use:{...devices['Pixel 7']}},
  ],
  webServer:{
    command:'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort --bypass-lock',
    url:'http://127.0.0.1:4173/estate/',
    reuseExistingServer:!process.env.CI,
  },
});
