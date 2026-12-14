/**
 * @file
 * npm run lint: ESLint over our code, with a narrow set of rules: its own
 * recommended ones (a key twice in an object, code after a return, a
 * condition that's always the same, a name declared and never used), less
 * the ones that don't fit how this code is written. Prettier lays the code
 * out, and npm run check knows which names are there (scripts/check.js);
 * this is for the slips neither of them looks for.
 */
const js = require("@eslint/js");

module.exports = [
  {
    // (Others' code as it came, Firefox's preference file, which isn't
    // JavaScript, Firefox itself, the documentation site, and what's built.)
    ignores: [
      "**/vendor/**",
      "mosaic/branding/pref/**",
      "src/**",
      "docs/**",
      "dist/**",
      "artifacts/**",
      "profile*/**",
      "**/node_modules/**",
    ],
  },
  js.configs.recommended,
  {
    rules: {
      // npm run check's, which knows what a view's scripts share at their
      // top and what Firefox gives a module; ESLint, a file at a time, can't.
      "no-undef": "off",
      "no-global-assign": "off",
      "no-redeclare": ["error", { builtinGlobals: false }],
      // An empty catch is said in a comment where it matters: nothing to do
      // about what failed there.
      "no-empty": ["error", { allowEmptyCatch: true }],
      // What's declared inside a function and never used. Not a file's
      // top-level names (a view's scripts use one another's), a parameter
      // (named for what the caller gives, used or not), nor what's left out
      // of an object by naming it (`{ seen, ...entry }`).
      "no-unused-vars": ["error", { vars: "local", args: "none", ignoreRestSiblings: true, caughtErrors: "none" }],
      // `let found = null; try { found = ... }`: the first value says what
      // it is when the try fails. Kept.
      "no-useless-assignment": "off",
      // Control characters in a pattern are meant here: they're what's
      // being taken out of a name.
      "no-control-regex": "off",
      // An error thrown in a catch says what the user is told: the one
      // caught isn't always for them.
      "preserve-caught-error": "off",
    },
  },
  { files: ["mosaic/**/*.mjs", "scripts/**/*.mjs", "proxy/**/*.js"], languageOptions: { sourceType: "module" } },
  { files: ["mosaic/**/*.js"], languageOptions: { sourceType: "script" } },
  { files: ["scripts/**/*.js", "eslint.config.js"], languageOptions: { sourceType: "commonjs" } },
];
