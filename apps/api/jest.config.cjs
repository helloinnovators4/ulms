module.exports = {
  rootDir: '.',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s
  testEnvironment: 'node',
};
: ['ts-jest', { tsconfig: 'tsconfig.json' }],
  },
  // Fastify's middie dependency imports path-to-regexp as ESM; transform that package for Jest's CJS runtime.
  transformIgnorePatterns: ['/node_modules/(?!.*path-to-regexp)'],
  testEnvironment: 'node',
};
