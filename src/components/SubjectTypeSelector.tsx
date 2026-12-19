"use client";

import { styleClass } from "@/styles/classes";

import { cardCounts, getSubjectTypeInfo, type Subject } from "@/lib/data";

interface SubjectTypeSelectorProps {
  selectedType: string | null;
  onSelectType: (type: Subject["Type of Subject"]) => void;
  withMinor: boolean;
}

export function SubjectTypeSelector({
  selectedType,
  onSelectType,
  withMinor,
}: SubjectTypeSelectorProps) {
  const types = ["PE1", "PE2", "FC2", "OE"] as const;

  return (
    <div className={styleClass("subjectTypeSelectorGrid")}>
      {types.map((type) => {
        const info = getSubjectTypeInfo(type);
        const isSelected = selectedType === type;
        const { count, minor } = cardCounts(type, withMinor);

        return (
          <button
            key={type}
            type="button"
            className={styleClass(isSelected ? "typeCardSelected" : "typeCard")}
            onClick={() => onSelectType(type)}
          >
            <div className={styleClass("subjectTypeSelectorHeading")}>
              <span className={styleClass("subjectTypeSelectorName")}>
                {info.name}
              </span>
              <div className={styleClass("subjectTypeSelectorCounts")}>
                <span className={styleClass("subjectTypeSelectorCount")}>
                  {count}
                </span>
                {minor > 0 && (
                  <span className={styleClass("subjectTypeSelectorMinorCount")}>
                    +{minor}M
                  </span>
                )}
              </div>
            </div>
            <p className={styleClass("subjectTypeSelectorDescription")}>
              {info.fullName}
            </p>
          </button>
        );
      })}
    </div>
  );
}
