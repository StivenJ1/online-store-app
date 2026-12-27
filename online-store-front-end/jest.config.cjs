module.exports = {
    testEnvironment: 'jsdom',
    testEnvironmentOptions: { customExportConditions: [''] },
    transform: {
        '^.+\\.(ts|tsx)$': [
            '@swc/jest',
            {
                jsc: {
                    parser: { syntax: 'typescript', tsx: true },
                    transform: { react: { runtime: 'automatic' } },
                },
            },
        ],
    },
    moduleNameMapper: { '^.*/config/env$': '<rootDir>/test/env.mock.ts' },
    setupFilesAfterEnv: ['<rootDir>/test/setup.ts'],
    collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/main.tsx', '!src/config/env.ts'],
    coverageThreshold: {
        global: { statements: 80, branches: 80, functions: 80, lines: 80 },
    },
};