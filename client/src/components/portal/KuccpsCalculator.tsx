/* Profound IQ — KUCCPS Cluster Points Calculator */
import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { KUCCPS_CLUSTERS } from "@/lib/kuccpsClusters";

const GRADE_POINTS: Record<string, number> = {
  "A": 12, "A-": 11, "B+": 10, "B": 9, "B-": 8,
  "C+": 7, "C": 6, "C-": 5, "D+": 4, "D": 3, "D-": 2, "E": 1,
};

const SUBJECTS = [
  "Mathematics A", "Mathematics B", "English", "Kiswahili", "Biology", "Chemistry", "Physics",
  "History & Govt", "Geography", "CRE", "Business Studies", "Computer Studies",
  "Agriculture", "Home Science", "Music", "French", "German", "Art & Design",
];

interface SubjectEntry { subject: string; grade: string; }

export function KuccpsCalculator() {
  const [subjects, setSubjects] = useState<SubjectEntry[]>([
    { subject: "", grade: "" },
  ]);
  const [clusterSubjects, setClusterSubjects] = useState<string[]>([]);
  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("kuccps_subjects");
    if (saved) {
      try { setSubjects(JSON.parse(saved)); } catch {}
    }
  }, []);

  // Persist subjects
  useEffect(() => {
    localStorage.setItem("kuccps_subjects", JSON.stringify(subjects));
  }, [subjects]);

  // Auto-compute when subjects change
  useEffect(() => {
    const valid = subjects.filter(s => s.subject && s.grade && GRADE_POINTS[s.grade] !== undefined);
    if (valid.length >= 7) {
      compute();
    }
  }, [subjects, clusterSubjects]);
  const [result, setResult] = useState<{ r: number; t: number; c: number; meanGrade: number } | null>(null);
  const [allClusterResults, setAllClusterResults] = useState<{ id: number; name: string; r: number; c: number }[]>([]);

  const addSubject = () => setSubjects(s => [...s, { subject: "", grade: "" }]);
  const removeSubject = (i: number) => setSubjects(s => s.filter((_, idx) => idx !== i));
  const updateSubject = (i: number, field: "subject" | "grade", val: string) =>
    setSubjects(s => s.map((e, idx) => idx === i ? { ...e, [field]: val } : e));

  const toggleCluster = (subj: string) => {
    setClusterSubjects(prev =>
      prev.includes(subj) ? prev.filter(s => s !== subj) : (prev.length < 4 ? [...prev, subj] : prev)
    );
  };

  const compute = () => {
    // Validate
    const valid = subjects.filter(s => s.subject && s.grade && GRADE_POINTS[s.grade] !== undefined);
    if (valid.length < 7) return;
    if (clusterSubjects.length !== 4) return;

    // r = total grade points in 4 cluster subjects (capped at 48)
    const r = Math.min(48, clusterSubjects.reduce((sum, subj) => {
      const entry = valid.find(s => s.subject === subj);
      return sum + (entry ? GRADE_POINTS[entry.grade] : 0);
    }, 0));

    // t = total grade points in 7 best subjects (capped at 84)
    const sorted = [...valid].sort((a, b) => GRADE_POINTS[b.grade] - GRADE_POINTS[a.grade]);
    const t = Math.min(84, sorted.slice(0, 7).reduce((sum, e) => sum + GRADE_POINTS[e.grade], 0));

    // Compute all cluster points
    const allResults = KUCCPS_CLUSTERS.map(cl => {
      const r = Math.min(48, cl.requirements.reduce((sum, req) => {
        const matched = req.options.find(o => valid.some(v => v.subject === o));
        const entry = matched ? valid.find(v => v.subject === matched) : undefined;
        return sum + (entry ? GRADE_POINTS[entry.grade] : 0);
      }, 0));
      const c = 48 * Math.sqrt(r / 48) * (t / 84);
      return { id: cl.id, name: cl.name, r, c: parseFloat(c.toFixed(3)) };
    }).sort((a, b) => b.c - a.c);
    setAllClusterResults(allResults);

    // C = 48 * sqrt(r/48) * (t/84)
    const c = 48 * Math.sqrt(r / 48) * (t / 84);

    // Mean grade: Maths A/B + one language (English/Kiswahili) + any other 5
    const maths = valid.find(s => s.subject.startsWith("Mathematics"));
    const lang = valid.find(s => s.subject === "English" || s.subject === "Kiswahili");
    const others = valid.filter(s => s !== maths && s !== lang)
      .sort((a, b) => GRADE_POINTS[b.grade] - GRADE_POINTS[a.grade])
      .slice(0, 5);
    const meanPoints = [maths, lang, ...others]
      .filter(Boolean)
      .reduce((sum, e) => sum + (e ? GRADE_POINTS[e.grade] : 0), 0);
    const meanGrade = meanPoints / 7;

    setResult({ r, t, c, meanGrade });
  };

  return (
    <Card className="p-5">
      <h2 className="text-lg font-semibold text-[#16243d]">KUCCPS Cluster Points Calculator</h2>
      <p className="mt-1 text-xs text-[#4a566a]">
        Estimate only — official KUCCPS points use KNEC performance index data.
      </p>

      {/* Subject entries */}
      <div className="mt-4 space-y-2">
        {subjects.map((entry, i) => (
          <div key={i} className="flex gap-2">
            <Select value={entry.subject} onValueChange={v => updateSubject(i, "subject", v)}>
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="Subject" />
              </SelectTrigger>
              <SelectContent>
                {SUBJECTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={entry.grade} onValueChange={v => updateSubject(i, "grade", v)}>
              <SelectTrigger className="w-24">
                <SelectValue placeholder="Grade" />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(GRADE_POINTS).map(g => <SelectItem key={g} value={g}>{g} ({GRADE_POINTS[g]})</SelectItem>)}
              </SelectContent>
            </Select>
            <Button variant="ghost" size="sm" onClick={() => removeSubject(i)} className="text-red-500">✕</Button>
          </div>
        ))}
        <Button variant="outline" size="sm" onClick={addSubject}>+ Add Subject</Button>
      </div>

      {/* Cluster subject selection */}
      <div className="mt-4">
        <p className="text-sm font-medium text-[#16243d]">Select 4 Cluster Subjects (for target degree):</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {subjects.filter(s => s.subject).map(s => (
            <button
              key={s.subject}
              onClick={() => toggleCluster(s.subject)}
              className={"rounded-full border px-3 py-1 text-xs transition-colors " +
                (clusterSubjects.includes(s.subject)
                  ? "border-green-500 bg-green-100 text-green-700"
                  : "border-[#16243d]/20 bg-white text-[#16243d] hover:bg-[#f7f3e8]")}
            >
              {s.subject}
            </button>
          ))}
        </div>
        <p className="mt-1 text-xs text-[#4a566a]">Selected: {clusterSubjects.length}/4</p>
      </div>

      <Button onClick={compute} className="mt-4 bg-[#c9a34e] text-[#16243d]">
        Calculate Cluster Points
      </Button>

      {result && (
        <div className="mt-4 rounded-lg bg-[#f7f3e8]/50 p-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><span className="text-[#4a566a]">r (4 cluster subjects):</span> <strong>{result.r}</strong></div>
            <div><span className="text-[#4a566a]">t (7 best subjects):</span> <strong>{result.t}</strong></div>
            <div><span className="text-[#4a566a]">Mean grade points:</span> <strong>{result.meanGrade.toFixed(3)}</strong></div>
            <div><span className="text-[#4a566a]">Estimated cluster points:</span> <strong className="text-[#c9a34e]">{result.c.toFixed(3)}</strong></div>
          </div>
          <p className="mt-2 text-xs text-[#4a566a]">
            Estimate only. Official KUCCPS points use KNEC performance index data.
          </p>
        </div>
      )}

      {allClusterResults.length > 0 && (
        <div className="mt-4">
          <h3 className="text-sm font-semibold text-[#16243d]">Cluster Points — All Clusters</h3>
          <div className="mt-2 max-h-60 overflow-y-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#16243d]/10 text-left text-[#4a566a]">
                  <th className="pb-1 pr-2">Cluster</th>
                  <th className="pb-1 pr-2">Name</th>
                  <th className="pb-1 pr-2">r</th>
                  <th className="pb-1">Points</th>
                </tr>
              </thead>
              <tbody>
                {allClusterResults.map(cr => (
                  <tr key={cr.id} className="border-b border-[#16243d]/5">
                    <td className="py-1 pr-2 font-medium text-[#16243d]">{cr.id}</td>
                    <td className="py-1 pr-2 text-[#4a566a]">{cr.name}</td>
                    <td className="py-1 pr-2 text-[#4a566a]">{cr.r}</td>
                    <td className="py-1 font-bold text-[#c9a34e]">{cr.c}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <div className="mt-4 rounded-lg border border-[#16243d]/10 p-3 text-xs text-[#4a566a]">
        <p className="font-semibold text-[#16243d]">Worked Example:</p>
        <p>Mathematics A- (11) + Physics B+ (10) + Chemistry B (9) + Biology B (9) = r = 39</p>
        <p>7-subject aggregate = 70 → t = 70</p>
        <p>C = 48 × √(39/48) × (70/84) ≈ 39.512</p>
      </div>
    </Card>
  );
}

