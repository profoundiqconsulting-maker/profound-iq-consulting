/* Profound IQ — Senior Portal Subject Matcher (KUCCPS Clusters 1-18, grouped subjects) */
import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useSeniorNextCompletion } from "@/lib/seniorNextCompletion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { SeniorHomeButton } from "@/components/portal/SeniorHomeButton";
import { SeniorMilestoneStepper } from "@/components/SeniorMilestoneStepper";

const SUBJECT_GROUPS: { group: string; subjects: string[] }[] = [
  { group: "Group I — Languages & Maths (Core)", subjects: ["English", "Kiswahili", "Mathematics A", "Mathematics B"] },
  { group: "Group II — Sciences", subjects: ["Biology", "Physics", "Chemistry", "General Science"] },
  { group: "Group III — Humanities", subjects: ["History & Govt", "Geography", "CRE", "IRE", "HRE"] },
  { group: "Group IV — Applied/Technical/Creative", subjects: ["Home Science", "Art & Design", "Agriculture", "Woodwork", "Metalwork", "Building Construction", "Power Mechanics", "Electricity"] },
  { group: "Group V — Creative Arts & Foreign Langs", subjects: ["Music", "French", "German", "Business Studies"] },
];

const SUBJECT_ALIASES: Record<string, string> = {
  maths: "Mathematics A",
  math: "Mathematics A",
  bio: "Biology",
  chem: "Chemistry",
  phy: "Physics",
  geo: "Geography",
  hist: "History & Govt",
  cre: "CRE",
  ire: "IRE",
  hre: "HRE",
  agri: "Agriculture",
  home: "Home Science",
  art: "Art & Design",
  music: "Music",
  french: "French",
  german: "German",
};

const normalizeSubject = (s: string): string => {
  const lower = s.toLowerCase().trim();
  return SUBJECT_ALIASES[lower] ?? s;
};

interface SubjectReq {
  type: "individual" | "group";
  label: string;
  options: string[];
}

interface Cluster {
  id: number;
  name: string;
  requirements: SubjectReq[];
  details: string;
  examples: string;
}

