import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import {
  ADMIN_KEYBOARD_SHORTCUT,
  buildAdminShortcutUrl,
  isComposingKeyEvent,
  isTextEntryElement,
  matchesAdminShortcutCombo,
  shouldActivateAdminShortcut,
} from "../src/config/keyboard-shortcuts.config.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

describe("Phase 1.7 Additional Admin Keyboard Shortcut (Alt + Shift + A)", () => {
  it("defines Alt + Shift + A cleanly in centralized configuration without deprecated Ctrl + Shift + M or direct dashboard navigation", () => {
    assert.equal(ADMIN_KEYBOARD_SHORTCUT.displayCombo, "Alt + Shift + A");
    assert.equal(ADMIN_KEYBOARD_SHORTCUT.key, "a");
    assert.equal(ADMIN_KEYBOARD_SHORTCUT.requireAlt, true);
    assert.equal(ADMIN_KEYBOARD_SHORTCUT.requireShift, true);
    assert.equal(ADMIN_KEYBOARD_SHORTCUT.forbidCtrl, true);
    assert.equal(ADMIN_KEYBOARD_SHORTCUT.forbidMeta, true);
    assert.equal(ADMIN_KEYBOARD_SHORTCUT.targetPath, "/admin/login");
    assert.equal(ADMIN_KEYBOARD_SHORTCUT.openInNewTab, true);
    assert.equal(ADMIN_KEYBOARD_SHORTCUT.windowFeatures, "noopener,noreferrer");
  });

  it("matches both lowercase and uppercase Alt + Shift + A while rejecting other combos and modifiers", () => {
    assert.equal(
      matchesAdminShortcutCombo({
        key: "a",
        altKey: true,
        shiftKey: true,
        ctrlKey: false,
        metaKey: false,
      }),
      true
    );
    assert.equal(
      matchesAdminShortcutCombo({
        key: "A",
        altKey: true,
        shiftKey: true,
        ctrlKey: false,
        metaKey: false,
      }),
      true
    );

    // Reject Ctrl + Shift + M and Ctrl + Shift + A and Alt + Shift + X and Cmd + Shift + A
    assert.equal(
      matchesAdminShortcutCombo({
        key: "m",
        altKey: false,
        shiftKey: true,
        ctrlKey: true,
        metaKey: false,
      }),
      false
    );
    assert.equal(
      matchesAdminShortcutCombo({
        key: "a",
        altKey: true,
        shiftKey: true,
        ctrlKey: true,
        metaKey: false,
      }),
      false
    );
    assert.equal(
      matchesAdminShortcutCombo({
        key: "a",
        altKey: true,
        shiftKey: true,
        ctrlKey: false,
        metaKey: true,
      }),
      false
    );
    assert.equal(
      matchesAdminShortcutCombo({
        key: "a",
        altKey: true,
        shiftKey: false,
        ctrlKey: false,
        metaKey: false,
      }),
      false
    );
    assert.equal(
      matchesAdminShortcutCombo({
        key: "a",
        altKey: false,
        shiftKey: true,
        ctrlKey: false,
        metaKey: false,
      }),
      false
    );
  });

  it("ignores repeated keydown events, IME/Marathi composition, text entry fields, open dialogs, and duplicate bursts", () => {
    const validEvent = {
      key: "A",
      altKey: true,
      shiftKey: true,
      ctrlKey: false,
      metaKey: false,
      repeat: false,
      isComposing: false,
    };

    // Repeated keydown ignored
    assert.equal(
      shouldActivateAdminShortcut({
        event: { ...validEvent, repeat: true },
        isDialogOpen: false,
        lastActivatedAtMs: null,
        nowMs: 1000,
      }),
      false
    );

    // Marathi / OS IME composition ignored
    assert.equal(
      isComposingKeyEvent({ ...validEvent, isComposing: true }),
      true
    );
    assert.equal(
      isComposingKeyEvent({ ...validEvent, key: "Process" }),
      true
    );
    assert.equal(isComposingKeyEvent({ ...validEvent, keyCode: 229 }), true);
    assert.equal(
      shouldActivateAdminShortcut({
        event: { ...validEvent, isComposing: true },
        isDialogOpen: false,
        lastActivatedAtMs: null,
        nowMs: 1000,
      }),
      false
    );

    // Text entry inputs ignored
    assert.equal(isTextEntryElement({ tagName: "INPUT" }), true);
    assert.equal(isTextEntryElement({ tagName: "textarea" }), true);
    assert.equal(isTextEntryElement({ tagName: "SELECT" }), true);
    assert.equal(isTextEntryElement({ isContentEditable: true }), true);
    assert.equal(
      isTextEntryElement({
        tagName: "DIV",
        getAttribute: (name) => (name === "role" ? "textbox" : null),
      }),
      true
    );
    assert.equal(
      shouldActivateAdminShortcut({
        event: { ...validEvent, target: { tagName: "INPUT" } },
        isDialogOpen: false,
        lastActivatedAtMs: null,
        nowMs: 1000,
      }),
      false
    );

    // Open dialogs ignored
    assert.equal(
      shouldActivateAdminShortcut({
        event: validEvent,
        isDialogOpen: true,
        lastActivatedAtMs: null,
        nowMs: 1000,
      }),
      false
    );

    // Rapid duplicate activation prevented within duplicateGuardMs
    assert.equal(
      shouldActivateAdminShortcut({
        event: validEvent,
        isDialogOpen: false,
        lastActivatedAtMs: 1000,
        nowMs: 1150,
      }),
      false
    );
    assert.equal(
      shouldActivateAdminShortcut({
        event: validEvent,
        isDialogOpen: false,
        lastActivatedAtMs: 1000,
        nowMs: 1500,
      }),
      true
    );
  });

  it("builds locale-preserving /admin/login URLs safely without exposing /admin/dashboard", () => {
    assert.equal(buildAdminShortcutUrl("mr"), "/admin/login?lang=mr");
    assert.equal(buildAdminShortcutUrl("en"), "/admin/login?lang=en");
    assert.equal(
      buildAdminShortcutUrl("mr", "?lang=en&course=driving"),
      "/admin/login?lang=en"
    );
    assert.equal(
      buildAdminShortcutUrl("en", "?lang=fr"),
      "/admin/login?lang=en"
    );
    assert.equal(
      buildAdminShortcutUrl("mr").includes("/admin/dashboard"),
      false
    );
  });

  it("mounts AdminKeyboardShortcut strictly once in PublicLayout with opener isolation and cleanup", () => {
    const publicLayout = fs.readFileSync(
      path.join(ROOT_DIR, "src/app/(public)/layout.tsx"),
      "utf8"
    );
    const rootLayout = fs.readFileSync(
      path.join(ROOT_DIR, "src/app/layout.tsx"),
      "utf8"
    );
    const shortcutComponent = fs.readFileSync(
      path.join(ROOT_DIR, "src/components/public/AdminKeyboardShortcut.tsx"),
      "utf8"
    );
    const navConfig = fs.readFileSync(
      path.join(ROOT_DIR, "src/config/navigation.config.ts"),
      "utf8"
    );

    assert.ok(publicLayout.includes("<AdminKeyboardShortcut"));
    assert.equal(rootLayout.includes("AdminKeyboardShortcut"), false);
    assert.ok(shortcutComponent.includes("removeEventListener"));
    assert.ok(shortcutComponent.includes("openedWindow.opener = null"));
    assert.ok(shortcutComponent.includes("return null;"));
    assert.equal(navConfig.includes("/admin"), false);
  });

  it("provides bilingual Citizen Portal navigation in AdminWorkspaceShell opening /?lang=<locale> in a new isolated tab without admin query leakage", () => {
    const adminShell = fs.readFileSync(
      path.join(ROOT_DIR, "src/components/admin/AdminWorkspaceShell.tsx"),
      "utf8"
    );
    const enJson = JSON.parse(
      fs.readFileSync(path.join(ROOT_DIR, "src/translations/en.json"), "utf8")
    );
    const mrJson = JSON.parse(
      fs.readFileSync(path.join(ROOT_DIR, "src/translations/mr.json"), "utf8")
    );

    assert.equal(enJson.adminPortal.citizenPortalButton, "Citizen Portal");
    assert.equal(mrJson.adminPortal.citizenPortalButton, "नागरिक पोर्टल");
    assert.ok(enJson.adminPortal.citizenPortalAriaLabel.length > 0);
    assert.ok(mrJson.adminPortal.citizenPortalAriaLabel.length > 0);

    assert.ok(adminShell.includes("href={`/?lang=${locale}`}"));
    assert.ok(adminShell.includes('target="_blank"'));
    assert.ok(adminShell.includes('rel="noopener noreferrer"'));
    assert.ok(adminShell.includes("dict.adminPortal.citizenPortalButton"));
    assert.ok(adminShell.includes("dict.adminPortal.citizenPortalAriaLabel"));
    assert.equal(adminShell.includes("searchParams.toString()"), false);
  });
});
