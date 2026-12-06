import { readFileSync } from "node:fs";

// Reads the input file next to this script: dN_pM.ts -> dN_input.txt.
const INPUT_FILE: string = import.meta.filename.replace(/_p\d\.ts$/, "_input.txt");
const program: string = readFileSync(INPUT_FILE, "utf8").trimEnd();

const PATTERN: string = "roygbv";
const DRAIN_ORDER: number[] = [0, 5, 4, 3, 2, 1]; // r, v, b, g, y, o: the color the robot is on, then always the nearest one behind it

// How many instructions there are of each color, by the color's index in PATTERN.
const counts: number[] = Array.from(PATTERN, () => 0);
for (const color of program) {
    counts[PATTERN.indexOf(color)]++;
}
console.log(counts);
let position: number = 0; // index into PATTERN: the robot starts on red
let totalDistance: number = 0;
for (const target of DRAIN_ORDER) {
    if (counts[target] === 0) {
        continue;
    }
    const firstMove = (target - position + PATTERN.length) % PATTERN.length || PATTERN.length;
    totalDistance += firstMove + (counts[target] - 1) * PATTERN.length;
    position = target;
}

console.log(`Answer: ${totalDistance}`);

// personal solution: 5977
