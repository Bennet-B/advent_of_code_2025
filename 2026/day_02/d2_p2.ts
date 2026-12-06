import { readFileSync } from "node:fs";

// Reads the input file next to this script: dN_pM.ts -> dN_input.txt.
const INPUT_FILE: string = import.meta.filename.replace(/_p\d\.ts$/, "_input.txt");
const program: string = readFileSync(INPUT_FILE, "utf8").trimEnd();
const letterCounts: Map<string, number> = new Map();
for (const c of program) {
    letterCounts.set(c, (letterCounts.get(c) ?? 0) + 1);
}

const pattern: string = "roygbv";
let position: string = 'r';
let distance_total: number = 0;

while (letterCounts.size > 0) {
    const currentIndex = pattern.indexOf(position);
    const moveIndecies = pattern.split('').map((c, i) => [c, i] as const);
    let distances: Map<string, number> = new Map(moveIndecies.map(([c, i]) => {
        let d = i - currentIndex;
        if (d <= 0) {
            d += pattern.length;
        }
        return [c, d] as const;
    }).sort(([ ,a], [ ,b]) => b - a));
    for (const [c, d] of distances) {
        if (letterCounts.get(c)! > 0) {
            const move = c;
            const distance = d;
            letterCounts.set(c, letterCounts.get(c)! - 1);
            if (letterCounts.get(c) === 0) {
                letterCounts.delete(c);
            }
            console.log(`Move from ${position} to ${move}: distance = ${distance}`);
            distance_total += distance;
            position = move;
            break;
        }
    }
}

console.log(`Answer: ${distance_total}`);

// personal solution: 5977
