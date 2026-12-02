"use client";

import { useEffect, useRef } from "react";
import {
  ADMIN_KEYBOARD_SHORTCUT,
  buildAdminShortcutUrl,
  shouldActivateAdminShortcut,
  type ShortcutTargetLike,
} from "@/config/keyboard-shortcuts.config";
import type { SupportedLocale } from "@/types/i18n";

interface AdminKeyboardShortcutProps {
  locale: SupportedLocale;
}

function toShortcutTarget(
  target: EventTarget | null
): ShortcutTargetLike | null {
  if (!target || typeof target !== "object") {
    return null;
  }

  const el = target as {
    tagName?: unknown;
    isContentEditable?: unknown;
    getAttribute?: unknown;
  };

  return {
    tagName: typeof el.tagName === "string" ? el.tagName : undefined,
    isContentEditable:
      typeof el.isContentEditable === "boolean"
        ? el.isContentEditable
        : undefined,
    getAttribute:
      typeof el.getAttribute === "function"
        ? (name: string) =>
            (el as HTMLElement).getAttribute(name)
        : undefined,
  };
}

/**
 * Invisible global public-portal keyboard listener for the confirmed
 * administrative access shortcut (`Alt + Shift + A`). Opens `/admin/login`
 * securely in a new tab with preserved language while leaving public page
 * and form state intact.
 */
export function AdminKeyboardShortcut({ locale }: AdminKeyboardShortcutProps) {
  const lastActivatedAtRef = useRef<number | null>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const isDialogOpen = Boolean(
        document.querySelector('[role="dialog"][aria-modal="true"]')
      );

      const shouldActivate = shouldActivateAdminShortcut({
        event: {
          key: event.key,
          altKey: event.altKey,
          shiftKey: event.shiftKey,
          ctrlKey: event.ctrlKey,
          metaKey: event.metaKey,
          repeat: event.repeat,
          defaultPrevented: event.defaultPrevented,
          isComposing: event.isComposing,
          keyCode: event.keyCode,
          target: toShortcutTarget(event.target),
        },
        isDialogOpen,
        lastActivatedAtMs: lastActivatedAtRef.current,
        nowMs: Date.now(),
      });

      if (!shouldActivate) {
        return;
      }

      event.preventDefault();
      lastActivatedAtRef.current = Date.now();

      const targetUrl = buildAdminShortcutUrl(locale, window.location.search);
      const openedWindow = window.open(
        targetUrl,
        "_blank",
        ADMIN_KEYBOARD_SHORTCUT.windowFeatures
      );
      if (openedWindow) {
        openedWindow.opener = null;
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [locale]);

  return null;
}
