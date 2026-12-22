import type { Config } from "jest"
import nextJest from "next/jest.js"

const createJestConfig = nextJest({ dir: "./" })

const config: Config = {
  testPathIgnorePatterns: ["/node_modules/", "/tests/e2e/", "/docs/design-handoff/"],
  // Copies of the site made by scripts/serve-with-notes.mjs.
  modulePathIgnorePatterns: ["<rootDir>/test-results/"],
  // marked is an ES module, which Jest doesn't load: use the CommonJS copy in the same package.
  moduleNameMapper: { "^marked$": "<rootDir>/node_modules/marked/lib/marked.umd.js" },
  coverageProvider: "v8",
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
}

export default createJestConfig(config)
