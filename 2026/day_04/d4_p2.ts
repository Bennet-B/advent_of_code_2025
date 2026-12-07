import { readFileSync } from "node:fs";

// Reads the input file next to this script: dN_pM.ts -> dN_input.txt.
const INPUT_FILE: string = import.meta.filename.replace(/_p\d\.ts$/, "_input.txt");
const code: string = readFileSync(INPUT_FILE, "utf8").trimEnd().split(/\r?\n/).join("");
console.log(`Barcode size: ${code.length}`)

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

function checkPotential(code: string, length: number): boolean{
    const sub: string = code.slice(0, length).repeat(Math.ceil(code.length / length)).slice(0, code.length);
    for (let i = 0; i < code.length; i++) {
        if (code[i] !== WILDCARD && sub[i] !== WILDCARD && code[i] !== sub[i])
            return false;
    }
    return true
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

function smartInstructionGen(code: string): number {
    const uniqueChars: Set<string> = new Set(code);
    // check repeat possible for a length
    for (let length = 1; length <= code.length; length++) {

        const pot = checkPotential(code, length)
        if (pot){
            console.log(`l: ${length}, ${pot}`)
        }
    }
    throw new Error("No valid instruction found");
}

console.log(`Answer: ${smartInstructionGen(code)}`);

// personal solution: 1610
// was the first with a potential solution lol
/*
l: 1, true
l: 1610, true
l: 3220, true
l: 4830, true
l: 6440, true
l: 8050, true
l: 9660, true
l: 11270, true
l: 12880, true
l: 14490, true
l: 16100, true
l: 17710, true
l: 19320, true
l: 19981, true
l: 19989, true
l: 19993, true
l: 19995, true
l: 19996, true
l: 19997, true
*/