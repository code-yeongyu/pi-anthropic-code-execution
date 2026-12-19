# Contributing to pi-anthropic-code-execution

Keep changes small, targeted, and tested.

Before opening a PR, use Bun 1.5.0 with Node.js 22.x (at least 22.19.0) or 24.x:

```bash
bun install --frozen-lockfile
bun run check
bun run test
npm pack --dry-run --ignore-scripts
```

Keep both lockfiles in sync with `package.json`. CI also checks `npm ci` and `npm test` without Bun. Packing checks the file list; CI does not publish. Keep development changes under `Unreleased` until a new version is selected.

### Lint and formatting

The `.oxlintrc.json` and `.oxfmtrc.json` files configure Bun's native commands, not separate tools. Bun's `correctness` category alone misses checks from Biome's recommended preset, including `noDoubleEquals` (`eqeqeq`) and `noVar` (`no-var`). Keep `--type-aware` for rules that require type information.

| Original project rule | Bun rule | Policy |
| --- | --- | --- |
| `useConst` | `prefer-const` | error |
| `useImportType` | `typescript/consistent-type-imports` | error |
| `noNonNullAssertion` | `typescript/no-non-null-assertion` | error |
| `noExplicitAny` | `typescript/no-explicit-any` | error |
| `useNodejsImportProtocol` | `unicorn/prefer-node-protocol` | off |
| `useLiteralKeys` | `dot-notation` | off |
| `noControlCharactersInRegex` | `no-control-regex` | off |
| `noEmptyInterface` | `typescript/no-empty-interface` | off |

`bun run test:lint` runs `lint` and `lint:fix` in a temporary project. Keep both rejection and acceptance fixtures when changing the rules.

### Extension changes

If behavior changes, update `README.md`, `CHANGELOG.md`, and tests.

Tests follow `#given X #when Y #then Z` naming with `// given / // when / // then` body comments.

Do not use `any`, `@ts-ignore`, or `@ts-expect-error`. Validate and narrow unknown data at boundaries.
