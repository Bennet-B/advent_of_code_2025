import { readFileSync } from "node:fs";

// Reads the input file next to this script: dN_pM.ts -> dN_input.txt.
const INPUT_FILE: string = import.meta.filename.replace(/_p\d\.ts$/, "_input.txt");
const buttons: string[] = readFileSync(INPUT_FILE, "utf8").trimEnd().split(' ');

function applyButton(value: number, button: string): number{
    //[*9] muliply by number, [/7] divide by number, [6] appends number, [oct] converts to octal, [bksp] removes rightmost digit, [2->3] replaces digits
    if (button === "[oct]")
        return parseInt(value.toString(8), 10)
    else if (/\[\*\d+\]/.test(button)) {
        const num = parseInt(button.match(/\d+/)![0]);
        return value * num;
    }
    else if (/\[\/\d+\]/.test(button)) {
        const num = parseInt(button.match(/\d+/)![0]);
        return Math.floor(value / num);
    }
    else if (/\[\d+\]/.test(button)) {
        const num = parseInt(button.match(/\d+/)![0]);
        if (value === 0)
            return num;
        return parseInt(value.toString() + num.toString());
    }
    else if (button === "[bksp]") {
        return Math.floor(value / 10);
    }
    else if (/\[\d+->\d+\]/.test(button)) {
        const [from, to] = button.match(/\d+/g)!.map(Number);
        return parseInt(value.toString().replace(new RegExp(from.toString(), "g"), to.toString()));
    }
    else
        throw new Error(`Unknown button: ${button}`);
}

const depth: number = 3;

const uniqueValuesByDepth: Set<number>[] = Array.from({ length: depth + 1 }, () => new Set());
uniqueValuesByDepth[0].add(0);

for (let i = 0; i < depth; i++) {
    for (const button of buttons) {
        for (const value of uniqueValuesByDepth[i]) {
            const newValue = applyButton(value, button);
            if(isNaN(newValue))
                console.log(`button: ${button}, value: ${value}, newValue: ${newValue}`);
            if (!uniqueValuesByDepth[i + 1].has(newValue)) {
                uniqueValuesByDepth[i + 1].add(newValue);
            }
        }
    }
}

const uniqueValues: Set<number> = new Set();
for (const set of uniqueValuesByDepth) {
    for (const value of set) {
        uniqueValues.add(value);
    }
}
const total: number = Array.from(uniqueValues).reduce((acc, val) => acc + val, 0);

// console.log(uniqueValuesByDepth);
console.log(`Answer: ${total}`);

// personal solution: 17893
