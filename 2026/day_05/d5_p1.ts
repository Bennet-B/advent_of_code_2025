import { readFileSync } from "node:fs";

// Reads the input file next to this script: dN_pM.ts -> dN_input.txt.
const INPUT_FILE: string = import.meta.filename.replace(/_p\d\.ts$/, "_input.txt");
const labels: string[] = readFileSync(INPUT_FILE, "utf8").trim().split(/\s+/);

const PRESSES: number = 3;

/** What a button does to the displayed value. */
type Button = (value: number) => number;

/** Parses a label like `[7]`, `[*9]`, `[/2]`, `[1->9]`, `[oct]` or `[bksp]` into its button. */
function parseButton(label: string): Button {
    if (label === "[oct]")
        return value => Number(value.toString(8));
    if (label === "[bksp]")
        return value => Math.floor(value / 10);

    const match = /^\[([*/]?)(\d+)(?:->(\d+))?\]$/.exec(label);
    if (!match)
        throw new Error(`Unknown button: ${label}`);
    const [, operator, a] = match;
    const b: string | undefined = match[3];
    if (b !== undefined)
        return value => Number(String(value).replaceAll(a, b));
    switch (operator) {
        case "*": return value => value * Number(a);
        case "/": return value => Math.floor(value / Number(a));
        default: return value => Number(`${value}${a}`); // appending to 0 gives "0a", which reads as a
    }
}

const buttons: Button[] = labels.map(parseButton);

// Breadth-first: each round presses every button on the values first reached in the round before.
let reachable = new Set<number>([0]);
let frontier = reachable;
for (let press = 0; press < PRESSES; press++) {
    frontier = new Set(frontier.values().flatMap(value => buttons.map(button => button(value)))).difference(reachable);
    reachable = reachable.union(frontier);
}

const total: number = reachable.values().reduce((sum, value) => sum + value, 0);
console.log(`Answer: ${total}`);

// personal solution: 17893
