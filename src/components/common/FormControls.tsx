import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import styles from "./ui.module.css";

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  success?: string;
  children: ReactNode;
}

export function FormField({
  id,
  label,
  required = false,
  hint,
  error,
  success,
  children,
}: FormFieldProps) {
  return (
    <div className={styles.fieldGroup}>
      <label htmlFor={id} className={styles.fieldLabel}>
        {label}
        {required ? (
          <span className={styles.requiredMark} aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {children}
      {hint ? <p className={styles.fieldHint}>{hint}</p> : null}
      {error ? (
        <p className={styles.validationError} role="alert">
          {error}
        </p>
      ) : null}
      {success ? <p className={styles.validationSuccess}>{success}</p> : null}
    </div>
  );
}

export function TextInput({
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${styles.input} ${className}`.trim()} {...props} />;
}

export function PasswordInput({
  className = "",
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  return (
    <div className={styles.inputPasswordWrap}>
      <input
        type="password"
        className={`${styles.input} ${className}`.trim()}
        {...props}
      />
      <span className={styles.inputPasswordIcon} aria-hidden="true">
        ●
      </span>
    </div>
  );
}

export function SelectInput({
  className = "",
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={`${styles.select} ${className}`.trim()} {...props}>
      {children}
    </select>
  );
}

export function TextareaInput({
  className = "",
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea className={`${styles.textarea} ${className}`.trim()} {...props} />
  );
}

interface ChoiceInputProps extends InputHTMLAttributes<HTMLInputElement> {
  choiceType: "checkbox" | "radio";
  label: string;
}

export function ChoiceInput({
  choiceType,
  label,
  className = "",
  ...props
}: ChoiceInputProps) {
  const inputClass =
    choiceType === "checkbox" ? styles.checkbox : styles.radio;

  return (
    <label className={styles.choiceRow}>
      <input
        type={choiceType}
        className={`${inputClass} ${className}`.trim()}
        {...props}
      />
      <span>{label}</span>
    </label>
  );
}
