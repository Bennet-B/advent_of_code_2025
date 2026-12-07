import { readFileSync } from "node:fs";

// Reads the input file next to this script: dN_pM.ts -> dN_input.txt.
const INPUT_FILE: string = import.meta.filename.replace(/_p\d\.ts$/, "_input.txt");
const grid: string[] = readFileSync(INPUT_FILE, "utf8").trimEnd().split(/\r?\n/);

const height: number = grid.length;
const width: number = grid[0].length;
const isTree = (row: number, col: number): boolean => grid[row][col] === '#';

let squareCount: number = 0;
for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
        if (!isTree(row, col)) {
            continue;
        }
        // (row, col) is the top left corner
        for (let size = 1; row + size < height && col + size < width; size++) {
            if (isTree(row, col + size) && isTree(row + size, col + size) && isTree(row + size, col)) {
                squareCount++;
            }
        }
    }
}

console.log(`Answer: ${squareCount}`);

// personal solution: 377
