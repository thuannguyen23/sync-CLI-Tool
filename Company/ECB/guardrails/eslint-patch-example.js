// Wire Clean Architecture layer boundaries into functions/.eslintrc.js:
// Add `overrides: require("../.agents/eslint-architecture.cjs")(__dirname)` (or spread into existing overrides).

const path = require("path");
const ecbArchitectureOverrides = require(
  path.resolve(__dirname, "../.agents/eslint-architecture.cjs")
)(__dirname);

module.exports = {
  // ...existing functions/.eslintrc.js config...
  overrides: [
    // ...any existing overrides...,
    ...ecbArchitectureOverrides,
  ],
};
