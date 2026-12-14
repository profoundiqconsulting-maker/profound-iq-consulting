/* Discover — replicates profoundiqconsulting.com/discover: hero, free-text interest
   matcher with suggestion chips, best-match pathway card(s), careers,
   combinations, sign-up CTAs, WhatsApp share and the no-match panel. */
import { useState, type FormEvent } from "react";
import { Link } from "wouter";
import { SocialIcon } from "@/components/SocialMediaIcons";
import { SiteNavigation } from "@/components/SiteNavigation";
import {
  COMMON_SUBJECTS,
  COMPULSORY_NOTE,
  DISCOVER_CHIPS,
  matchDiscover,
  type DiscoverCard,
  type DiscoverMatch,
} from "@shared/discoverMatcher";

type Submitted = { text: string; match: DiscoverMatch | null };

const subjectChip =
  "inline-block rounded-full bg-[#2e8b57] text-white ring-2 ring-[#2e8b57]/30 px-3 py-1 text-xs font-medium";
const lightChip =
  "inline-block rounded-full bg-[#e4f1f8] text-[#073f63] px-3 py-1 text-xs font-medium";
const toggleBtn =
  "text-xs font-semibold text-[#0f6ea8] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f6ea8] focus-visible:ring-offset-2 rounded-sm";

