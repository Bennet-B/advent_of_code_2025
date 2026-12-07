import { readFileSync } from "node:fs";

// Reads the input file next to this script: dN_pM.ts -> dN_input.txt.
const INPUT_FILE: string = import.meta.filename.replace(/_p\d\.ts$/, "_input.txt");
const lines: string[] = readFileSync(INPUT_FILE, "utf8").trimEnd().split(/\r?\n/);

const colors: string = "roygbv"
const WILDCARD: string = '?';
let total: number = 0;

// straight forward approch improvements like, smart instruction buidling would be possible.

function checkBarcode(code: string, instruction: string): boolean {
    const produced: string = instruction.repeat(Math.ceil(code.length / instruction.length)).slice(0, code.length);
    for (let i = 0; i < code.length; i++) {
        if (code[i] !== WILDCARD && code[i] !== produced[i])
            return false;
    }
    return true;
}

function checkBarcodeWildcard(code: string, instruction: string): boolean {
    if (!instruction.includes(WILDCARD))
        return checkBarcode(code, instruction);

    const firstWildcard: number = instruction.indexOf(WILDCARD);
    for (const color of colors) { //improve use colors present in code
        const replaced: string = instruction.slice(0, firstWildcard) + color + instruction.slice(firstWildcard + 1);
        if (checkBarcodeWildcard(code, replaced)) {
            return true;
        }
    }
    return false;
}

function findShortestInstruction(code: string): string {
    for (let length = 1; length <= code.length; length++) {
        const instruction = code.slice(0, length);
        if (checkBarcodeWildcard(code, instruction)) {
            return instruction;
        }
    }
    throw new Error("No valid instruction found");
}

for (const line of lines) {
    const instruction = findShortestInstruction(line);
    if (instruction) {
        total += instruction.length;
    }
}

console.log(`Answer: ${total}`);

// personal solution: 8119
