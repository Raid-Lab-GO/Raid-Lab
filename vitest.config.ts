import { defineConfig } from 'vitest/config';

// Kept apart from vite.config.ts so the AI Studio build config stays untouched.
export default defineConfig({
  test: {
    exclude: ['e2e/**', 'node_modules/**'],
    coverage: {
      provider: 'v8',
      // Business logic only: the engine and the saved-settings code. UI
      // components are checked by type-checking and by hand for now.
      include: ['src/engine/**/*.ts', 'src/state/**/*.ts'],
      exclude: ['**/*.test.ts', '**/testFixtures.ts', '**/testFakes.ts'],
      reporter: ['text', 'text-summary'],
      thresholds: { statements: 95, lines: 95, functions: 95, branches: 85 },
    },
  },
});
