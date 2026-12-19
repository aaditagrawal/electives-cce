import { browse, eligible, initialBrowser, listed } from "../src/lib/browse";
import { sample } from "./fixture";

let state = initialBrowser(sample);

export function category(type: "PE1" | "PE2") {
  if (state.selectedType) return;
  state = browse(state, { type: "category", category: type });
}

export function search(index: 0 | 1 | 2 | 3) {
  const subject = eligible(sample, state.withMinor)[index];
  if (subject) state = browse(state, { type: "search", subject });
}

export function select(index: 0 | 1 | 2, mobile: boolean) {
  if (mobile && state.mobileShowPanel) return;
  const subject = listed(state)[index];
  if (subject) state = browse(state, { type: "select", subject, mobile });
}

export function toggleMinor() {
  state = browse(state, { type: "toggleMinor" });
}

export function back() {
  if (state.selectedType) state = browse(state, { type: "back" });
}

export function backToList() {
  if (state.mobileShowPanel) state = browse(state, { type: "list" });
}

export function selectionIsVisible() {
  if (!state.selected) return !state.mobileShowPanel;
  return listed(state).some(
    (s) => s["SUBJECT CODE"] === state.selected?.["SUBJECT CODE"],
  );
}

export function listAgreesWithSearch() {
  const results = eligible(sample, state.withMinor);
  const list = listed(state);
  return sample.every((s) => {
    const visible = state.withMinor || s["Minor-Only"] === "no";
    return (
      results.includes(s) === visible &&
      list.includes(s) ===
        (visible && state.selectedType === s["Type of Subject"])
    );
  });
}
