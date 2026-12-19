import type { Subject } from "./data";

interface BrowserState {
  order: Subject[];
  selectedType: Subject["Type of Subject"] | null;
  selected: Subject | null;
  mobileShowPanel: boolean;
  withMinor: boolean;
}

export function initialBrowser(order: Subject[]): BrowserState {
  return {
    order,
    selectedType: null,
    selected: null,
    mobileShowPanel: false,
    withMinor: false,
  };
}

export function eligible(subjects: Subject[], withMinor: boolean) {
  return withMinor
    ? subjects
    : subjects.filter((s) => s["Minor-Only"] !== "yes");
}

export function listed(state: BrowserState) {
  return eligible(state.order, state.withMinor).filter(
    (s) => s["Type of Subject"] === state.selectedType,
  );
}

type Action =
  | { type: "category"; category: Subject["Type of Subject"] }
  | { type: "select"; subject: Subject; mobile: boolean }
  | { type: "search"; subject: Subject }
  | { type: "move"; index: number; offset: -1 | 1 }
  | { type: "toggleMinor" | "back" | "list" };

export function browse(state: BrowserState, action: Action): BrowserState {
  switch (action.type) {
    case "category":
    case "back":
      return {
        ...state,
        selectedType: action.type === "category" ? action.category : null,
        selected: null,
        mobileShowPanel: false,
      };
    case "select":
    case "search":
      return {
        ...state,
        selectedType: action.subject["Type of Subject"],
        selected: action.subject,
        mobileShowPanel:
          action.type === "search" || action.mobile || state.mobileShowPanel,
      };
    case "list":
      return { ...state, mobileShowPanel: false };
    case "toggleMinor": {
      const withMinor = !state.withMinor;
      if (!withMinor && state.selected?.["Minor-Only"] === "yes") {
        return { ...state, withMinor, selected: null, mobileShowPanel: false };
      }
      return { ...state, withMinor };
    }
    case "move": {
      // Swap visible neighbors in the full order so hidden rows keep their slots.
      const rows = listed(state);
      const neighbor = rows[action.index + action.offset];
      if (!neighbor) return state;
      const order = [...state.order];
      const i = order.indexOf(rows[action.index]);
      const j = order.indexOf(neighbor);
      [order[i], order[j]] = [order[j], order[i]];
      return { ...state, order };
    }
  }
}
