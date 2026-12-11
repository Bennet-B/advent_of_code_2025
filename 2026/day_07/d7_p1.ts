import { readFileSync } from "node:fs";

// Reads the input file next to this script: dN_pM.ts -> dN_input.txt.
const INPUT_FILE: string = import.meta.filename.replace(/_p\d\.ts$/, "_input.txt");
const lines: string[] = readFileSync(INPUT_FILE, "utf8").trimEnd().split(/\r?\n/);

type NamedPoint = {
    /** The name of the point. Unique sequence of capital letters. */
    name: string;
    x: number;
    y: number;
};

//only identify unique points by their name
const locations: Set<NamedPoint> = new Set();

for (const line of lines.filter(l => l.includes("is at"))) {
    const match = line.match(/^([A-Z]+) is at (-?\d+),(-?\d+)$/);
    if (!match)
        throw new Error(`Invalid line: ${line}`);
    const [, name, xStr, yStr] = match;
    const x = parseInt(xStr);
    const y = parseInt(yStr);
    locations.add({ name, x, y });
}

let remainingLines = lines.filter(l => !l.includes("is at"));
while (remainingLines.length > 0) {
    const parsedLines: string[] = []
    for (const line of remainingLines) {
        if (line.includes("from")) {
            const match = line.match(/^([A-Z]+) is ([+-]\d+),([+-]\d+) from ([A-Z]+)$/);
            if (!match)
                throw new Error(`Invalid line: ${line}`);
            const [, name, xStr, yStr, from] = match;
            const x = parseInt(xStr);
            const y = parseInt(yStr);
            const fromLocation = Array.from(locations).find(loc => loc.name === from);
            if (!fromLocation)
                continue;
            const newLocation = { name, x: fromLocation.x + x, y: fromLocation.y + y };
            locations.add(newLocation);
            parsedLines.push(line);
        }
        if (line.includes("is between")) {
            const match = line.match(/^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/);
            if (!match)
                throw new Error(`Invalid line: ${line}`);
            const [, name, loc1, loc2] = match;
            const location1 = Array.from(locations).find(loc => loc.name === loc1);
            const location2 = Array.from(locations).find(loc => loc.name === loc2);
            if (!location1 || !location2)
                continue;
            const newLocation = { name, x: (location1.x + location2.x) / 2, y: (location1.y + location2.y) / 2 };
            locations.add(newLocation);
            parsedLines.push(line);
        }
    }
    // Lines that reference a never-defined point (e.g. "G ... from H") can't be resolved: stop instead of looping forever.
    if (parsedLines.length === 0)
        break;
    remainingLines = remainingLines.filter(line => !parsedLines.includes(line));
}

const result = Array.from(locations).find(loc => loc.name === "SHOVEL");
if (!result)
    throw new Error("Result could not be located.");
console.log(`Answer: ${result.x},${result.y}`);
