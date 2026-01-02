// jest.config.cjs
module.exports = {
  maxWorkers: "50%",
  testTimeout: 10000,
  setupFilesAfterEnv: ["<rootDir>/src/test/setup.cjs"],
  testMatch: ["<rootDir>/src/**/*.test.cjs"],
};
