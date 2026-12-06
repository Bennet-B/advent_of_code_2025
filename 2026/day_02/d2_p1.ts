import { readFileSync } from "node:fs";

// Reads the input file next to this script: dN_pM.ts -> dN_input.txt.
const INPUT_FILE: string = import.meta.filename.replace(/_p\d\.ts$/, "_input.txt");
const program: string = readFileSync(INPUT_FILE, "utf8").trimEnd();

const PATTERN: string = "roygbv";

let position: number = 0; // index into PATTERN: the robot starts on red
let totalDistance: number = 0;
for (const color of program) {
    const target = PATTERN.indexOf(color);
    totalDistance += (target - position + PATTERN.length) % PATTERN.length || PATTERN.length;
    position = target;
}

console.log(`Answer: ${totalDistance}`);

// personal solution: 3585
