// Pre-fix model of React handlers, after state updates and effects settle.
import {
  getCurriculum,
  getMinorOnlyCounts,
  getSubjectTypeCounts,
  type Subject,
} from "../src/lib/data";
import { sample } from "./fixture";

// SubjectTypeSelector.tsx:22-31,44-51
export function cardCounts(type: string, withMinor: boolean) {
  return {
    count: getSubjectTypeCounts(withMinor)[type] || 0,
    minor: withMinor ? getMinorOnlyCounts()[type] || 0 : 0,
  };
}

// SearchDialog.tsx:40-60
export function searchSubjects(subjects: Subject[], query: string) {
  if (!query.trim()) return subjects.slice(0, 10);
  const lowerQuery = query.toLowerCase();
  return subjects.filter((subject) => {
    const code = subject["SUBJECT CODE"].toLowerCase();
    const name = subject["Subject Name"].toLowerCase();
    const curriculum = getCurriculum(subject["SUBJECT CODE"]);
    const title = curriculum.title.toLowerCase();
    const description = curriculum.description?.toLowerCase() || "";
    return (
      code.includes(lowerQuery) ||
      name.includes(lowerQuery) ||
      title.includes(lowerQuery) ||
      description.includes(lowerQuery)
    );
  });
}

interface BrowserState {
  order: Subject[];
  selectedType: string | null;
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
  | { type: "category"; category: string }
  | { type: "select"; subject: Subject; mobile: boolean }
  | { type: "search"; subject: Subject }
  | { type: "move"; index: number; offset: -1 | 1 }
  | { type: "toggleMinor" | "back" | "list" };

// page.tsx:37-94,99,186. Represent the selected code by its unique row.
export function browse(state: BrowserState, action: Action): BrowserState {
  switch (action.type) {
    case "category":
      return {
        ...state,
        selectedType: action.category,
        selected: null,
        mobileShowPanel: false,
        order: sample,
      };
    case "select":
      return {
        ...state,
        selected: action.subject,
        mobileShowPanel: action.mobile || state.mobileShowPanel,
      };
    case "search":
      return {
        ...state,
        selectedType: action.subject["Type of Subject"],
        selected: action.subject,
        mobileShowPanel: true,
        order: sample,
      };
    case "back":
      return { ...initialBrowser(sample), withMinor: state.withMinor };
    case "list":
      return { ...state, mobileShowPanel: false };
    case "toggleMinor":
      return { ...state, withMinor: !state.withMinor, order: sample };
    case "move": {
      // SubjectSidebar.tsx:24-44 swaps adjacent visible rows.
      const order = listed(state);
      const i = action.index;
      const j = i + action.offset;
      if (!order[j]) return state;
      [order[i], order[j]] = [order[j], order[i]];
      return { ...state, order };
    }
  }
}
