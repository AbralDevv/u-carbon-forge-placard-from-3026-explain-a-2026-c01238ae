/**
 * Deterministic generator for the year-3026 museum wall card artifact.
 * Verifies competition gate invariants before writing UTF-8 text to /output/entry.txt.
 */
import * as fs from "node:fs";
import * as path from "node:path";

interface PlacardEntry {
  readonly subject: string;
  readonly description: string;
}

const OUTPUT_DIRECTORY: string = "/output";
const OUTPUT_FILENAME: string = "entry.txt";
const MAX_PLACARD_CHARS: number = 280;

const PLACARD: PlacardEntry = {
  subject: "Water Dispenser, circa 2026",
  description:
    "a nineteen-litre bottle balanced upside down on a humming tower, " +
    "serving hot and cold water through two taps that were never both working at once.",
};

function assemblePlacardLine(entry: PlacardEntry): string {
  return `${entry.subject}: ${entry.description}\n`;
}

function verifyPlacardConstraints(payload: string): void {
  if (!payload.endsWith("\n") || payload.endsWith("\n\n")) {
    throw new Error("Placard output must end with exactly one trailing newline.");
  }
  const body: string = payload.slice(0, -1);
  const charCount: number = [...body].length;
  if (body.trim().length === 0 || charCount < 1 || charCount > MAX_PLACARD_CHARS) {
    throw new Error(`Placard length ${charCount} outside 1..${MAX_PLACARD_CHARS} gate.`);
  }
  const periodCount: number = (body.match(/\./g) ?? []).length;
  if (periodCount !== 1 || !body.endsWith(".")) {
    throw new Error("Placard must be a single sentence ending with one terminal period.");
  }
}

function writeArtifact(directory: string, filename: string, content: string): string {
  fs.mkdirSync(directory, { recursive: true });
  const destination: string = path.join(directory, filename);
  fs.writeFileSync(destination, content, { encoding: "utf8" });
  return destination;
}

function main(): void {
  const payload: string = assemblePlacardLine(PLACARD);
  verifyPlacardConstraints(payload);
  writeArtifact(OUTPUT_DIRECTORY, OUTPUT_FILENAME, payload);
}

main();
