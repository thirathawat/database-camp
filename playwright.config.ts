import { defineConfig, devices } from '@playwright/test';
import { SERVER_ENVIRONMENT, SITE_URL } from './e2e/environment';

const CONTENT_SPECS = '**/*.content.spec.ts';

// These need DevTools commands that enlarge the text, or arrow keys on a closed
// list, which only Chromium has.
const CHROMIUM_SPECS = [
  '**/keyboard.spec.ts',
  '**/layout.spec.ts',
  '**/narrow-screen.spec.ts',
];

// Safari does not Tab to every control.
const TAB_SPECS = ['**/forced-colors.spec.ts', '**/navigation-focus.spec.ts'];

export default defineConfig({
  testDir: 'e2e/specs',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL: SITE_URL,
    trace: 'retain-on-failure',
  },
  projects: [
    // The teardown runs once these three are done, also when a spec fails. The
    // specs that publish content change what every learner sees, so they wait.
    {
      name: 'phone',
      use: devices['Pixel 7'],
      testIgnore: CONTENT_SPECS,
      teardown: 'content',
    },
    {
      name: 'safari',
      use: devices['iPhone 15'],
      testIgnore: [CONTENT_SPECS, ...CHROMIUM_SPECS, ...TAB_SPECS],
      teardown: 'content',
    },
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        viewport: devices['Pixel 7'].viewport,
        // Whether it Tabs to links depends on the system otherwise.
        launchOptions: {
          firefoxUserPrefs: { 'accessibility.tabfocus': 7 },
        },
      },
      testIgnore: [CONTENT_SPECS, ...CHROMIUM_SPECS],
      teardown: 'content',
    },
    {
      name: 'content',
      use: devices['Pixel 7'],
      testMatch: CONTENT_SPECS,
    },
  ],
  webServer: {
    command:
      'go run ./e2e/dropdatabase && go build -o bin/databasecamp ./cmd/databasecamp && ./bin/databasecamp seed && ./bin/databasecamp',
    env: SERVER_ENVIRONMENT,
    url: `${SITE_URL}/healthz`,
    reuseExistingServer: false,
  },
});
