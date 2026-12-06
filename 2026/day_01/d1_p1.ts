import { readFileSync } from "node:fs";

// Reads the input file next to this script: dN_pM.ts -> dN_input.txt.
const INPUT_FILE: string = import.meta.filename.replace(/_p\d\.ts$/, "_input.txt");
const ids: number[] = readFileSync(INPUT_FILE, "utf8").trimEnd().split(/\r?\n/).map(Number);

const counts = new Map<number, number>();
for (const id of ids) {
    counts.set(id, (counts.get(id) ?? 0) + 1);
}

const top3Ids = [...counts]
    .sort(([, countA], [, countB]) => countB - countA)
    .slice(0, 3)
    .map(([id]) => id);
console.log(`Top 3 IDs: ${top3Ids.join(", ")}`);

const answer = top3Ids.reduce((product, id) => product * id, 1);
console.log(`Answer: ${answer}`);

// personal solution: 165807936
