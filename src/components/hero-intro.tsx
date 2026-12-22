"use client";

import { motion } from "framer-motion";

/**
 * Shows the tagline from /admin. The first sentence becomes the headline and
 * anything after it the paragraph underneath.
 */
export function HeroIntro({ tagline }: { tagline: string }) {
  const [, headline, rest] = tagline.match(/^(.+?[.!?])\s+([\s\S]+)$/) ?? [null, tagline, ""];
  // A long single sentence reads better a little smaller.
  const size = headline.length > 60 ? "text-2xl sm:text-4xl" : "text-4xl sm:text-6xl";

  return (
    <>
      <h1 className={`text-balance font-hero font-bold leading-tight tracking-tight ${size}`}>
        <span className="sr-only">{headline}</span>
        <span aria-hidden>
          {headline.split(" ").map((word, i) => (
            <span key={i}>
              <motion.span
                className="inline-block"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 + i * 0.06, ease: [0.22, 1, 0.36, 1] }}
              >
                {word}
              </motion.span>{" "}
            </span>
          ))}
        </span>
      </h1>
      {rest && (
        <motion.p
          className="mx-auto mt-6 max-w-2xl text-balance text-base leading-relaxed text-[var(--text-muted)] sm:text-lg"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {rest}
        </motion.p>
      )}
    </>
  );
}