function MatchCard({
  card,
  isBest,
  registerHref,
  expanded,
  onToggle,
}: {
  card: DiscoverCard;
  isBest: boolean;
  registerHref: string;
  expanded: Record<string, boolean>;
  onToggle: (key: string) => void;
}) {
  const headerBg = isBest ? "#0f6ea8" : card.accent;
  const sectionLabelColor = isBest ? "#0f6ea8" : card.accent;
  const otherSubjects = card.trackSubjects.filter(s => !card.subjects.includes(s));
  const combosHref = `/pathways/combinations?p=${encodeURIComponent(card.pathway)}&s=${encodeURIComponent(card.subjects.join(", "))}`;
  const subjectsKey = `${card.pathway}-${card.track}`;

  return (
    <div
      className={`overflow-hidden rounded-xl border bg-white shadow-sm ${isBest ? "border-[#0f6ea8]" : "border-gray-200"}`}
    >
      <div className="flex items-center justify-between px-5 py-3" style={{ backgroundColor: headerBg }}>
        <div>
          <div className="text-base font-bold text-white">{card.pathway}</div>
          <div className="text-sm text-white/80">Track: {card.track}</div>
        </div>
        <div className="text-right text-white">
          <div className="text-2xl font-extrabold leading-none">{card.percent}%</div>
          <div className="text-[11px] uppercase tracking-wide text-white/70">match</div>
        </div>
      </div>

      <div className="space-y-4 p-5">
        <div>
          <div className="mb-2 text-xs font-bold uppercase tracking-wide" style={{ color: sectionLabelColor }}>
            The subject your answer points to
          </div>
          <div className="flex flex-wrap gap-1.5">
            {card.subjects.map(subject => (
              <span key={subject} className={subjectChip}>
                {subject}
              </span>
            ))}
          </div>
          {otherSubjects.length > 0 ? (
            <div className="mt-3">
              <button
                type="button"
                className={toggleBtn}
                aria-expanded={!!expanded[`${subjectsKey}-subjects`]}
                aria-controls={`${subjectsKey}-subjects`}
                onClick={() => onToggle(`${subjectsKey}-subjects`)}
              >
                {expanded[`${subjectsKey}-subjects`]
                  ? "Hide the other subjects"
                  : `Show the other ${otherSubjects.length} subjects in ${card.track}`}
              </button>
              {expanded[`${subjectsKey}-subjects`] ? (
                <div id={`${subjectsKey}-subjects`} className="mt-2">
                  <div className="flex flex-wrap gap-1.5">
                    {otherSubjects.map(subject => (
                      <span key={subject} className={lightChip}>
                        {subject}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-gray-500">
                    These are the other subjects in the {card.track} track. You wouldn&apos;t take all of them.
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        <div>
          <div className="mb-2 text-xs font-bold uppercase tracking-wide" style={{ color: sectionLabelColor }}>
            Everyone takes these four
          </div>
          <div className="flex flex-wrap gap-1.5">
            {COMMON_SUBJECTS.map(subject => (
              <span key={subject} className={lightChip}>
                {subject}
              </span>
            ))}
          </div>
          <p className="mt-2 text-xs text-gray-500">{COMPULSORY_NOTE}</p>
        </div>

        <div>
          <div className="mb-2 text-xs font-bold uppercase tracking-wide" style={{ color: sectionLabelColor }}>
            Careers from {card.subjects.join(", ")}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {card.careersShown.map(career => (
              <span key={career} className={subjectChip}>
                {career}
              </span>
            ))}
          </div>
          {card.careersOther.length > 0 ? (
            <div className="mt-3">
              <button
                type="button"
                className={toggleBtn}
                aria-expanded={!!expanded[`${subjectsKey}-careers`]}
                aria-controls={`${subjectsKey}-careers`}
                onClick={() => onToggle(`${subjectsKey}-careers`)}
              >
                {expanded[`${subjectsKey}-careers`]
                  ? "Hide the other careers"
                  : `Show the other ${card.careersOther.length} careers in ${card.track}`}
              </button>
              {expanded[`${subjectsKey}-careers`] ? (
                <div id={`${subjectsKey}-careers`} className="mt-2">
                  <div className="flex flex-wrap gap-1.5">
                    {card.careersOther.map(career => (
                      <span key={career} className={lightChip}>
                        {career}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-gray-500">
                    These are the other careers in the {card.track} track. They&apos;re nearby, but not what you asked about.
                  </p>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="rounded-lg border border-[#2e8b57]/25 bg-[#f0f7f3] p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="text-xs font-bold uppercase tracking-wide text-[#2e8b57]">
              Combinations you can choose
            </div>
            <span className="text-xs text-gray-500">
              {card.combinationsCount} approved combinations include {card.subjects.join(", ")}
            </span>
          </div>
          <ul className="mt-2 space-y-1">
            {card.combinationsSample.map(combo => (
              <li key={combo} className="text-sm text-gray-700">
                {combo}
              </li>
            ))}
          </ul>
          <a
            href={combosHref}
            className="mt-2 inline-block text-sm font-semibold text-[#0f6ea8] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f6ea8] focus-visible:ring-offset-2 rounded-sm"
          >
            See all of them →
          </a>
        </div>

        {isBest ? (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Link
              href={registerHref}
              className="rounded bg-[#0f6ea8] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0b5686] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f6ea8] focus-visible:ring-offset-2"
            >
              Save to My Plan
            </Link>
            <Link
              href={registerHref}
              className="rounded border border-[#0f6ea8] px-4 py-2 text-sm font-semibold text-[#0f6ea8] transition hover:bg-[#e4f1f8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f6ea8] focus-visible:ring-offset-2"
            >
              Talk to my career teacher
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function Discover() {
  const [interest, setInterest] = useState("");
  const [submitted, setSubmitted] = useState<Submitted | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const toggle = (key: string) =>
    setExpanded(prev => ({ ...prev, [key]: !prev[key] }));

  const runMatch = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setSubmitted({ text: trimmed, match: matchDiscover(trimmed) });
    setExpanded({});
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    runMatch(interest);
  };

  const onChip = (chip: string) => {
    setInterest(chip);
    runMatch(chip);
  };

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const whatsappText = encodeURIComponent(
    `I found my Senior School pathway match on the Profound IQ Career Guidance System. Try it free: ${origin}/discover`,
  );
  const registerHref = "/auth?mode=register&returnTo=%2Fdiscover";

  return (
    <div className="flex min-h-screen flex-col bg-[#f3f8fb] text-gray-800">
      <SiteNavigation variant="public" />

      <div className="border-b-4 border-[#0f6ea8] bg-[#073f63] bg-no-repeat text-white">
        <div className="mx-auto w-[min(1160px,calc(100%-2.5rem))] py-10 sm:py-12">
          <div className="text-xs font-bold uppercase tracking-widest text-[#a7d3e8]">
            Interest matching
          </div>
          <h1 className="mt-2 font-serif text-[clamp(2rem,4vw,3rem)] leading-tight text-white">
            Discover my pathway
          </h1>
          <p className="mt-3 max-w-[64ch] text-[#e3f1f9] sm:text-lg">
            Tell us what you enjoy, in your own words, and we&apos;ll show you the Senior
            School pathways that fit you best.
          </p>
        </div>
      </div>

      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-6 py-10">
          <form className="flex flex-col gap-3 sm:flex-row" onSubmit={onSubmit}>
            <label htmlFor="discover-interest" className="sr-only">
              What do you enjoy?
            </label>
            <input
              id="discover-interest"
              type="text"
              value={interest}
              onChange={event => setInterest(event.target.value)}
              placeholder="e.g. I love singing, fixing things, or helping people"
              autoComplete="off"
              className="flex-1 rounded-lg border-gray-300 px-4 py-3 shadow-sm focus:border-[#0f6ea8] focus:ring-[#0f6ea8]"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#2e8b57] px-7 py-3 font-semibold text-white transition hover:bg-[#26734a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2e8b57] focus-visible:ring-offset-2 disabled:opacity-60"
            >
              Discover
            </button>
          </form>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <span>Try:</span>
            {DISCOVER_CHIPS.map(chip => (
              <button
                key={chip}
                type="button"
                onClick={() => onChip(chip)}
                className="rounded-full border border-gray-300 px-3 py-1 transition hover:border-[#0f6ea8] hover:text-[#0f6ea8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f6ea8] focus-visible:ring-offset-2"
              >
                {chip}
              </button>
            ))}
          </div>

          <div className="mt-5 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-600">
            Not sure how to put it in words?{" "}
            <Link
              href="/careerpath"
              className="font-semibold text-[#0f6ea8] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f6ea8] focus-visible:ring-offset-1 rounded-sm"
            >
              Take the interest quiz
            </Link>{" "}
            . Answer a few quick questions and we&apos;ll find the pathways for you.
          </div>

          {submitted ? (
            <div className="mt-10" aria-live="polite">
              {submitted.match ? (
                <>
                  <div className="mb-4 flex flex-wrap items-center gap-1.5 text-sm text-gray-600">
                    <span>
                      Based on{" "}
                      <span className="font-semibold text-[#073f63]">“{submitted.text}”</span> we
                      noticed:
                    </span>
                    {submitted.match.tags.map(tag => (
                      <span
                        key={tag}
                        className="inline-block rounded-full bg-[#e4f1f8] px-3 py-1 text-xs font-medium text-[#073f63]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="mb-2 text-xs font-bold uppercase tracking-wide text-[#2e8b57]">
                        Best match
                      </div>
                      <MatchCard
                        card={submitted.match.best}
                        isBest
                        registerHref={registerHref}
                        expanded={expanded}
                        onToggle={toggle}
                      />
                    </div>

                    {submitted.match.others.map(card => (
                      <div key={`${card.pathway}-${card.track}`}>
                        <div className="mb-2 mt-6 text-xs font-bold uppercase tracking-wide text-gray-400">
                          Other pathways that fit
                        </div>
                        <MatchCard
                          card={card}
                          isBest={false}
                          registerHref={registerHref}
                          expanded={expanded}
                          onToggle={toggle}
                        />
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 bg-[#f0f7f3] p-4">
                    <span className="text-sm text-gray-700">
                      Happy with your match? Share it with someone.
                    </span>
                    <a
                      href={`https://wa.me/?text=${whatsappText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Share on WhatsApp"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#2e8b57] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#26734a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2e8b57] focus-visible:ring-offset-2"
                    >
                      <SocialIcon platform="whatsapp" size={16} />
                      Share on WhatsApp
                    </a>
                  </div>
                </>
              ) : (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-6">
                  <div className="font-semibold text-amber-800">
                    We couldn&apos;t find a match for that yet.
                  </div>
                  <p className="mt-1 text-sm text-amber-700">
                    Try saying it another way, take the{" "}
                    <Link href="/careerpath" className="font-semibold underline">
                      interest quiz
                    </Link>
                    , or{" "}
                    <Link href="/pathways" className="font-semibold underline">
                      browse the pathways
                    </Link>
                    .
                  </p>
                  <p className="mt-4 border-t border-amber-200 pt-3 text-sm text-amber-800">
                    And if what is on your mind is not about school, you do not have to carry
                    it alone. Talk to an adult you trust, or call Childline Kenya on 116. It
                    is free and someone is there at any hour.
                  </p>
                </div>
              )}
            </div>
          ) : null}
        </section>
      </main>
    </div>
  );
}

