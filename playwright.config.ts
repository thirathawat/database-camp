import { defineConfig, devices } from '@playwright/test';
import { SERVER_ENVIRONMENT, SITE_URL } from './e2e/environment';

export default defineConfig({
  testDir: 'e2e/specs',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  use: {
    ...devices['Pixel 7'],
    baseURL: SITE_URL,
    trace: 'retain-on-failure',
  },
  projects: [
    // A teardown runs after the project, also when one of its specs fails. The
    // specs that publish content change what every learner sees, so they wait.
    {
      name: 'phone',
      testIgnore: '**/*.content.spec.ts',
      teardown: 'content',
    },
    {
      name: 'content',
      testMatch: '**/*.content.spec.ts',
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
