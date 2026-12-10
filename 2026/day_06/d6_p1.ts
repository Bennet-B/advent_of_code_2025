import { readFileSync } from "node:fs";

// Reads the input file next to this script: dN_pM.ts -> dN_input.txt.
const INPUT_FILE: string = import.meta.filename.replace(/_p\d\.ts$/, "_input.txt");
const lines: string[] = readFileSync(INPUT_FILE, "utf8").trimEnd().split(/\r?\n/);

/** Role of an element in the grid, given by its number of neighbors. */
type ElementKind = "corner" | "edge" | "inner";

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

    private constructor(rows: readonly (readonly number[])[]) {
        this.rows = rows;
    }

    /** Parses the puzzle input and lays the elements out as a grid. */
    static parse(lines: readonly string[]): Grid {
        return new Grid(layOut(parseElements(lines)).map(row => row.map(element => element.value)));
    }

    /** Value in the center; only defined for odd height and width. */
    middle(): number {
        const [height, width] = [this.rows.length, this.rows[0].length];
        if (height % 2 === 0 || width % 2 === 0)
            throw new Error(`A ${height}x${width} grid has no single middle element.`);
        return this.rows[Math.floor(height / 2)][Math.floor(width / 2)];
    }

    /** The values as right-aligned rows. */
    toString(): string {
        const digits = Math.max(...this.rows.flat().map(value => String(value).length));
        return this.rows.map(row => row.map(value => String(value).padStart(digits)).join(" ")).join("\n");
    }
}

const grid = Grid.parse(lines);
console.log(grid.toString());
console.log(`Answer: ${grid.middle()}`);

// personal solution: 922
