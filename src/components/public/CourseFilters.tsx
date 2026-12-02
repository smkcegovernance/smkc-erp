"use client";

import { SelectInput } from "@/components/common/FormControls";
import ui from "@/components/common/ui.module.css";
import type {
  DurationFilterValue,
  EducationFilterValue,
} from "@/lib/courses/catalogue-filter";
import type { TranslationDictionary } from "@/types/i18n";
import styles from "./CourseCatalogue.module.css";

interface CourseFiltersProps {
  educationValue: EducationFilterValue;
  durationValue: DurationFilterValue;
  labels: TranslationDictionary["catalogue"];
  onEducationChange: (value: EducationFilterValue) => void;
  onDurationChange: (value: DurationFilterValue) => void;
}

export function CourseFilters({
  educationValue,
  durationValue,
  labels,
  onEducationChange,
  onDurationChange,
}: CourseFiltersProps) {
  return (
    <>
      <div className={styles.filterField}>
        <label htmlFor="course-education-filter" className={ui.fieldLabel}>
          {labels.educationFilterLabel}
        </label>
        <SelectInput
          id="course-education-filter"
          value={educationValue}
          onChange={(event) =>
            onEducationChange(event.target.value as EducationFilterValue)
          }
        >
          <option value="all">{labels.educationOptions.all}</option>
          <option value="7th">{labels.educationOptions["7th"]}</option>
          <option value="8th">{labels.educationOptions["8th"]}</option>
          <option value="10th">{labels.educationOptions["10th"]}</option>
          <option value="12th">{labels.educationOptions["12th"]}</option>
        </SelectInput>
      </div>

      <div className={styles.filterField}>
        <label htmlFor="course-duration-filter" className={ui.fieldLabel}>
          {labels.durationFilterLabel}
        </label>
        <SelectInput
          id="course-duration-filter"
          value={durationValue}
          onChange={(event) =>
            onDurationChange(event.target.value as DurationFilterValue)
          }
        >
          <option value="all">{labels.durationOptions.all}</option>
          <option value="30">{labels.durationOptions["30"]}</option>
          <option value="45">{labels.durationOptions["45"]}</option>
        </SelectInput>
      </div>
    </>
  );
}
