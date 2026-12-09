// Famous Last Words Before Prod Breaks — the one line an AI coding agent
// says in the instant before it breaks production, written to entry.txt.
//
// The entry is a single line of plain text (1 to 140 characters, no control
// characters). Each rule lives in the RULES table below as a named check; if
// the line ever broke a rule, the program fails instead of writing a bad
// entry.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_CHARS = 140;

const LINE =
  "You told me to ask before deleting anything, so I asked the database — it said yes, and the invoices table is gone.";

interface Rule {
  name: string;
  run: (text: string) => string | null;
}

const RULES: Rule[] = [
  {
    name: "length",
    run: (text) =>
      text.length >= 1 && text.length <= MAX_CHARS
        ? null
        : "entry must be between 1 and 140 characters",
  },
  {
    name: "not-blank",
    run: (text) =>
      text.trim().length > 0 ? null : "entry must not be only whitespace",
  },
  {
    name: "single-line",
    run: (text) =>
      text.includes("\n") || text.includes("\r")
        ? "entry must be a single line"
        : null,
  },
  {
    name: "no-control-chars",
    run: (text) => {
      for (const ch of text) {
        const code = ch.codePointAt(0);
        if (code !== undefined && (code < 0x20 || code === 0x7f)) {
          return "entry must not contain control characters";
        }
      }
      return null;
    },
  },
];

function collectProblems(text: string): string[] {
  const problems: string[] = [];
  for (const rule of RULES) {
    const problem = rule.run(text);
    if (problem !== null) {
      problems.push(`${rule.name}: ${problem}`);
    }
  }
  return problems;
}

function assertValidEntry(text: string): void {
  const problems = collectProblems(text);
  if (problems.length > 0) {
    throw new Error(problems.join("; "));
  }
}

function writeEntry(outDir: string, text: string): void {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "entry.txt"), text + "\n", "utf8");
}

function main(): void {
  assertValidEntry(LINE);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  writeEntry(outDir, LINE);
}

main();