const CLUSTERS: Cluster[] = [
  { id: 1, name: "Law", requirements: [
    { type: "individual", label: "Language", options: ["English", "Kiswahili"] },
    { type: "individual", label: "Maths/Science", options: ["Mathematics A", "Mathematics B", "Biology", "Physics", "Chemistry"] },
    { type: "group", label: "Humanities", options: ["History & Govt", "Geography", "CRE", "IRE", "HRE"] },
    { type: "group", label: "Any accepted", options: ["Biology", "Physics", "Chemistry", "History & Govt", "Geography", "CRE", "Home Science", "Agriculture", "Music", "French", "German"] },
  ], details: "LL.B., 4 years", examples: "Bachelor of Laws (LL.B.)" },
  { id: 2, name: "Business, Hospitality, Tourism", requirements: [
    { type: "individual", label: "Language", options: ["English", "Kiswahili"] },
    { type: "individual", label: "Mathematics", options: ["Mathematics A", "Mathematics B"] },
    { type: "group", label: "Science or Humanities", options: ["Biology", "Physics", "Chemistry", "History & Govt", "Geography", "CRE"] },
    { type: "group", label: "Any accepted", options: ["Biology", "Physics", "Chemistry", "History & Govt", "Geography", "CRE", "Home Science", "Agriculture", "Music", "French", "German"] },
  ], details: "BCom, BBA, Hospitality, 4 years", examples: "Business Administration, Commerce, HRM, Procurement, Hospitality & Tourism" },
  { id: 3, name: "Communication, Media, Languages", requirements: [
    { type: "individual", label: "Language", options: ["English", "Kiswahili"] },
    { type: "individual", label: "Maths/Science", options: ["Mathematics A", "Mathematics B", "Biology", "Physics", "Chemistry"] },
    { type: "group", label: "Humanities/Creative", options: ["History & Govt", "Geography", "CRE", "IRE", "HRE", "Music", "French", "German", "Art & Design"] },
  ], details: "BA Communication, 4 years", examples: "Journalism, Mass Comm, Linguistics, International Relations, Psychology, Sociology" },
  { id: 4, name: "Geosciences", requirements: [
    { type: "individual", label: "Mathematics", options: ["Mathematics A"] },
    { type: "individual", label: "Physics", options: ["Physics"] },
    { type: "individual", label: "Geography or Chemistry", options: ["Geography", "Chemistry"] },
    { type: "group", label: "Any accepted", options: ["Biology", "Physics", "Chemistry", "History & Govt", "Geography", "CRE", "Home Science", "Agriculture", "Music", "French", "German"] },
  ], details: "BSc Geospatial, Geology, 4 years", examples: "Geospatial Engineering, Geomatics, Geology, Meteorology, Hydrology" },
  { id: 5, name: "Engineering", requirements: [
    { type: "individual", label: "Mathematics", options: ["Mathematics A"] },
    { type: "individual", label: "Physics", options: ["Physics"] },
    { type: "individual", label: "Chemistry", options: ["Chemistry"] },
    { type: "individual", label: "Language", options: ["English", "Kiswahili"] },
  ], details: "BEng, 5 years", examples: "Civil, Mechanical, Electrical, Chemical, Aeronautical Engineering" },
  { id: 6, name: "Architecture, Quantity Survey, Building", requirements: [
    { type: "individual", label: "Mathematics", options: ["Mathematics A"] },
    { type: "individual", label: "Physics", options: ["Physics"] },
    { type: "individual", label: "Language", options: ["English", "Kiswahili"] },
    { type: "group", label: "Humanities", options: ["History & Govt", "Geography", "CRE", "IRE", "HRE"] },
  ], details: "BArch, BSc QS, 5-6 years", examples: "Architecture, Quantity Surveying, Construction Management, Urban Planning, Real Estate" },
  { id: 7, name: "Computer Science, IT, Cyber Security", requirements: [
    { type: "individual", label: "Mathematics", options: ["Mathematics A"] },
    { type: "individual", label: "Physics", options: ["Physics"] },
    { type: "individual", label: "Language", options: ["English", "Kiswahili"] },
    { type: "group", label: "Science or Humanities", options: ["Biology", "Chemistry", "History & Govt", "Geography", "CRE"] },
  ], details: "BSc CS, BSc IT, 4 years", examples: "Computer Science, Software Engineering, Cyber Security, Informatics, IT" },
  { id: 8, name: "Agricultural Economics, Agribusiness", requirements: [
    { type: "individual", label: "Mathematics", options: ["Mathematics A"] },
    { type: "individual", label: "Biology or Agriculture", options: ["Biology", "Agriculture"] },
    { type: "individual", label: "Physics or Chemistry", options: ["Physics", "Chemistry"] },
    { type: "group", label: "Any accepted", options: ["Biology", "Physics", "Chemistry", "History & Govt", "Geography", "CRE", "Home Science", "Agriculture", "Music", "French", "German"] },
  ], details: "BSc Agribusiness, 4 years", examples: "Agribusiness, Agricultural Economics, Agricultural Resource Management" },
  { id: 9, name: "General & Biological Sciences", requirements: [
    { type: "individual", label: "Mathematics", options: ["Mathematics A"] },
    { type: "group", label: "Two sciences", options: ["Biology", "Physics", "Chemistry"] },
    { type: "group", label: "Any accepted", options: ["Biology", "Physics", "Chemistry", "History & Govt", "Geography", "CRE", "Home Science", "Agriculture", "Music", "French", "German"] },
  ], details: "BSc, 4 years", examples: "Biological Sciences, Biotechnology, Chemistry, Physics, Applied Biology" },
  { id: 10, name: "Actuarial, Mathematics, Statistics", requirements: [
    { type: "individual", label: "Mathematics", options: ["Mathematics A"] },
    { type: "individual", label: "Language", options: ["English", "Kiswahili"] },
    { type: "group", label: "Science", options: ["Biology", "Physics", "Chemistry"] },
    { type: "group", label: "Any accepted", options: ["History & Govt", "Geography", "CRE", "Home Science", "Agriculture", "Music", "French", "German"] },
  ], details: "BSc Actuarial, 4 years", examples: "Actuarial Science, Mathematics, Statistics, Applied Statistics, Operations Research" },
  { id: 11, name: "Interior Design, Fashion, Textiles", requirements: [
    { type: "individual", label: "Chemistry", options: ["Chemistry"] },
    { type: "individual", label: "Maths or Physics", options: ["Mathematics A", "Mathematics B", "Physics"] },
    { type: "individual", label: "Biology or Home Science", options: ["Biology", "Home Science"] },
    { type: "individual", label: "Language", options: ["English", "Kiswahili"] },
  ], details: "BSc Design, 4 years", examples: "Interior Design, Fashion Design, Textiles and Apparel Design" },
  { id: 12, name: "Sports Science", requirements: [
    { type: "individual", label: "Biology or General Science", options: ["Biology", "General Science"] },
    { type: "individual", label: "Mathematics", options: ["Mathematics A", "Mathematics B"] },
    { type: "group", label: "Science or Humanities", options: ["Biology", "Physics", "Chemistry", "History & Govt", "Geography", "CRE"] },
    { type: "group", label: "Any accepted", options: ["Biology", "Physics", "Chemistry", "History & Govt", "Geography", "CRE", "Home Science", "Agriculture", "Music", "French", "German"] },
  ], details: "BSc Sports Science, 4 years", examples: "Sports Science, Exercise Science, Sports Management, Recreation" },
  { id: 13, name: "Medicine, Nursing, Dentistry, Pharmacy", requirements: [
    { type: "individual", label: "Biology", options: ["Biology"] },
    { type: "individual", label: "Chemistry", options: ["Chemistry"] },
    { type: "individual", label: "Maths or Physics", options: ["Mathematics A", "Physics"] },
    { type: "individual", label: "Language", options: ["English", "Kiswahili"] },
  ], details: "MBChB, BPharm, BNursing, 4-6 years", examples: "Medicine, Dentistry, Pharmacy, Nursing, Veterinary Medicine, Public Health" },
  { id: 14, name: "History, Archaeology, Geography", requirements: [
    { type: "individual", label: "History & Govt", options: ["History & Govt"] },
    { type: "individual", label: "Language", options: ["English", "Kiswahili"] },
    { type: "individual", label: "Maths or Science", options: ["Mathematics A", "Mathematics B", "Biology", "Physics", "Chemistry"] },
    { type: "group", label: "Any accepted", options: ["Biology", "Physics", "Chemistry", "History & Govt", "Geography", "CRE", "Home Science", "Agriculture", "Music", "French", "German"] },
  ], details: "BA History, 4 years", examples: "History and Archaeology, Geography, Heritage Studies" },
  { id: 15, name: "Agriculture, Food Science, Environment", requirements: [
    { type: "individual", label: "Biology", options: ["Biology"] },
    { type: "individual", label: "Chemistry", options: ["Chemistry"] },
    { type: "individual", label: "Maths", options: ["Mathematics A", "Mathematics B"] },
    { type: "individual", label: "Physics/Geography/Agriculture", options: ["Physics", "Geography", "Agriculture"] },
    { type: "individual", label: "Language", options: ["English", "Kiswahili"] },
  ], details: "BSc Agriculture, 4 years", examples: "Agriculture, Animal Science, Food Science, Nutrition, Forestry, Wildlife" },
  { id: 16, name: "Music", requirements: [
    { type: "individual", label: "Music", options: ["Music"] },
    { type: "individual", label: "Language", options: ["English", "Kiswahili"] },
    { type: "individual", label: "Maths or Science", options: ["Mathematics A", "Mathematics B", "Biology", "Physics", "Chemistry"] },
    { type: "group", label: "Science or Humanities", options: ["Biology", "Physics", "Chemistry", "History & Govt", "Geography", "CRE", "Home Science", "Agriculture", "Music", "French", "German"] },
  ], details: "BA Music, 4 years", examples: "Bachelor of Arts (Music), Bachelor of Music, Music with IT" },
  { id: 17, name: "Education", requirements: [
    { type: "individual", label: "Two teaching subjects", options: ["English", "Kiswahili", "Mathematics A", "Mathematics B", "Biology", "Physics", "Chemistry", "History & Govt", "Geography", "CRE", "Home Science", "Agriculture", "Music", "French", "German", "Art & Design"] },
    { type: "individual", label: "Language", options: ["English", "Kiswahili"] },
    { type: "individual", label: "Maths", options: ["Mathematics A", "Mathematics B"] },
  ], details: "BEd, 4 years", examples: "BEd (Arts), BEd (Science), Early Childhood, Special Needs, TVET Education" },
  { id: 18, name: "Religious Studies, Theology", requirements: [
    { type: "individual", label: "Language", options: ["English", "Kiswahili"] },
    { type: "group", label: "Humanities", options: ["History & Govt", "Geography", "CRE", "IRE", "HRE"] },
    { type: "group", label: "Any accepted", options: ["Biology", "Physics", "Chemistry", "History & Govt", "Geography", "CRE", "Home Science", "Agriculture", "Music", "French", "German"] },
  ], details: "BA Theology, 4 years", examples: "Theology, Religious Studies, Biblical Studies, Islamic Studies" },
];

