import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    exclude: ['e2e/**', '**/node_modules/**', '**/dist/**'],
    coverage: {
      provider: 'v8',
      // Business logic only: the engine and the saved-settings code.
      include: ['packages/engine/src/**/*.ts', 'apps/web/src/state/**/*.ts'],
      exclude: ['**/*.test.ts', '**/testFixtures.ts', '**/testFakes.ts'],
      reporter: ['text', 'text-summary'],
      thresholds: { statements: 95, lines: 95, functions: 95, branches: 85 },
    },
  },
});
