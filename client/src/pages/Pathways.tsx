/* Pathways — /pathways
 *
 * Structure modelled on the public PIQ Career Guidance pathways page
 * (profoundiqconsulting.com/pathways), analysed 2026-12-11:
 *   1. Deep-blue hero band: eyebrow, H1, one-line intro, guidance CTAs.
 *   2. "Which pathway are you interested in?" — three pathway selector
 *      cards (name, tracks line, one-line description).
 *   3. Pathway detail panel: who it suits, track cards with subject
 *      chips and sample careers.
 *   4. Progression steps from Pre-Primary to Senior School.
 *   5. "How to choose" steps linking to /discover and /careerpath.
 *   6. Compulsory-subjects note and closing call to action.
 *
 * All copy is original, written for Profound IQ Consulting. Pathway,
 * track, subject and career names are the factual CBC Senior School
 * names also used in @shared/careerPath (trackMeta) and
 * @shared/discoverMatcher.
 *
 * Imagery: flat SVG illustrations in the page palette (navy, blue,
 * green, gold) live in client/public/assets/pathways/ and are served
 * at /assets/pathways/*.svg — hero-students (800x600), pathway-*
 * banners (800x450) and track-* cards (800x500). No source media is
 * reproduced; swap any SVG for licensed photography at the same
 * aspect ratio without touching the layout.
 */
import { useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  BookOpen,
  Compass,
  FlaskConical,
  ListChecks,
  Palette,
  Trophy,
  Users,
} from "lucide-react";
import { SiteNavigation } from "@/components/SiteNavigation";
import type { LucideIcon } from "lucide-react";

type Track = {
  name: string;
  description: string;
  subjects: string[];
  careers: string[];
  image: string;
  alt: string;
};

type Pathway = {
  id: string;
  name: string;
  tracksLine: string;
  tagline: string;
  accent: string;
  accentSoft: string;
  icon: LucideIcon;
  intro: string;
  whoItSuits: string[];
  tracks: Track[];
  image: string;
  alt: string;
};

