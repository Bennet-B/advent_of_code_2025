import { readFileSync } from "node:fs";

// Reads the input file next to this script: dN_pM.ts -> dN_input.txt.
const INPUT_FILE: string = import.meta.filename.replace(/_p\d\.ts$/, "_input.txt");
const lines: string[] = readFileSync(INPUT_FILE, "utf8").trimEnd().split(/\r?\n/);

/** Role of an element in the grid, given by its number of neighbors. */
type ElementKind = "corner" | "edge" | "inner";

/** A 0-based [row, column] position. */
type Position = readonly [row: number, col: number];

/** How the grid is turned: first mirrored left-right (optional), then rotated clockwise by quarter turns. */
type Orientation = { readonly mirrored: boolean; readonly quarterTurns: 0 | 1 | 2 | 3 };

/** A value whose position in the target coordinates is known. */
type Anchor = { readonly value: number; readonly position: Position };

/** How the grid lies in the target coordinates: turned into `orientation`, then shifted by `offset`. */
type Placement = { readonly orientation: Orientation; readonly offset: Position };

/** All 8 distinct orientations of a grid. */
const ORIENTATIONS: readonly Orientation[] = ([0, 1, 2, 3] as const).flatMap(quarterTurns =>
    [false, true].map(mirrored => ({ mirrored, quarterTurns })),
);

const ANCHORS: readonly Anchor[] = [
    { value: 1, position: [47, 30] },
    { value: 2, position: [29, 59] },
    { value: 3, position: [56, 35] },
];
const VALUE_TO_FIND = 2026;

/** One numbered element, linked to its orthogonal neighbors. */
class GridElement {
    readonly value: number;
    readonly neighbors = new Set<GridElement>();

    constructor(value: number) {
        this.value = value;
    }

    /** Role in the grid, from the neighbor count. */
    get kind(): ElementKind {
        switch (this.neighbors.size) {
            case 2: return "corner";
            case 3: return "edge";
            case 4: return "inner";
            default: throw new Error(`Element ${this.value} has ${this.neighbors.size} neighbors, expected 2 to 4.`);
        }
    }

    /** Links this element and `other` both ways. */
    link(other: GridElement): void {
        if (other === this)
            return;
        this.neighbors.add(other);
        other.neighbors.add(this);
        if (this.neighbors.size > 4 || other.neighbors.size > 4)
            throw new Error(`Linking ${this.value} and ${other.value} gives one of them more than 4 neighbors.`);
    }

    /** Neighbors that are not in `placed` yet. */
    neighborsOutside(placed: ReadonlySet<GridElement>): GridElement[] {
        return this.neighbors.values().filter(neighbor => !placed.has(neighbor)).toArray();
    }
}

/** Parses lines like `5-7,6,2` (an element, then its neighbors) into linked elements. */
function parseElements(lines: readonly string[]): GridElement[] {
    const elements = new Map<number, GridElement>();
    const elementOf = (value: number): GridElement => {
        let element = elements.get(value);
        if (!element) {
            element = new GridElement(value);
            elements.set(value, element);
        }
        return element;
    };

    for (const line of lines) {
        const match = /^(\d+)-(\d+(?:,\d+)*)$/.exec(line);
        if (!match)
            throw new Error(`Cannot parse line "${line}".`);
        const element = elementOf(Number(match[1]));
        for (const neighbor of match[2].split(","))
            element.link(elementOf(Number(neighbor)));
    }
    return [...elements.values()];
}

/**
 * Lays the elements out row by row: the top row runs from one corner along the edge to the next corner;
 * every further cell is the unplaced neighbor of the cell above that also touches the cell to its left.
 */
function layOut(elements: readonly GridElement[]): GridElement[][] {
    const corner = elements.find(element => element.kind === "corner");
    if (!corner)
        throw new Error("No corner found in the grid.");
    const placed = new Set<GridElement>([corner]);

    // The corner's other edge neighbor stays unplaced and becomes the start of the left column.
    const topRow: GridElement[] = [corner];
    let current = corner;
    do {
        const next = current.neighborsOutside(placed).find(neighbor => neighbor.kind !== "inner");
        if (!next)
            throw new Error(`Top row stops at ${current.value} before reaching a corner.`);
        topRow.push(next);
        placed.add(next);
        current = next;
    } while (current.kind !== "corner");

    // The row above was the bottom row once its first cell has no unplaced neighbor left.
    const rows: GridElement[][] = [topRow];
    for (let above = topRow; above[0].neighborsOutside(placed).length > 0; above = rows[rows.length - 1]) {
        const row: GridElement[] = [];
        for (const [col, top] of above.entries()) {
            const left = row.at(-1);
            const below = top.neighborsOutside(placed).filter(neighbor => !left || left.neighbors.has(neighbor));
            if (below.length !== 1)
                throw new Error(`Row ${rows.length}, column ${col}: expected 1 element below ${top.value}, found ${below.length}.`);
            row.push(below[0]);
            placed.add(below[0]);
        }
        rows.push(row);
    }

    if (placed.size !== elements.length)
        throw new Error(`Placed ${placed.size} of ${elements.length} elements.`);
    return rows;
}

/** The laid-out grid of element values. */
class Grid {
    readonly rows: readonly (readonly number[])[];
    private readonly positions: ReadonlyMap<number, Position>;

    private constructor(rows: readonly (readonly number[])[]) {
        this.rows = rows;
        this.positions = new Map(rows.flatMap((row, r) => row.map((value, c): [number, Position] => [value, [r, c]])));
    }

    /** Parses the puzzle input and lays the elements out as a grid. */
    static parse(lines: readonly string[]): Grid {
        return new Grid(layOut(parseElements(lines)).map(row => row.map(element => element.value)));
    }

    /** Position of `value` after turning the grid into `orientation`. */
    positionOf(value: number, orientation: Orientation): Position {
        const position = this.positions.get(value);
        if (!position)
            throw new Error(`Value ${value} is not in the grid.`);

        let [row, col] = position;
        let [height, width] = [this.rows.length, this.rows[0].length];
        if (orientation.mirrored)
            col = width - 1 - col;
        for (let turn = 0; turn < orientation.quarterTurns; turn++)
            [row, col, height, width] = [col, height - 1 - row, width, height];
        return [row, col];
    }
}

/** Finds every orientation and offset that put all anchors at their known positions. */
function findPlacements(grid: Grid, anchors: readonly Anchor[]): Placement[] {
    const [first, ...rest] = anchors;
    if (!first)
        throw new Error("At least one anchor is needed.");

    return ORIENTATIONS.flatMap(orientation => {
        // The first anchor fixes the offset; every other anchor must agree with it.
        const [row, col] = grid.positionOf(first.value, orientation);
        const offset: Position = [first.position[0] - row, first.position[1] - col];
        const fits = rest.every(({ value, position }) => {
            const [r, c] = grid.positionOf(value, orientation);
            return r + offset[0] === position[0] && c + offset[1] === position[1];
        });
        return fits ? [{ orientation, offset }] : [];
    });
}

const grid = Grid.parse(lines);
const placements = findPlacements(grid, ANCHORS);
if (placements.length !== 1)
    throw new Error(`Expected exactly 1 placement, found ${placements.length}.`);

const [{ orientation, offset }] = placements;
const [row, col] = grid.positionOf(VALUE_TO_FIND, orientation);
console.log(`Placement: mirrored ${orientation.mirrored}, ${orientation.quarterTurns} quarter turn(s), offset ${offset.join(",")}`);
console.log(`Answer: ${row + offset[0]},${col + offset[1]}`);

// personal solution: 33,42
