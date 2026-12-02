import type { CourseIconKey } from "@/types/course";

interface CourseIconProps {
  iconKey: CourseIconKey;
  className?: string;
}

const ICON_PATHS: Record<CourseIconKey, string> = {
  accounting: "M4 5h16v14H4z M8 9h8 M8 13h4 M15 13h1 M8 16h8",
  tax: "M6 3h9l4 4v14H6z M9 11h6 M9 15h4 M15 3v4h4",
  design: "M12 3l8 16H4z M12 9v4",
  typing: "M3 7h18v10H3z M6 10h2 M10 10h2 M14 10h4 M7 14h10",
  office: "M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z",
  tailoring: "M6 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6z M6 14a3 3 0 1 0 0 6 3 3 0 0 0 0-6z M9 10l10-5 M9 14l10 5",
  mehndi: "M12 3c3 4 5 7 5 10a5 5 0 0 1-10 0c0-3 2-6 5-10z M12 10v5",
  bakery: "M5 11h14v8H5z M7 11V8a5 5 0 0 1 10 0v3 M9 15h6",
  appliances: "M14.7 6.3a4 4 0 0 0-5.4 5.4l-4.6 4.6 2 2 4.6-4.6a4 4 0 0 0 5.4-5.4l-2.3 2.3-2-2z",
  embroidery: "M12 4v16 M6 10c4-3 8 3 12 0 M6 15c4-3 8 3 12 0",
  zardozi: "M12 3l3 6 6 3-6 3-3 6-3-6-6-3 6-3z",
  social: "M18 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M6 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M18 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M8 11l8-3 M8 13l8 3",
  nail: "M9 4h6v7H9z M8 11h8v9H8z M12 11v9",
  food: "M4 13h16a6 6 0 0 1-12 0 M8 13c0-3 2-5 4-5s4 2 4 5",
  ai: "M8 8h8v8H8z M12 3v3 M12 18v3 M3 12h3 M18 12h3 M5 5l2 2 M17 17l2 2",
  beauty: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M6 20c1.5-3.5 10.5-3.5 12 0",
  cooking: "M4 12h16v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z M8 8V6 M12 8V5 M16 8V6",
  driving: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 12m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M5 12h5 M14 12h5 M12 14v7",
  craft: "M12 3l7 4v10l-7 4-7-4V7z M12 3v18 M5 7l7 4 7-4",
};

/**
 * Minimal stroke SVG icon for course category recognition.
 */
export function CourseIcon({ iconKey, className }: CourseIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d={ICON_PATHS[iconKey]} />
    </svg>
  );
}
