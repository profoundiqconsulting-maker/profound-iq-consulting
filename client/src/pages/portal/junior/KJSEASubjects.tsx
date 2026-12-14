import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";
import {
  ArrowLeft,
  BookOpen,
  Plus,
  Save,
  Target,
  Trash2,
  Trophy,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteNavigation } from "@/components/SiteNavigation";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import {
  KJSEA_LEVELS,
  KJSEA_SUBJECTS,
  SENIOR_PATHWAYS,
  kjseaPathwayStrengths,
  kjseaSubjectName,
  pointsForKjseaLevel,
  seniorPathwayById,
  summarizeKjseaScores,
  type KjseaLevelId,
  type KjseaPathwayChoice,
  type KjseaSubjectScore,
} from "@shared/kjsea";
import { cn } from "@/lib/utils";

const EMPTY_CHOICE: KjseaPathwayChoice = { pathwayId: "", trackId: null, career: "" };

const FAMILY_STYLES: Record<string, { selected: string; dot: string }> = {
  EE: { selected: "border-emerald-600 bg-emerald-600 text-white", dot: "bg-emerald-500" },
  ME: { selected: "border-sky-600 bg-sky-600 text-white", dot: "bg-sky-500" },
  AE: { selected: "border-amber-500 bg-amber-500 text-white", dot: "bg-amber-500" },
  BE: { selected: "border-rose-500 bg-rose-500 text-white", dot: "bg-rose-500" },
};

function formatUpdatedAt(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime())
    ? null
    : date.toLocaleString("en-KE", { dateStyle: "medium", timeStyle: "short" });
}

