import js from "@eslint/js";
import stylistic from "@stylistic/eslint-plugin";
import { defineConfig, globalIgnores } from "eslint/config";
import svelte from "eslint-plugin-svelte";
import globals from "globals";
import tseslint from "typescript-eslint";
import svelteConfig from "./svelte.config.js";

export default defineConfig([
    globalIgnores(["dist", "public"]),
    {
        files: ["**/*.{ts,js,svelte}"],
        extends: [js.configs.recommended, tseslint.configs.recommended],
        plugins: { "@stylistic": stylistic },
        rules: {
            "@stylistic/indent": ["error", 4],
            "@stylistic/object-curly-spacing": ["error", "always"],
            "@stylistic/quotes": ["error", "double"],
            "@stylistic/semi": ["error", "always"],
            "@typescript-eslint/no-explicit-any": "off",
            "@typescript-eslint/no-unused-vars": [
                "error",
                { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
            ],
            "@typescript-eslint/consistent-type-imports": "error",
        },
    },
    {
        files: ["**/*.svelte", "**/*.svelte.{ts,js}"],
        extends: [svelte.configs.recommended],
        languageOptions: {
            parserOptions: {
                parser: tseslint.parser,
                extraFileExtensions: [".svelte"],
                svelteConfig,
            },
        },
    },
    {
        files: ["**/*.svelte"],
        rules: {
            "@stylistic/indent": "off",
            "svelte/indent": ["error", { indent: 4 }],
        },
    },
    {
        files: ["src/**/*.{ts,js,svelte}"],
        languageOptions: { globals: globals.browser },
    },
    {
        files: ["*.{ts,js}"],
        languageOptions: { globals: globals.node },
    },
]);
