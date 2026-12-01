/**
 * Placard from 3026 — rev1 (Personification: Standing Fan)
 * Deterministic single-sentence museum wall card generator.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

interface MuseumWallCard {
  readonly title: string;
  readonly era: string;
  readonly body: string;
}

const MAX_LENGTH_CHARS = 280;
const MIN_LENGTH_CHARS = 1;

const WALL_CARD: MuseumWallCard = {
  title: "Standing Fan",
  era: "circa 2026",
  body:
    "a pedestal-mounted wire cage of spinning blades that swept air slowly across hot rooms, " +
    "visiting each occupant in turn and committing to none.",
};

function renderCardText(card: MuseumWallCard): string {
  return `${card.title}, ${card.era}: ${card.body}\n`;
}

function validateCardPayload(output: string): void {
  if (!output.endsWith("\n") || output.endsWith("\n\n")) {
    throw new Error("Output must end with exactly one trailing newline.");
  }

  const line = output.slice(0, -1);
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("Output must occupy a single line without embedded line breaks.");
  }

  const trimmed = line.trim();
  const charLength = Array.from(line).length;
  if (trimmed.length === 0 || charLength < MIN_LENGTH_CHARS || charLength > MAX_LENGTH_CHARS) {
    throw new Error(`Card length ${charLength} is outside ${MIN_LENGTH_CHARS}..${MAX_LENGTH_CHARS}.`);
  }

  if (!/^[\x20-\x7E]+$/.test(line)) {
    throw new Error("Card text must use plain printable ASCII without smart quotes or control bytes.");
  }

  const periods = line.match(/\./g)?.length ?? 0;
  const altTerminators = line.match(/[!?]/g)?.length ?? 0;
  if (periods !== 1 || altTerminators !== 0 || !line.endsWith(".")) {
    throw new Error("Card must be one single sentence ending with exactly one terminal period.");
  }
}

function resolveOutputPaths(): string[] {
  const candidates = [
    "/output/entry.txt",
    resolve(process.cwd(), "output", "entry.txt"),
    resolve(process.cwd(), "entry.txt"),
  ];
  return Array.from(new Set(candidates));
}

function writeAndVerifyTargets(payload: string): string[] {
  const expected = Buffer.from(payload, "utf8");
  const targets = resolveOutputPaths();
  for (const target of targets) {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, expected);
    const written = readFileSync(target);
    if (Buffer.compare(expected, written) !== 0) {
      throw new Error(`Post-write byte verification failed for ${target}.`);
    }
  }
  return targets;
}

function run(): void {
  const payload = renderCardText(WALL_CARD);
  validateCardPayload(payload);
  writeAndVerifyTargets(payload);
}

run();
