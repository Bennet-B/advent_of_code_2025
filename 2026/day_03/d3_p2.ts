import { readFileSync } from "node:fs";

// Reads the input file next to this script: dN_pM.ts -> dN_input.txt.
const INPUT_FILE: string = import.meta.filename.replace(/_p\d\.ts$/, "_input.txt");
const lines: string[] = readFileSync(INPUT_FILE, "utf8").trimEnd().split(/\r?\n/);

const height = lines.length;
const width = lines[0].length;

let squareCount = 0;
for (let row = 0; row < height - 1; row++) {
    for (let col = 0; col < width; col++) {
        if (lines[row][col] !== '#') {
            continue;
        }
        for (let size = 1; row + size < height; size++) {
            for (let rotation = 0; rotation < size; rotation++) {
                const right = size - rotation;
                if (col + right >= width || col - rotation < 0) {
                    continue;
                }
                if (lines[row + rotation][col + right] === '#' &&
                    lines[row + size][col + right - rotation] === '#' &&
                    lines[row + right][col - rotation] === '#'
                ) {
                    squareCount++;
                }
            }
        }
    }
}

console.log(`Answer: ${squareCount}`);

// personal solution: 1773
