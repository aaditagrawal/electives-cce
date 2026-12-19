import { getSubjects } from "../src/lib/data";

// Two ordinary PE1s, a minor PE1, and a PE2. Their original order matters.
export const sample = ["ICT 4401", "PHY 4401", "CRA 4401", "ICT 4402"].map(
  (code) => getSubjects().find((s) => s["SUBJECT CODE"] === code)!,
);
