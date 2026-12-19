import { getSubjectsByType } from "../src/lib/data";
import { cardCounts } from "./ui";

// TLA-ts initializes this variable to each member of the union.
let category!: "PE1" | "PE2" | "FC2" | "OE";
let withMinor = false;

export function toggleMinor() {
  withMinor = !withMinor;
}

export function cardAddendsMatchList() {
  const card = cardCounts(category, withMinor);
  const rows = getSubjectsByType(category);
  const regular = rows.filter((s) => s["Minor-Only"] === "no").length;
  return (
    card.count === regular &&
    card.count + card.minor === (withMinor ? rows.length : regular)
  );
}
