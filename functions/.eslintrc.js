module.exports = {
  root: true,
  env: {
    es6: true,
    node: true,
    browser: true, // include if frontend code is also linted
  },
  parser: "@typescript-eslint/parser",
  parserOptions: {
    project: ["tsconfig.json", "tsconfig.dev.json"], // adjust paths if needed
    tsconfigRootDir: __dirname,
    sourceType: "module",
  },
  plugins: ["@typescript-eslint", "import"],
  extends: [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:import/errors",
    "plugin:import/warnings",
    "plugin:import/typescript",
    "google", // optional, keeps Google JS style rules
    "prettier", // ensures ESLint + Prettier don't conflict
  ],
  ignorePatterns: [
    "/lib/**/*",       // ignore built files
    "/generated/**/*", // ignore generated files
    "node_modules/",
  ],
  rules: {
    // Style rules
    "quotes": ["error", "double","single"],          // enforce double quotes
    "linebreak-style": ["error", "windows"],// CRLF on Windows
    "object-curly-spacing": ["error", "never"], // no spaces inside {}
    "indent": ["error", 2],                 // 2-space indentation

    // Import rules
    "import/no-unresolved": "off",          // sometimes TypeScript paths can trigger false positives

    // Optional TypeScript rules you can enable later
    "@typescript-eslint/no-unused-vars": ["warn", { "argsIgnorePattern": "^_" }],
    "@typescript-eslint/explicit-function-return-type": "off",
    "@typescript-eslint/explicit-module-boundary-types": "off"
  },
  settings: {
    "import/resolver": {
      typescript: {}, // allows eslint-import-plugin to resolve TS paths
    },
  },
};
