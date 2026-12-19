import { getCurriculum, getSubjectTypeInfo } from "../src/lib/data";

// Check both APIs independently: the checker reports one invariant per state.
let target!: "course" | "type";
let key = "unknown";

export function lookup(value: "" | "constructor" | "toString" | "__proto__") {
  key = value;
}

export function unknownCourseIsMissing() {
  if (target !== "course") return true;
  const result = getCurriculum(key);
  return result.source.type === "missing" && !!result.fallbackMessage;
}

export function unknownTypeKeepsName() {
  if (target !== "type") return true;
  const info = getSubjectTypeInfo(key);
  return info.name === key && info.fullName === key && info.description === "";
}
