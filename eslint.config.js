import js from "@eslint/js";
import stylistic from "@stylistic/eslint-plugin";
import { defineConfig, globalIgnores } from "eslint/config";
import svelte from "eslint-plugin-svelte";
import globals from "globals";
import tseslint from "typescript-eslint";
import svelteConfig from "./svelte.config.js";

const LIBRARIES = "^(pixi\\.js|svelte)(/|$)";
const folders = (...names) => `^(\\.\\./)+(${names.join("|")})(/|$)`;

function layer(name, message, ...forbiddenImports) {
    return {
        files: [`src/${name}/**/*.{ts,js,svelte}`],
        rules: {
            "no-restricted-imports": ["error", { patterns: forbiddenImports.map((regex) => ({ regex, message })) }],
        },
    };
}

const NOT_YET_RESTYLED = [
    "src/render/effects.ts",
    "src/render/characters/*.ts",
    "src/render/map/{butterflies,drifting,pond}.ts",
    "src/render/objects/decor/scarecrow.ts",
    "src/render/weather/{light,rain,snow}.ts",
];
const FLAT_SKETCH = ["src/view/maps/{map,tiles}.ts"];

const ONE_CANVAS_SOURCE = {
    selector: "CallExpression[callee.property.name='createElement'][arguments.0.value='canvas']",
    message: "Paint with src/render/art/, so every texture shares one density and filter.",
};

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
    layer("core", "core/ holds the rules only: no drawing, UI or input.", LIBRARIES, folders("render", "view", "ui", "input", "i18n")),
    layer("data", "data/ may only import types from core/types.", "^(?!\\./|(\\.\\./)+core/types$)"),
    layer("input", "input/ only reads the keyboard.", LIBRARIES, folders("render", "view", "ui", "i18n")),
    layer("i18n", "i18n/ may only import types from core/types.", "^(?!\\./|(\\.\\./)+core/types$)"),
    layer("render", "render/ only draws the state.", "^svelte(/|$)", folders("ui", "input", "i18n")),
    layer("view", "view/ only draws the maps.", "^svelte(/|$)", folders("ui", "input", "i18n")),
    layer("ui", "ui/ is Svelte only and talks to core/.", "^pixi\\.js(/|$)", folders("render", "view", "input")),
    {
        files: ["src/main.ts", "src/{render,view}/**/*.ts"],
        ignores: ["src/render/tokens/*.ts", "src/render/art/canvas.ts", ...NOT_YET_RESTYLED, ...FLAT_SKETCH],
        rules: {
            "no-restricted-syntax": [
                "error",
                { selector: "Literal[value=/^(#[0-9A-Fa-f]{3,8}$|rgba?\\(|hsla?\\()/]", message: "Take colors from src/render/tokens/." },
                ONE_CANVAS_SOURCE,
            ],
        },
    },
]);