const PATHWAYS: Pathway[] = [
  {
    id: "stem",
    name: "STEM",
    tracksLine: "Pure Sciences · Applied Sciences · Technical Studies",
    tagline:
      "Science, technology, engineering and mathematics — for learners who like finding out how things work, then making things that work.",
    accent: "#0f6ea8",
    accentSoft: "#e4f1f8",
    icon: FlaskConical,
    intro:
      "STEM is the pathway for curious minds that like evidence. Learners ask how the body fights disease, why bridges stand, how code runs a phone and how food grows — then they test the answers in a laboratory, a workshop, a field or on a screen. Mathematics runs through all three tracks, so STEM learners keep quantitative doors open for university and TVET alike.",
    whoItSuits: [
      "You enjoy experiments, investigations and “why does that happen?” questions.",
      "You like mathematics used on real problems — measuring, coding, designing, building.",
      "You learn best by doing: growing, fixing, programming, testing and improving.",
    ],
    tracks: [
      {
        name: "Pure Sciences",
        description:
          "The laboratory sciences. Biology, chemistry and physics are studied in depth, with practical work at the centre — the classic foundation for health, research and analytical careers.",
        subjects: ["Biology", "Chemistry", "Physics", "General Science"],
        careers: [
          "Medical doctor",
          "Pharmacist",
          "Nurse",
          "Dentist",
          "Veterinary doctor",
          "Research scientist",
          "Actuary",
          "Statistician",
        ],
        image: "/assets/pathways/track-pure-sciences.svg",
        alt: "Illustration of a microscope and a rack of test tubes",
      },
      {
        name: "Applied Sciences",
        description:
          "Science put to work. The same scientific thinking is pointed at food production, computing and home sciences — where knowledge becomes products, systems and services.",
        subjects: ["Agriculture", "Computer Studies", "Home Science"],
        careers: [
          "Software developer",
          "Data scientist",
          "Cybersecurity analyst",
          "Agronomist",
          "Food scientist",
          "Nutritionist",
          "Agribusiness manager",
          "Hospitality manager",
        ],
        image: "/assets/pathways/track-applied-sciences.svg",
        alt: "Illustration of a laptop showing code with a growing sprout beside it",
      },
      {
        name: "Technical Studies",
        description:
          "Hands-on technical and engineering trades. Learners train with real tools, machines and materials — aircraft, buildings, circuits, engines and timber — building towards skilled, licence-ready work.",
        subjects: [
          "Aviation",
          "Building Construction",
          "Electricity",
          "Electronics",
          "Marine & Fisheries Technology",
          "Media Technology",
          "Metalwork",
          "Power Mechanics",
          "Woodwork",
        ],
        careers: [
          "Pilot",
          "Civil engineer",
          "Architect",
          "Electrical engineer",
          "Automotive engineer",
          "Aircraft maintenance engineer",
          "Welder / fabricator",
          "Broadcast technician",
        ],
        image: "/assets/pathways/track-technical-studies.svg",
        alt: "Illustration of a gear, a wrench and a hard hat",
      },
    ],
    image: "/assets/pathways/pathway-stem.svg",
    alt: "Illustration of a science flask with orbiting atoms",
  },
  {
    id: "social-sciences",
    name: "Social Sciences",
    tracksLine: "Languages & Literature · Humanities & Business Studies",
    tagline:
      "Languages, humanities, business and society — for learners who like reading, writing, speaking, and understanding people and communities.",
    accent: "#073f63",
    accentSoft: "#e8eef4",
    icon: BookOpen,
    intro:
      "Social Sciences is the pathway built around words, people and institutions. Learners study languages and literature, history, geography, religious education and business — the subjects behind law, media, finance, public service and enterprise. It suits learners who communicate well, follow current affairs, and want careers where judgement about people and society matters as much as technical skill.",
    whoItSuits: [
      "You read widely, write confidently and enjoy discussion, debate and presentation.",
      "You are curious about history, places, beliefs, economies and how communities are led.",
      "You can see yourself in business, law, media, teaching or public service one day.",
    ],
    tracks: [
      {
        name: "Languages & Literature",
        description:
          "Words as tools. Eight languages and literatures build sharp readers, writers and speakers — in Kenyan languages, regional languages and world languages alike.",
        subjects: [
          "Literature in English",
          "Fasihi ya Kiswahili",
          "Indigenous Languages",
          "Sign Language",
          "Arabic",
          "French",
          "German",
          "Mandarin Chinese",
        ],
        careers: [
          "Journalist",
          "Editor",
          "Author",
          "Translator",
          "Interpreter",
          "Diplomat",
          "Public relations officer",
          "Language teacher",
        ],
        image: "/assets/pathways/track-languages.svg",
        alt: "Illustration of an open book with speech bubbles",
      },
      {
        name: "Humanities & Business Studies",
        description:
          "Society, belief, place and enterprise. Geography, history, religious education and business studies explain how communities live, how economies move and how organisations are run.",
        subjects: [
          "Business Studies",
          "Geography",
          "History & Citizenship",
          "Christian Religious Education",
          "Islamic Religious Education",
          "Hindu Religious Education",
        ],
        careers: [
          "Lawyer",
          "Accountant",
          "Banker",
          "Entrepreneur",
          "Economist",
          "Urban planner",
          "Social worker",
          "Human resource manager",
        ],
        image: "/assets/pathways/track-humanities.svg",
        alt: "Illustration of a columned building beside a bar chart",
      },
    ],
    image: "/assets/pathways/pathway-social.svg",
    alt: "Illustration of a columned building with an open book and speech bubble",
  },
  {
    id: "arts-sports",
    name: "Arts and Sports Science",
    tracksLine: "Arts · Sports Science",
    tagline:
      "Creative arts, performing arts and sport — for learners who express themselves by making, performing, designing and competing.",
    accent: "#2e8b57",
    accentSoft: "#eaf4ee",
    icon: Palette,
    intro:
      "Arts and Sports Science turns talent into training. Every Arts combination is anchored on Fine Arts, paired with music, dance, theatre or film; every Sports Science combination is anchored on Sports and Recreation. Learners build a portfolio, a performance record or a sporting profile alongside academic subjects — because the creative and sports industries hire people who can show their work.",
    whoItSuits: [
      "You love making, performing, designing or competing — and practising to improve.",
      "You learn by doing: sketching, rehearsing, training and showing your work.",
      "You want a pathway where a portfolio or performance record counts, not just exam marks.",
    ],
    tracks: [
      {
        name: "Arts",
        description:
          "Creative expression and production. Anchored on Fine Arts, this track pairs visual art with music, dance and theatre and film — developing makers and performers for the creative economy.",
        subjects: ["Fine Arts", "Music & Dance", "Theatre & Film"],
        careers: [
          "Fine artist",
          "Animator",
          "Graphic designer",
          "Actor",
          "Film / TV director",
          "Musician",
          "Interior designer",
          "Choreographer",
        ],
        image: "/assets/pathways/track-arts.svg",
        alt: "Illustration of a painting on an easel with a palette and brush",
      },
      {
        name: "Sports Science",
        description:
          "Movement, fitness and performance. Anchored on Sports and Recreation, this track develops athletes, coaches and the professionals who keep teams healthy and performing.",
        subjects: ["Sports & Recreation"],
        careers: [
          "Professional athlete",
          "Sports coach",
          "Sports physiotherapist",
          "Fitness trainer",
          "Sports nutritionist",
          "Referee / official",
          "Sports psychologist",
          "Sports journalist",
        ],
        image: "/assets/pathways/track-sports.svg",
        alt: "Illustration of a trophy and stopwatch above a running track",
      },
    ],
    image: "/assets/pathways/pathway-arts-sports.svg",
    alt: "Illustration of an artist palette, paintbrush, musical notes and a trophy",
  },
];

