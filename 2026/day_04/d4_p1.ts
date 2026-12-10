import { readFileSync } from "node:fs";

// Reads the input file next to this script: dN_pM.ts -> dN_input.txt.
const INPUT_FILE: string = import.meta.filename.replace(/_p\d\.ts$/, "_input.txt");
const barcodes: string[] = readFileSync(INPUT_FILE, "utf8").trimEnd().split(/\r?\n/);

const COLORS: string = "roygbv";
const WILDCARD: string = "?";

/** True if repeating `instruction` reproduces every known color of `barcode`. */
function printsBarcode(instruction: string, barcode: string): boolean {
    return [...barcode].every((color, i) => color === WILDCARD || color === instruction[i % instruction.length]);
}

/** True if the wildcards in `instruction` can be replaced with `colors` so that it prints `barcode`; tries every color for the first wildcard, then recurses. */
function canPrintBarcode(instruction: string, barcode: string, colors: string): boolean {
    const firstWildcard = instruction.indexOf(WILDCARD);
    if (firstWildcard === -1)
        return printsBarcode(instruction, barcode);
    return [...colors].some(color => {
        const replaced = instruction.slice(0, firstWildcard) + color + instruction.slice(firstWildcard + 1);
        return canPrintBarcode(replaced, barcode, colors);
    });
}

/** Length of the shortest instruction for `barcode`: the first prefix of `barcode` whose wildcards can be replaced so that it prints the barcode. */
function findShortestInstructionLength(barcode: string): number {
    // A wildcard only needs a color that occurs in the barcode; any color works if the barcode has none.
    const candidateColors = [...new Set(barcode.replaceAll(WILDCARD, ""))].join("") || COLORS[0];
    for (let length = 1; length <= barcode.length; length++) {
        if (canPrintBarcode(barcode.slice(0, length), barcode, candidateColors))
            return length;
    }
    throw new Error(`No instruction prints barcode "${barcode}".`);
}

const total: number = barcodes.reduce((sum, barcode) => sum + findShortestInstructionLength(barcode), 0);
console.log(`Answer: ${total}`);

// personal solution: 8119
