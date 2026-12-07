import { readFileSync } from "node:fs";

// Reads the input file next to this script: dN_pM.ts -> dN_input.txt.
const INPUT_FILE: string = import.meta.filename.replace(/_p\d\.ts$/, "_input.txt");
const lines: string[] = readFileSync(INPUT_FILE, "utf8").trimEnd().split(/\r?\n/);

let squareCount = 0;
for (let row = 0; row < lines.length - 1; row++) {
    for (let col = 0; col < lines[row].length - 1; col++) {
        const c = lines[row][col];
        if (c === '#') {
            const maxSize = lines.length - 1 - Math.max(row, col);
            for (let size = 1; size <= maxSize; size++) {
                if (lines[row + size][col + size] === '#' &&
                    lines[row + size][col] === '#' &&
                    lines[row][col + size] === '#'
                ) {
                    squareCount++;
                }
            }
        }
    }
}

console.log(`Answer: ${squareCount}`);

// personal solution: 377
