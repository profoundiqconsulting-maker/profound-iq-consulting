/* UniPath Psychometric — Senior Portal Assessment (Independent) */
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  BookOpen,
  Award,
  ArrowRight,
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
import { Link, useLocation } from "wouter";
import { useSeniorNextCompletion } from "@/lib/seniorNextCompletion";
import { SeniorHomeButton } from "@/components/portal/SeniorHomeButton";
import { SeniorMilestoneStepper } from "@/components/SeniorMilestoneStepper";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

type Stage =
  "intro" | "cognitive" | "interests" | "preferences" | "payment" | "report";

import {
  COGNITIVE_ITEMS,
  INTEREST_ITEMS,
  PREF_ITEMS,
} from "@/lib/questionBank";

export default function SeniorPsychometric() {
  const [, navigate] = useLocation();
  const { completeMilestoneOnNext } = useSeniorNextCompletion();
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

  const { user } = useAuth();
  const saveAttemptedRef = useRef(false);
  const advanceTimerRef = useRef<number | null>(null);
  const saveAssessment = trpc.psychometric.saveAssessment.useMutation({
    onSuccess: () => {
      advanceTimerRef.current = window.setTimeout(() => {
        window.location.href = "/portal/senior/university-match";
      }, 2000);
    },
    onError: error => {
      setPayError(
        `Payment confirmed, but saving your report failed (${error.message}). Your results are shown below — use Next to continue, or retake to retry.`,
      );
    },
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [stage, page]);

  useEffect(() => {
    try {
      const raw = JSON.parse(
        localStorage.getItem("kuccps_subjects") || "[]",
      ) as Array<{ subject?: string; grade?: string }>;
      const canonical: Record<string, string> = {
        "Mathematics A": "Mathematics",
        "Mathematics B": "Mathematics",
        "Business Studies": "Business",
        "Computer Studies": "Computer Science",
        "Art & Design": "Art and Design",
        "History & Govt": "History",
      };
      if (Array.isArray(raw)) {
        setSavedSubjects(
          raw
            .filter(s => s?.subject)
            .map(s => ({
              subject: canonical[s.subject as string] ?? s.subject,
              grade: s.grade,
            })),
        );
      }
    } catch {
      return;
    }
  }, []);

  const candidateName =
    user?.name || localStorage.getItem("psychometric_candidate") || "Candidate";
  const userEmail = user?.email || "candidate@profoundiq.com";

  const flattenAnswers = () => {
    const answers: Array<{ questionId: string; value: number }> = [];
    COGNITIVE_ITEMS.forEach(item => {
      const selected = cogAnswers[item.id];
      if (selected !== undefined) {
        const idx = item.opts.indexOf(selected);
        answers.push({ questionId: item.id, value: idx >= 0 ? idx + 1 : 0 });
      }
    });
    INTEREST_ITEMS.forEach(item => {
      const rating = interests[item.id];
      if (rating !== undefined) {
        answers.push({ questionId: item.id, value: rating });
      }
    });
    PREF_ITEMS.forEach(item => {
      const selected = prefs[item.id];
      if (selected !== undefined) {
        const idx = item.opts.indexOf(selected);
        answers.push({ questionId: item.id, value: idx >= 0 ? idx + 1 : 0 });
      }
    });
    return answers;
  };

  const reportRefRef = useRef(
    "PIQ-" + Math.floor(Math.random() * 90000 + 10000),
  );
  const reportRef = reportRefRef.current;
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

  const interpretDomain = (label: string, pct: number): string => {
    const key = label.replace(/ Reasoning$/, "");
    if (pct >= 80) {
      return `Strong performance in ${key}. Your results indicate consistent command of this domain — leverage it as a competitive advantage in programme selection.`;
    }
    if (pct >= 60) {
      return `Moderate performance in ${key} (${pct}%). You show functional capability but would benefit from targeted practice to reach stronger standing.`;
    }
    return `Developing performance in ${key} (${pct}%). Prioritise foundational work here — this is your lowest-scoring area and may limit programme options if not addressed.`;
  };

  /* ---------- Interest scoring ---------- */
  const interestCount = Object.keys(interests).length;
  const interestAvg = interestCount
    ? Object.values(interests).reduce((a, b) => a + b, 0) / interestCount
    : 0;

  const domainRatings: Record<string, number[]> = {};
  INTEREST_ITEMS.forEach(item => {
    const rating = interests[item.id];
    if (rating !== undefined) {
      if (!domainRatings[item.domain]) domainRatings[item.domain] = [];
      domainRatings[item.domain].push(rating);
    }
  });

  const domainAverages = Object.entries(domainRatings).map(
    ([domain, ratings]) => ({
      domain,
      rating: ratings.reduce((a, b) => a + b, 0) / ratings.length,
    })
  );

  const rankedInterests = domainAverages.sort((a, b) => b.rating - a.rating);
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

  const reportPayload = {
    testSlug: "senior-psychometric",
    title: "UniPath Psychometric Assessment",
    overallScore: cognitivePct,
    overallBand: band,
    domains: cognitiveDomainResults.map(d => ({
      key: d.prefix,
      label: d.label,
      score: d.pct,
      reliability: d.total ? Math.round((d.correct / d.total) * 100) / 100 : 0,
      band: d.pct >= 80 ? "strong" : d.pct >= 60 ? "developing" : "emerging",
      readout: interpretDomain(d.label, d.pct),
      developmentActions:
        d.pct < 60
          ? [
              `Daily targeted practice on ${d.label.toLowerCase()} fundamentals`,
              `Work through past-paper items for ${d.label.toLowerCase()}`,
            ]
          : [],
    })),
    strengths: [
      `${cognitiveStrength.label} (${cognitiveStrength.pct}%)`,
      ...topInterests.map(d => `${d} interest`),
    ],
    developmentPriorities: cognitiveWeakness ? [cognitiveWeakness.label] : [],
    recommendations: [
      `Leverage your strongest domain, ${cognitiveStrength.label} (${cognitiveStrength.pct}%), in programme selection.`,
      cognitiveWeakness
        ? `Prioritise ${cognitiveWeakness.label} (${cognitiveWeakness.pct}%) in your 90-day practice plan.`
        : "",
      topInterests.length
        ? `Explore programmes aligned with your top interests: ${topInterests.join(", ")}.`
        : "",
    ].filter(Boolean),
    disclaimer:
      "This report provides educational guidance based on your assessment. It does not guarantee admission, placement, or employment.",
    interests: rankedInterests,
    stemFit,
    preferences: preferenceResults,
  };

  const saveChannel =
    typeof BroadcastChannel !== "undefined"
      ? new BroadcastChannel("psychometric-assessment-saved")
      : null;

  useEffect(() => {
    if (stage === "report" && !saveAttemptedRef.current) {
      saveAttemptedRef.current = true;
      const paystackReference = localStorage.getItem(
        "psychometric_report_ref",
      );
      saveAssessment
        .mutateAsync({
          testSlug: reportPayload.testSlug,
          name: candidateName,
          answers: flattenAnswers(),
          report: reportPayload,
          paystackReference:
            paystackReference &&
            paystackReference.length >= 15 &&
            paystackReference.length <= 140
              ? paystackReference
              : undefined,
        })
        .then(() => {
          saveChannel?.postMessage({ type: "psychometric-assessment-saved" });
        })
        .catch(() => {});
    }
  }, [stage, saveAssessment, candidateName, flattenAnswers, reportPayload]);

  useEffect(() => {
    return () => {
      saveChannel?.close();
    };
  }, [saveChannel]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current != null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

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
        {sub && <div className="text-[11px] text-[#4a566a] mt-0.5">{sub}</div>}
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

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      {!false && null}
      <main className="container mx-auto px-4 py-8 sm:px-6">
        <div className="mb-4 flex items-center gap-3">
          <SeniorHomeButton iconOnly />
          <h1 className="text-3xl font-bold text-[#16243d]">
            🧠 UniPath Psychometric Assessment
          </h1>
        </div>
        <div className="-mx-4 sm:-mx-6 mb-6"><SeniorMilestoneStepper /></div>

        <Progress value={progress} className="mb-6 h-2" />

        {stage === "intro" && (
          <Card className="p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#c9a34e]/15 text-[#16243d]">
                <Brain className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-semibold text-[#16243d]">
                Welcome to your UniPath Psychometric Assessment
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
                if (advanceTimerRef.current != null) {
                  window.clearTimeout(advanceTimerRef.current);
                }
                saveAttemptedRef.current = false;
                setCogAnswers({});
                setInterests({});
                setPrefs({});
                setPage(0);
                setPaid(false);
                localStorage.removeItem("psychometric_paid");
                localStorage.removeItem("psychometric_report_ref");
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
              ).map(item => {
                const answered = cogAnswers[item.id] !== undefined;
                return (
                  <div
                    key={item.id}
                    className={
                      "p-3 rounded-lg border " +
                      (answered
                        ? "border-[#16243d]/20 bg-white"
                        : "border-[#c0392b]/40 bg-[#c0392b]/10 ring-1 ring-[#c0392b]/30")
                    }
                  >
                    <p className="text-sm font-medium text-[#16243d]">
                      {item.q}
                    </p>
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
                );
              })}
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
              <div className="flex gap-2">
                <Button
                  onClick={() => {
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
                    const maxPage =
                      Math.ceil(COGNITIVE_ITEMS.length / PAGE_SIZE) - 1;
                    if (page < maxPage) setPage(p => p + 1);
                    else {
                      setPage(0);
                      setStage("interests");
                    }
                  }}
                  className="bg-[#c9a34e] text-[#16243d] flex-1"
                  disabled={COGNITIVE_ITEMS.slice(
                    page * PAGE_SIZE,
                    (page + 1) * PAGE_SIZE
                  ).some(i => !cogAnswers[i.id])}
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
              ).map(item => {
                const answered = interests[item.id] !== undefined;
                return (
                  <div
                    key={item.id}
                    className={
                      "p-3 rounded-lg border flex items-center justify-between " +
                      (answered
                        ? "border-[#16243d]/20 bg-white"
                        : "border-[#c0392b]/40 bg-[#c0392b]/10 ring-1 ring-[#c0392b]/30")
                    }
                  >
                    <span className="text-sm text-[#16243d]">{item.label}</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map(v => (
                        <button
                          key={v}
                          onClick={() =>
                            setInterests(i => ({ ...i, [item.id]: v }))
                          }
                          className={
                            "h-7 w-7 rounded-full border text-xs " +
                            (interests[item.id] === v
                              ? "border-[#c9a34e] bg-[#c9a34e] text-[#16243d]"
                              : "border-[#16243d]/20 bg-white text-[#16243d]")
                          }
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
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
                    ).filter(i => interests[i.id] !== undefined).length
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
                    ).filter(i => interests[i.id] !== undefined).length /
                      Math.min(
                        PAGE_SIZE,
                        INTEREST_ITEMS.length - page * PAGE_SIZE
                      )) *
                      100
                  ) || 0
                }
                className="h-1.5"
              />
              <div className="flex gap-2">
                <Button
                  onClick={() => {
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
                    const maxPage =
                      Math.ceil(INTEREST_ITEMS.length / PAGE_SIZE) - 1;
                    if (page < maxPage) setPage(p => p + 1);
                    else {
                      setPage(0);
                      setStage("preferences");
                    }
                  }}
                  className="bg-[#c9a34e] text-[#16243d] flex-1"
                  disabled={INTEREST_ITEMS.slice(
                    page * PAGE_SIZE,
                    (page + 1) * PAGE_SIZE
                  ).some(i => interests[i.id] === undefined)}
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
                item => {
                  const answered = prefs[item.id] !== undefined;
                  return (
                    <div
                      key={item.id}
                      className={
                        "p-3 rounded-lg border " +
                        (answered
                          ? "border-[#16243d]/20 bg-white"
                          : "border-[#c0392b]/40 bg-[#c0392b]/10 ring-1 ring-[#c0392b]/30")
                      }
                    >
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
                  );
                }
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
              <div className="flex gap-2">
                <Button
                  onClick={() => {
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
                  disabled={PREF_ITEMS.slice(
                    page * PAGE_SIZE,
                    (page + 1) * PAGE_SIZE
                  ).some(i => prefs[i.id] === undefined)}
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
                  if (paid) {
                    setStage("report");
                    return;
                  }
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
                alt="UniPath Psychometric"
                className="h-10 w-10"
              />
              <div>
                <div className="font-bold text-[#16243d]">
                  UniPath Psychometric
                </div>
                <div className="text-xs text-[#4a566a]">
                  UniPath Psychometric Report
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

            {payError && (
              <p
                role="alert"
                className="mb-6 rounded-lg border border-[#c0392b]/30 bg-[#c0392b]/10 p-3 text-sm font-medium text-[#c0392b]"
              >
                {payError}
              </p>
            )}

            {/* Executive summary */}
            <div className="rounded-lg border border-[#c9a34e]/30 bg-[#c9a34e]/10 p-4 mb-6">
              <p className="text-sm font-semibold text-[#16243d]">
                Your Assessment Results
              </p>
              <ul className="mt-1 list-disc pl-5 space-y-1 text-sm text-[#4a566a]">
                <li>
                  Overall cognitive score: <strong>{cognitivePct}%</strong> (
                  {cogScore} of {COGNITIVE_ITEMS.length} correct) — band:{" "}
                  <strong>{bandLabel}</strong>.
                </li>
                <li>
                  Cognitive strength —{" "}
                  <strong>{cognitiveStrength.label}</strong> at{" "}
                  <strong>{cognitiveStrength.pct}%</strong> (
                  {cognitiveStrength.correct}/{cognitiveStrength.total}{" "}
                  correct).
                </li>
                <li>
                  Cognitive development priority —{" "}
                  <strong>{cognitiveWeakness.label}</strong> at{" "}
                  <strong>{cognitiveWeakness.pct}%</strong> (
                  {cognitiveWeakness.correct}/{cognitiveWeakness.total}{" "}
                  correct).
                </li>
                <li>
                  Interest profile — {interestCount} of {INTEREST_ITEMS.length}
                  areas rated; top domain: <strong>
                    {topInterestDomain}
                  </strong>{" "}
                  (
                  <strong>
                    {rankedInterests[0]?.rating?.toFixed(1) || "—"}/5
                  </strong>{" "}
                  ).
                </li>
                {stemFit > 0 && (
                  <li>
                    STEM alignment — <strong>{stemFit}%</strong> across
                    Mathematics, Technology, Engineering, and Science domains.
                  </li>
                )}
                <li>
                  Learning preferences — {preferenceResults.length} of{" "}
                  {PREF_ITEMS.length} recorded; saved subjects:{" "}
                  <strong>{savedSubjects.length}</strong>.
                </li>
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
                      <div className="text-[11px] text-[#4a566a] mt-0.5">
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
                    {interpretDomain(
                      cognitiveStrength.label,
                      cognitiveStrength.pct
                    )}
                  </p>
                </div>
                <div className="rounded-lg border border-[#16243d]/10 p-3 bg-[#f7f3e8]/40">
                  <p className="text-xs font-semibold text-[#16243d] mb-1">
                    Development priority — {cognitiveWeakness.label} (
                    {cognitiveWeakness.pct}%)
                  </p>
                  <p className="text-sm text-[#4a566a]">
                    {interpretDomain(
                      cognitiveWeakness.label,
                      cognitiveWeakness.pct
                    )}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-[11px] text-[#4a566a] italic">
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
                      const orderedDomains = Array.from(
                        new Set(INTEREST_ITEMS.map(i => i.domain)),
                      );
                      const domains = orderedDomains
                        .map(domain => ({
                          domain,
                          rating:
                            rankedInterests.find(d => d.domain === domain)
                              ?.rating ?? 0,
                        }))
                        .slice(0, 8);
                      const n = domains.length || 1;
                      const cx = 100,
                        cy = 100,
                        r = 68;
                      const angleFor = (i: number) =>
                        (i / n) * 2 * Math.PI - Math.PI / 2;
                      const pts = domains
                        .map((d, i) => {
                          const ang = angleFor(i);
                          const val = (d.rating || 0) / 5;
                          return `${cx + r * val * Math.cos(ang)},${cy + r * val * Math.sin(ang)}`;
                        })
                        .join(" ");
                      return (
                        <>
                          {[0.33, 0.66, 1].map(f => (
                            <circle
                              key={f}
                              cx={cx}
                              cy={cy}
                              r={r * f}
                              fill="none"
                              stroke="#16243d20"
                            />
                          ))}
                          <polygon
                            points={pts}
                            fill="#c9a34e33"
                            stroke="#c9a34e"
                            strokeWidth="2"
                          />
                          {domains.map((d, i) => {
                            const ang = angleFor(i);
                            const lx = cx + (r + 12) * Math.cos(ang);
                            const ly = cy + (r + 12) * Math.sin(ang);
                            return (
                              <text
                                key={d.domain}
                                x={lx}
                                y={ly}
                                textAnchor="middle"
                                dominantBaseline="middle"
                                fontSize="7.5"
                                fill="#16243d"
                              >
                                {d.domain}
                              </text>
                            );
                          })}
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
                  <div
                    className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#c9a34e]"
                    style={{ left: `${taskAvg}%` }}
                  />
                  <div
                    className="absolute left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#16243d]"
                    style={{ top: `${100 - peopleAvg}%` }}
                  />
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-[11px] text-[#4a566a]">
                    Task focus
                  </div>
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 text-[11px] text-[#4a566a]">
                    People focus
                  </div>
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 text-[11px] text-[#4a566a]">
                    Independent
                  </div>
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 text-[11px] text-[#4a566a]">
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
                    Observed Strengths
                  </h4>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-[#4a566a]">
                    <li>
                      <strong>{cognitiveStrength.label}</strong> — scored{" "}
                      {cognitiveStrength.pct}% ({cognitiveStrength.correct}/
                      {cognitiveStrength.total} correct), your highest cognitive
                      domain.
                    </li>
                    {topInterestDomain !== "—" && (
                      <li>
                        <strong>{topInterestDomain} interest</strong> — rated{" "}
                        {rankedInterests[0]?.rating?.toFixed(1) || "—"}/5, your
                        top-rated interest area across{interestCount} assessed
                        domains.
                      </li>
                    )}
                    {stemFit >= 50 && (
                      <li>
                        <strong>STEM alignment — {stemFit}%</strong> across
                        Mathematics, Technology, Engineering, and Science
                        interest domains.
                      </li>
                    )}
                    {cognitiveStrength.pct >= 80 && (
                      <li>
                        Strong overall cognitive band ({bandLabel}) indicates
                        readiness for competitive programme placement.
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
                      <strong>{cognitiveWeakness.label}</strong> — scored{" "}
                      {cognitiveWeakness.pct}% ({cognitiveWeakness.correct}/
                      {cognitiveWeakness.total} correct), your lowest cognitive
                      domain. Prioritise targeted practice here.
                    </li>
                    <li>
                      Overall cognitive score — {cognitivePct}%{" "}
                      {cognitivePct < 60
                        ? "build reasoning foundations before targeting competitive programmes."
                        : "continue structured practice to maintain momentum."}
                    </li>
                    {interestCount < INTEREST_ITEMS.length && (
                      <li>
                        {INTEREST_ITEMS.length - interestCount} of{" "}
                        {INTEREST_ITEMS.length} interest areas unrated —
                        complete remaining ratings for a fuller interest
                        profile.
                      </li>
                    )}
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
              <p className="mt-2 text-[11px] text-[#4a566a] italic">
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
                          <span className="text-[11px] font-semibold rounded px-1.5 py-0.5 bg-[#c9a34e]/20 text-[#c9a34e]">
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
                <div className="rounded-lg border border-[#16243d]/10 p-4">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-semibold text-[#16243d]">
                      Days 1–30
                    </span>
                    <span className="text-[11px] font-semibold rounded px-2 py-0.5 bg-[#2d6a4f]/20 text-[#2d6a4f]">
                      Build Foundations
                    </span>
                  </div>
                  <div className="text-sm text-[#4a566a]">
                    <div className="flex gap-2 mb-1">
                      <span className="text-[#c9a34e]">•</span>
                      <span>
                        Daily practice on{" "}
                        {cognitiveWeakness.label.toLowerCase()} — your
                        development priority ({cognitiveWeakness.pct}%).
                      </span>
                    </div>
                    <div className="flex gap-2 mb-1">
                      <span className="text-[#c9a34e]">•</span>
                      <span>
                        Maintain {cognitiveStrength.label.toLowerCase()} at{" "}
                        {cognitiveStrength.pct}%.
                      </span>
                    </div>
                    {interestCount < INTEREST_ITEMS.length && (
                      <div className="flex gap-2 mb-1">
                        <span className="text-[#c9a34e]">•</span>
                        <span>
                          Rate remaining {INTEREST_ITEMS.length - interestCount}{" "}
                          interest areas for a complete profile.
                        </span>
                      </div>
                    )}
                    {savedSubjects.length === 0 && (
                      <div className="flex gap-2 mb-1">
                        <span className="text-[#c9a34e]">•</span>
                        <span>
                          Save 3–5 subjects in your dashboard to enable
                          cluster-point matching.
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="rounded-lg border border-[#16243d]/10 p-4">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-semibold text-[#16243d]">
                      Days 31–60
                    </span>
                    <span className="text-[11px] font-semibold rounded px-2 py-0.5 bg-[#c9a34e]/20 text-[#c9a34e]">
                      Explore Programmes
                    </span>
                  </div>
                  <div className="text-sm text-[#4a566a]">
                    <div className="flex gap-2 mb-1">
                      <span className="text-[#c9a34e]">•</span>
                      <span>
                        Research{" "}
                        {topProgrammes
                          .slice(0, 3)
                          .map(p => p.name)
                          .join(", ")}{" "}
                        and their entry requirements.
                      </span>
                    </div>
                    <div className="flex gap-2 mb-1">
                      <span className="text-[#c9a34e]">•</span>
                      <span>
                        Attend open days at institutions offering your top{" "}
                        {Math.min(3, topProgrammes.length)} programme matches.
                      </span>
                    </div>
                    <div className="flex gap-2 mb-1">
                      <span className="text-[#c9a34e]">•</span>
                      <span>
                        Continue {cognitiveStrength.label.toLowerCase()}{" "}
                        practice to maintain your strongest domain.
                      </span>
                    </div>
                  </div>
                </div>
                <div className="rounded-lg border border-[#16243d]/10 p-4">
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-semibold text-[#16243d]">
                      Days 61–90
                    </span>
                    <span className="text-[11px] font-semibold rounded px-2 py-0.5 bg-[#c9a34e]/20 text-[#c9a34e]">
                      Apply & Review
                    </span>
                  </div>
                  <div className="text-sm text-[#4a566a]">
                    <div className="flex gap-2 mb-1">
                      <span className="text-[#c9a34e]">•</span>
                      <span>
                        Draft applications for your top 3 programme matches
                        based on interest alignment and cognitive readiness.
                      </span>
                    </div>
                    <div className="flex gap-2 mb-1">
                      <span className="text-[#c9a34e]">•</span>
                      <span>
                        Review subject requirements against your saved subjects
                        before applying.
                      </span>
                    </div>
                    <div className="flex gap-2 mb-1">
                      <span className="text-[#c9a34e]">•</span>
                      <span>
                        Meet a teacher or careers counsellor to review your plan
                        and subject choices.
                      </span>
                    </div>
                  </div>
                </div>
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
              <p className="mt-3 text-[11px] italic text-[#4a566a]">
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
                  if (advanceTimerRef.current != null) {
                    window.clearTimeout(advanceTimerRef.current);
                  }
                  saveAttemptedRef.current = false;
                  localStorage.removeItem("psychometric_paid");
                  setPaid(false);
                  localStorage.removeItem("psychometric_report_ref");
                  setCogAnswers({});
                  setInterests({});
                  setPrefs({});
                  setPage(0);
                  setStage("intro");
                }}
                className="flex-1 sm:flex-auto"
              >
                Retake Assessment
              </Button>
            </div>

            {/* Roadmap milestone navigation */}
            <nav
              className="mt-8 flex items-center justify-between border-t border-[#16243d]/10 pt-6 print:hidden"
              aria-label="Roadmap milestone navigation"
            >
              <Link
                href="/portal/senior/subject-matcher"
                className="inline-flex items-center gap-2 text-sm text-[#4a566a] hover:text-[#16243d] hover:underline transition-colors"
              >
                <ArrowRight className="h-4 w-4 rotate-180" /> Back: Milestone 3 · Subject Matcher
              </Link>
              <Button
              onClick={() => { void completeMilestoneOnNext(4).then(() => navigate("/portal/senior/university-match")); }}
              className="bg-[#c9a34e] text-[#16243d] hover:bg-[#b2701e]"
            >
                  Next: Milestone 5 · University Match <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
            </nav>
          </Card>
        )}
      </main>
    </div>
  );
}

