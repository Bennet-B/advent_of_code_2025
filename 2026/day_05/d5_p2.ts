import { readFileSync } from "node:fs";

// Reads the input file next to this script: dN_pM.ts -> dN_input.txt.
const INPUT_FILE: string = import.meta.filename.replace(/_p\d\.ts$/, "_input.txt");
const buttons: string[] = readFileSync(INPUT_FILE, "utf8").trimEnd().split(' ');

function applyButton(value: number, button: string): number{
    let result: number;
    //[*9] muliply by number, [/7] divide by number, [6] appends number, [oct] converts to octal, [bksp] removes rightmost digit, [2->3] replaces digits
    if (button === "[oct]")
        result = parseInt(value.toString(8), 10)
    else if (/\[\*\d+\]/.test(button)) {
        const num = parseInt(button.match(/\d+/)![0]);
        result = value * num;
    }
    else if (/\[\/\d+\]/.test(button)) {
        const num = parseInt(button.match(/\d+/)![0]);
        result = Math.floor(value / num);
    }
    else if (/\[\d+\]/.test(button)) {
        const num = parseInt(button.match(/\d+/)![0]);
        if (value === 0)
            result = num;
        result = parseInt(value.toString() + num.toString());
    }
    else if (button === "[bksp]") {
        result = Math.floor(value / 10);
    }
    else if (/\[\d+->\d+\]/.test(button)) {
        const [from, to] = button.match(/\d+/g)!.map(Number);
        result = parseInt(value.toString().replace(new RegExp(from.toString(), "g"), to.toString()));
    }
    else
        throw new Error(`Unknown button: ${button}`);

    if (result.toString().length > 4) // is modulo here better?
        result = value;
    return result;
}

const depth: number = 10;

const uniqueValuesDone: Set<number> = new Set();
const uniqueValuesTodo: Set<number> = new Set();
uniqueValuesTodo.add(0);

let depthCounter = 0;
while (uniqueValuesTodo.size > 0) {
    console.log(`Depth: ${depthCounter}, Todo: ${uniqueValuesTodo.size}, Done: ${uniqueValuesDone.size}`);
    
    const currentValues = Array.from(uniqueValuesTodo);
    for (const value of currentValues) {
        for (const button of buttons) {
            const newValue = applyButton(value, button);
            if (!uniqueValuesDone.has(newValue) && !uniqueValuesTodo.has(newValue)) {
                uniqueValuesTodo.add(newValue);
            }
        }
        uniqueValuesDone.add(value);
        uniqueValuesTodo.delete(value);
    }
    depthCounter++;
}

const total: number = Array.from(uniqueValuesDone).reduce((acc, val) => acc + val, 0);

// console.log(uniqueValuesByDepth);
console.log(`Answer: ${total}`);

// personal solution: 8119
