import { defineConfig } from '@playwright/test';
import { timeouts } from './src/config/timeouts-config';
import { desktopBrowsers, mobileBrowsers } from './src/config/browser-config';
import { ConfigUtil } from './src/config/config';

/* Initialize configuration utility to load environment variables and other configurations before running the tests. This ensures that all necessary configurations are set up and available for the test execution. */
ConfigUtil.init();

/* Read the BROWSERS environment variable to determine which browsers to run tests on. The variable should contain a comma-separated list of browser names (e.g., "chromium,firefox"). If the variable is not set, it defaults to "chromium". The selected browsers are then used to filter the list of all available projects. */
const selectedBrowsers = ConfigUtil.getEnvVar('BROWSERS', 'chromium').split(',').map(b => b.trim().toLowerCase());

const timestamp = new Date().toISOString().replace(/[:.]/g, '-').replace('T', '_').split('Z')[0];

/* Define all projects for the supported browsers. Each project specifies the name of the browser and the corresponding configuration to use when running tests on that browser. */
const allProjects = [
  { name: 'chromium', use: desktopBrowsers.chromium },
  { name: 'chrome', use: desktopBrowsers.chrome },
  { name: 'edge', use: desktopBrowsers.edge },
  { name: 'firefox', use: desktopBrowsers.firefox },
  { name: 'webkit', use: desktopBrowsers.webkit },

  { name: 'android', use: mobileBrowsers.android },
  { name: 'iphone', use: mobileBrowsers.iphone },
  { name: 'ipad', use: mobileBrowsers.ipad },
];

/* Filter the projects based on the selected browsers from the environment variable. This allows running tests on specific browsers by setting the BROWSERS environment variable (e.g., BROWSERS=chrome,firefox). */
const projects = allProjects.filter(project =>
  selectedBrowsers.includes(project.name.toLowerCase())
);

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  testMatch: ['**/*.ts'],

  /* Run tests in files in parallel */
  fullyParallel: false,

  /* Fail the build on CI if you accidentally left test.only in the source code. */
  retries: process.env.CI ? 1 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : 1,
  /* Reporter to use on CI. See https://playwright.dev/docs/test-reporters */
  forbidOnly: !!process.env.CI,
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  timeout: timeouts.huge,
  /* Global setup file to perform any necessary setup before running the tests, such as environment variable initialization or test data preparation. */
  globalSetup: require.resolve('./src/config/global-config'),
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ['list'],
    [
      'html',
      {
        outputFolder: `report/playwright-report-${timestamp}`,
        open: 'never',
      },
    ],
    [
      'allure-playwright',
      {
        outputFolder: 'allure-results',
        open: false,
      },
    ],
    ['./src/config/custom-reporter.ts'],
  ],

  /* Configure projects for major browsers */
  projects,

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
