import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    globalSetup: './tests/globalSetup.js',
    setupFiles: './tests/setupTests.js',
    testTimeout: 30000,
    // One MongoDB node serves every file, so run them one at a time.
    fileParallelism: false,
  },
});
