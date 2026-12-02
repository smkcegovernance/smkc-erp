"use client";

import { Button } from "@/components/common/Button";
import { TextInput } from "@/components/common/FormControls";
import ui from "@/components/common/ui.module.css";
import styles from "./CourseCatalogue.module.css";

interface CourseSearchProps {
  id: string;
  label: string;
  placeholder: string;
  clearLabel: string;
  value: string;
  onChange: (nextValue: string) => void;
  onClear: () => void;
}

export function CourseSearch({
  id,
  label,
  placeholder,
  clearLabel,
  value,
  onChange,
  onClear,
}: CourseSearchProps) {
  return (
    <div className={styles.searchInputGroup}>
      <label htmlFor={id} className={ui.fieldLabel}>
        {label}
      </label>
      <div className={styles.searchInputRow}>
        <TextInput
          id={id}
          type="search"
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
        {value.length > 0 ? (
          <Button variant="secondary" onClick={onClear}>
            {clearLabel}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
