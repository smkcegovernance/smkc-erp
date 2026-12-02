import { Card, CardHeader } from "@/components/common/Card";
import type { TranslationDictionary } from "@/types/i18n";
import styles from "./CourseDetail.module.css";

interface CourseImportantInstructionsProps {
  dict: TranslationDictionary;
}

export function CourseImportantInstructions({
  dict,
}: CourseImportantInstructionsProps) {
  const instructions = [
    dict.courseDetail.instructionReadCriteria,
    dict.courseDetail.instructionReviewDocuments,
    dict.courseDetail.instructionSmkcLimits,
    dict.courseDetail.instructionPermanentClose,
    dict.courseDetail.instructionRejectedCapacity,
  ];

  return (
    <Card>
      <CardHeader title={dict.courseDetail.instructionsTitle} />
      <ul className={styles.instructionsList}>
        {instructions.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ul>
    </Card>
  );
}