const PROGRESSION_STEPS = [
  {
    title: "Pre-Primary · PP1 to PP2",
    body: "The first signs of interest appear in play — building, sorting, singing, running and asking endless questions about how the world works.",
  },
  {
    title: "Primary School · Grade 1 to 6",
    body: "Likes and strengths get easier to spot. Classwork, games, art and projects start to show what a learner genuinely enjoys and does well.",
  },
  {
    title: "Junior School · Grade 7 to 9",
    body: "A wider menu of subjects gives every learner room to test interests before the big choice. This is the time to explore, not to rush.",
  },
  {
    title: "End of Grade 9 · Choose your pathway",
    body: "Learners select one Senior School pathway and, together with their school, settle on the subject combination they will carry into Grade 10.",
  },
  {
    title: "Senior School · Grade 10 to 12",
    body: "Three years of specialisation: pathway subjects studied in depth, building towards university, TVET training or direct entry into work.",
  },
] as const;

function PathwayDetail({ pathway }: { pathway: Pathway }) {
  const Icon = pathway.icon;
  return (
    <div role="tabpanel" aria-label={`${pathway.name} pathway details`}>
      <div className="flex items-start gap-4">
        <div
          className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white sm:flex"
          style={{ backgroundColor: pathway.accent }}
          aria-hidden="true"
        >
          <Icon size={24} />
        </div>
        <div>
          <h3 className="font-serif text-2xl font-semibold text-gray-900">
            {pathway.name}
          </h3>
          <p className="mt-1 text-sm font-semibold" style={{ color: pathway.accent }}>
            {pathway.tracksLine}
          </p>
          <p className="mt-3 max-w-[72ch] leading-7 text-gray-700">{pathway.intro}</p>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-gray-200 bg-white p-5">
        <h4 className="text-xs font-bold uppercase tracking-wide" style={{ color: pathway.accent }}>
          Who tends to enjoy this pathway?
        </h4>
        <ul className="mt-3 space-y-2">
          {pathway.whoItSuits.map(item => (
            <li key={item} className="flex gap-2 text-sm leading-6 text-gray-700">
              <ListChecks size={18} className="mt-1 shrink-0" style={{ color: pathway.accent }} aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div
        className={`mt-6 grid gap-5 md:grid-cols-2 ${
          pathway.tracks.length === 2 ? "xl:max-w-4xl" : "xl:grid-cols-3"
        }`}
      >
        {pathway.tracks.map(track => (
          <article
            key={track.name}
            className="group flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
          >
            <div className="aspect-[16/10] w-full overflow-hidden">
              <img
                src={track.image}
                alt={track.alt}
                loading="lazy"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
              />
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h4 className="text-lg font-bold text-gray-900">{track.name}</h4>
              <p className="mt-2 text-sm leading-6 text-gray-700">{track.description}</p>

              <h5
                className="mt-4 text-xs font-bold uppercase tracking-wide"
                style={{ color: pathway.accent }}
              >
                Subjects in this track
              </h5>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {track.subjects.map(subject => (
                  <span
                    key={subject}
                    className="inline-block rounded-full px-3 py-1 text-xs font-medium text-[#073f63]"
                    style={{ backgroundColor: pathway.accentSoft }}
                  >
                    {subject}
                  </span>
                ))}
              </div>

              <h5
                className="mt-4 text-xs font-bold uppercase tracking-wide"
                style={{ color: pathway.accent }}
              >
                Careers this track can feed into
              </h5>
              <p className="mt-2 text-sm leading-6 text-gray-700">
                {track.careers.join(" · ")}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default function Pathways() {
  const [selectedId, setSelectedId] = useState(PATHWAYS[0].id);
  const selected = PATHWAYS.find(p => p.id === selectedId) ?? PATHWAYS[0];

  return (
    <div className="flex min-h-screen flex-col bg-[#f3f8fb] text-gray-800">
      <SiteNavigation variant="public" />

      {/* ---------- 1. Hero ---------- */}
      <div className="border-b-4 border-[#0f6ea8] bg-[#073f63] bg-no-repeat text-white">
        <div className="mx-auto grid w-[min(1160px,calc(100%-2.5rem))] items-center gap-8 py-10 sm:py-12 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-[#a7d3e8]">
              Senior School Pathways · CBC
            </div>
            <h1 className="mt-2 font-serif text-[clamp(2rem,4vw,3rem)] leading-tight text-white">
              Senior School Pathways
            </h1>
            <p className="mt-3 max-w-[64ch] text-[#e3f1f9] sm:text-lg">
              Every Senior School learner follows one of three pathways in Grades 10 to
              12. Browse each pathway below — its tracks, the subjects learners choose
              and the careers those subjects can lead to. Reading this page is free; no
              account needed.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/careerpath"
                className="inline-flex items-center gap-2 rounded-lg bg-[#2e8b57] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#26734a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2e8b57] focus-visible:ring-offset-2"
              >
                Not sure yet? Take the interest inventory
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link
                href="/discover"
                className="inline-flex items-center gap-2 rounded-lg border border-white/50 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2"
              >
                <Compass size={16} aria-hidden="true" />
                Describe what you enjoy
              </Link>
            </div>
          </div>

          {/* Hero image: /assets/pathways/hero-students.svg (800x600).
              Swap for licensed photography at 4:3 without layout changes. */}
          <div className="aspect-[4/3] w-full overflow-hidden rounded-xl shadow-lg ring-1 ring-white/25">
            <img
              src="/assets/pathways/hero-students.svg"
              alt="Illustration of Senior School learners with science, books, arts and sport symbols rising from an open book"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      <main className="flex-1">
        {/* ---------- 2. Pathway selector ---------- */}
        <section className="mx-auto max-w-6xl px-6 py-10 sm:py-12">
          <h2 className="font-serif text-3xl font-semibold text-gray-900">
            Which pathway are you interested in?
          </h2>
          <p className="mt-2 max-w-[72ch] text-gray-600">
            Choose a pathway to explore how it is organised into tracks, which subjects
            sit inside each track, and the careers learners move towards afterwards.
          </p>

          <div
            role="tablist"
            aria-label="Senior School pathways"
            className="mt-6 grid gap-4 sm:grid-cols-3"
          >
            {PATHWAYS.map(pathway => {
              const isSelected = pathway.id === selectedId;
              return (
                <button
                  key={pathway.id}
                  type="button"
                  role="tab"
                  id={`tab-${pathway.id}`}
                  aria-selected={isSelected}
                  aria-controls={`panel-${pathway.id}`}
                  onClick={() => setSelectedId(pathway.id)}
                  className={`group flex h-full flex-col overflow-hidden rounded-xl border-2 bg-white text-left shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f6ea8] focus-visible:ring-offset-2 ${
                    isSelected ? "shadow-md" : "border-gray-200 hover:border-gray-300"
                  }`}
                  style={isSelected ? { borderColor: pathway.accent } : undefined}
                >
                  <div className="aspect-[16/9] w-full overflow-hidden">
                    <img
                      src={pathway.image}
                      alt={pathway.alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <span className="flex flex-1 flex-col p-5">
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-lg font-bold text-gray-900">{pathway.name}</span>
                      <span
                        className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide"
                        style={{ color: pathway.accent }}
                      >
                        {isSelected ? "Viewing" : "View"}
                        <ArrowRight size={12} aria-hidden="true" className={isSelected ? "rotate-90" : ""} />
                      </span>
                    </span>
                    <span className="mt-1 block text-xs font-semibold" style={{ color: pathway.accent }}>
                      {pathway.tracksLine}
                    </span>
                    <span className="mt-2 block text-sm leading-6 text-gray-600">
                      {pathway.tagline}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div id={`panel-${selected.id}`} role="tabpanel" aria-labelledby={`tab-${selected.id}`} className="mt-8">
            <PathwayDetail pathway={selected} />
          </div>

          <div className="mt-8 rounded-xl border border-[#0f6ea8]/30 bg-[#e4f1f8] p-5 text-sm leading-6 text-[#073f63]">
            <strong>How subjects fit together:</strong> every Senior School learner
            studies four compulsory subjects — English, Kiswahili (or Kenya Sign
            Language), Mathematics and Community Service Learning — plus three electives
            chosen from their pathway track. That makes the seven subjects on a Senior
            School timetable. Availability varies by school, so confirm your combination
            with your school before Grade 10 begins.
          </div>
        </section>

        {/* ---------- 3. Progression steps ---------- */}
        <section className="border-y border-gray-200 bg-white">
          <div className="mx-auto max-w-6xl px-6 py-10 sm:py-12">
            <h2 className="font-serif text-3xl font-semibold text-gray-900">
              From first interests to a Senior School pathway
            </h2>
            <p className="mt-2 max-w-[72ch] text-gray-600">
              A pathway is not a one-day decision. From the earliest years, interests are
              spotted, encouraged and gradually narrowed — until choosing at the end of
              Grade 9 feels like the natural next step, not a guess.
            </p>
            <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {PROGRESSION_STEPS.map((step, index) => {
                const isMilestone = index === 3;
                return (
                  <li
                    key={step.title}
                    className={`rounded-xl border p-5 ${
                      isMilestone
                        ? "border-[#2e8b57] bg-[#2e8b57] text-white"
                        : "border-gray-200 bg-[#f8fbfc]"
                    }`}
                  >
                    <div
                      className={`text-2xl font-extrabold ${isMilestone ? "text-white" : "text-[#0f6ea8]"}`}
                      aria-hidden="true"
                    >
                      {isMilestone ? "◆" : index + 1}
                    </div>
                    <h3 className={`mt-2 font-bold ${isMilestone ? "text-white" : "text-gray-900"}`}>
                      {step.title}
                    </h3>
                    <p className={`mt-1 text-sm leading-6 ${isMilestone ? "text-white/90" : "text-gray-600"}`}>
                      {step.body}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* ---------- 4. How to choose ---------- */}
        <section className="mx-auto max-w-6xl px-6 py-10 sm:py-12">
          <h2 className="font-serif text-3xl font-semibold text-gray-900">How to choose well</h2>
          <p className="mt-2 max-w-[72ch] text-gray-600">
            Three short steps take you from “I’m not sure” to a combination you can defend
            in front of your teachers and parents.
          </p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <article className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <Compass size={26} className="text-[#2e8b57]" aria-hidden="true" />
              <h3 className="mt-3 text-lg font-bold text-gray-900">1. Start with what you enjoy</h3>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                Type a few words about the things you love doing — singing, fixing things,
                helping people — and see which pathway and subjects they point to.
              </p>
              <Link href="/discover" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[#0f6ea8] hover:underline">
                Try the interest matcher <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </article>
            <article className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <ListChecks size={26} className="text-[#0f6ea8]" aria-hidden="true" />
              <h3 className="mt-3 text-lg font-bold text-gray-900">2. Check your fit</h3>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                Answer a short guided inventory about the activities you would enjoy, and
                we rank the three pathways against your profile — no account needed.
              </p>
              <Link href="/careerpath" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[#0f6ea8] hover:underline">
                Take the inventory <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </article>
            <article className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <Users size={26} className="text-[#073f63]" aria-hidden="true" />
              <h3 className="mt-3 text-lg font-bold text-gray-900">3. Confirm with a teacher</h3>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                Take your shortlist to your career teacher or class teacher. Together,
                confirm that the subjects you want are offered at your Senior School.
              </p>
              <Link href="/careerpath" className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-[#0f6ea8] hover:underline">
                Explore the CareerPath assessment <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </article>
          </div>

          {/* ---------- 5. Closing CTA ---------- */}
          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-xl bg-[#073f63] p-6 text-white sm:flex-row sm:items-center">
            <div>
              <Trophy size={22} className="text-[#a7d3e8]" aria-hidden="true" />
              <h2 className="mt-2 font-serif text-2xl font-semibold">Still deciding?</h2>
              <p className="mt-1 max-w-[62ch] text-sm leading-6 text-[#e3f1f9]">
                You don’t have to choose a pathway from this page alone. Match your
                interests first, then bring the result to a teacher you trust.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/discover"
                className="inline-flex items-center gap-2 rounded-lg bg-[#2e8b57] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#26734a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2e8b57] focus-visible:ring-offset-2"
              >
                Match my interests
              </Link>
              <Link
                href="/careerpath"
                className="inline-flex items-center gap-2 rounded-lg border border-white/50 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2"
              >
                Take the inventory
              </Link>
            </div>
          </div>

          <p className="mt-6 text-xs leading-5 text-gray-500">
            Pathway and track names follow Kenya’s Competency Based Curriculum for Senior
            School. Career examples are illustrative pathways, not guarantees — university
            and TVET entry requirements are set by the admitting institutions. Always
            confirm your final subject combination with your school.
          </p>
        </section>
      </main>
    </div>
  );
}

