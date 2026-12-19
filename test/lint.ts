import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Exercise the package scripts without requiring Bun for the npm-only Vitest suite.
const root = mkdtempSync(join(tmpdir(), "pi-lint-"));

function run(script: "lint" | "lint:fix", expectedStatus: number): string {
	const result = spawnSync("bun", ["run", "--silent", script], { cwd: root, encoding: "utf8" });
	const output = result.stdout + result.stderr;
	assert.ifError(result.error);
	assert.equal(result.status, expectedStatus, output);
	return output;
}

try {
	for (const file of ["package.json", ".gitignore", ".oxlintrc.json", ".oxfmtrc.json"]) {
		copyFileSync(file, join(root, file));
	}
	mkdirSync(join(root, "src/nested"), { recursive: true });
	mkdirSync(join(root, "test/dist"), { recursive: true });
	writeFileSync(join(root, "tsconfig.json"), '{"compilerOptions":{"strict":true,"target":"ES2022","types":[]}}');
	writeFileSync(join(root, "test/dist/ignored.ts"), "debugger;");
	writeFileSync(join(root, "src/ignored.js"), "debugger;");

	const source = join(root, "src/nested/example.ts");
	const test = join(root, "test/example.test.ts");
	const config = join(root, "vitest.config.ts");
	const failures = new Map([
		["eslint(strict)", '"use strict";'],
		["typescript(consistent-type-imports)", 'import { Shape } from "./shape.js"; export type Example = Shape;'],
		["typescript(no-import-type-side-effects)", 'import { type Only } from "./only.js"; export type Alias = Only;'],
		["eslint(no-unused-vars)", 'import { unused } from "./unused.js";'],
		["typescript(no-explicit-any)", "export type Unsafe = any;"],
		["typescript(no-non-null-assertion)", "export const first = (xs: string[]) => xs[0]!;"],
		["eslint(prefer-const)", "export let fixed = 1;"],
		["eslint(no-var)", "export var count = 0;"],
		["eslint(eqeqeq)", "export const loose = count == 1;"],
		["eslint(no-self-compare)", "export const same = count === count;"],
		["eslint(no-dupe-keys)", "export const duplicate = { a: 1, a: 2 };"],
		["eslint(array-callback-return)", "export const mapped = [1].map(() => { console.log(1); });"],
		["eslint(no-unreachable)", "export function early() { return 1; return 2; }"],
		["eslint(no-else-return)", "export function select() { if (count) {return 1;} else {return 0;} }"],
		["eslint(valid-typeof)", 'export const invalid = typeof count === "bool";'],
		["eslint(no-empty)", "if (count) {}"],
		["unicorn(no-array-for-each)", "[1].forEach((x) => console.log(x));"],
		["oxc(no-accumulating-spread)", "export const slow = [1].reduce((acc, x) => [...acc, x], []);"],
		["Declare a type or initialize the variable.", "export let implicit;"],
		["Do not use assignments in expressions.", "export const assigned = (count = 2);"],
		["typescript(no-floating-promises)", "Promise.resolve(1);"],
		["typescript(ban-ts-comment)", "// @ts-expect-error: suppression\nexport const hidden = 1;"],
	]);
	writeFileSync(source, [...failures.values()].join("\n"));
	writeFileSync(test, 'import { it } from "vitest"; it.only("focused", () => true); it.skip("skipped", () => true);');
	writeFileSync(config, "debugger;");
	const diagnostics = run("lint", 1);
	const expected = [
		...failures.keys(),
		"vitest(no-focused-tests)",
		"vitest(no-disabled-tests)",
		"eslint(no-debugger)",
	];
	for (const diagnostic of expected) {
		assert.ok(diagnostics.includes(diagnostic), `Missing ${diagnostic}:\n${diagnostics}`);
	}

	// The four exceptions in the original configuration must remain legal.
	writeFileSync(
		source,
		`import { join } from "path";

export interface Marker {}
export const control = /\\x01/;
export const size = join("a", "b")["length"];
export const missing = (value: unknown) => value == null;
`,
	);
	writeFileSync(test, "export const example = 1;\n");
	writeFileSync(config, "export default {};\n");
	run("lint", 0);

	writeFileSync(test, "export function example(){return 1}\n");
	writeFileSync(config, 'import { z } from "z";\nimport { a } from "a";\n\nexport default a(z);\n');
	const format = run("lint", 1);
	assert.match(format, /example\.test\.ts/);
	assert.match(format, /vitest\.config\.ts/);
	writeFileSync(source, "export let fixed = 1;\n");
	run("lint:fix", 0);
	assert.equal(readFileSync(source, "utf8"), "export const fixed = 1;\n");
	assert.equal(readFileSync(test, "utf8"), "export function example() {\n\treturn 1;\n}\n");
	assert.equal(
		readFileSync(config, "utf8"),
		'import { a } from "a";\nimport { z } from "z";\n\nexport default a(z);\n',
	);
	run("lint", 0);
	console.log(`Verified ${expected.length} lint diagnostics, allowed syntax, formatting and fixes.`);
} finally {
	rmSync(root, { recursive: true, force: true });
}
