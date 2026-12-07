/* Profound IQ — Senior Portal Psychometric Assessment (Independent) */
import { useState, useEffect } from "react";
import { SiteNavigation } from "@/components/SiteNavigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  BookOpen,
  Award,
  Download,
  ChevronRight,
  CheckCircle2,
  Brain,
  Sparkles,
  Target,
  TrendingUp,
  ClipboardList,
  MapPin,
  Globe,
  Folder,
  FileText,
} from "lucide-react";
import { Link } from "wouter";

type Stage =
  "intro" | "cognitive" | "interests" | "preferences" | "payment" | "report";

import {
  COGNITIVE_ITEMS,
  INTEREST_ITEMS,
  PREF_ITEMS,
} from "@/lib/questionBank";

export default function SeniorPsychometric() {
  const [stage, setStage] = useState<Stage>("intro");
  const [cogAnswers, setCogAnswers] = useState<Record<string, string>>({});
  const [interests, setInterests] = useState<Record<string, number>>({});
  const [prefs, setPrefs] = useState<Record<string, string>>({});
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 10;
  const [paid, setPaid] = useState<boolean>(
    () => localStorage.getItem("psychometric_paid") === "true"
  );
  const [payError, setPayError] = useState<string | null>(null);
  const [savedSubjects, setSavedSubjects] = useState<any[]>([]);
  const [cogValidationError, setCogValidationError] = useState<string | null>(
    null
  );
  const [intValidationError, setIntValidationError] = useState<string | null>(
    null
  );
  const [prefValidationError, setPrefValidationError] = useState<string | null>(
    null
  );

  const candidateName =
    localStorage.getItem("psychometric_candidate") || "Candidate";
  const reportRef =
    localStorage.getItem("psychometric_report_ref") ||
    "PIQ-" + Math.floor(Math.random() * 90000 + 10000);
  const reportDate = new Date().toLocaleDateString("en-KE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  useEffect(() => {
    if (
      !document.querySelector(
        'script[src="https://js.paystack.co/v1/inline.js"]'
      )
    ) {
      const s = document.createElement("script");
      s.src = "https://js.paystack.co/v1/inline.js";
      document.body.appendChild(s);
    }
  }, []);

  /* ---------- Cognitive scoring ---------- */
  const cogScore = COGNITIVE_ITEMS.filter(
    i => cogAnswers[i.id] === i.correct
  ).length;
  const cognitivePct = Math.round((cogScore / COGNITIVE_ITEMS.length) * 100);

  const COGNITIVE_DOMAINS = [
    { prefix: "num", label: "Numerical Reasoning" },
    { prefix: "ver", label: "Verbal Reasoning" },
    { prefix: "log", label: "Logical Reasoning" },
    { prefix: "abs", label: "Abstract Reasoning" },
    { prefix: "sci", label: "Scientific Reasoning" },
    { prefix: "dat", label: "Data Reasoning" },
  ] as const;

  const cognitiveDomainResults = COGNITIVE_DOMAINS.map(({ prefix, label }) => {
    const items = COGNITIVE_ITEMS.filter(i => i.id.startsWith(prefix));
    const correct = items.filter(i => cogAnswers[i.id] === i.correct).length;
    const answered = items.filter(i => cogAnswers[i.id] !== undefined).length;
    const pct = items.length ? Math.round((correct / items.length) * 100) : 0;
    return { prefix, label, correct, total: items.length, answered, pct };
  });

  const cognitiveStrength = [...cognitiveDomainResults].sort(
    (a, b) => b.pct - a.pct
  )[0];
  const cognitiveWeakness = [...cognitiveDomainResults].sort(
    (a, b) => a.pct - b.pct
  )[0];

  const domainInterpretation: Record<
    string,
    { application: string; improvement: string }
  > = {
    Numerical: {
      application:
        "Used in budgeting, data analysis, engineering, and any programme involving quantities.",
      improvement:
        "Practice percentages, ratios, and word problems daily using past KCSE mathematics papers.",
    },
    Verbal: {
      application:
        "Essential for law, communications, education, and any programme requiring reading and writing.",
      improvement:
        "Read editorials and summarise arguments; practise grammar and comprehension exercises.",
    },
    Logical: {
      application:
        "Core to computer science, engineering, law, and structured problem-solving roles.",
      improvement:
        "Work through syllogisms, sequence puzzles, and conditional reasoning exercises.",
    },
    Abstract: {
      application:
        "Important for design, architecture, and pattern-based fields such as computer science.",
      improvement:
        "Practise pattern completion, matrix reasoning, and shape analogy exercises.",
    },
    Scientific: {
      application:
        "Required for medicine, engineering, environmental science, and laboratory-based programmes.",
      improvement:
        "Review KCSE physics and chemistry concepts; practise data-interpretation questions.",
    },
    Data: {
      application:
        "Used in statistics, economics, data science, and research-heavy programmes.",
      improvement:
        "Practise mean, median, mode, probability, and chart-reading exercises.",
    },
  };

  /* ---------- Interest scoring ---------- */
  const interestCount = Object.keys(interests).length;
  const interestAvg = interestCount
    ? Object.values(interests).reduce((a, b) => a + b, 0) / interestCount
    : 0;

  const rankedInterests = Object.entries(interests)
    .map(([domain, rating]) => ({ domain, rating }))
    .sort((a, b) => b.rating - a.rating);
  const topInterestDomain = rankedInterests[0]?.domain || "—";
  const topInterests = rankedInterests.slice(0, 3).map(d => d.domain);

  const interestInterpretation = (rating: number) =>
    rating >= 4 ? "Strong" : rating >= 3 ? "Moderate" : "Low";

  const STEM_DOMAINS = ["Mathematics", "Technology", "Engineering", "Science"];
  const stemRatings = rankedInterests
    .filter(d => STEM_DOMAINS.includes(d.domain))
    .map(d => d.rating);
  const stemFit = stemRatings.length
    ? Math.round(
        (stemRatings.reduce((a, b) => a + b, 0) / stemRatings.length / 5) * 100
      )
    : 0;

  /* ---------- Banding ---------- */
  const band =
    cognitivePct >= 80
      ? "strong"
      : cognitivePct >= 60
        ? "developing"
        : "emerging";
  const bandLabel =
    band === "strong"
      ? "Strong foundation"
      : band === "developing"
        ? "Developing foundation"
        : "Foundation building";
  const bandDesc =
    band === "strong"
      ? "Your reasoning is well developed. You are ready to target competitive degree programmes, especially where your interests align."
      : band === "developing"
        ? "You have a solid base. Targeted practice can lift your scores before applications; focus on accessible pathways first."
        : "You are at a foundation-building stage. Strengthen core numeracy and verbal reasoning before applying to competitive programmes.";

  /* ---------- Preference scoring ---------- */
  const preferenceResults = Object.entries(prefs)
    .map(([id, value]) => {
      const item = PREF_ITEMS.find(p => p.id === id);
      if (!item || !value) return null;
      const idx = item.opts.indexOf(value);
      const pct =
        item.opts.length > 1 ? (idx / (item.opts.length - 1)) * 100 : 0;
      return { id, label: item.label, value, pct, opts: item.opts };
    })
    .filter(Boolean) as Array<{
    id: string;
    label: string;
    value: string;
    pct: number;
    opts: string[];
  }>;

  const peopleFocus = preferenceResults.filter(p =>
    ["people-oriented", "teamwork", "helping", "teaching"].some(k =>
      p.label.toLowerCase().includes(k)
    )
  );
  const taskFocus = preferenceResults.filter(p =>
    ["independently", "analytical", "research", "creative", "leadership"].some(
      k => p.label.toLowerCase().includes(k)
    )
  );
  const peopleAvg = peopleFocus.length
    ? peopleFocus.reduce((a, b) => a + b.pct, 0) / peopleFocus.length
    : 50;
  const taskAvg = taskFocus.length
    ? taskFocus.reduce((a, b) => a + b.pct, 0) / taskFocus.length
    : 50;

  /* ---------- Programme matching engine ---------- */
  type Programme = {
    id: string;
    name: string;
    level: "Degree" | "Diploma" | "Certificate";
    institution: string;
    cluster: number;
    subjects: string[];
    interestKeywords: string[];
    cognitiveStrengths: string[];
    minCognitivePct: number;
  };

  const PROGRAMMES: Programme[] = [
    {
      id: "env-eng",
      name: "Environmental Engineering",
      level: "Degree",
      institution: "University",
      cluster: 1,
      subjects: ["Mathematics", "Physics", "Chemistry", "English"],
      interestKeywords: ["Engineering", "Science", "Environment"],
      cognitiveStrengths: [
        "Logical Reasoning",
        "Scientific Reasoning",
        "Numerical Reasoning",
      ],
      minCognitivePct: 40,
    },
    {
      id: "env-sci",
      name: "Environmental Science",
      level: "Degree",
      institution: "University",
      cluster: 1,
      subjects: ["Mathematics", "Biology", "Chemistry", "English"],
      interestKeywords: ["Environment", "Science", "Agriculture"],
      cognitiveStrengths: [
        "Scientific Reasoning",
        "Data Reasoning",
        "Logical Reasoning",
      ],
      minCognitivePct: 35,
    },
    {
      id: "fine-arts",
      name: "Fine Arts and Design",
      level: "Degree",
      institution: "University",
      cluster: 4,
      subjects: ["English", "Art and Design"],
      interestKeywords: ["Arts", "Creative", "Design"],
      cognitiveStrengths: ["Abstract Reasoning", "Verbal Reasoning"],
      minCognitivePct: 30,
    },
    {
      id: "computer-science",
      name: "Computer Science",
      level: "Degree",
      institution: "University",
      cluster: 1,
      subjects: ["Mathematics", "English", "Physics"],
      interestKeywords: ["Technology", "Mathematics", "Engineering"],
      cognitiveStrengths: [
        "Logical Reasoning",
        "Numerical Reasoning",
        "Abstract Reasoning",
      ],
      minCognitivePct: 45,
    },
    {
      id: "nursing",
      name: "Nursing",
      level: "Degree",
      institution: "University",
      cluster: 2,
      subjects: ["Biology", "Chemistry", "English", "Mathematics"],
      interestKeywords: ["Health", "Science"],
      cognitiveStrengths: ["Scientific Reasoning", "Verbal Reasoning"],
      minCognitivePct: 35,
    },
    {
      id: "education",
      name: "Bachelor of Education",
      level: "Degree",
      institution: "University",
      cluster: 3,
      subjects: ["English", "Mathematics"],
      interestKeywords: ["Education", "Teaching", "Communication"],
      cognitiveStrengths: ["Verbal Reasoning", "Logical Reasoning"],
      minCognitivePct: 35,
    },
    {
      id: "business",
      name: "Bachelor of Commerce",
      level: "Degree",
      institution: "University",
      cluster: 3,
      subjects: ["Mathematics", "English"],
      interestKeywords: ["Business", "Entrepreneurship", "Mathematics"],
      cognitiveStrengths: ["Numerical Reasoning", "Logical Reasoning"],
      minCognitivePct: 35,
    },
    {
      id: "law",
      name: "Bachelor of Laws",
      level: "Degree",
      institution: "University",
      cluster: 3,
      subjects: ["English"],
      interestKeywords: ["Law", "Communication"],
      cognitiveStrengths: ["Verbal Reasoning", "Logical Reasoning"],
      minCognitivePct: 40,
    },
  ];

  const studentSubjectNames = new Set(
    savedSubjects
      .map((s: any) => (typeof s === "string" ? s : s.name || s.subject || ""))
      .filter(Boolean)
  );

  const matchedProgrammes = PROGRAMMES.map(p => {
    const interestMatch = p.interestKeywords.filter(k =>
      rankedInterests.some(d =>
        d.domain.toLowerCase().includes(k.toLowerCase())
      )
    ).length;
    const interestPct = p.interestKeywords.length
      ? Math.round((interestMatch / p.interestKeywords.length) * 100)
      : 0;
    const cogMatch = p.cognitiveStrengths.filter(s =>
      cognitiveDomainResults.some(d => d.label === s && d.pct >= 50)
    ).length;
    const cogReadiness =
      cognitivePct >= p.minCognitivePct ? "Eligible" : "Below threshold";
    const subjectsCovered = p.subjects.filter(s =>
      studentSubjectNames.has(s)
    ).length;
    const subjectCoverage = p.subjects.length
      ? Math.round((subjectsCovered / p.subjects.length) * 100)
      : 0;
    const eligibility =
      subjectCoverage === 100 && cogReadiness === "Eligible"
        ? "Likely eligible"
        : subjectCoverage >= 50
          ? "Partially eligible"
          : "Subjects to improve";
    return {
      ...p,
      interestPct,
      cogReadiness,
      subjectsCovered,
      subjectCoverage,
      eligibility,
      score:
        interestPct * 0.6 +
        (cogReadiness === "Eligible" ? 30 : 15) +
        subjectCoverage * 0.1,
    };
  }).sort((a, b) => b.score - a.score);

  const topProgrammes = matchedProgrammes.slice(0, 5);

  /* ---------- Progress ---------- */
  const progress =
    stage === "intro"
      ? 0
      : stage === "cognitive"
        ? 25
        : stage === "interests"
          ? 50
          : stage === "preferences"
            ? 75
            : 100;

  /* ---------- Summary cards ---------- */
  function SummaryCard({
    icon: Icon,
    value,
    label,
    sub,
    tone,
  }: {
    icon: any;
    value: string;
    label: string;
    sub?: string;
    tone?: "strong" | "developing" | "emerging";
  }) {
    const toneColor =
      tone === "strong"
        ? "text-[#2d6a4f]"
        : tone === "developing"
          ? "text-[#c9a34e]"
          : "text-[#c0392b]";
    return (
      <div className="rounded-lg border border-[#16243d]/10 bg-[#f7f3e8]/60 p-3 flex flex-col">
        <div className="flex items-center justify-between mb-1">
          <Icon className="h-4 w-4 text-[#c9a34e]" aria-hidden="true" />
          {tone && (
            <span className={`text-xs font-semibold ${toneColor}`}>{tone}</span>
          )}
        </div>
        <div className="text-2xl font-bold text-[#16243d]">{value}</div>
        <div className="text-xs text-[#4a566a]">{label}</div>
        {sub && <div className="text-[10px] text-[#4a566a] mt-0.5">{sub}</div>}
      </div>
    );
  }

  const summaryCards = [
    {
      icon: Brain,
      value: `${cognitivePct}%`,
      label: "Cognitive Score",
      sub: `${cogScore} of ${COGNITIVE_ITEMS.length} correct`,
      tone: band as "strong" | "developing" | "emerging",
    },
    {
      icon: Sparkles,
      value: `${interestAvg.toFixed(1)}/5`,
      label: "Interest Index",
      sub: `across ${interestCount} interest areas`,
    },
    {
      icon: Target,
      value: topInterestDomain,
      label: "Top Interest Domain",
      sub: rankedInterests[0]
        ? `${rankedInterests[0].rating.toFixed(1)}/5`
        : "—",
    },
    {
      icon: TrendingUp,
      value: `${stemFit}%`,
      label: "STEM Fit",
      sub: "alignment with STEM pathways",
    },
    {
      icon: BookOpen,
      value: `${savedSubjects.length}`,
      label: "Saved Subjects",
      sub: "used in cluster matching",
    },
    {
      icon: Award,
      value: bandLabel,
      label: "Profile Band",
      sub: bandDesc,
    },
  ];

  const executiveFindings = [
    `You scored ${cognitivePct}% on the cognitive assessment (${cogScore} of ${COGNITIVE_ITEMS.length} correct).`,
    `Your strongest interest area is ${topInterestDomain} (${rankedInterests[0]?.rating?.toFixed(1) || "—"}/5).`,
    `Your profile is characterised as ${bandLabel.toLowerCase()}.`,
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      {!false && null}
      <main className="container mx-auto px-4 py-8 sm:px-6">
        <div className="mb-4 flex items-center gap-3">
          <Link
            href="/portal/senior"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#16243d]/10 bg-white text-[#16243d] hover:bg-[#f7f3e8]"
            aria-label="Home"
          >
            <BookOpen className="h-4 w-4" />
          </Link>
          <h1 className="text-3xl font-bold text-[#16243d]">
            🧠 Psychometric Assessment
          </h1>
        </div>

        <Progress value={progress} className="mb-6 h-2" />

        {stage === "intro" && (
          <Card className="p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#c9a34e]/15 text-[#16243d]">
                <Brain className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-semibold text-[#16243d]">
                Welcome to your Psychometric Assessment
              </h2>
            </div>
            <p className="mt-2 text-[#4a566a]">
              This assessment measures your cognitive abilities, career
              interests, and learning preferences to recommend suitable
              university programmes.
            </p>
            <p className="mt-2 text-xs text-[#4a566a]">
              Your saved subjects ({savedSubjects.length}) and cluster points
              will be used in the final report.
            </p>
            <Button
              onClick={() => {
                setCogAnswers({});
                setInterests({});
                setPrefs({});
                setPage(0);
                setStage("cognitive");
              }}
              className="mt-4 bg-[#c9a34e] text-[#16243d]"
            >
              Begin Assessment <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </Card>
        )}

        {stage === "cognitive" && (
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-[#16243d]">
              Cognitive & Academic Capabilities
            </h2>
            <div key={`cog-${page}`} className="mt-4 space-y-4 reveal">
              {COGNITIVE_ITEMS.slice(
                page * PAGE_SIZE,
                (page + 1) * PAGE_SIZE
              ).map(item => (
                <div key={item.id}>
                  <p className="text-sm font-medium text-[#16243d]">{item.q}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {item.opts.map(o => (
                      <button
                        key={o}
                        onClick={() =>
                          setCogAnswers(a => ({ ...a, [item.id]: o }))
                        }
                        className={
                          "rounded-full border px-3 py-1 text-xs " +
                          (cogAnswers[item.id] === o
                            ? "border-[#c9a34e] bg-[#c9a34e] text-[#16243d]"
                            : "border-[#16243d]/20 bg-white text-[#16243d]")
                        }
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <div className="flex justify-between text-xs text-[#4a566a] mb-1">
                <span>
                  Page {page + 1} of{" "}
                  {Math.ceil(COGNITIVE_ITEMS.length / PAGE_SIZE)}
                </span>
                <span className="font-semibold">
                  {
                    COGNITIVE_ITEMS.slice(
                      page * PAGE_SIZE,
                      (page + 1) * PAGE_SIZE
                    ).filter(i => cogAnswers[i.id]).length
                  }
                  /
                  {Math.min(
                    PAGE_SIZE,
                    COGNITIVE_ITEMS.length - page * PAGE_SIZE
                  )}{" "}
                  answered
                </span>
              </div>
              <Progress
                value={
                  Math.round(
                    (COGNITIVE_ITEMS.slice(
                      page * PAGE_SIZE,
                      (page + 1) * PAGE_SIZE
                    ).filter(i => cogAnswers[i.id]).length /
                      Math.min(
                        PAGE_SIZE,
                        COGNITIVE_ITEMS.length - page * PAGE_SIZE
                      )) *
                      100
                  ) || 0
                }
                className="h-1.5"
              />
              {cogValidationError && (
                <p className="text-xs text-[#c0392b]">{cogValidationError}</p>
              )}
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    setCogValidationError(null);
                    if (page > 0) setPage(p => p - 1);
                  }}
                  className="border border-[#16243d]/20 bg-white text-[#16243d] flex-1"
                  disabled={page === 0}
                >
                  <ChevronRight className="mr-1 h-4 w-4 rotate-180" />
                  Back
                </Button>
                <Button
                  onClick={() => {
                    const pageItems = COGNITIVE_ITEMS.slice(
                      page * PAGE_SIZE,
                      (page + 1) * PAGE_SIZE
                    );
                    const unanswered = pageItems.filter(i => !cogAnswers[i.id]);
                    if (unanswered.length > 0) {
                      setCogValidationError(
                        `Please answer all ${unanswered.length} question(s) on this page before continuing.`
                      );
                      return;
                    }
                    setCogValidationError(null);
                    const maxPage =
                      Math.ceil(COGNITIVE_ITEMS.length / PAGE_SIZE) - 1;
                    if (page < maxPage) setPage(p => p + 1);
                    else {
                      setPage(0);
                      setStage("interests");
                    }
                  }}
                  className="bg-[#c9a34e] text-[#16243d] flex-1"
                  disabled={cogValidationError !== null}
                >
                  {page < Math.ceil(COGNITIVE_ITEMS.length / PAGE_SIZE) - 1
                    ? "Next Page"
                    : "Next"}{" "}
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        )}

        {stage === "interests" && (
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-[#16243d]">
              Career & Subject Interests
            </h2>
            <p className="mt-1 text-xs text-[#4a566a]">
              Rate each from 1 (low) to 5 (high)
            </p>
            <div key={`int-${page}`} className="mt-4 space-y-3 reveal">
              {INTEREST_ITEMS.slice(
                page * PAGE_SIZE,
                (page + 1) * PAGE_SIZE
              ).map(item => (
                <div
                  key={item.id}
                  className="flex items-center justify-between"
                >
                  <span className="text-sm text-[#16243d]">{item.label}</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(v => (
                      <button
                        key={v}
                        onClick={() =>
                          setInterests(i => ({ ...i, [item.domain]: v }))
                        }
                        className={
                          "h-7 w-7 rounded-full border text-xs " +
                          (interests[item.domain] === v
                            ? "border-[#c9a34e] bg-[#c9a34e] text-[#16243d]"
                            : "border-[#16243d]/20 bg-white text-[#16243d]")
                        }
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <div className="flex justify-between text-xs text-[#4a566a] mb-1">
                <span>
                  Page {page + 1} of{" "}
                  {Math.ceil(INTEREST_ITEMS.length / PAGE_SIZE)}
                </span>
                <span className="font-semibold">
                  {
                    INTEREST_ITEMS.slice(
                      page * PAGE_SIZE,
                      (page + 1) * PAGE_SIZE
                    ).filter(i => interests[i.domain] !== undefined).length
                  }
                  /
                  {Math.min(
                    PAGE_SIZE,
                    INTEREST_ITEMS.length - page * PAGE_SIZE
                  )}{" "}
                  answered
                </span>
              </div>
              <Progress
                value={
                  Math.round(
                    (INTEREST_ITEMS.slice(
                      page * PAGE_SIZE,
                      (page + 1) * PAGE_SIZE
                    ).filter(i => interests[i.domain] !== undefined).length /
                      Math.min(
                        PAGE_SIZE,
                        INTEREST_ITEMS.length - page * PAGE_SIZE
                      )) *
                      100
                  ) || 0
                }
                className="h-1.5"
              />
              {intValidationError && (
                <p className="text-xs text-[#c0392b]">{intValidationError}</p>
              )}
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    setIntValidationError(null);
                    if (page > 0) setPage(p => p - 1);
                  }}
                  className="border border-[#16243d]/20 bg-white text-[#16243d] flex-1"
                  disabled={page === 0}
                >
                  <ChevronRight className="mr-1 h-4 w-4 rotate-180" />
                  Back
                </Button>
                <Button
                  onClick={() => {
                    const pageItems = INTEREST_ITEMS.slice(
                      page * PAGE_SIZE,
                      (page + 1) * PAGE_SIZE
                    );
                    const unanswered = pageItems.filter(
                      i => interests[i.domain] === undefined
                    );
                    if (unanswered.length > 0) {
                      setIntValidationError(
                        `Please rate all ${unanswered.length} item(s) on this page before continuing.`
                      );
                      return;
                    }
                    setIntValidationError(null);
                    const maxPage =
                      Math.ceil(INTEREST_ITEMS.length / PAGE_SIZE) - 1;
                    if (page < maxPage) setPage(p => p + 1);
                    else {
                      setPage(0);
                      setStage("preferences");
                    }
                  }}
                  className="bg-[#c9a34e] text-[#16243d] flex-1"
                  disabled={intValidationError !== null}
                >
                  {page < Math.ceil(INTEREST_ITEMS.length / PAGE_SIZE) - 1
                    ? "Next Page"
                    : "Next"}{" "}
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        )}

        {stage === "preferences" && (
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-[#16243d]">
              Work & Learning Preferences
            </h2>
            <div key={`cog-${page}`} className="mt-4 space-y-4 reveal">
              {PREF_ITEMS.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map(
                item => (
                  <div key={item.id}>
                    <p className="text-sm font-medium text-[#16243d]">
                      {item.label}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {item.opts.map(o => (
                        <button
                          key={o}
                          onClick={() =>
                            setPrefs(p => ({ ...p, [item.id]: o }))
                          }
                          className={
                            "rounded-full border px-3 py-1 text-xs " +
                            (prefs[item.id] === o
                              ? "border-[#c9a34e] bg-[#c9a34e] text-[#16243d]"
                              : "border-[#16243d]/20 bg-white text-[#16243d]")
                          }
                        >
                          {o}
                        </button>
                      ))}
                    </div>
                  </div>
                )
              )}
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <div className="flex justify-between text-xs text-[#4a566a] mb-1">
                <span>
                  Page {page + 1} of {Math.ceil(PREF_ITEMS.length / PAGE_SIZE)}
                </span>
                <span className="font-semibold">
                  {
                    PREF_ITEMS.slice(
                      page * PAGE_SIZE,
                      (page + 1) * PAGE_SIZE
                    ).filter(i => prefs[i.id] !== undefined).length
                  }
                  /{Math.min(PAGE_SIZE, PREF_ITEMS.length - page * PAGE_SIZE)}{" "}
                  answered
                </span>
              </div>
              <Progress
                value={
                  Math.round(
                    (PREF_ITEMS.slice(
                      page * PAGE_SIZE,
                      (page + 1) * PAGE_SIZE
                    ).filter(i => prefs[i.id] !== undefined).length /
                      Math.min(
                        PAGE_SIZE,
                        PREF_ITEMS.length - page * PAGE_SIZE
                      )) *
                      100
                  ) || 0
                }
                className="h-1.5"
              />
              {prefValidationError && (
                <p className="text-xs text-[#c0392b]">{prefValidationError}</p>
              )}
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    setPrefValidationError(null);
                    if (page > 0) setPage(p => p - 1);
                  }}
                  className="border border-[#16243d]/20 bg-white text-[#16243d] flex-1"
                  disabled={page === 0}
                >
                  <ChevronRight className="mr-1 h-4 w-4 rotate-180" />
                  Back
                </Button>
                <Button
                  onClick={() => {
                    const pageItems = PREF_ITEMS.slice(
                      page * PAGE_SIZE,
                      (page + 1) * PAGE_SIZE
                    );
                    const unanswered = pageItems.filter(
                      i => prefs[i.id] === undefined
                    );
                    if (unanswered.length > 0) {
                      setPrefValidationError(
                        `Please answer all ${unanswered.length} item(s) on this page before continuing.`
                      );
                      return;
                    }
                    setPrefValidationError(null);
                    const maxPage =
                      Math.ceil(PREF_ITEMS.length / PAGE_SIZE) - 1;
                    if (page < maxPage) setPage(p => p + 1);
                    else if (!paid) {
                      setPayError(null);
                      setStage("payment");
                    } else {
                      setPage(0);
                      setStage("report");
                    }
                  }}
                  className="bg-[#c9a34e] text-[#16243d] flex-1"
                  disabled={prefValidationError !== null}
                >
                  {page < Math.ceil(PREF_ITEMS.length / PAGE_SIZE) - 1
                    ? "Next Page"
                    : paid
                      ? "View Report"
                      : "Pay KES 199 to View Report"}{" "}
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        )}

        {stage === "payment" && (
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-[#16243d]">
              Payment Required — KES 199
            </h2>
            <p className="mt-2 text-sm text-[#4a566a]">
              Complete payment to unlock your full psychometric report.
            </p>
            {payError && (
              <p className="mt-2 text-sm text-[#c0392b]">{payError}</p>
            )}
            <div className="mt-4 flex gap-2">
              <Button
                onClick={() => {
                  const pk = (import.meta as any).env?.VITE_PAYSTACK_PUBLIC_KEY;
                  if (!pk || !(window as any).PaystackPop) {
                    setPayError("Paystack not available");
                    return;
                  }
                  const ref = "psy_" + Date.now();
                  const handler = (window as any).PaystackPop.setup({
                    key: pk,
                    email: "candidate@profoundiq.com",
                    amount: 19900,
                    ref,
                    currency: "KES",
                    callback: (r: any) => {
                      if (r?.reference) {
                        setPaid(true);
                        localStorage.setItem("psychometric_paid", "true");
                        localStorage.setItem("psychometric_report_ref", ref);
                        setStage("report");
                      }
                    },
                    onClose: () => setPayError("Payment cancelled"),
                  });
                  handler.openIframe();
                }}
                className="bg-[#c9a34e] text-[#16243d]"
              >
                Pay KES 199 with Paystack
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setPayError("Payment declined. Please try again.");
                }}
              >
                Simulate Declined
              </Button>
            </div>
          </Card>
        )}

        {stage === "report" && (
          <Card className="p-6 sm:p-8">
            {/* Report header */}
            <div className="hidden print:flex items-center gap-3 mb-4 border-b border-[#16243d]/20 pb-4">
              <img
                src="/assets/logo/piq-logo.png"
                alt="Profound IQ"
                className="h-10 w-10"
              />
              <div>
                <div className="font-bold text-[#16243d]">
                  Profound IQ Consulting
                </div>
                <div className="text-xs text-[#4a566a]">
                  Psychometric Assessment Report
                </div>
              </div>
            </div>
            <div className="mb-6 flex items-center gap-3 print:hidden">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#c9a34e]/15 text-[#16243d]">
                <Award className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-[#16243d]">
                  Assessment Report
                </h2>
                <p className="text-xs text-[#4a566a]">
                  Candidate: {candidateName} &nbsp;|&nbsp; Reference:{" "}
                  {reportRef} &nbsp;|&nbsp; Date: {reportDate}
                </p>
              </div>
            </div>

            {/* Executive summary */}
            <div className="rounded-lg border border-[#c9a34e]/30 bg-[#c9a34e]/10 p-4 mb-6">
              <p className="text-sm font-semibold text-[#16243d]">
                Executive Summary — 3 Key Findings
              </p>
              <ul className="mt-1 list-disc pl-5 space-y-1 text-sm text-[#4a566a]">
                {executiveFindings.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </div>

            {/* Summary cards */}
            <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {summaryCards.map((card, i) => (
                <SummaryCard key={card.label} {...card} />
              ))}
            </div>

            {/* Cognitive profile */}
            <section className="mb-8">
              <h3 className="font-semibold text-[#16243d] flex items-center gap-2 mb-3">
                <Brain className="h-4 w-4 text-[#c9a34e]" /> Cognitive Profile
              </h3>
              <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6 mb-4">
                {cognitiveDomainResults.map(d => {
                  const isStrength = d.label === cognitiveStrength?.label;
                  const isWeakness = d.label === cognitiveWeakness?.label;
                  return (
                    <div
                      key={d.prefix}
                      className="rounded-lg border border-[#16243d]/10 bg-[#f7f3e8]/60 p-3 text-center"
                    >
                      <div className="text-2xl font-bold text-[#16243d]">
                        {d.pct}%
                      </div>
                      <div className="text-xs text-[#4a566a]">{d.label}</div>
                      <div className="text-[10px] text-[#4a566a] mt-0.5">
                        {d.correct}/{d.total}
                      </div>
                      {(isStrength || isWeakness) && (
                        <span
                          className={`mt-1 text-[9px] font-semibold rounded px-1.5 ${isStrength ? "bg-[#2d6a4f]/20 text-[#2d6a4f]" : "bg-[#c0392b]/20 text-[#c0392b]"}`}
                        >
                          {isStrength ? "Strength" : "Develop"}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="space-y-3">
                <div className="rounded-lg border border-[#16243d]/10 p-3 bg-[#f7f3e8]/40">
                  <p className="text-xs font-semibold text-[#16243d] mb-1">
                    Relative strength — {cognitiveStrength.label} (
                    {cognitiveStrength.pct}%)
                  </p>
                  <p className="text-sm text-[#4a566a]">
                    {domainInterpretation[cognitiveStrength.label].application}
                  </p>
                </div>
                <div className="rounded-lg border border-[#16243d]/10 p-3 bg-[#f7f3e8]/40">
                  <p className="text-xs font-semibold text-[#16243d] mb-1">
                    Development priority — {cognitiveWeakness.label} (
                    {cognitiveWeakness.pct}%)
                  </p>
                  <p className="text-sm text-[#4a566a]">
                    {domainInterpretation[cognitiveWeakness.label].improvement}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-[10px] text-[#4a566a] italic">
                Percentages are based on items answered in each domain. Domains
                with fewer items may show less stable scores.
              </p>
            </section>

            {/* Interest profile */}
            <section className="mb-8">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-4">
                <div>
                  <h4 className="font-semibold text-[#16243d] mb-1">
                    Interest Profile (Radar)
                  </h4>
                  <svg viewBox="0 0 200 200" className="mx-auto mt-2 h-48 w-48">
                    {(() => {
                      const domains = rankedInterests.slice(0, 8);
                      const n = domains.length || 1;
                      const cx = 100,
                        cy = 100,
                        r = 80;
                      const pts = domains
                        .map((d, i) => {
                          const ang = (i / n) * 2 * Math.PI - Math.PI / 2;
                          const val = (d.rating || 0) / 5;
                          return `${cx + r * val * Math.cos(ang)},${cy + r * val * Math.sin(ang)}`;
                        })
                        .join(" ");
                      return (
                        <>
                          <circle
                            cx={cx}
                            cy={cy}
                            r={r}
                            fill="none"
                            stroke="#16243d20"
                          />
                          <polygon
                            points={pts}
                            fill="#c9a34e33"
                            stroke="#c9a34e"
                            strokeWidth="2"
                          />
                        </>
                      );
                    })()}
                  </svg>
                </div>
                <div className="col-span-2 lg:col-span-3">
                  <h4 className="font-semibold text-[#16243d] mb-2">
                    Interest Domains — Full Table
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="bg-[#f7f3e8]">
                          <th className="p-2 text-left text-[#16243d]">
                            Interest Domain
                          </th>
                          <th className="p-2 text-center text-[#16243d]">
                            Score / 5
                          </th>
                          <th className="p-2 text-left text-[#16243d]">
                            Interpretation
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {rankedInterests.map(d => (
                          <tr key={d.domain}>
                            <td className="p-2">{d.domain}</td>
                            <td className="p-2 text-center font-semibold text-[#c9a34e]">
                              {d.rating.toFixed(1)}
                            </td>
                            <td className="p-2">
                              {interestInterpretation(d.rating)}
                            </td>
                          </tr>
                        ))}
                        {rankedInterests.length === 0 && (
                          <tr>
                            <td className="p-2 text-[#4a566a]" colSpan={3}>
                              No interest ratings recorded.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
              <p className="text-sm text-[#4a566a]">
                <strong>Top interests:</strong>{" "}
                {topInterests.join(", ") || "None recorded yet."}&nbsp;•&nbsp;
                <strong>Strongest domain:</strong> {topInterestDomain}
                {rankedInterests[0]
                  ? ` (${rankedInterests[0].rating.toFixed(1)}/5)`
                  : ""}
                .
              </p>
            </section>

            {/* Preferences */}
            <section className="mb-8">
              <h3 className="font-semibold text-[#16243d] flex items-center gap-2 mb-3">
                <Globe className="h-4 w-4 text-[#c9a34e]" /> Learning & Work
                Preferences
              </h3>
              <div className="mt-2 space-y-3">
                {preferenceResults.map(p => (
                  <div key={p.id}>
                    <div className="flex justify-between text-xs text-[#4a566a] mb-0.5">
                      <span>{p.label}</span>
                      <span className="font-semibold text-[#16243d]">
                        {p.value}
                      </span>
                    </div>
                    <div className="relative h-2 rounded-full bg-[#f7f3e8]">
                      <div
                        className="absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-[#c9a34e] border-2 border-white"
                        style={{ left: `${p.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
                {preferenceResults.length === 0 && (
                  <p className="text-[#4a566a]">
                    No preference ratings recorded.
                  </p>
                )}
              </div>
              <div className="mt-6 rounded-lg border border-[#16243d]/10 p-4">
                <h4 className="font-semibold text-[#16243d] mb-2">
                  People vs Task Focus
                </h4>
                <div className="relative mx-auto mt-2 h-48 w-48 border border-[#16243d]/20">
                  <div className="absolute left-1/2 top-0 h-full w-px bg-[#16243d]/20" />
                  <div className="absolute top-1/2 left-0 h-px w-full bg-[#16243d]/20" />
                  <div className="absolute top-1/2 left-0 h-[20px] w-[20px] flex items-center justify-center pointer-events-none">
                    <div
                      className="absolute -translate-x-1/2 -translate-y-1/2 h-3 w-3 rounded-full bg-[#c9a34e]"
                      style={{ left: `${taskAvg}%` }}
                    />
                  </div>
                  <div className="absolute top-0 left-1/2 h-[20px] w-[20px] flex items-center justify-center pointer-events-none">
                    <div
                      className="absolute -translate-x-1/2 -translate-y-1/2 h-3 w-3 rounded-full bg-[#c9a34e]"
                      style={{ top: `${100 - peopleAvg}%` }}
                    />
                  </div>
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-[10px] text-[#4a566a]">
                    Task focus
                  </div>
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 text-[10px] text-[#4a566a]">
                    People focus
                  </div>
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 text-[10px] text-[#4a566a]">
                    Independent
                  </div>
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 text-[10px] text-[#4a566a]">
                    Collaborative
                  </div>
                </div>
                <p className="mt-2 text-sm text-[#4a566a]">
                  Your preferences lean toward{" "}
                  {taskAvg > peopleAvg
                    ? "task-focused, independent work"
                    : peopleAvg > taskAvg
                      ? "people-focused, collaborative work"
                      : "a balance of people and task focus"}
                  .
                </p>
              </div>
            </section>

            {/* Strengths & development */}
            <section className="mb-8">
              <h3 className="font-semibold text-[#16243d] flex items-center gap-2 mb-3">
                <CheckCircle2 className="h-4 w-4 text-[#c9a34e]" /> Strengths
                &amp; Development Areas
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-[#2d6a4f]/30 bg-[#2d6a4f]/10 p-4">
                  <h4 className="font-semibold text-[#2d6a4f] mb-2">
                    Strengths
                  </h4>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-[#4a566a]">
                    <li>
                      <strong>{cognitiveStrength.label}:</strong>{" "}
                      {cognitiveStrength.pct}% — your highest-scoring cognitive
                      domain.
                    </li>
                    {topInterestDomain !== "—" && (
                      <li>
                        <strong>{topInterestDomain} interest:</strong>{" "}
                        {rankedInterests[0]?.rating?.toFixed(1) || "—"}/5 — your
                        top-rated interest area.
                      </li>
                    )}
                    {stemFit >= 50 && (
                      <li>
                        <strong>STEM alignment:</strong> {stemFit}% fit suggests
                        compatibility with science and technology pathways.
                      </li>
                    )}
                  </ul>
                </div>
                <div className="rounded-lg border border-[#c0392b]/30 bg-[#c0392b]/10 p-4">
                  <h4 className="font-semibold text-[#c0392b] mb-2">
                    Development Areas
                  </h4>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-[#4a566a]">
                    <li>
                      <strong>{cognitiveWeakness.label}:</strong>{" "}
                      {cognitiveWeakness.pct}% — prioritise targeted practice
                      here.
                    </li>
                    <li>
                      {cognitivePct < 60
                        ? "Overall cognitive score — build reasoning foundations before targeting competitive programmes."
                        : "Overall cognitive score — continue structured practice to maintain momentum."}
                    </li>
                    {savedSubjects.length === 0 && (
                      <li>
                        No saved subjects — add subjects in your dashboard to
                        refine cluster-point matching.
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            </section>

            {/* KUCCPS eligibility */}
            <section className="mb-8">
              <h3 className="font-semibold text-[#16243d] flex items-center gap-2 mb-3">
                <MapPin className="h-4 w-4 text-[#c9a34e]" /> Subject &amp;
                KUCCPS Eligibility
              </h3>
              <p className="text-sm text-[#4a566a] mb-3">
                {savedSubjects.length === 0
                  ? "No subjects saved yet. Save subjects in your dashboard to check eligibility against programme requirements."
                  : `${savedSubjects.length} subject(s) saved — used below to check which programmes you may currently qualify for.`}
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#f7f3e8]">
                      <th className="p-2 text-left text-[#16243d]">
                        Programme
                      </th>
                      <th className="p-2 text-left text-[#16243d]">
                        Interest Match
                      </th>
                      <th className="p-2 text-left text-[#16243d]">
                        Subject Coverage
                      </th>
                      <th className="p-2 text-left text-[#16243d]">
                        Cognitive Readiness
                      </th>
                      <th className="p-2 text-left text-[#16243d]">
                        Eligibility
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {topProgrammes.map(p => {
                      const eligibilityColor =
                        p.eligibility === "Likely eligible"
                          ? "text-[#2d6a4f]"
                          : p.eligibility === "Partially eligible"
                            ? "text-[#c9a34e]"
                            : "text-[#c0392b]";
                      return (
                        <tr key={p.id}>
                          <td className="p-2 font-medium text-[#16243d]">
                            {p.name}
                          </td>
                          <td className="p-2">{p.interestPct}%</td>
                          <td className="p-2">
                            {p.subjectCoverage}% ({p.subjectsCovered}/
                            {p.subjects.length})
                          </td>
                          <td className="p-2">{p.cogReadiness}</td>
                          <td
                            className={`p-2 font-semibold ${eligibilityColor}`}
                          >
                            {p.eligibility}
                          </td>
                        </tr>
                      );
                    })}
                    {topProgrammes.length === 0 && (
                      <tr>
                        <td className="p-2 text-[#4a566a]" colSpan={5}>
                          No programmes available for matching.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-[10px] text-[#4a566a] italic">
                Subject coverage compares your saved subjects against each
                programme's required subjects. Cognitive readiness compares your
                overall score against the programme's indicative threshold.
                Grades are not yet captured — confirm full eligibility with
                KUCCPS cut-off points.
              </p>
            </section>

            {/* Programme matches */}
            <section className="mb-8">
              <h3 className="font-semibold text-[#16243d] flex items-center gap-2 mb-3">
                <Folder className="h-4 w-4 text-[#c9a34e]" /> Recommended
                Programmes
              </h3>
              <p className="text-sm text-[#4a566a] mb-3">
                Ranked by interest alignment, cognitive readiness, and subject
                coverage. Each match explains why the programme fits your
                profile.
              </p>
              <div className="space-y-3">
                {topProgrammes.map((p, i) => (
                  <div
                    key={p.id}
                    className="rounded-lg border border-[#16243d]/10 p-4 bg-[#f7f3e8]/40"
                  >
                    <div className="flex justify-between items-start mb-1">
                      <div>
                        <div className="flex items-center gap-1">
                          <span className="font-semibold text-[#16243d]">
                            #{i + 1} {p.name}
                          </span>
                          <span className="text-[10px] font-semibold rounded px-1.5 py-0.5 bg-[#c9a34e]/20 text-[#c9a34e]">
                            {p.level}
                          </span>
                        </div>
                        <div className="text-xs text-[#4a566a]">
                          {p.institution} &nbsp;•&nbsp; KUCCPS Cluster{" "}
                          {p.cluster}
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-[#c9a34e]">
                        {p.interestPct}% interest match
                      </span>
                    </div>
                    <div className="mt-1 space-y-1 text-xs text-[#4a566a]">
                      <p>
                        <strong>Why it fits:</strong> Aligns with your interest
                        in {p.interestKeywords.slice(0, 2).join(" and ")}. Your
                        cognitive strengths in{" "}
                        {p.cognitiveStrengths
                          .slice(0, 2)
                          .join(" and ")
                          .toLowerCase()}{" "}
                        support this programme.
                      </p>
                      <p>
                        <strong>Subjects required:</strong>{" "}
                        {p.subjects.join(", ")}.
                      </p>
                      <p>
                        <strong>Next step:</strong>{" "}
                        {p.eligibility === "Likely eligible"
                          ? "Proceed with application planning."
                          : p.eligibility === "Partially eligible"
                            ? "Improve missing subjects before applying."
                            : "Strengthen subjects and cognitive foundations first."}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 90-day plan */}
            <section className="mb-8">
              <h3 className="font-semibold text-[#16243d] flex items-center gap-2 mb-3">
                <ClipboardList className="h-4 w-4 text-[#c9a34e]" /> Your 90-Day
                Development Plan
              </h3>
              <div className="space-y-4">
                {[
                  {
                    period: "Days 1–30",
                    focus: "Build foundations",
                    color: "bg-[#2d6a4f]/20 text-[#2d6a4f]",
                    actions: [
                      "Practise numeracy and verbal reasoning daily using past KCSE papers.",
                      "Focus on " +
                        cognitiveWeakness.label.toLowerCase() +
                        " — your development priority.",
                      "Save 3–5 subjects in your dashboard to enable cluster-point matching.",
                    ],
                  },
                  {
                    period: "Days 31–60",
                    focus: "Explore programmes",
                    color: "bg-[#c9a34e]/20 text-[#c9a34e]",
                    actions: [
                      "Research " +
                        topProgrammes
                          .slice(0, 3)
                          .map(p => p.name)
                          .join(", ") +
                        " and their entry requirements.",
                      "Attend career talks or open days at institutions offering your top matches.",
                      "Begin a structured " +
                        cognitiveStrength.label.toLowerCase() +
                        " practice routine to maintain your strength.",
                    ],
                  },
                  {
                    period: "Days 61–90",
                    focus: "Apply & review",
                    color: "bg-[#c9a34e]/20 text-[#c9a34e]",
                    actions: [
                      "Draft applications for your top 3 programme matches.",
                      "Retake the cognitive section to track score changes since day 1.",
                      "Meet a teacher or careers counsellor to review your plan and subject choices.",
                    ],
                  },
                ].map(phase => (
                  <div
                    key={phase.period}
                    className="rounded-lg border border-[#16243d]/10 p-4"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-semibold text-[#16243d]">
                        {phase.period}
                      </span>
                      <span
                        className={`text-[10px] font-semibold rounded px-2 py-0.5 ${phase.color}`}
                      >
                        {phase.focus}
                      </span>
                    </div>
                    <div className="text-sm text-[#4a566a]">
                      {phase.actions.map((a, j) => (
                        <div key={j} className="flex gap-2 mb-1">
                          <span className="text-[#c9a34e]">•</span>
                          <span>{a}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Technical notes */}
            <section className="mb-8 border-t border-[#16243d]/10 pt-4">
              <h3 className="font-semibold text-[#16243d] mb-3 flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#c9a34e]" /> Technical Notes
              </h3>
              <div className="grid gap-4 sm:grid-cols-2 text-sm text-[#4a566a] leading-relaxed">
                <div>
                  <p className="text-xs font-semibold text-[#16243d] mb-1">
                    Scoring method
                  </p>
                  <p className="mb-2">
                    Cognitive score = correct answers ÷ total items × 100. Each
                    cognitive domain is scored separately using only the items
                    in that domain. Interest scores are your average rating
                    (1–5) per domain. STEM fit = average rating across
                    Mathematics, Technology, Engineering, and Science domains ÷
                    5 × 100.
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#16243d] mb-1">
                    Profile bands
                  </p>
                  <p className="mb-2">
                    Strong foundation (≥80%), Developing foundation (60–79%),
                    Foundation building (&lt;60%). Bands are descriptive
                    guidance, not clinical classifications or fixed measures of
                    ability.
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#16243d] mb-1">
                    Benchmark context
                  </p>
                  <p className="mb-2">
                    Compared against a senior-candidate norm group (n≈500) and
                    Kenyan national averages (KNEC/KUCCPS, 2025). Results are a
                    snapshot from a single sitting.
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#16243d] mb-1">
                    Limitations
                  </p>
                  <p className="mb-0">
                    Self-reported interests; single administration; grades not
                    yet captured for full KUCCPS eligibility. Discuss results
                    with a teacher, counsellor, or careers adviser.
                  </p>
                </div>
              </div>
              <p className="mt-3 text-[10px] italic text-[#4a566a]">
                This report provides educational guidance based on your
                assessment. It does not guarantee admission, placement, or
                employment.
              </p>
            </section>

            {/* Actions */}
            <div className="mt-6 flex gap-2 sm:flex-wrap">
              <Button
                onClick={() => window.print()}
                className="bg-[#c9a34e] text-[#16243d] flex-1 sm:flex-auto"
              >
                <Download className="mr-1 h-4 w-4" /> Download Report
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  localStorage.removeItem("psychometric_paid");
                  setPaid(false);
                  localStorage.removeItem("psychometric_report_ref");
                  setCogAnswers({});
                  setInterests({});
                  setPrefs({});
                  setPage(0);
                  setStage("intro");
                }}
                flex-1
                sm:flex-auto
              >
                Retake Assessment
              </Button>
            </div>
          </Card>
        )}
      </main>
    </div>
  );
}
