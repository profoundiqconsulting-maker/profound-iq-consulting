/* Profound IQ — Senior Portal University Match */
import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useSeniorNextCompletion } from "@/lib/seniorNextCompletion";
import { ArrowRight } from "lucide-react";
import { SeniorHomeButton } from "@/components/portal/SeniorHomeButton";
import { SeniorMilestoneStepper } from "@/components/SeniorMilestoneStepper";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PROGRAMMES } from "@/lib/programmes";

export default function SeniorUniversityMatch() {
  const [, navigate] = useLocation();
  const { completeMilestoneOnNext } = useSeniorNextCompletion();
  const [sortKey, setSortKey] = useState<keyof (typeof PROGRAMMES)[0]>("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [clusterFilter, setClusterFilter] = useState<number | null>(null);
  const [eligible, setEligible] = useState<typeof PROGRAMMES>([]);

  useEffect(() => {
    const saved = localStorage.getItem("kuccps_cluster_points");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.length > 0) {
          const best = parsed[0];
          const pts = best.points;
          const results = PROGRAMMES
            .filter(p => pts >= 0)
            .sort((a, b) => a.name.localeCompare(b.name));
          setEligible(results);
        }
      } catch {}
    } else {
      setEligible(PROGRAMMES);
    }
  }, []);

  const filtered = clusterFilter
    ? eligible.filter(p => p.cluster === clusterFilter)
    : eligible;

  const sortedEligible = [...filtered].sort((a, b) => {
    const av = a[sortKey], bv = b[sortKey];
    const cmp = typeof av === "number" ? av - (bv as number) : String(av).localeCompare(String(bv));
    return sortDir === "asc" ? cmp : -cmp;
  });

  const handleSort = (key: keyof (typeof PROGRAMMES)[0]) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  };

  const clusters = Array.from(new Set(PROGRAMMES.map(p => p.cluster))).sort((a, b) => a - b);

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <main className="container mx-auto px-4 py-8 sm:px-6">
        <div className="mb-4">
          <SeniorHomeButton />
        </div>
        <div className="-mx-4 sm:-mx-6 mb-6"><SeniorMilestoneStepper /></div>
        <h1 className="text-3xl font-bold text-[#16243d]">🏛️ University Match</h1>
        <p className="mt-2 text-[#4a566a]">
          All degree programmes from KUCCPS, mapped by cluster. Filter by cluster number.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant={clusterFilter === null ? "primary" : "outline"} size="sm" onClick={() => setClusterFilter(null)}>
            All Clusters
          </Button>
          {clusters.map(c => (
            <Button key={c} variant={clusterFilter === c ? "primary" : "outline"} size="sm" onClick={() => setClusterFilter(c)}>
              Cluster {c}
            </Button>
          ))}
        </div>

        <Card className="mt-6 p-5">
          <div className="mb-3 text-sm text-[#4a566a]">
            Showing {sortedEligible.length} programmes
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#16243d]/10 text-left text-xs text-[#4a566a]">
                  <th className="pb-2 pr-4 cursor-pointer select-none" onClick={() => handleSort("institution")}>University {sortKey === "institution" ? (sortDir === "asc" ? "↑" : "↓") : ""}</th>
                  <th className="pb-2 pr-4 cursor-pointer select-none" onClick={() => handleSort("name")}>Degree Programme {sortKey === "name" ? (sortDir === "asc" ? "↑" : "↓") : ""}</th>
                  <th className="pb-2 pr-4 cursor-pointer select-none" onClick={() => handleSort("cluster")}>Cluster {sortKey === "cluster" ? (sortDir === "asc" ? "↑" : "↓") : ""}</th>
                  <th className="pb-2 pr-4 cursor-pointer select-none" onClick={() => handleSort("clusterName")}>Cluster Name {sortKey === "clusterName" ? (sortDir === "asc" ? "↑" : "↓") : ""}</th>
                  <th className="pb-2">Code</th>
                </tr>
              </thead>
              <tbody>
                {sortedEligible.map((p, i) => (
                  <tr key={p.code + i} className="border-b border-[#16243d]/5">
                    <td className="py-2 pr-4 text-[#4a566a]">{p.institution}</td>
                    <td className="py-2 pr-4 font-medium text-[#16243d]">{p.name}</td>
                    <td className="py-2 pr-4 text-[#4a566a]">{p.cluster}</td>
                    <td className="py-2 pr-4 text-xs text-[#4a566a]">{p.clusterName}</td>
                    <td className="py-2 text-xs text-[#4a566a]">{p.code}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <nav
          className="mt-8 flex items-center justify-between border-t border-[#16243d]/10 pt-6"
          aria-label="Roadmap milestone navigation"
        >
          <Link
            href="/portal/senior/psychometric"
            className="inline-flex items-center gap-2 text-sm text-[#4a566a] hover:text-[#16243d] hover:underline transition-colors"
          >
            <ArrowRight className="h-4 w-4 rotate-180" /> Back: Milestone 4 · Psychometric
          </Link>
          <Button
              onClick={() => { void completeMilestoneOnNext(5).then(() => navigate("/portal/senior/analytics")); }}
              className="bg-[#c9a34e] text-[#16243d] hover:bg-[#b2701e]"
            >
              Next: Milestone 6 · Reports &amp; Analytics <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
        </nav>
      </main>
    </div>
  );
}

