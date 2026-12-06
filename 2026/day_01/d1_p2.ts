import { readFileSync } from "node:fs";

// d1_p1.ts reads d1_input.txt from its own folder: the name follows the script, so a copy for another day needs no change here.
const INPUT_FILE: string = import.meta.filename.replace(/_p\d\.ts$/, "_input.txt");
const input: string = readFileSync(INPUT_FILE, "utf8");
const lines: string[] = input.trimEnd().split(/\r?\n/);

const counts = new Map<string, number>();
for (const num of lines) {
    counts.set(num, (counts.get(num) ?? 0) + 1);
}

const bottom3Keys = Array.from(counts.entries())
    .sort((a, b) => a[1] - b[1])
    .slice(0, 3)
    .map(([key]) => Number(key));
console.log(`Bottom 3 keys: ${bottom3Keys}`);
const answer = bottom3Keys.reduce((product, key) => product * key, 1);

console.log(`Answer: ${answer}`);

// personal solution: 302342992
