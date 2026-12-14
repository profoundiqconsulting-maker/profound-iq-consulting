# Senior Course Cover Illustrations — UniPath Explore

Lightweight cover art for course cards on the senior learner portal
(`/portal/senior/courses` and the dashboard explore section). One consistent
4:3 SVG system: every course gets a cover with no extra upload step.

- **Files:** `client/public/assets/course-covers/<key>.svg` (800×600, 4:3)
- **Size:** ~1.0–1.5 KB per file (budget: < 50 KB) — vector, cache-friendly
- **Registry:** `shared/courseCovers.ts` — `courseCoverFor({ slug, category })`
  resolves subject override → slug keyword → category → default
- **Rendering:** `client/src/components/ExploreCourseCard.tsx` — a real course
  photo (`coverImage` / DB `coverImageUrl`) always wins; the illustration is
  the fallback and is rendered `object-contain` on the cream ground so the
  whole motif stays visible at card size

## Shared template & palette

Every illustration uses the same stage so cards read as one set:

| Token | Hex | Use |
| --- | --- | --- |
| Cream ground | `#fbf6ea` | Background (matches card/banner cream) |
| Navy | `#16243d` | Primary motif shapes, hill band — ~12.5:1 on cream |
| Gold | `#c9a34e` | Sun, accents — large shapes only |
| Deep gold | `#8b5e14` | Outlines/details on cream — ~5.9:1, used at large sizes |
| Teal | `#1f7a5c` / `#35a184` | Growth/nature accents — ~5:1 on cream |
| Rust | `#b3543f` | Creative/wellness accents only |

Consistent elements: gold sun with halo ring (top-right), three small dot
accents (top-left), navy hill band along the bottom, one large central motif.

**Senior-friendly rules applied:** single clear subject per cover; no text in
the artwork; minimum stroke weight ~11 units on the 800-wide canvas (≈5 px at
card width); motifs kept in the central 200–600 px safe zone so they survive
small sizes and `object-contain` letterboxing; strong light/dark contrast
(navy or deep gold on cream, cream on navy).

## Category covers (all courses in the category)

### AI & Digital — `ai-digital.svg`
- **Concept:** Navy monitor with a gold four-point spark on a cream screen,
  circuit nodes trailing left, gold cursor arrow bottom-right.
- **Alt text:** “Illustration of a computer screen with a gold spark and circuit dots, representing artificial intelligence and digital skills”
- **Generation prompt:** “Flat vector illustration, 4:3, on a warm cream background: a large navy computer monitor centered, gold four-point star sparkle on its cream screen, simple circuit lines with round nodes trailing to the left, gold cursor arrow at bottom right, gold sun circle top-right corner, dark navy hill along the bottom, minimal shapes, thick outlines, high contrast, no text, children's educational poster style”

### Business & Analytics — `business-analytics.svg`
- **Concept:** Three ascending bars (navy, deep gold, teal) with a navy trend
  arrow, axis line, magnifying glass at the top bar.
- **Alt text:** “Illustration of three rising bars with an upward arrow and a magnifying glass, representing business data and analytics”
- **Generation prompt:** “Flat vector illustration, 4:3, on a warm cream background: three thick rounded bar-chart columns rising left to right in navy, deep gold and teal, bold navy upward trend arrow above them, magnifying glass over the tallest bar, gold sun top-right, navy hill at bottom, simple high-contrast shapes, no numbers, no text”

### Education & Research — `education-research.svg`
- **Concept:** Open book (white pages, navy outline) with teal/gold reading
  lines and a magnifying glass overlapping the top-right page.
- **Alt text:** “Illustration of an open book with reading lines and a magnifying glass, representing education and research”
- **Generation prompt:** “Flat vector illustration, 4:3, on a warm cream background: a large open book viewed from the front, white pages with thick navy outline, a few short teal and gold horizontal lines as text, magnifying glass overlapping the upper right corner, gold sun top-right, navy hill at bottom, simple bold shapes, no letters, no text”

### Communication & Career — `communication-career.svg`
- **Concept:** Large navy speech bubble with cream lines, smaller gold bubble
  overlapping in front with navy lines.
- **Alt text:** “Illustration of two speech bubbles, representing communication and career skills”
- **Generation prompt:** “Flat vector illustration, 4:3, on a warm cream background: two overlapping rounded speech bubbles, big navy bubble behind with white lines inside, smaller gold bubble in front with navy lines, gold sun top-right, navy hill at bottom, minimal high-contrast shapes, no words or letters inside the bubbles”

### Leadership & Workplace — `leadership-workplace.svg`
- **Concept:** Gold flag on a tall navy pole rising from the hill, two small
  cream hills at its base.
- **Alt text:** “Illustration of a gold flag on a pole above two small hills, representing leadership and workplace success”
- **Generation prompt:** “Flat vector illustration, 4:3, on a warm cream background: a tall navy flagpole centered with a large gold triangular flag flying to the right, two small cream hills at the base, gold sun top-right, dark navy ground band at bottom, extremely simple bold shapes, high contrast, no text”

