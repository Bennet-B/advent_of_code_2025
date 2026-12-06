import { readFileSync } from "node:fs";

// Reads the input file next to this script: dN_pM.ts -> dN_input.txt.
const INPUT_FILE: string = import.meta.filename.replace(/_p\d\.ts$/, "_input.txt");
const program: string = readFileSync(INPUT_FILE, "utf8").trimEnd();

const PATTERN: string = "roygbv";

// Every move is a full lap (6), except when a color runs out and the robot drops back to the nearest color behind it.
// It drops back from red towards orange and never passes red again, so in total it loses the distance from red back to the last color it visits.
// That last color is the first one after red in PATTERN that occurs in the program.
const lastColor: string | undefined = [...PATTERN.slice(1)].find((color) => program.includes(color));
const stepsLost: number = lastColor === undefined ? 0 : PATTERN.length - PATTERN.indexOf(lastColor);

console.log(`Answer: ${PATTERN.length * program.length - stepsLost}`);

// personal solution: 5977