export default function KJSEASubjectsPage() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const utils = trpc.useUtils();
  const recordQuery = trpc.kjsea.getMine.useQuery(undefined, {
    enabled: isAuthenticated,
    retry: false,
  });

  const [levels, setLevels] = useState<Record<string, KjseaLevelId | null>>(() =>
    Object.fromEntries(KJSEA_SUBJECTS.map(s => [s.id, null])),
  );
  const [pathways, setPathways] = useState<KjseaPathwayChoice[]>([EMPTY_CHOICE]);
  const hydratedRef = useRef(false);

  useEffect(() => {
    if (hydratedRef.current || !recordQuery.data) return;
    hydratedRef.current = true;
    const savedLevels: Record<string, KjseaLevelId | null> = {};
    for (const score of recordQuery.data.subjects as KjseaSubjectScore[]) {
      savedLevels[score.subjectId] = score.level ?? null;
    }
    setLevels(prev => ({ ...prev, ...savedLevels }));
    if (recordQuery.data.pathways.length > 0) {
      setPathways(
        (recordQuery.data.pathways as KjseaPathwayChoice[]).map(choice => ({
          pathwayId: choice.pathwayId ?? "",
          trackId: choice.trackId ?? null,
          career: choice.career ?? "",
        })),
      );
    }
  }, [recordQuery.data]);

  const scores = useMemo<KjseaSubjectScore[]>(
    () => KJSEA_SUBJECTS.map(s => ({ subjectId: s.id, level: levels[s.id] ?? null })),
    [levels],
  );
  const summary = useMemo(() => summarizeKjseaScores(scores), [scores]);
  const strengths = useMemo(() => kjseaPathwayStrengths(scores), [scores]);

  const saveMutation = trpc.kjsea.saveMine.useMutation({
    onSuccess: async () => {
      toast.success("KJSEA scores saved", {
        description: "Your subject levels and career pathways have been updated.",
      });
      await utils.kjsea.getMine.invalidate();
    },
    onError: error => {
      toast.error("Could not save your KJSEA scores", {
        description: error.message || "Please try again.",
      });
    },
  });

  const signInHref = "/auth?mode=login&returnTo=%2Fportal%2Fjunior%2FKJSEASubjects";

  const handleSave = () => {
    if (!isAuthenticated) {
      toast.error("Sign in to save your scores", {
        description:
          "You're browsing as a guest — your entries stay on this page. Sign in to save them to your learner record.",
        action: {
          label: "Sign in",
          onClick: () => {
            window.location.href = signInHref;
          },
        },
      });
      return;
    }
    saveMutation.mutate({
      subjects: scores,
      pathways: pathways
        .filter(choice => choice.pathwayId)
        .map(choice => ({
          pathwayId: choice.pathwayId,
          trackId: choice.trackId,
          career: choice.career,
        })),
    });
  };

  const setLevel = (subjectId: string, level: KjseaLevelId | null) => {
    setLevels(prev => ({ ...prev, [subjectId]: level }));
  };

  const updateChoice = (index: number, patch: Partial<KjseaPathwayChoice>) => {
    setPathways(prev =>
      prev.map((choice, i) => (i === index ? { ...choice, ...patch } : choice)),
    );
  };

  const addChoice = () => {
    if (pathways.length >= SENIOR_PATHWAYS.length) return;
    setPathways(prev => [...prev, { ...EMPTY_CHOICE }]);
  };

  const removeChoice = (index: number) => {
    setPathways(prev =>
      prev.length <= 1 ? [{ ...EMPTY_CHOICE }] : prev.filter((_, i) => i !== index),
    );
  };

  const lastUpdated = formatUpdatedAt(recordQuery.data?.updatedAt);

  if (authLoading || (isAuthenticated && recordQuery.isLoading)) {
    return (
      <div className="min-h-screen bg-[var(--bg)]">
        <SiteNavigation variant="public" />
        <main className="container mx-auto px-4 py-10 sm:px-6" aria-label="Loading KJSEA records">
          <div className="mx-auto max-w-4xl animate-pulse space-y-4" role="status" aria-live="polite">
            <div className="h-8 w-64 rounded bg-[#16243d]/10" />
            <div className="h-40 rounded-xl bg-white/70" />
            <div className="h-64 rounded-xl bg-white/70" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <SiteNavigation variant="public" />
      <main className="container mx-auto px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <Link
            href="/portal/junior/dashboard"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#5d4613] hover:text-[#16243d]"
          >
            <ArrowLeft size={16} aria-hidden="true" /> Back to Junior Dashboard
          </Link>

          <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-3xl font-bold text-[#16243d]">KJSEA Subjects &amp; Scores</h1>
              <p className="mt-2 max-w-2xl text-[#4a566a]">
                Update your performance level for each subject, then add the Senior School
                career pathways you would like to follow.
                {user?.name ? (
                  <>
                    {" "}Records for <span className="font-semibold text-[#16243d]">{user.name}</span>.
                  </>
                ) : null}
              </p>
            </div>
            {lastUpdated ? (
              <span className="rounded-full border border-[#16243d]/10 bg-white/70 px-3 py-1 text-xs text-[#4a566a]">
                Last updated {lastUpdated}
              </span>
            ) : null}
          </div>

          {!isAuthenticated && !authLoading ? (
            <section
              aria-label="Browsing as a guest"
              className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#c9a34e]/50 bg-[#fffaf0] p-4"
            >
              <p className="max-w-xl text-sm text-[#4a566a]">
                You&apos;re exploring as a guest — fill in your subjects and
                pathways freely.{" "}
                <span className="font-semibold text-[#16243d]">
                  Sign in only when you&apos;re ready to save
                </span>{" "}
                them to your learner record.
              </p>
              <Button asChild className="bg-[#16243d] text-[#f7f3e8] hover:bg-[#243c60]">
                <Link href={signInHref}>Sign in to save</Link>
              </Button>
            </section>
          ) : null}

          {/* Scoring guide */}
          <section aria-label="KJSEA scoring guide" className="mt-6 rounded-xl border border-[#16243d]/10 bg-white/70 p-5">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#16243d]">
              <BookOpen size={18} className="text-[#c9a34e]" aria-hidden="true" /> Scoring guide
            </h2>
            <p className="mt-1 text-sm text-[#4a566a]">
              EE1 = 8 points (highest) down to BE2 = 1 point (lowest).
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {KJSEA_LEVELS.map(level => (
                <li
                  key={level.id}
                  className="flex items-center gap-2 rounded-lg border border-[#16243d]/10 bg-white px-3 py-2 text-sm"
                >
                  <span className={cn("h-2.5 w-2.5 shrink-0 rounded-full", FAMILY_STYLES[level.family].dot)} aria-hidden="true" />
                  <span className="font-bold text-[#16243d]">{level.id}</span>
                  <span className="truncate text-xs text-[#4a566a]">{level.familyLabel}</span>
                  <span className="ml-auto font-bold text-[#5d4613]">{level.points} pts</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Live summary */}
          <section
            aria-label="Your KJSEA summary"
            aria-live="polite"
            className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4"
          >
            <div className="rounded-xl border border-[#16243d]/10 bg-[#16243d] p-4 text-white">
              <p className="text-xs font-semibold uppercase tracking-wide text-white/70">Subjects taken</p>
              <p className="mt-1 text-2xl font-black">
                {summary.takenCount}
                <span className="text-base font-semibold text-white/60"> / {KJSEA_SUBJECTS.length}</span>
              </p>
            </div>
            <div className="rounded-xl border border-[#16243d]/10 bg-white/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#4a566a]">Total points</p>
              <p className="mt-1 text-2xl font-black text-[#16243d]">{summary.totalPoints}</p>
            </div>
            <div className="rounded-xl border border-[#16243d]/10 bg-white/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#4a566a]">Mean points</p>
              <p className="mt-1 text-2xl font-black text-[#16243d]">
                {summary.meanPoints === null ? "—" : summary.meanPoints.toFixed(2)}
              </p>
            </div>
            <div className="rounded-xl border border-[#16243d]/10 bg-white/70 p-4">
              <p className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-[#4a566a]">
                <Trophy size={13} className="text-[#c9a34e]" aria-hidden="true" /> Strongest
              </p>
              <p className="mt-1 truncate text-sm font-semibold text-[#16243d]" title={summary.bestSubjectIds.map(kjseaSubjectName).join(", ")}>
                {summary.bestSubjectIds.length
                  ? summary.bestSubjectIds.map(kjseaSubjectName).join(", ")
                  : "—"}
              </p>
            </div>
          </section>

          <form
            className="mt-6 space-y-6"
            onSubmit={event => {
              event.preventDefault();
              handleSave();
            }}
          >
            {/* Subjects */}
            <section aria-label="KJSEA subjects" className="rounded-xl border border-[#16243d]/10 bg-white/70 p-5">
              <h2 className="text-lg font-bold text-[#16243d]">My KJSEA subjects</h2>
              <p className="mt-1 text-sm text-[#4a566a]">
                Choose the performance level you achieved in each subject. Leave a subject
                blank if you did not sit it.
              </p>

              {(["core", "additional"] as const)
                .filter(group => KJSEA_SUBJECTS.some(s => s.group === group))
                .map(group => (
                <fieldset key={group} className="mt-5">
                  <legend className="text-sm font-bold uppercase tracking-wide text-[#5d4613]">
                    {group === "core" ? "Core KJSEA subjects" : "Additional subjects"}
                  </legend>
                  <ul className="mt-3 space-y-3">
                    {KJSEA_SUBJECTS.filter(s => s.group === group).map(subject => {
                      const selected = levels[subject.id] ?? null;
                      const points = pointsForKjseaLevel(selected);
                      return (
                        <li
                          key={subject.id}
                          className="rounded-lg border border-[#16243d]/10 bg-white p-3 sm:p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="min-w-0">
                              <span className="block font-semibold text-[#16243d]">{subject.name}</span>
                              <span className="text-xs text-[#4a566a]">
                                {group === "core" ? "Core KJSEA" : "Additional"}
                              </span>
                            </span>
                            <span className="flex items-center gap-2">
                              <span
                                className={cn(
                                  "rounded-full px-2.5 py-1 text-xs font-bold",
                                  points === null
                                    ? "bg-[#16243d]/5 text-[#4a566a]"
                                    : "bg-[#c9a34e]/20 text-[#5d4613]",
                                )}
                                aria-label={points === null ? "No points recorded" : `${points} points`}
                              >
                                {points === null ? "— pts" : `${points} pts`}
                              </span>
                              {selected ? (
                                <button
                                  type="button"
                                  onClick={() => setLevel(subject.id, null)}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#16243d]/15 text-[#4a566a] transition hover:border-rose-300 hover:text-rose-600"
                                  aria-label={`Clear ${subject.name} level`}
                                >
                                  <X size={15} aria-hidden="true" />
                                </button>
                              ) : null}
                            </span>
                          </div>
                          <div
                            role="radiogroup"
                            aria-label={`Performance level for ${subject.name}`}
                            className="mt-3 flex flex-wrap gap-1.5"
                          >
                            {KJSEA_LEVELS.map(level => {
                              const isSelected = selected === level.id;
                              return (
                                <button
                                  key={level.id}
                                  type="button"
                                  role="radio"
                                  aria-checked={isSelected}
                                  aria-label={`${level.id} — ${level.familyLabel}, ${level.points} points`}
                                  onClick={() => setLevel(subject.id, level.id)}
                                  className={cn(
                                    "min-h-10 rounded-lg border px-3 py-1.5 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]",
                                    isSelected
                                      ? FAMILY_STYLES[level.family].selected
                                      : "border-[#16243d]/15 bg-white text-[#16243d] hover:border-[#c9a34e] hover:bg-[#f7f3e8]",
                                  )}
                                >
                                  {level.id}
                                  <span className={cn("ml-1 text-xs font-semibold", isSelected ? "text-white/80" : "text-[#4a566a]")}>
                                    {level.points}pt
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </fieldset>
              ))}
            </section>

            {/* Indicative pathway strength */}
            <section aria-label="Indicative pathway strength" className="rounded-xl border border-[#16243d]/10 bg-white/70 p-5">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#16243d]">
                <Target size={18} className="text-[#c9a34e]" aria-hidden="true" /> Indicative pathway strength
              </h2>
              <p className="mt-1 text-sm text-[#4a566a]">
                Mean points across each pathway’s foundation subjects you have recorded. This is a
                study guide — KNEC’s official Pathway Performance Index also applies subject
                weightings and national comparisons.
              </p>
              <ul className="mt-4 space-y-3">
                {strengths.map(strength => {
                  const pathway = seniorPathwayById(strength.pathwayId);
                  const pct = strength.meanPoints === null ? 0 : (strength.meanPoints / 8) * 100;
                  return (
                    <li key={strength.pathwayId}>
                      <div className="flex items-baseline justify-between gap-2 text-sm">
                        <span className="font-semibold text-[#16243d]">{pathway?.name}</span>
                        <span className="text-[#4a566a]">
                          {strength.meanPoints === null
                            ? "No foundation subjects recorded"
                            : `${strength.meanPoints.toFixed(2)} / 8 · ${strength.takenCount} subject${strength.takenCount === 1 ? "" : "s"}`}
                        </span>
                      </div>
                      <div
                        className="mt-1 h-2.5 overflow-hidden rounded-full bg-[#16243d]/10"
                        role="img"
                        aria-label={`${pathway?.name} indicative strength ${
                          strength.meanPoints === null ? "not available" : `${strength.meanPoints.toFixed(2)} of 8 points`
                        }`}
                      >
                        <div className="h-full rounded-full bg-[#c9a34e] transition-all" style={{ width: `${pct}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* Career pathways */}
            <section aria-label="My career pathways" className="rounded-xl border border-[#16243d]/10 bg-white/70 p-5">
              <h2 className="text-lg font-bold text-[#16243d]">My career pathways</h2>
              <p className="mt-1 text-sm text-[#4a566a]">
                Add up to three Senior School pathways in your order of preference, and note the
                career you hope each pathway will lead to.
              </p>

              <ol className="mt-4 space-y-3">
                {pathways.map((choice, index) => {
                  const pathway = seniorPathwayById(choice.pathwayId);
                  const chosenElsewhere = new Set(
                    pathways.filter((c, i) => i !== index && c.pathwayId).map(c => c.pathwayId),
                  );
                  return (
                    <li key={index} className="rounded-lg border border-[#16243d]/10 bg-white p-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold uppercase tracking-wide text-[#5d4613]">
                          Preference {index + 1}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeChoice(index)}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                          aria-label={`Remove pathway preference ${index + 1}`}
                        >
                          <Trash2 size={14} aria-hidden="true" /> Remove
                        </button>
                      </div>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <label className="block">
                          <span className="text-sm font-semibold text-[#16243d]">Career pathway</span>
                          <select
                            value={choice.pathwayId}
                            onChange={event =>
                              updateChoice(index, { pathwayId: event.target.value, trackId: null })
                            }
                            className="mt-1 min-h-11 w-full rounded-lg border border-[#16243d]/15 bg-white px-3 text-sm text-[#16243d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]"
                            aria-label={`Career pathway, preference ${index + 1}`}
                          >
                            <option value="">Select a pathway</option>
                            {SENIOR_PATHWAYS.map(p => (
                              <option key={p.id} value={p.id} disabled={chosenElsewhere.has(p.id)}>
                                {p.name}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="block">
                          <span className="text-sm font-semibold text-[#16243d]">Track</span>
                          <select
                            value={choice.trackId ?? ""}
                            onChange={event =>
                              updateChoice(index, { trackId: event.target.value || null })
                            }
                            disabled={!pathway}
                            className="mt-1 min-h-11 w-full rounded-lg border border-[#16243d]/15 bg-white px-3 text-sm text-[#16243d] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]"
                            aria-label={`Track, preference ${index + 1}`}
                          >
                            <option value="">No specific track</option>
                            {pathway?.tracks.map(track => (
                              <option key={track.id} value={track.id}>
                                {track.name}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="block sm:col-span-2">
                          <span className="text-sm font-semibold text-[#16243d]">Career I hope to pursue</span>
                          <input
                            type="text"
                            value={choice.career}
                            onChange={event => updateChoice(index, { career: event.target.value })}
                            maxLength={160}
                            placeholder="e.g. Doctor, Teacher, Software Engineer, Accountant…"
                            className="mt-1 min-h-11 w-full rounded-lg border border-[#16243d]/15 bg-white px-3 text-sm text-[#16243d] placeholder:text-[#4a566a]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]"
                            aria-label={`Career aspiration, preference ${index + 1}`}
                          />
                        </label>
                      </div>
                    </li>
                  );
                })}
              </ol>

              <Button
                type="button"
                variant="outline"
                onClick={addChoice}
                disabled={pathways.length >= SENIOR_PATHWAYS.length}
                className="mt-4 min-h-11 border-[#c9a34e] text-[#5d4613] hover:bg-[#f7f3e8] disabled:opacity-50"
              >
                <Plus size={16} aria-hidden="true" /> Add a career pathway
              </Button>
              {pathways.length >= SENIOR_PATHWAYS.length ? (
                <p className="mt-2 text-xs text-[#4a566a]">You have added all three pathways.</p>
              ) : null}
            </section>

            <div className="flex flex-wrap items-center gap-3 pb-4">
              <Button
                type="submit"
                disabled={saveMutation.isPending}
                className="min-h-12 bg-[#c9a34e] px-6 text-base font-bold text-[#16243d] hover:bg-[#b8923f] disabled:opacity-60"
              >
                <Save size={18} aria-hidden="true" />
                {saveMutation.isPending
                  ? "Saving…"
                  : isAuthenticated
                    ? "Save KJSEA scores & pathways"
                    : "Sign in to save your scores"}
              </Button>
              {recordQuery.isError ? (
                <span role="alert" className="text-sm font-semibold text-rose-600">
                  We could not load your saved record. Check your connection and refresh the page.
                </span>
              ) : null}
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

