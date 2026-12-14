/* Profound IQ — end-of-module quiz (MCQ + True/False only).
 *
 * Renders a module's quiz questions, collects exactly one selected
 * option per question, submits the answers for server-side scoring,
 * and shows the computed score with per-question explanations.
 * Question formats: "mcq" (one correct option among distractors) and
 * "trueFalse" (evaluate a statement as True or False). Questions
 * without an explicit format fall back to their option count.
 */
import { useState } from "react";
import { Brain, Check, CheckCircle2, RotateCcw, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ModuleQuizQuestion = {
  id: string;
  prompt: string;
  options: string[];
  correctOption: number;
  explanation: string;
  optionExplanations?: string[];
  format?: "mcq" | "trueFalse";
};

export type ModuleQuizResult = {
  score: number;
  passed: boolean;
  passMark?: number;
};

type ModuleQuizProps = {
  questions: ModuleQuizQuestion[];
  passMark?: number;
  /** Best previously recorded score (%), shown before a retake. */
  previousBest?: number;
  isSubmitting?: boolean;
  onSubmit: (
    answers: Record<string, number>
  ) => Promise<ModuleQuizResult>;
};

function questionFormat(question: ModuleQuizQuestion): "mcq" | "trueFalse" {
  if (question.format) return question.format;
  return question.options.length === 2 ? "trueFalse" : "mcq";
}

export function ModuleQuiz({
  questions,
  passMark = 50,
  previousBest,
  isSubmitting = false,
  onSubmit,
}: ModuleQuizProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<ModuleQuizResult | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const answeredCount = questions.filter(
    q => answers[q.id] !== undefined
  ).length;
  const allAnswered = answeredCount === questions.length;
  const effectivePassMark = result?.passMark ?? passMark;

  const handleSelect = (questionId: string, optionIndex: number) => {
    if (result) return;
    setAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmit = async () => {
    if (!allAnswered) return;
    setSubmitError(null);
    try {
      const outcome = await onSubmit(answers);
      setResult(outcome);
    } catch (error) {
      setSubmitError(
        (error as { message?: string })?.message ??
          "Your answers could not be scored. Please try again."
      );
    }
  };

  const handleRetake = () => {
    setAnswers({});
    setResult(null);
    setSubmitError(null);
  };

  return (
    <div className="rounded-2xl border border-[#16243d]/15 bg-white/60 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h4 className="flex items-center gap-2 text-base font-black text-[#16243d]">
          <Brain size={18} className="text-[#8b5e14]" aria-hidden="true" />
          End-of-module quiz
        </h4>
        <p className="text-xs font-bold text-[#4a566a]" aria-live="polite">
          {answeredCount} of {questions.length} answered
          {typeof previousBest === "number" && !result
            ? ` · Best score ${previousBest}%`
            : ""}
        </p>
      </div>
      <p className="mt-1 text-xs leading-5 text-[#4a566a]">
        Answer every question: multiple-choice questions have one correct
        option, and true/false questions ask you to judge one statement.
        Pass mark: {effectivePassMark}%.
      </p>

      <div className="mt-5 space-y-5">
        {questions.map((question, idx) => {
          const format = questionFormat(question);
          const selected = answers[question.id];
          return (
            <fieldset
              key={question.id}
              className="rounded-xl border border-[#16243d]/15 bg-white/70 p-4 sm:p-5"
            >
              <legend className="sr-only">
                Question {idx + 1} ({format === "mcq" ? "multiple choice" : "true or false"})
              </legend>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="max-w-2xl text-sm font-bold leading-6 text-[#16243d]" aria-hidden="true">
                  {idx + 1}. {question.prompt}
                </p>
                <span className="shrink-0 rounded-full border border-[#16243d]/20 px-2 py-0.5 text-[11px] font-black uppercase tracking-[.1em] text-[#4a566a]">
                  {format === "mcq" ? "Multiple choice" : "True or false"}
                </span>
              </div>
              <div className="mt-3 space-y-2" role="radiogroup" aria-label={`Question ${idx + 1} options`}>
                {question.options.map((option, optIdx) => {
                  const isSelected = selected === optIdx;
                  const isCorrect = question.correctOption === optIdx;
                  const showResult = result !== null && (isSelected || isCorrect);
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={result !== null}
                      onClick={() => handleSelect(question.id, optIdx)}
                      className={cn(
                        "w-full rounded-lg border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16243d] focus-visible:ring-offset-2",
                        showResult && isCorrect
                          ? "border-[#2d6a4f] bg-[#2d6a4f]/10"
                          : showResult && isSelected
                            ? "border-[#c0392b] bg-[#c0392b]/10"
                            : isSelected
                              ? "border-[#c9a34e] bg-[#ead9ae]/40"
                              : "border-[#16243d]/15 hover:border-[#c9a34e] hover:bg-[#f7f3e8]/60",
                        result && "cursor-default"
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className={cn(
                            "grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[11px] font-black",
                            showResult && isCorrect
                              ? "border-[#2d6a4f] bg-[#2d6a4f] text-white"
                              : showResult
                                ? "border-[#c0392b] bg-[#c0392b] text-white"
                                : isSelected
                                  ? "border-[#c9a34e] bg-[#c9a34e] text-[#16243d]"
                                  : "border-[#16243d]/25 text-[#4a566a]"
                          )}
                        >
                          {showResult && isCorrect ? (
                            <Check size={13} />
                          ) : showResult ? (
                            <X size={13} />
                          ) : (
                            String.fromCharCode(65 + optIdx)
                          )}
                        </span>
                        <span className="text-sm leading-6 text-[#16243d]">
                          {option}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
              {result && (
                <p className="mt-3 text-sm leading-6 text-[#4a566a]">
                  {question.optionExplanations?.[selected ?? question.correctOption] ??
                    question.explanation}
                </p>
              )}
            </fieldset>
          );
        })}
      </div>

      {submitError && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-[#c0392b]/40 bg-[#c0392b]/10 px-4 py-3 text-sm font-semibold text-[#8f2b1f]"
        >
          {submitError}
        </p>
      )}

      {!result ? (
        <button
          type="button"
          onClick={() => void handleSubmit()}
          disabled={!allAnswered || isSubmitting}
          className="mt-6 w-full rounded-xl bg-[#c9a34e] py-3.5 text-sm font-black uppercase tracking-[.1em] text-[#16243d] transition hover:bg-[#b38e3f] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting
            ? "Scoring..."
            : allAnswered
              ? "Submit quiz"
              : `Answer ${questions.length - answeredCount} more question${questions.length - answeredCount === 1 ? "" : "s"}`}
        </button>
      ) : (
        <div className="mt-6 text-center" aria-live="polite">
          <p
            className={cn(
              "inline-flex items-center gap-2 text-xl font-black",
              result.passed ? "text-[#2d6a4f]" : "text-[#c0392b]"
            )}
          >
            {result.passed ? (
              <CheckCircle2 size={22} aria-hidden="true" />
            ) : (
              <X size={22} aria-hidden="true" />
            )}
            Score: {result.score}% - {result.passed ? "Passed" : "Not passed yet"}
          </p>
          <p className="mt-1 text-sm leading-6 text-[#4a566a]">
            {result.passed
              ? `You reached the ${effectivePassMark}% pass mark. This score is saved to your dashboard.`
              : `You need ${effectivePassMark}% to pass. Review the explanations above, revisit the lessons, and try again - your best score counts.`}
          </p>
          <button
            type="button"
            onClick={handleRetake}
            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#16243d]/25 bg-white px-5 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition hover:border-[#16243d]"
          >
            <RotateCcw size={14} aria-hidden="true" /> Retake quiz
          </button>
        </div>
      )}
    </div>
  );
}

