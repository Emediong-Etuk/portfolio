"use client";

import clsx from "clsx";
import type { ReactNode } from "react";

/** Wraps a card so a soft accent glow follows the pointer across it. */
export function Spotlight({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={clsx("spotlight", className)}
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--x", `${e.clientX - box.left}px`);
        e.currentTarget.style.setProperty("--y", `${e.clientY - box.top}px`);
      }}
    >
      {children}
    </div>
  );
}
