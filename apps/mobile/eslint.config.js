// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*"],
  },
  {
    rules: {
      // Added by eslint-config-expo 58. It flags the load-on-mount effects
      // these screens use; revisit when they move to a data-fetching library.
      "react-hooks/set-state-in-effect": "off",
    },
  },
]);
