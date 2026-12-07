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
        // (row, col) is the top corner, the next corner is `right` columns to the right and `down` rows below it (down 0 = not rotated)
        for (let right = 1; col + right < width; right++) {
            for (let down = 0; down <= col && row + right + down < height; down++) {
                if (isTree(row + down, col + right) && isTree(row + right + down, col + right - down) && isTree(row + right, col - down)) {
                    squareCount++;
                }
            }
        }
    }
}

console.log(`Answer: ${squareCount}`);

// personal solution: 1773
