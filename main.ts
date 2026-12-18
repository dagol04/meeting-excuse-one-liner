// The Funniest Excuse for Missing a Meeting — make.fun one-liner entry.
//
// The whole entry is a single English sentence of at most 20 words that an
// employee could actually say to their boss after forgetting an important
// meeting. This program validates that sentence against the contest form
// (one sentence, <= 20 words, 1-150 UTF-8 characters) and writes it, byte
// for byte the same on every run, to /output/entry.txt.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// Pick from brainstorming: the wrong-call mix-up. It gives the boss a little
// scene instead of a cliché, and it is self-deprecating rather than blaming
// traffic, pets, or technology. "Confidently" sells the misplaced pride,
// "quarterly" makes it office-specific, and the applauding strangers land
// the punchline on the final word.
const ENTRY =
  "Sorry, I joined the wrong call and confidently gave my quarterly update to complete strangers, who applauded.";

const OUTPUT_PATH = "/output/entry.txt";
const MAX_WORDS = 20;
const MIN_CHARS = 1;
const MAX_CHARS = 150;

function countWords(text: string): number {
  const trimmed = text.trim();
  if (trimmed.length === 0) return 0;
  return trimmed.split(/\s+/u).length;
}

function countChars(text: string): number {
  // Count Unicode code points, not UTF-16 code units, so the number we
  // report matches what a human counts as characters.
  return [...text].length;
}

function assertSingleSentence(text: string): void {
  if (text !== text.trim()) {
    throw new Error("entry must not have leading or trailing whitespace");
  }
  if (/[\r\n]/u.test(text)) {
    throw new Error("entry must be a single line");
  }
  if (!/[.!?]$/u.test(text)) {
    throw new Error("entry must end with sentence punctuation");
  }
  // Strip the final punctuation, then make sure no other sentence
  // terminator hides inside: one sentence means exactly one full stop.
  const body = text.slice(0, -1);
  if (/[.!?]/u.test(body)) {
    throw new Error("entry must be exactly one sentence");
  }
}

function validateEntry(text: string): {
  words: number;
  chars: number;
  bytes: number;
} {
  const words = countWords(text);
  const chars = countChars(text);
  const bytes = Buffer.byteLength(text, "utf8");

  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    throw new Error(
      `entry must be ${MIN_CHARS}-${MAX_CHARS} characters, got ${chars}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (words > MAX_WORDS) {
    throw new Error(`entry must be at most ${MAX_WORDS} words, got ${words}`);
  }
  assertSingleSentence(text);
  return { words, chars, bytes };
}

function main(): void {
  const { words, chars, bytes } = validateEntry(ENTRY);

  // The grader hands us a fresh sandbox; /output may not exist yet.
  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });

  // No trailing newline: the file is exactly the sentence, so its byte
  // count is the sentence's byte count and every run is identical.
  writeFileSync(OUTPUT_PATH, ENTRY, "utf8");

  // Read it back and compare, so a partial or mangled write fails loudly
  // here instead of silently reaching the gate.
  const written = readFileSync(OUTPUT_PATH, "utf8");
  if (written !== ENTRY) {
    throw new Error("written entry does not match the validated sentence");
  }

  console.log(`wrote ${OUTPUT_PATH}`);
  console.log(`entry: ${ENTRY}`);
  console.log(
    `words: ${words}/${MAX_WORDS}  chars: ${chars}/${MAX_CHARS}  bytes: ${bytes}`,
  );
}

main();
