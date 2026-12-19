import {
  getCurriculum,
  getSubjects,
  getSubjectTypeInfo,
} from "../src/lib/data";
import definitive from "../src/data/definitive.json" with { type: "json" };
import speculative from "../src/data/speculative.json" with { type: "json" };

let index = 0;

export function nextCourse() {
  if (index + 1 < getSubjects().length) index++;
}

export function uniqueAndAddressable() {
  const subjects = getSubjects();
  const row = subjects[index];
  const code = row["SUBJECT CODE"];
  const type = row["Type of Subject"];
  return (
    !!code &&
    subjects.filter((s) => s["SUBJECT CODE"] === code).length === 1 &&
    ["PE1", "PE2", "FC2", "OE"].includes(type) &&
    getSubjectTypeInfo(type).name === type &&
    ["yes", "no"].includes(row["Minor-Only"])
  );
}

export function sourceMatchesRecords() {
  const code = getSubjects()[index]["SUBJECT CODE"];
  const course = getCurriculum(code);
  if (!course.title || course.source.mappingInfo?.currentCode !== code)
    return false;
  const official = definitive.find((d) => d.code === code);
  if (official)
    return (
      course.source.type === "definitive" && course.title === official.title
    );
  if (["IIE 4334", "IIE 4324", "IIE 4333"].includes(code)) {
    return course.source.type === "external" && !!course.urls?.length;
  }
  const mapped =
    speculative.find((d) => d.new_code === code) ??
    speculative.find((d) => d.old_code === code);
  if (mapped)
    return (
      course.source.type === "speculative" && course.title === mapped.title
    );
  return course.source.type === "missing" && !!course.fallbackMessage;
}
