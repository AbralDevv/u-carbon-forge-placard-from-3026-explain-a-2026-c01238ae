import { mkdirSync, writeFileSync } from "node:fs";
mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", "Water Dispenser, circa 2026: a nineteen-litre bottle balanced upside down on a humming tower, serving hot and cold water through two taps that were never both working at once.\n", "utf8");
