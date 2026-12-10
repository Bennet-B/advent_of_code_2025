import { readFileSync } from "node:fs";

// Reads the input file next to this script: dN_pM.ts or dN_pM_<variant>.ts -> dN_input.txt.
const INPUT_FILE: string = import.meta.filename.replace(/_p\d(_\w+)?\.ts$/, "_input.txt");
const barcodes: string[] = readFileSync(INPUT_FILE, "utf8").trimEnd().split(/\r?\n/);

// Same check as d4_p2_optimized.ts, per barcode: instead of trying every way to fill the wildcards (up to 6^k instructions),
// one pass per length decides whether an instruction of that length exists.

const WILDCARD: string = "?";

/** True if an instruction of `length` colors can print `barcode`: all known colors that share a position modulo `length` must agree. */
function canPrintWithLength(barcode: string, length: number): boolean {
    const instruction: string[] = Array<string>(length).fill(WILDCARD);
    for (let i = 0; i < barcode.length; i++) {
        const color = barcode[i];
        if (color === WILDCARD)
            continue;
        const slot = i % length;
        if (instruction[slot] === WILDCARD)
            instruction[slot] = color;
        else if (instruction[slot] !== color)
            return false;
    }
    return true;
}

/** Length of the shortest instruction for `barcode`: the first length that can print it. */
function findShortestInstructionLength(barcode: string): number {
    for (let length = 1; length <= barcode.length; length++) {
        if (canPrintWithLength(barcode, length))
            return length;
    }
    throw new Error(`No instruction prints barcode "${barcode}".`);
}

const total: number = barcodes.reduce((sum, barcode) => sum + findShortestInstructionLength(barcode), 0);
console.log(`Answer: ${total}`);

// personal solution: 8119
