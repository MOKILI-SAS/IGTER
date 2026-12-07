import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: 'mysql://igter:igter@localhost:3306/igter_test',
      SESSION_SECRET: 'test-only-session-secret-minimum-32-characters-long',
    },
  },
});
