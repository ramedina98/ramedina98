import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    setupFiles: ['./test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['src/**/*.ts'],
      exclude: [
        'src/index.ts',
        'src/profile.config.ts',
        'src/Configuration.ts',
        'src/cards/Card.ts',
        'src/cards/CardData.ts',
        'src/core/ContributionDay.ts',
        'src/core/Streak.ts',
        'src/core/errors/index.ts',
        'src/core/services/ContributionsProvider.ts',
        'src/core/useCases/UseCases.ts',
        'src/errors/index.ts',
        'src/lib/fileWriter/FileWriter.ts',
        'src/lib/fileWriter/MemoryFileWriter.ts',
        'src/lib/fileWriter/errors/**',
        'src/services/contributions/MemoryContributionsProvider.ts',
        'src/services/contributions/errors/index.ts',
        'src/themes/Theme.ts',
        'src/useCases/errors/index.ts',
        'node_modules/**'
      ]
    }
  }
});
