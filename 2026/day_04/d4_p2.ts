import { readFileSync } from "node:fs";

// Reads the input file next to this script: dN_pM.ts -> dN_input.txt.
const INPUT_FILE: string = import.meta.filename.replace(/_p\d\.ts$/, "_input.txt");
const barcode: string = readFileSync(INPUT_FILE, "utf8").trimEnd().split(/\r?\n/).join("");

const WILDCARD: string = "?";

/** True if `length` is a *potential* instruction length: every known color agrees with the same slot in the first block. */
function isPotentialLength(barcode: string, length: number): boolean {
    for (let i = length; i < barcode.length; i++) {
        const color = barcode[i];
        const firstBlockColor = barcode[i % length];
        if (color !== WILDCARD && firstBlockColor !== WILDCARD && color !== firstBlockColor)
            return false;
    }
    return true;
}

const potentialLengths: number[] = Array.from({ length: barcode.length }, (_, i) => i + 1).filter(length => isPotentialLength(barcode, length));

// tried first solid guess and that worked xD - the on second thought the potential check is more robust than first thought.
console.log(`Potential answers: ${potentialLengths.join(", ")}`);

// personal solution: 1610
