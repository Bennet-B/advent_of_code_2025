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
            const mainLocation = Array.from(locations).find(loc => loc.name === name);
            if (!fromLocation && !mainLocation)
                continue;
            if (fromLocation && !mainLocation)
                locations.add({ name: name, x: fromLocation.x + x, y: fromLocation.y + y });
            if (mainLocation && !fromLocation)
                locations.add({ name: from, x: mainLocation.x - x, y: mainLocation.y - y });
            parsedLines.push(line);
        }
        if (line.includes("is between")) {
            const match = line.match(/^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/);
            if (!match)
                throw new Error(`Invalid line: ${line}`);
            const [, name, loc1, loc2] = match;
            const location1 = Array.from(locations).find(loc => loc.name === loc1);
            const location2 = Array.from(locations).find(loc => loc.name === loc2);
            const mainLocation = Array.from(locations).find(loc => loc.name === name);
            const knownCount = [location1, location2, mainLocation].filter(Boolean).length;
            if (knownCount < 2)
                continue;
            if (location1 && location2 && !mainLocation) {
                locations.add({ name, x: (location1.x + location2.x) / 2, y: (location1.y + location2.y) / 2 });
            } else if (location2 && mainLocation && !location1) {
                locations.add({ name: loc1, x: 2 * mainLocation.x - location2.x, y: 2 * mainLocation.y - location2.y });
            } else if (location1 && mainLocation && !location2) {
                locations.add({ name: loc2, x: 2 * mainLocation.x - location1.x, y: 2 * mainLocation.y - location1.y });
            }
            parsedLines.push(line);
        }
    }
    // Lines that can never be resolved (fewer than two known points forever): stop instead of looping forever.
    if (parsedLines.length === 0)
        break;
    remainingLines = remainingLines.filter(line => !parsedLines.includes(line));
}

// there are still more rules needed, some statements cant be resolved with the current information. statments must be combined or linear solver.

const result = Array.from(locations).find(loc => loc.name === "X");
if (!result)
    throw new Error("Result could not be located.");
console.log(`Answer: ${result.x},${result.y}`);
