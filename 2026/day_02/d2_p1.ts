import { readFileSync } from "node:fs";

// Reads the input file next to this script: dN_pM.ts -> dN_input.txt.
const INPUT_FILE: string = import.meta.filename.replace(/_p\d\.ts$/, "_input.txt");
const program: string = readFileSync(INPUT_FILE, "utf8").trimEnd();

const pattern: string = "roygbv";
let position: string = 'r';
let distance_total: number = 0;

for (const move of program) {
    const currentIndex = pattern.indexOf(position);
    const moveIndex = pattern.indexOf(move);
    let distance: number = moveIndex - currentIndex;
    if (distance <= 0) {
        distance += pattern.length;
    }
    console.log(`Move from ${position} to ${move}: distance = ${distance}`);
    distance_total += distance;
    position = move;
}

console.log(`Answer: ${distance_total}`);

// personal solution: 3585
