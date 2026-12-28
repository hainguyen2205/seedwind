# Rules

A 2D four-season farming game for the browser, built with TypeScript, Vite, PixiJS and Svelte 5. There is no server.

The project is at its very start: most of the plan in `docs/plans/` (written in Vietnamese) is not built yet. Read `00-tong-quan.md` for the scope and `03-lo-trinh.md` for the current step, and check `package.json` before assuming a library is installed.

The owner is learning PixiJS and Svelte and wants to write most of the code, so do only what was asked and do not build ahead of the current step.

## Before changing code

- Ask before adding or upgrading a dependency.
- Ask before deleting a file or export that only looks unused; some are kept for upcoming work.
- Report a bug or security hole you find on the way; do not fix it inside a refactor or move commit.
- Never print secret values. Commit, push or merge only when asked.

## Style and checks

- 4-space indent, double quotes, semicolons, `import type` for types. `npm run lint:fix` applies them. Code samples in `docs/plans/` use other quotes and indent; follow these rules instead.
- Svelte 5 syntax (`$props()`, `$derived`, `onclick`) and PixiJS 8 API, not the older forms.
- Match the surrounding code, including its export style.
- Before saying a change works, run:

```bash
npm run lint
npm run check
npm run build
```

- `npm run build` does not type-check; `npm run check` does. Lint reports no errors today; keep it that way.
- Say what you did not verify, for example how the game looks and plays in the browser.
- Update `README.md` when a change makes it wrong.

## Comments

- Code must explain itself through precise names for variables, functions, types, and components. Do not narrate it.
- Default to **zero comments**. A comment is a rare exception that must earn its place, not a habit.
- The **only** acceptable comment explains *why*: a non-obvious decision, a trade-off, a workaround, an external constraint, or a subtle gotcha the reader genuinely cannot infer from the code. Never explain *what* the code does.
- Delete these on sight — they are always noise:
  - Comments that restate the code.
  - Descriptions of a symbol that its name already conveys.
  - File/component summaries, "this component does X" preambles, and doc-style boilerplate.
  - Commented-out code, TODO/placeholder filler, and decorative separators.
- If you feel the urge to write a *what* comment, rename the symbol or extract a well-named function instead — the comment is a signal that the code is not clear enough.
- Applies to every language and every file, including scaffolds and generated boilerplate. When editing existing code, remove noise comments you come across.
