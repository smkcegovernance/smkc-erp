"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FormField, SelectInput } from "@/components/common/FormControls";
import type { SupportedLocale } from "@/types/i18n";
import type { ProgrammeDefinition } from "@/types/programme";

interface ProgrammeSelectorProps {
  programmes: readonly ProgrammeDefinition[];
  selectedProgrammeCode: string;
  locale: SupportedLocale;
  label: string;
  hint: string;
}

export function ProgrammeSelector({
  programmes,
  selectedProgrammeCode,
  locale,
  label,
  hint,
}: ProgrammeSelectorProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function handleChange(nextCode: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("programme", nextCode);
    params.set("lang", locale);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <FormField id="admin-programme-selector" label={label} hint={hint}>
      <SelectInput
        id="admin-programme-selector"
        name="programme"
        value={selectedProgrammeCode}
        onChange={(event) => handleChange(event.target.value)}
      >
        {programmes.map((programme) => (
          <option key={programme.programmeCode} value={programme.programmeCode}>
            {locale === "mr" ? programme.nameMr : programme.nameEn} (
            {programme.programmeCode})
          </option>
        ))}
      </SelectInput>
    </FormField>
  );
}
