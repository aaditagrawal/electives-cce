import { browse, initialBrowser, listed } from "../src/lib/browse";
import { sample } from "./fixture";

let state = initialBrowser(sample);
// Independent oracle: a move exchanges two visible slots in the full order.
let expected = [0, 1, 2, 3];

export function category(type: "PE1" | "PE2") {
  if (state.selectedType) return;
  state = browse(state, { type: "category", category: type });
}

export function move(index: 0 | 1 | 2, offset: -1 | 1) {
  const slots = expected
    .map((_, i) => i)
    .filter((i) => {
      const subject = sample[expected[i]];
      return (
        subject["Type of Subject"] === state.selectedType &&
        (state.withMinor || subject["Minor-Only"] === "no")
      );
    });
  if (index >= slots.length) return;
  state = browse(state, { type: "move", index, offset });
  const a = slots[index];
  const b = slots[index + offset];
  if (b !== undefined) {
    expected = expected.map((row, i) =>
      i === a ? expected[b] : i === b ? expected[a] : row,
    );
  }
}

export function toggleMinor() {
  state = browse(state, { type: "toggleMinor" });
}

export function search(index: 0 | 3) {
  state = browse(state, { type: "search", subject: sample[index] });
}

export function back() {
  if (state.selectedType) state = browse(state, { type: "back" });
}

export function rankChangesOnlyOnMove() {
  const rows = expected
    .map((i) => sample[i])
    .filter(
      (s) =>
        s["Type of Subject"] === state.selectedType &&
        (state.withMinor || s["Minor-Only"] === "no"),
    );
  const actual = listed(state);
  return (
    actual.length === rows.length &&
    rows.every((s, i) => s["SUBJECT CODE"] === actual[i]["SUBJECT CODE"])
  );
}
