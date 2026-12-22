/** Turns a README into a short summary, a description and a few highlights. */

const BOILERPLATE =
  /(laravel is a web application framework|bootstrapped with \[?`?create-next-app|this template provides a minimal setup|bootstrapped with \[?create react app|progressive node\.js|production-ready template for building)/i;

function plain(markdown: string) {
  return markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/(\*\*|__|`|~~)/g, "")
    .replace(/(^|\s)[*_](\S[^*_]*)[*_](?=\s|[.,;:!?]|$)/g, "$1$2")
    .replace(/\s+/g, " ")
    .trim();
}

function clip(text: string, max: number) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const sentence = cut.match(/^.*[.!?](?=\s|$)/)?.[0];
  if (sentence && sentence.length > max * 0.4) return sentence;
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:\s]+$/, "")}…`;
}

export function parseReadme(readme: string) {
  const empty = { summary: "", description: "", highlights: [] as string[], liveUrl: null as string | null };
  if (!readme || BOILERPLATE.test(readme)) return empty;

  const text = readme
    .replace(/\r/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/^(```|~~~)[\s\S]*?^\1.*$/gm, "");

  const paragraphs: string[] = [];
  let bullets: string[] = [];
  for (const block of text.split(/\n\s*\n/)) {
    const lines = block
      .split("\n")
      .map((l) => l.replace(/^\s*>\s?/, ""))
      .filter((l) => l.trim() && !/^#{1,6}\s/.test(l) && !/^(-{3,}|={3,}|\*{3,})\s*$/.test(l));
    if (lines.length === 0) continue;
    const items = lines.filter((l) => /^\s*([-*+]|\d+[.)])\s+/.test(l));
    if (items.length > 0) {
      // Links-only lists (tables of contents, demo links) aren't highlights.
      const usable = items
        .filter((l) => !/^\s*([-*+]|\d+[.)])\s+\[[^\]]*\]\([^)]*\)\s*$/.test(l) && !/https?:\/\//.test(l))
        .map((l) => clip(plain(l.replace(/^\s*([-*+]|\d+[.)])\s+(\[[ x]\]\s+)?/, "")), 140))
        .filter((l) => l.length > 12 && !/^(do|check|read|step \d+)\b[^:]*:/i.test(l));
      if (bullets.length === 0 && usable.length >= 2) bullets = usable.slice(0, 4);
      continue;
    }
    if (lines.some((l) => /^\s*\|/.test(l))) continue;
    const paragraph = plain(lines.join(" "));
    if (paragraph.length >= 40 && !/https?:\/\//.test(paragraph)) paragraphs.push(paragraph);
  }

  const liveLine = text
    .split("\n")
    .find((l) => /\b(live|demo|try it)\b/i.test(l) && /https?:\/\//.test(l));
  const liveUrl =
    liveLine
      ?.match(/https?:\/\/[^\s)>\]"'`|*]+/g)
      ?.map((u) => u.replace(/[.,;]+$/, ""))
      .find((u) => /^https?:\/\/[\w-]+(\.[\w-]+)+([/?#]|$)/.test(u) && !/(github\.com|youtu\.?be|localhost|127\.0\.0\.1|shields\.io)/i.test(u)) ?? null;

  return {
    summary: paragraphs[0] ? clip(paragraphs[0], 160) : "",
    description: clip(paragraphs.slice(0, 2).join(" "), 600),
    highlights: bullets,
    liveUrl,
  };
}