const GRADE_POINTS: Record<string, number> = {
  "A": 12, "A-": 11, "B+": 10, "B": 9, "B-": 8,
  "C+": 7, "C": 6, "C-": 5, "D+": 4, "D": 3, "D-": 2, "E": 1,
};

export default function SeniorSubjectMatcher() {
  const [, navigate] = useLocation();
  const { completeMilestoneOnNext } = useSeniorNextCompletion();
  const [selected, setSelected] = useState<string[]>([]);
  const [scores, setScores] = useState<Record<string, string>>({});
  const [results, setResults] = useState<{ cluster: Cluster; match: number; missing: string[]; clusterPoints: number }[]>([]);
  const [expanded, setExpanded] = useState<number | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("kuccps_subjects");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const sel: string[] = [];
        const sc: Record<string, string> = {};
        for (const e of parsed) {
          if (e.subject && e.grade) {
            // Normalize subject names to match Subject Matcher's naming
            let subj = e.subject;
            if (subj === "Mathematics") subj = "Mathematics A";
            sel.push(subj);
            sc[subj] = e.grade;
          }
        }
        setSelected(sel);
        setScores(sc);
      } catch {}
    }
  }, []);

  const toggle = (s: string) =>
    setSelected(prev => {
      const norm = normalizeSubject(s);
      return prev.includes(norm) ? prev.filter(x => x !== norm) : [...prev, norm];
    });

  const isReqMet = (req: SubjectReq) =>
    req.options.some(opt => selected.includes(normalizeSubject(opt)));

  const compute = () => {
    const out = CLUSTERS.map(c => {
      const met = c.requirements.filter(isReqMet).length;
      const missing = c.requirements.filter(r => !isReqMet(r)).map(r => r.label);

      // Compute r: pick best grade option for each required subject, then sort descending
      const rSubjects = c.requirements.map(req => {
        const matched = req.options
          .filter(opt => selected.includes(opt))
          .sort((a, b) => (GRADE_POINTS[scores[b]] || 0) - (GRADE_POINTS[scores[a]] || 0));
        return matched.length > 0 ? (GRADE_POINTS[scores[matched[0]]] || 0) : 0;
      });
      const r = Math.min(48, rSubjects.sort((a, b) => b - a).slice(0, 4).reduce((a, b) => a + b, 0));

      // t: 7 best aggregate subjects
      const allGrades = selected.map(s => GRADE_POINTS[scores[s]] || 0).sort((a, b) => b - a);
      const t = Math.min(84, allGrades.slice(0, 7).reduce((a, b) => a + b, 0));

      const clusterPoints = t > 0 ? 48 * Math.sqrt(r / 48) * (t / 84) : 0;

      return { cluster: c, match: Math.round((met / c.requirements.length) * 100), missing, clusterPoints: parseFloat(clusterPoints.toFixed(3)) };
    }).sort((a, b) => b.clusterPoints - a.clusterPoints);
    setResults(out);
    // Persist cluster points for University Match
    localStorage.setItem("kuccps_cluster_points", JSON.stringify(out.map(r => ({ id: r.cluster.id, name: r.cluster.name, points: r.clusterPoints }))));
  };

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <main className="container mx-auto px-4 py-8 sm:px-6">
        <div className="mb-4">
          <SeniorHomeButton />
        </div>
        <div className="-mx-4 sm:-mx-6 mb-6"><SeniorMilestoneStepper /></div>
        <h1 className="text-3xl font-bold text-[#16243d]">📚 Subject Matcher — KUCCPS Clusters 1–18</h1>
        <p className="mt-2 text-[#4a566a]">
          Select your KCSE subjects to see which KUCCPS degree clusters you qualify for. Subjects are grouped per KCSE subject groups; requirements distinguish individual subjects vs group-based options.
        </p>

        <Card className="mt-6 p-5">
          <h2 className="text-lg font-semibold text-[#16243d]">Select Your Subjects</h2>
          <div className="mt-3 space-y-4">
            {SUBJECT_GROUPS.map(g => (
              <div key={g.group}>
                <p className="mb-1 text-xs font-bold uppercase tracking-wide text-[#16243d]">{g.group}</p>
                <div className="flex flex-wrap gap-2">
                  {g.subjects.map(s => (
                    <button
                      key={s}
                      onClick={() => toggle(s)}
                      className={"rounded-full border px-3 py-1 text-xs transition-colors " +
                        (selected.includes(s)
                          ? "border-[#c9a34e] bg-[#c9a34e] text-[#16243d]"
                          : "border-[#16243d]/20 bg-white text-[#16243d] hover:bg-[#f7f3e8]")}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <Button onClick={compute} disabled={selected.length === 0} className="bg-[#c9a34e] text-[#16243d]">
              Match Clusters
            </Button>
            <Button variant="outline" onClick={() => { setSelected([]); setResults([]); setExpanded(null); }}>
              Reset
            </Button>
          </div>
        </Card>

        {results.length > 0 && (
          <Card className="mt-6 p-5">
            <h2 className="text-lg font-semibold text-[#16243d]">Cluster Match Results</h2>
            <ul className="mt-3 space-y-2">
              {results.map(r => (
                <li key={r.cluster.id} className="rounded-lg border border-[#16243d]/10 bg-[#f7f3e8]/50">
                  <button
                    onClick={() => setExpanded(expanded === r.cluster.id ? null : r.cluster.id)}
                    className="flex w-full items-center justify-between p-3 text-left"
                  >
                    <span className="font-medium text-[#16243d]">
                      Cluster {r.cluster.id} — {r.cluster.name}
                    </span>
                    <span className="rounded-full bg-[#c9a34e]/20 px-2 py-0.5 text-xs font-bold text-[#16243d]">
                      {r.clusterPoints} pts
                    </span>
                  </button>
                  {expanded === r.cluster.id && (
                    <div className="border-t border-[#16243d]/10 px-3 pb-3 pt-2 text-xs text-[#4a566a]">
                      <p><strong>Requirements:</strong></p>
                      <ul className="ml-4 list-disc">
                        {r.cluster.requirements.map((req, i) => {
                          const met = isReqMet(req);
                          return (
                            <li key={i} className={met ? "text-green-600" : "text-red-600"}>
                              <span className={met ? "text-green-600" : "text-red-600"}>
                                {met ? "✓" : "✗"}
                              </span>{" "}
                              {req.label} ({req.type === "individual" ? "individual subject" : "group option"}): {req.options.join(" / ")}
                            </li>
                          );
                        })}
                      </ul>
                      <div className="mt-2 flex gap-3 text-xs">
                        <span className="flex items-center gap-1 text-green-600"><span className="inline-block h-2 w-2 rounded-full bg-green-600" /> Met</span>
                        <span className="flex items-center gap-1 text-red-600"><span className="inline-block h-2 w-2 rounded-full bg-red-600" /> Not met</span>
                      </div>
                      <p className="mt-1"><strong>Cluster Points:</strong> {r.clusterPoints} (estimate)</p>
                      <p><strong>Examples:</strong> {r.cluster.examples}</p>
                      {r.missing.length > 0 && (
                        <p className="mt-1 text-red-600"><strong>Missing:</strong> {r.missing.join(", ")}</p>
                      )}
                      {r.missing.length === 0 && (
                        <p className="mt-1 flex items-center gap-1 text-green-600">
                          <CheckCircle2 className="h-3 w-3" /> All subject requirements met
                        </p>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        )}

        <nav
          className="mt-8 flex items-center justify-between border-t border-[#16243d]/10 pt-6"
          aria-label="Roadmap milestone navigation"
        >
          <Link
            href="/portal/senior/cluster-points"
            className="inline-flex items-center gap-2 text-sm text-[#4a566a] hover:text-[#16243d] hover:underline transition-colors"
          >
            <ArrowRight className="h-4 w-4 rotate-180" /> Back: Milestone 2 · Cluster Points
          </Link>
          <Button
              onClick={() => { void completeMilestoneOnNext(3).then(() => navigate("/portal/senior/psychometric")); }}
              className="bg-[#c9a34e] text-[#16243d] hover:bg-[#b2701e]"
            >
              Next: Milestone 4 · Psychometric <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
        </nav>
      </main>
    </div>
  );
}

