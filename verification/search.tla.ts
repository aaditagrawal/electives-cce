import { getSubjects, searchSubjects } from "../src/lib/data";
import { eligible } from "../src/lib/browse";

let query = "";
let withMinor = false;

export function typeQuery(
  value:
    | " "
    | " ict 4401 "
    | "Martingales"
    | "Static probabilities"
    | "ICT 4401"
    | "Marketing"
    | "Semantic Web"
    | "multiagent"
    | "zzzz",
) {
  query = value;
}

export function toggleMinor() {
  withMinor = !withMinor;
}

export function matchesVisibleContent() {
  const subjects = eligible(getSubjects(), withMinor);
  const codes = searchSubjects(subjects, query).map((s) => s["SUBJECT CODE"]);
  switch (query) {
    case "":
    case " ":
      return (
        codes.length === 10 &&
        codes.every((c, i) => c === subjects[i]["SUBJECT CODE"])
      );
    case " ict 4401 ":
    case "ICT 4401":
    case "multiagent":
      return codes.length === 1 && codes[0] === "ICT 4401";
    case "Martingales":
    case "Static probabilities":
      return codes.includes("MAT 5306");
    case "Marketing":
      return codes.includes("CRA 4401") === withMinor;
    case "Semantic Web":
      return codes.includes("ICT 4412");
    default:
      return codes.length === 0;
  }
}
