import type { ProgrammeDefinition } from "@/types/programme";

export const DEFAULT_PROGRAMME_CODE = "SMKC-WCD-SKILL-2026";

/**
 * Configuration-driven municipal programme registry.
 * Currently contains only the confirmed initial Women's Skill Training Programme;
 * additional competitions or civic initiatives can be added declaratively without
 * rewriting UI routes or components.
 */
export const CONFIGURED_PROGRAMMES: readonly ProgrammeDefinition[] = [
  {
    programmeCode: DEFAULT_PROGRAMME_CODE,
    slug: "womens-skill-training",
    type: "skill_training",
    nameMr: "महिला कौशल्य प्रशिक्षण कार्यक्रम",
    nameEn: "Women's Skill Training Programme",
    departmentMr: "महिला व बालविकास विभाग / समाजविकास विभाग",
    departmentEn:
      "Women and Child Development Department / Social Development Department",
    isActive: true,
  },
] as const;

export function getConfiguredProgrammeByCode(
  programmeCode: string
): ProgrammeDefinition | undefined {
  return CONFIGURED_PROGRAMMES.find(
    (programme) => programme.programmeCode === programmeCode
  );
}
