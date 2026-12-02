"use client";

import { FormField, TextareaInput } from "@/components/common/FormControls";
import { validateRejectionReason } from "@/lib/admin/scrutiny-logic";
import type { TranslationDictionary } from "@/types/i18n";

interface RejectionReasonFormProps {
  reason: string;
  showValidation: boolean;
  dict: TranslationDictionary;
  onChangeReason: (next: string) => void;
}

export function RejectionReasonForm({
  reason,
  showValidation,
  dict,
  onChangeReason,
}: RejectionReasonFormProps) {
  const f = dict.adminPortal.scrutiny.decision;
  const validation = validateRejectionReason(reason);
  const isWhitespaceOnly = reason.length > 0 && !validation.isValid;

  const errorMessage =
    !validation.isValid && (showValidation || isWhitespaceOnly)
      ? isWhitespaceOnly
        ? f.rejectionReasonWhitespaceError
        : f.rejectionReasonRequiredError
      : undefined;

  return (
    <FormField
      id="scrutiny-rejection-reason"
      label={f.rejectionReasonLabel}
      required
      hint={f.rejectionReasonHint}
      error={errorMessage}
    >
      <TextareaInput
        id="scrutiny-rejection-reason"
        rows={3}
        value={reason}
        maxLength={400}
        placeholder={f.rejectionReasonPlaceholder}
        aria-invalid={errorMessage ? "true" : undefined}
        onChange={(event) => onChangeReason(event.target.value)}
      />
    </FormField>
  );
}
