"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./NavigationAid.module.css";

export const DEFAULT_GO_TO_TOP_THRESHOLD = 320;

export function shouldShowGoToTop(
  scrollOffset: number,
  threshold: number = DEFAULT_GO_TO_TOP_THRESHOLD
): boolean {
  return scrollOffset >= threshold;
}

interface GoToTopProps {
  label: string;
  ariaLabel: string;
  tooltip: string;
  threshold?: number;
}

export function GoToTop({
  label,
  ariaLabel,
  tooltip,
  threshold = DEFAULT_GO_TO_TOP_THRESHOLD,
}: GoToTopProps) {
  const [visible, setVisible] = useState(false);
  const activeContainerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    function readScrollMetrics(): {
      maxOffset: number;
      activeContainer: HTMLElement | null;
    } {
      const windowY =
        window.scrollY ||
        window.pageYOffset ||
        document.documentElement.scrollTop ||
        0;

      let maxOffset = windowY;
      let activeContainer: HTMLElement | null = null;

      const containers = document.querySelectorAll<HTMLElement>(
        '[data-smkc-scroll-container="true"]'
      );
      for (const el of containers) {
        if (el.scrollTop > maxOffset) {
          maxOffset = el.scrollTop;
          activeContainer = el;
        }
      }

      return { maxOffset, activeContainer };
    }

    function handleScroll() {
      const { maxOffset, activeContainer } = readScrollMetrics();
      activeContainerRef.current = activeContainer;
      setVisible(shouldShowGoToTop(maxOffset, threshold));
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("scroll", handleScroll, {
      capture: true,
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("scroll", handleScroll, { capture: true });
    };
  }, [threshold]);

  function handleScrollToTop() {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior: ScrollBehavior = prefersReducedMotion ? "auto" : "smooth";

    const container = activeContainerRef.current;
    if (container && container.scrollTop > 0) {
      container.scrollTo({ top: 0, behavior });
    } else {
      window.scrollTo({ top: 0, behavior });
    }
  }

  if (!visible) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={handleScrollToTop}
      aria-label={ariaLabel}
      title={tooltip}
      className={styles.goToTopButton}
    >
      <svg
        className={styles.navIcon}
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M10 15V5M10 5L5 10M10 5L15 10"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span>{label}</span>
    </button>
  );
}
