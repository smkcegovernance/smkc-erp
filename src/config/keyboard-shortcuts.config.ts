import type { SupportedLocale } from "@/types/i18n";

export interface AdminShortcutDefinition {
  readonly id: "admin-login-shortcut";
  readonly displayCombo: "Alt + Shift + A";
  readonly key: "a";
  readonly requireAlt: true;
  readonly requireShift: true;
  readonly forbidCtrl: true;
  readonly forbidMeta: true;
  readonly targetPath: "/admin/login";
  readonly openInNewTab: true;
  readonly windowFeatures: "noopener,noreferrer";
  readonly duplicateGuardMs: number;
}

export const ADMIN_KEYBOARD_SHORTCUT: AdminShortcutDefinition = {
  id: "admin-login-shortcut",
  displayCombo: "Alt + Shift + A",
  key: "a",
  requireAlt: true,
  requireShift: true,
  forbidCtrl: true,
  forbidMeta: true,
  targetPath: "/admin/login",
  openInNewTab: true,
  windowFeatures: "noopener,noreferrer",
  duplicateGuardMs: 400,
} as const;

export interface ShortcutTargetLike {
  readonly tagName?: string;
  readonly isContentEditable?: boolean;
  readonly getAttribute?: (qualifiedName: string) => string | null;
}

export interface ShortcutKeyEventLike {
  readonly key: string;
  readonly altKey: boolean;
  readonly shiftKey: boolean;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
  readonly repeat?: boolean;
  readonly defaultPrevented?: boolean;
  readonly isComposing?: boolean;
  readonly keyCode?: number;
  readonly target?: ShortcutTargetLike | null;
}

const TEXT_ENTRY_TAG_NAMES = new Set(["INPUT", "TEXTAREA", "SELECT"]);

export function isTextEntryElement(
  target?: ShortcutTargetLike | null
): boolean {
  if (!target) {
    return false;
  }

  if (target.isContentEditable) {
    return true;
  }

  const tag = target.tagName?.toUpperCase();
  if (tag && TEXT_ENTRY_TAG_NAMES.has(tag)) {
    return true;
  }

  const contentEditableAttr = target
    .getAttribute?.("contenteditable")
    ?.toLowerCase();
  if (contentEditableAttr === "true" || contentEditableAttr === "") {
    return true;
  }

  const roleAttr = target.getAttribute?.("role")?.toLowerCase();
  if (roleAttr === "textbox") {
    return true;
  }

  return false;
}

export function isComposingKeyEvent(event: ShortcutKeyEventLike): boolean {
  return (
    event.isComposing === true ||
    event.key === "Process" ||
    event.keyCode === 229
  );
}

export function matchesAdminShortcutCombo(
  event: ShortcutKeyEventLike,
  config: AdminShortcutDefinition = ADMIN_KEYBOARD_SHORTCUT
): boolean {
  if (
    event.defaultPrevented ||
    event.repeat === true ||
    isComposingKeyEvent(event)
  ) {
    return false;
  }

  if (
    event.altKey !== config.requireAlt ||
    event.shiftKey !== config.requireShift ||
    (config.forbidCtrl && event.ctrlKey) ||
    (config.forbidMeta && event.metaKey)
  ) {
    return false;
  }

  return (
    typeof event.key === "string" &&
    event.key.toLowerCase() === config.key.toLowerCase()
  );
}

export interface AdminShortcutActivationCheckInput {
  readonly event: ShortcutKeyEventLike;
  readonly isDialogOpen: boolean;
  readonly lastActivatedAtMs: number | null;
  readonly nowMs: number;
  readonly config?: AdminShortcutDefinition;
}

export function shouldActivateAdminShortcut({
  event,
  isDialogOpen,
  lastActivatedAtMs,
  nowMs,
  config = ADMIN_KEYBOARD_SHORTCUT,
}: AdminShortcutActivationCheckInput): boolean {
  if (isDialogOpen) {
    return false;
  }

  if (isTextEntryElement(event.target)) {
    return false;
  }

  if (!matchesAdminShortcutCombo(event, config)) {
    return false;
  }

  if (
    lastActivatedAtMs !== null &&
    nowMs - lastActivatedAtMs < config.duplicateGuardMs
  ) {
    return false;
  }

  return true;
}

export function buildAdminShortcutUrl(
  activeLocale: SupportedLocale,
  currentSearch?: string,
  config: AdminShortcutDefinition = ADMIN_KEYBOARD_SHORTCUT
): string {
  let resolvedLocale: SupportedLocale = activeLocale;

  if (currentSearch) {
    try {
      const params = new URLSearchParams(currentSearch);
      const langParam = params.get("lang")?.trim().toLowerCase();
      if (langParam === "mr" || langParam === "en") {
        resolvedLocale = langParam;
      }
    } catch {
      // Fallback cleanly to activeLocale if search query is malformed.
    }
  }

  return `${config.targetPath}?lang=${resolvedLocale}`;
}
