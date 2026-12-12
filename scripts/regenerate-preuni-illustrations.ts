/**
 * Regenerate the 49 static PreUni lesson illustrations so each one is
 * specific to its lesson: motif rotates by lesson (not just module), and
 * the chips under the title carry keywords from that lesson's title.
 * Module gradient palettes are preserved from the existing files.
 *
 * Usage: npx tsx scripts/regenerate-preuni-illustrations.ts
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { getPreUniCourse } from "../shared/preUniversityMentorshipCourse";

const PUBLIC_DIR = resolve(process.cwd(), "client/public");
const FONT =
  "system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, Helvetica, Arial, sans-serif";

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function keywordsOf(title: string): string[] {
  const stop = new Set([
    "the", "and", "for", "with", "your", "you", "are", "from", "into",
    "how", "what", "when", "this", "that", "based", "using", "build",
    "building", "make", "making", "take",
  ]);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const word of title.toLowerCase().split(/[^a-z0-9]+/)) {
    if (word.length < 4 || stop.has(word) || seen.has(word)) continue;
    seen.add(word);
    out.push(word);
    if (out.length === 3) break;
  }
  return out;
}

function wrapTitle(title: string): string[] {
  const words = title.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length > 34 && current) {
      lines.push(current);
      current = word;
    } else {
      current = (current + " " + word).trim();
    }
    if (lines.length === 2) break;
  }
  if (current && lines.length < 3) lines.push(current);
  return lines.slice(0, 2).map(line => line.trim());
}

function motifSvg(motif: number, accent: string, accent2: string): string {
  const parts: string[] = [];
  if (motif === 0) {
    parts.push(
      `<path d="M120 300 C 240 300, 260 210, 400 210 S 560 150, 680 120" fill="none" stroke="${accent}" stroke-width="5" stroke-dasharray="14 10" stroke-linecap="round"/>`,
      `<circle cx="120" cy="300" r="12" fill="${accent}"/><circle cx="120" cy="300" r="5" fill="#101d35"/>`,
      `<circle cx="400" cy="210" r="10" fill="${accent}"/>`,
      `<path d="M680 92 L680 136 M680 92 L716 104 L680 118" stroke="${accent}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    );
  } else if (motif === 1) {
    for (let i = 0; i < 4; i++) {
      const stepH = 34 + i * 30;
      const x = 150 + i * 120;
      parts.push(
        `<rect x="${x}" y="${330 - stepH}" width="96" height="${stepH}" rx="8" fill="${i === 3 ? accent : accent2}" opacity="${0.55 + i * 0.15}"/>`
      );
    }
    parts.push(
      `<path d="M150 296 L246 266 L366 236 L486 206 L582 176" fill="none" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>`,
      `<circle cx="582" cy="176" r="10" fill="${accent}"/>`
    );
  } else if (motif === 2) {
    parts.push(
      `<circle cx="400" cy="220" r="96" fill="none" stroke="${accent}" stroke-width="4"/>`,
      `<circle cx="400" cy="220" r="64" fill="none" stroke="${accent2}" stroke-width="4"/>`,
      `<circle cx="400" cy="220" r="34" fill="none" stroke="${accent}" stroke-width="4"/>`,
      `<circle cx="400" cy="220" r="12" fill="${accent}"/>`,
      `<line x1="408" y1="212" x2="512" y2="118" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>`,
      `<path d="M512 118 L478 120 M512 118 L510 152" stroke="${accent}" stroke-width="5" fill="none" stroke-linecap="round"/>`
    );
  } else if (motif === 3) {
    parts.push(
      `<path d="M300 170 A 95 95 0 1 1 360 300" fill="none" stroke="${accent}" stroke-width="6" stroke-linecap="round"/>`,
      `<path d="M500 270 A 95 95 0 1 1 440 140" fill="none" stroke="${accent2}" stroke-width="6" stroke-linecap="round"/>`,
      `<circle cx="400" cy="220" r="14" fill="${accent}"/>`
    );
  } else if (motif === 4) {
    parts.push(
      `<path d="M110 260 Q 400 120 690 260" fill="none" stroke="${accent}" stroke-width="6" stroke-linecap="round"/>`,
      `<line x1="110" y1="260" x2="110" y2="320" stroke="${accent}" stroke-width="6"/>`,
      `<line x1="690" y1="260" x2="690" y2="320" stroke="${accent}" stroke-width="6"/>`,
      `<line x1="255" y1="216" x2="255" y2="320" stroke="${accent2}" stroke-width="5"/>`,
      `<line x1="400" y1="200" x2="400" y2="320" stroke="${accent2}" stroke-width="5"/>`,
      `<line x1="545" y1="216" x2="545" y2="320" stroke="${accent2}" stroke-width="5"/>`,
      `<circle cx="110" cy="252" r="11" fill="${accent}"/><circle cx="690" cy="252" r="11" fill="${accent}"/>`
    );
  } else if (motif === 5) {
    const bars = [70, 104, 88, 132, 158];
    bars.forEach((barH, i) => {
      parts.push(
        `<rect x="${170 + i * 92}" y="${330 - barH}" width="58" height="${barH}" rx="8" fill="${i === bars.length - 1 ? accent : accent2}" opacity="0.85"/>`
      );
    });
    parts.push(`<line x1="140" y1="330" x2="660" y2="330" stroke="${accent}" stroke-width="3"/>`);
  } else {
    parts.push(
      `<circle cx="400" cy="220" r="92" fill="none" stroke="${accent}" stroke-width="4"/>`,
      `<polygon points="400,150 424,220 400,290 376,220" fill="${accent2}" opacity="0.9"/>`,
      `<circle cx="400" cy="220" r="11" fill="${accent}"/>`,
      `<text x="400" y="122" text-anchor="middle" font-family="${FONT}" font-size="16" font-weight="800" fill="${accent}">N</text>`
    );
  }
  return parts.join("\n        ");
}

function main() {
  const course = getPreUniCourse();
  let updated = 0;
  course.modules.forEach((mod, moduleIndex) => {
    mod.lessons.forEach((lesson, lessonIndex) => {
      const file = `piq-explainer-preuni-m${moduleIndex + 1}-l${lessonIndex + 1}.svg`;
      const path = resolve(PUBLIC_DIR, file);
      let stops = ["#0c2233", "#134e4a"];
      let accent = "#2dd4bf";
      try {
        const existing = readFileSync(path, "utf8");
        const found = [...existing.matchAll(/stop-color="([^"]+)"/g)].map(m => m[1]);
        if (found.length >= 2) stops = [found[0], found[1]];
        const chip = existing.match(
          /<rect x="40" y="36" width="248" height="34" rx="17" fill="([^"]+)"/
        );
        if (chip) accent = chip[1];
      } catch {
        // New file: fall back to defaults.
      }

      const globalIndex = moduleIndex * 7 + lessonIndex;
      const motif = globalIndex % 7;
      const accent2 = stops[1];
      const titleLines = wrapTitle(lesson.title);
      const keywords = keywordsOf(lesson.title);
      const steps = lesson.framework.steps.slice(0, 3).map(step =>
        step.length > 44 ? `${step.slice(0, 41)}…` : step
      );
      const chipWidths = keywords.map(word => 40 + word.length * 13);
      const totalChips =
        chipWidths.reduce((sum, w) => sum + w + 16, -16) || 0;
      let chipX = Math.max(40, (800 - totalChips) / 2);
      const chips = keywords
        .map((word, i) => {
          const w = chipWidths[i];
          const svg = `<rect x="${chipX}" y="462" width="${w}" height="32" rx="16" fill="none" stroke="${accent}" stroke-width="2"/><text x="${chipX + w / 2}" y="483" text-anchor="middle" font-family="${FONT}" font-size="14" font-weight="700" fill="${accent}">${esc(word)}</text>`;
          chipX += w + 16;
          return svg;
        })
        .join("");

      const bottomSteps = steps
        .map((step, i) => {
          const x = 170 + i * 170;
          return `<circle cx="${x}" cy="535" r="15" fill="${accent}"/><text x="${x}" y="540" text-anchor="middle" font-family="${FONT}" font-size="13" font-weight="800" fill="#101d35">${i + 1}</text><text x="${x}" y="566" text-anchor="middle" font-family="${FONT}" font-size="12" font-weight="600" fill="#a8b3c7">${esc(step)}</text>`;
        })
        .join("");

      const titleSvg = titleLines
        .map(
          (line, i) =>
            `<text x="400" y="${398 + i * 40}" text-anchor="middle" font-family="${FONT}" font-size="30" font-weight="800" fill="#f7f3e8">${esc(line)}</text>`
        )
        .join("");

      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600" role="img" aria-label="${esc(lesson.illustration.visualAlt)}">
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${stops[0]}"/><stop offset="1" stop-color="${stops[1]}"/></linearGradient></defs>
  <rect width="800" height="600" fill="url(#bg)" rx="16"/>
  <circle cx="720" cy="60" r="130" fill="${accent}" opacity="0.10"/><circle cx="70" cy="540" r="110" fill="${accent}" opacity="0.08"/>
        ${motifSvg(motif, accent, accent2)}
  <rect x="40" y="36" width="248" height="34" rx="17" fill="${accent}"/>
  <text x="164" y="58" text-anchor="middle" font-family="${FONT}" font-size="15" font-weight="800" letter-spacing="1.5" fill="#101d35">MODULE ${moduleIndex + 1} · LESSON ${lessonIndex + 1}</text>
  <text x="760" y="58" text-anchor="end" font-family="${FONT}" font-size="13" font-weight="700" letter-spacing="1.2" fill="#a8b3c7">${esc(lesson.milestone.replace(/^—\s*/, "").toUpperCase())}</text>
  ${titleSvg}
  ${chips}
  <line x1="110" y1="520" x2="690" y2="520" stroke="${accent}" stroke-width="2" opacity="0.45"/>
  ${bottomSteps}
</svg>
`;
      writeFileSync(path, svg, "utf8");
      updated++;
    });
  });
  console.log(JSON.stringify({ updated }));
}

main();