### Personal Development — `personal-development.svg` (also the default)
- **Concept:** Green sprout with two leaves growing from a deep-gold soil
  mound, small gold/navy energy dots around the leaves.
- **Alt text:** “Illustration of a green sprout with two leaves growing from a mound of soil, representing personal growth”
- **Generation prompt:** “Flat vector illustration, 4:3, on a warm cream background: a simple green plant sprout with a curved stem and two large leaves growing from a brown-gold soil mound in the center, small gold and navy dots floating around, gold sun top-right, navy hill at bottom, bold simple shapes, high contrast, no text”

## Subject covers (flagship senior-relevant courses)

### Personal finance — `finance.svg` (`personal-finance-management-essentials`)
- **Concept:** Navy piggy bank (gold snout, coin slot) with a gold coin
  hovering above the slot.
- **Alt text:** “Illustration of a piggy bank with a gold coin dropping into the slot, representing personal finance”
- **Generation prompt:** “Flat vector illustration, 4:3, on a warm cream background: a friendly navy piggy bank side view in the center with a gold snout and a gold coin dropping into the slot on its back, gold sun top-right, navy hill at bottom, thick simple shapes, high contrast, no currency symbols or text”

### Digital literacy — `digital-literacy.svg` (`digital-literacy-and-etiquette`)
- **Concept:** Navy smartphone with a teal tick on a cream screen; gold
  shield with navy tick overlapping bottom-right.
- **Alt text:** “Illustration of a smartphone with a tick on screen and a protective shield, representing safe digital literacy”
- **Generation prompt:** “Flat vector illustration, 4:3, on a warm cream background: a large navy smartphone in the center with a cream screen and a bold teal checkmark, a gold protective shield with a navy checkmark overlapping its lower right corner, gold sun top-right, navy hill at bottom, simple high-contrast shapes, no text”

### Creative arts — `creative-arts.svg` (`creativity-and-innovation`)
- **Concept:** White artist palette (navy outline) with five paint dots in
  gold/teal/navy/rust and a paintbrush resting on top.
- **Alt text:** “Illustration of an artist palette with colourful paint dots and a brush, representing creative arts”
- **Generation prompt:** “Flat vector illustration, 4:3, on a warm cream background: a white artist's palette with thick navy outline and a thumb hole, five round paint blobs in gold, teal, navy, rust red and deep gold, a paintbrush lying across the top, gold sun top-right, navy hill at bottom, simple bold shapes, no text”

### Wellness — `wellness.svg` (`emotional-intelligence-mastery`)
- **Concept:** Large rust-red heart with cream leaf-vein lines running down
  the center.
- **Alt text:** “Illustration of a heart with leaf veins, representing emotional wellbeing and wellness”
- **Generation prompt:** “Flat vector illustration, 4:3, on a warm cream background: one large rust-red heart in the center with simple cream leaf-vein lines running vertically through it, two small teal and gold dots beside it, gold sun top-right, navy hill at bottom, minimal bold shapes, high contrast, no text”

### Resilience — `resilience.svg` (`adaptability-and-resilience`)
- **Concept:** Sturdy deep-gold trunk with a three-circle teal canopy, wind
  swirls curling on both sides.
- **Alt text:** “Illustration of a strong tree with wind swirls on both sides, representing resilience and adaptability”
- **Generation prompt:** “Flat vector illustration, 4:3, on a warm cream background: a strong tree in the center with a thick brown-gold trunk and a round canopy made of three teal circles, two curved navy wind swirls on either side, gold sun top-right, navy hill at bottom, simple bold shapes, high contrast, no text”

### Lifelong learning — `lifelong-learning.svg` (`pre-university-mentorship`)
- **Concept:** Navy graduation cap with gold trim and tassel, resting on a
  three-book stack (teal, gold, navy).
- **Alt text:** “Illustration of a graduation cap resting on a stack of books, representing lifelong learning and university readiness”
- **Generation prompt:** “Flat vector illustration, 4:3, on a warm cream background: a navy graduation cap with gold trim and a gold tassel centered above a neat stack of three horizontal books in teal, gold and navy, gold sun top-right, navy hill at bottom, simple bold high-contrast shapes, no text on the books”

## Adding a new cover

1. Add the SVG to `client/public/assets/course-covers/` following the shared
   template (cream ground, gold sun, navy hill, central motif, safe zone
   x 200–600), keeping it under 50 KB — hand-written SVGs here are ~1–1.5 KB.
2. Register it in `shared/courseCovers.ts` (`COURSE_COVERS`) with descriptive
   alt text, and map it by slug, keyword, or category in `courseCoverFor`.
3. Extend `shared/courseCovers.test.ts` for the new mapping.
4. Generated-image alternative: use the per-type prompt above, then export a
   flat 4:3 SVG/PNG, compress to < 50 KB, and verify the motif reads clearly
   at 340 px wide before shipping.
