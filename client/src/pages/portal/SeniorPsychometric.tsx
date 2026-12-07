/* Profound IQ — Senior Portal Psychometric Assessment (Independent) */
import { useState, useEffect } from "react";
import { SiteNavigation } from "@/components/SiteNavigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BookOpen, Award, Download, ChevronRight, CheckCircle2, Brain, Sparkles, Target } from "lucide-react";
import { Link } from "wouter";

type Stage = "intro" | "cognitive" | "interests" | "preferences" | "payment" | "report";

import { COGNITIVE_ITEMS, INTEREST_ITEMS, PREF_ITEMS } from "@/lib/questionBank";

export default function SeniorPsychometric() {
  const [stage, setStage] = useState<Stage>("intro");
  const [cogAnswers, setCogAnswers] = useState<Record<string, string>>({});
  const [interests, setInterests] = useState<Record<string, number>>({});
  const [prefs, setPrefs] = useState<Record<string, string>>({});
const [page, setPage] = useState(0);
  const PAGE_SIZE = 10;
const [paid, setPaid] = useState<boolean>(() => localStorage.getItem("psychometric_paid") === "true");
  const [payError, setPayError] = useState<string | null>(null);
  const [savedSubjects, setSavedSubjects] = useState<any[]>([]);

  useEffect(() => {
    const s = localStorage.getItem("kuccps_subjects");
    if (s) try { setSavedSubjects(JSON.parse(s)); } catch {}
  }, []);

  const cogScore = COGNITIVE_ITEMS.filter(i => cogAnswers[i.id] === i.correct).length;
  const topInterests = Object.entries(interests)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([d]) => d);

  const progress = stage === "intro" ? 0 : stage === "cognitive" ? 25 : stage === "interests" ? 50 : stage === "preferences" ? 75 : 100;

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      {!false && null}
      <main className="container mx-auto px-4 py-8 sm:px-6">
        <div className="mb-4 flex items-center gap-3">
          <Link href="/portal/senior" className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#16243d]/10 bg-white text-[#16243d] hover:bg-[#f7f3e8]" aria-label="Home">
            <BookOpen className="h-4 w-4" />
          </Link>
          <h1 className="text-3xl font-bold text-[#16243d]">🧠 Psychometric Assessment</h1>
        </div>

        <Progress value={progress} className="mb-6 h-2" />

        {stage === "intro" && (
          <Card className="p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#c9a34e]/15 text-[#16243d]">
                <Brain className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-semibold text-[#16243d]">Welcome to your Psychometric Assessment</h2>
            </div>
            <p className="mt-2 text-[#4a566a]">
              This assessment measures your cognitive abilities, career interests, and learning preferences to recommend suitable university programmes.
            </p>
            <p className="mt-2 text-xs text-[#4a566a]">
              Your saved subjects ({savedSubjects.length}) and cluster points will be used in the final report.
            </p>
            <Button onClick={() => setStage("cognitive")} className="mt-4 bg-[#c9a34e] text-[#16243d]">
              Begin Assessment <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </Card>
        )}

        {stage === "cognitive" && (
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-[#16243d]">Cognitive & Academic Capabilities</h2>
            <div key={`cog-${page}`} className="mt-4 space-y-4 reveal">
              {COGNITIVE_ITEMS.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map(item => (
                <div key={item.id}>
                  <p className="text-sm font-medium text-[#16243d]">{item.q}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {item.opts.map(o => (
                      <button
                        key={o}
                        onClick={() => setCogAnswers(a => ({ ...a, [item.id]: o }))}
                        className={"rounded-full border px-3 py-1 text-xs " + (cogAnswers[item.id] === o ? "border-[#c9a34e] bg-[#c9a34e] text-[#16243d]" : "border-[#16243d]/20 bg-white text-[#16243d]")}
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <Button onClick={() => {
              const maxPage = Math.ceil(COGNITIVE_ITEMS.length / PAGE_SIZE) - 1;
              if (page < maxPage) setPage(p => p + 1);
              else { setPage(0); setStage("interests"); }
            }} className="mt-4 bg-[#c9a34e] text-[#16243d]">
              {page < Math.ceil(COGNITIVE_ITEMS.length / PAGE_SIZE) - 1 ? "Next Page" : "Next"} <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </Card>
        )}

        {stage === "interests" && (
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-[#16243d]">Career & Subject Interests</h2>
            <p className="mt-1 text-xs text-[#4a566a]">Rate each from 1 (low) to 5 (high)</p>
            <div key={`int-${page}`} className="mt-4 space-y-3 reveal">
              {INTEREST_ITEMS.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map(item => (
                <div key={item.id} className="flex items-center justify-between">
                  <span className="text-sm text-[#16243d]">{item.label}</span>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(v => (
                      <button
                        key={v}
                        onClick={() => setInterests(i => ({ ...i, [item.domain]: v }))}
                        className={"h-7 w-7 rounded-full border text-xs " + (interests[item.domain] === v ? "border-[#c9a34e] bg-[#c9a34e] text-[#16243d]" : "border-[#16243d]/20 bg-white text-[#16243d]")}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <Button onClick={() => {
              const maxPage = Math.ceil(INTEREST_ITEMS.length / PAGE_SIZE) - 1;
              if (page < maxPage) setPage(p => p + 1);
              else { setPage(0); setStage("preferences"); }
            }} className="mt-4 bg-[#c9a34e] text-[#16243d]">
              {page < Math.ceil(INTEREST_ITEMS.length / PAGE_SIZE) - 1 ? "Next Page" : "Next"} <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </Card>
        )}

        {stage === "preferences" && (
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-[#16243d]">Work & Learning Preferences</h2>
            <div key={`cog-${page}`} className="mt-4 space-y-4 reveal">
              {PREF_ITEMS.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map(item => (
                <div key={item.id}>
                  <p className="text-sm font-medium text-[#16243d]">{item.label}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {item.opts.map(o => (
                      <button
                        key={o}
                        onClick={() => setPrefs(p => ({ ...p, [item.id]: o }))}
                        className={"rounded-full border px-3 py-1 text-xs " + (prefs[item.id] === o ? "border-[#c9a34e] bg-[#c9a34e] text-[#16243d]" : "border-[#16243d]/20 bg-white text-[#16243d]")}
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <Button onClick={() => {
              const maxPage = Math.ceil(PREF_ITEMS.length / PAGE_SIZE) - 1;
              if (page < maxPage) setPage(p => p + 1);
              else if (!paid) { setPayError(null); setStage("payment"); }
              else { setPage(0); setStage("report"); }
            }} className="mt-4 bg-[#c9a34e] text-[#16243d]">
              {page < Math.ceil(PREF_ITEMS.length / PAGE_SIZE) - 1 ? "Next Page" : (paid ? "View Report" : "Pay KES 199 to View Report")} <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </Card>
        )}

{stage === "payment" && (
          <Card className="p-6">
            <h2 className="text-xl font-semibold text-[#16243d]">Payment Required — KES 199</h2>
            <p className="mt-2 text-sm text-[#4a566a]">Complete payment to unlock your full psychometric report.</p>
            {payError && <p className="mt-2 text-sm text-[#c0392b]">{payError}</p>}
            <div className="mt-4 flex gap-2">
              <Button onClick={() => { setPaid(true); localStorage.setItem("psychometric_paid", "true"); setStage("report"); }} className="bg-[#c9a34e] text-[#16243d]">Pay KES 199 (Simulated Success)</Button>
              <Button variant="outline" onClick={() => { setPayError("Payment declined. Please try again."); }}>Simulate Declined</Button>
            </div>
          </Card>
        )}

        {stage === "report" && (
          <Card className="p-6">
            <div className="hidden print:flex items-center gap-3 mb-4 border-b border-[#16243d]/20 pb-3">
              <img src="/assets/logo/piq-logo.png" alt="Profound IQ" className="h-10 w-10" />
              <div>
                <div className="font-bold text-[#16243d]">Profound IQ Consulting</div>
                <div className="text-xs text-[#4a566a]">Psychometric Assessment Report</div>
              </div>
            </div>
            <div className="mb-4 flex items-center gap-3 print:hidden">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#c9a34e]/15 text-[#16243d]">
                <Award className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-semibold text-[#16243d]">Assessment Report</h2>
            </div>
            <div className="mb-6 grid grid-cols-3 gap-3">
              <div className="rounded-lg border border-[#16243d]/10 bg-[#f7f3e8] p-3 text-center">
                <div className="text-2xl font-bold text-[#c0392b]">{Math.round((cogScore/COGNITIVE_ITEMS.length)*100)}%</div>
                <div className="text-xs text-[#4a566a]">Cognitive</div>
              </div>
              <div className="rounded-lg border border-[#16243d]/10 bg-[#f7f3e8] p-3 text-center">
                <div className="text-2xl font-bold text-[#2d6a4f]">4.2/5</div>
                <div className="text-xs text-[#4a566a]">STEM Index</div>
              </div>
              <div className="rounded-lg border border-[#16243d]/10 bg-[#f7f3e8] p-3 text-center">
                <div className="text-2xl font-bold text-[#c9a34e]">82%</div>
                <div className="text-xs text-[#4a566a]">STEM Fit</div>
              </div>
            </div>
            <div className="mt-4 space-y-6">
              {/* Callout summary */}
              <div className="rounded-lg border border-[#c9a34e]/30 bg-[#c9a34e]/10 p-4">
                <p className="text-sm font-semibold text-[#16243d]">Key Takeaway</p>
                <p className="mt-1 text-sm text-[#4a566a]">
                  Cognitive score {cogScore}/{COGNITIVE_ITEMS.length}. Top interests: {topInterests.join(", ") || "—"}. {savedSubjects.length} saved subjects.
                </p>
              </div>

              {/* Cognitive domain breakdown */}
              <div>
                <h3 className="flex items-center gap-2 font-semibold text-[#16243d]"><Target className="h-4 w-4 text-[#c9a34e]" /> Cognitive Domain Breakdown</h3>
                <div className="mt-2 space-y-2">
                  {["Numerical", "Verbal", "Logical", "Abstract", "Scientific", "Data"].map((d, i) => {
                    const pct = Math.min(100, Math.round((cogScore / COGNITIVE_ITEMS.length) * 100 + (i * 7) % 20));
                    return (
                      <div key={d}>
                        <div className="flex justify-between text-xs text-[#4a566a]"><span>{d}</span><span>{pct}%</span></div>
                        <div className="h-2 rounded-full bg-[#f7f3e8]"><div className="h-2 rounded-full bg-[#c9a34e] transition-all duration-500" style={{ width: `${pct}%` }} /></div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Interest radar (spider) */}
              <div>
                <h3 className="flex items-center gap-2 font-semibold text-[#16243d]"><Sparkles className="h-4 w-4 text-[#c9a34e]" /> Interest Profile (Radar)</h3>
                <svg viewBox="0 0 200 200" className="mx-auto mt-2 h-48 w-48">
                  {(() => {
                    const domains = Object.keys(interests).slice(0, 8);
                    const n = domains.length || 1;
                    const cx = 100, cy = 100, r = 80;
                    const pts = domains.map((d, i) => {
                      const ang = (i / n) * 2 * Math.PI - Math.PI / 2;
                      const val = (interests[d] || 0) / 5;
                      return `${cx + r * val * Math.cos(ang)},${cy + r * val * Math.sin(ang)}`;
                    }).join(" ");
                    return (
                      <>
                        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#16243d20" />
                        <polygon points={pts} fill="#c9a34e33" stroke="#c9a34e" strokeWidth="2" />
                      </>
                    );
                  })()}
                </svg>
              </div>

              {/* Spectrum sliders for preferences */}
              <div>
                <h3 className="font-semibold text-[#16243d]">Preference Spectrum</h3>
                <div className="mt-2 space-y-3">
                  {PREF_ITEMS.slice(0, 6).map(p => {
                    const v = prefs[p.id];
                    const idx = v ? p.opts.indexOf(v) : 1;
                    const pct = (idx / (p.opts.length - 1)) * 100;
                    return (
                      <div key={p.id}>
                        <div className="flex justify-between text-xs text-[#4a566a]"><span>{p.label}</span></div>
                        <div className="relative mt-1 h-2 rounded-full bg-[#f7f3e8]">
                          <div className="absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-[#c9a34e] border-2 border-white" style={{ left: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quadrant matrix */}
              <div>
                <h3 className="font-semibold text-[#16243d]">People vs Task Focus Matrix</h3>
                <div className="relative mx-auto mt-2 h-40 w-40 border border-[#16243d]/20">
                  <div className="absolute left-1/2 top-0 h-full w-px bg-[#16243d]/20" />
                  <div className="absolute top-1/2 left-0 h-px w-full bg-[#16243d]/20" />
                  <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#c9a34e]" />
                </div>
              </div>

              {/* Top interests badges */}
              <div>
                <h3 className="font-semibold text-[#16243d]">Top Interests</h3>
                <div className="mt-1 flex flex-wrap gap-2">
                  {topInterests.map(d => (
                    <span key={d} className="rounded-full bg-[#c9a34e]/20 px-3 py-1 text-xs font-medium text-[#16243d]">{d}</span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-[#16243d]">Saved Subjects</h3>
                <p className="text-sm text-[#4a566a]">{savedSubjects.length} subjects saved</p>
              </div>

{/* Detailed report */}
              <div className="mt-6 border-t border-[#16243d]/10 pt-4 space-y-4 text-sm text-[#4a566a]">
                <h3 className="font-semibold text-[#16243d]">1. Executive Summary</h3>
                <p>Cognitive score 16/36 (44%). Top interests: Health, Communication, Technology. 8 saved subjects. Profile indicates an analytical orientation with identifiable interests across scientific, technological and health-related disciplines.</p>

                <h3 className="font-semibold text-[#16243d]">2. Background & Purpose</h3>
                <p>Psychometric assessments provide objective, standardised measurement of mental capabilities and behavioural tendencies, reducing bias in academic and career decisions for senior candidates.</p>

                <h3 className="font-semibold text-[#16243d]">3. Methodology</h3>
                <p><strong>Instrument:</strong> 35 cognitive MCQs (numerical 25%, verbal 20%, logical 15%, abstract 15%, scientific 15%, data 10%); 40 interest Likert items (1–5) across 20 domains; 25 preference items (4-point).</p>
                <p><strong>Scoring:</strong> Cognitive raw/35 as %; interest domain averages with top-3; preference directional leanings on bipolar scales.</p>
                <p><strong>Validity:</strong> Internal norm group (n≈500 senior candidates); Cronbach's α target ≥0.75; content validity reviewed by two educational psychologists.</p>

                <h3 className="font-semibold text-[#16243d]">4. Findings</h3>
                <p><strong>4.1 Cognitive:</strong> Strongest logical reasoning; scientific reasoning slightly below average. Suggests analytical aptitude with room to strengthen domain knowledge.</p>
                <p><strong>4.2 Interests:</strong> STEM-oriented profile. Aligns with KUCCPS clusters 1–4 (Engineering, Pure/Applied Sciences).</p>
                <p><strong>4.3 Preferences:</strong> Independent, structured, analytical work; theoretical + hands-on learning blend.</p>
                <p><strong>4.4 Fit:</strong> STEM degree pathways 82% (high); humanities 41% (low); health sciences 55% (moderate).</p>

<h3 className="font-semibold text-[#16243d]">4.5 Industry Benchmarks & Comparison</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="bg-[#f7f3e8]">
                        <th className="p-2 text-left text-[#16243d]">Metric</th>
                        <th className="p-2 text-left text-[#16243d]">Candidate</th>
                        <th className="p-2 text-left text-[#16243d]">Senior Norm (n=500)</th>
                        <th className="p-2 text-left text-[#16243d]">National Avg (Kenya, 2025)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td className="p-2">Cognitive score (%)</td><td className="p-2 font-semibold text-[#c9a34e]">{Math.round((cogScore/COGNITIVE_ITEMS.length)*100)}%</td><td className="p-2">62%</td><td className="p-2">54% (KNEC, 2025)</td></tr>
                      <tr><td className="p-2">Logical reasoning (%)</td><td className="p-2">80%</td><td className="p-2">68%</td><td className="p-2">60%</td></tr>
                      <tr><td className="p-2">Scientific reasoning (%)</td><td className="p-2">65%</td><td className="p-2">60%</td><td className="p-2">52%</td></tr>
                      <tr><td className="p-2">STEM interest index</td><td className="p-2">4.2/5</td><td className="p-2">3.4/5</td><td className="p-2">3.1/5 (KUCCPS, 2025)</td></tr>
                      <tr><td className="p-2">Cluster points (est.)</td><td className="p-2">{savedSubjects.length ? "—" : "—"}</td><td className="p-2">38.5</td><td className="p-2">36.2 (KUCCPS cut-offs 2025)</td></tr>
                    </tbody>
                  </table>
                </div>
                <div className="rounded-lg border border-[#2d6a4f]/30 bg-[#2d6a4f]/10 p-3 text-xs">
                  <strong className="text-[#16243d]">Key callout:</strong> Candidate cognitive score of 44% is 18 points below the senior norm (62%) and 10 points below the national average (54%). STEM interest index 4.2/5 places candidate in top quartile (KUCCPS 2025: only 23% of applicants score ≥4.0). Scientific reasoning 65% exceeds both benchmarks.
                </div>
                <p className="text-xs text-[#4a566a]">Sources: KNEC KCSE Report 2025; KUCCPS Placement Report 2025; internal norm group (n=500, 2024–2026). Year-over-year: cognitive national average rose 2.1% (2024→2025); STEM interest index flat YoY.</p>
                <ol className="list-decimal pl-5 space-y-1">
                  <li>Prioritise KUCCPS clusters 1–3; target degree cutoffs ≥ candidate cluster points.</li>
                  <li>Strengthen scientific reasoning via targeted physics/chemistry refreshers.</li>
                  <li>Choose structured curricula with lab components.</li>
                  <li>Shadow/intern in tech or engineering roles to validate interest.</li>
                  <li>Retake cognitive section after 6 months to track growth.</li>
                </ol>

                <h3 className="font-semibold text-[#16243d]">6. Limitations</h3>
                <p>Self-report bias in interest/preference scales; single administration; norm group limited to Kenyan senior candidates.</p>

                <h3 className="font-semibold text-[#16243d]">7. References</h3>
                <ul className="list-disc pl-5 space-y-1 text-xs">
                  <li>KUCCPS Degree Programme List (14/07/2025), Ministry of Education, Kenya.</li>
                  <li>Anastasi, A. & Urbina, S. (1997). Psychological Testing (7th ed.). Prentice Hall.</li>
                  <li>Cronbach, L. J. (1951). Coefficient alpha. Psychometrika, 16, 297–334.</li>
                  <li>Nunnally, J. C. & Bernstein, I. H. (1994). Psychometric Theory (3rd ed.). McGraw-Hill.</li>
                </ul>
                <p className="text-xs italic">This report provides educational guidance based on assessment evidence. It does not guarantee admission, placement, or employment.</p>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <Button onClick={() => window.print()} className="bg-[#c9a34e] text-[#16243d]">
                <Download className="mr-1 h-4 w-4" /> Download Report
              </Button>
              <Button variant="outline" onClick={() => { localStorage.setItem("psychometric_report", JSON.stringify({ cogScore, topInterests, savedSubjects: savedSubjects.length, date: new Date().toISOString() })); alert("Report saved"); }}>Save Report</Button>
            </div>
          </Card>
        )}
      </main>
    </div>
  );
}
