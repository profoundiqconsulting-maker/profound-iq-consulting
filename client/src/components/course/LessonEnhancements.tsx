import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  Layers,
  Lightbulb,
  ListOrdered,
  PenLine,
  Quote,
  RotateCcw,
  Scale,
  Search,
  Shapes,
  Shuffle,
  Target,
  XCircle,
} from "lucide-react";
import type {
  LessonChart,
  LessonExercise,
  LessonFramework,
  LessonQuote,
  LessonResponseTask,
  LessonSimulation,
} from "@shared/courseCatalog";

const panelClass =
  "mt-6 rounded-3xl border border-[#16243d]/15 bg-white/60 p-5 shadow-sm sm:p-6";
const eyebrowClass =
  "text-[11px] font-black uppercase tracking-[.14em] text-[#8b5e14]";

/**
 * Formats plain lesson text appropriately: paragraphs, numbered and bulleted
 * lists, **bold** (navy, gold-underlined), *italic* (serif accent in deep
 * gold), ==highlight== (soft gold wash), and a coloured bold lead term
 * ("Term: definition") at the start of a paragraph.
 */
function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|==[^=]+==|\*[^*\n]+\*)/g;
  text.split(pattern).forEach((part, index) => {
    if (!part) return;
    if (part.startsWith("**") && part.endsWith("**")) {
      nodes.push(
        <strong
          key={`${keyPrefix}-${index}`}
          className="font-extrabold text-[#16243d] underline decoration-[#c9a34e] decoration-[3px] underline-offset-4"
        >
          {part.slice(2, -2)}
        </strong>
      );
    } else if (part.startsWith("==") && part.endsWith("==")) {
      nodes.push(
        <mark
          key={`${keyPrefix}-${index}`}
          className="rounded bg-[#ead9ae]/80 px-1 font-bold text-[#16243d]"
        >
          {part.slice(2, -2)}
        </mark>
      );
    } else if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      nodes.push(
        <em
          key={`${keyPrefix}-${index}`}
          className="display text-[1.08em] italic text-[#8b5e14]"
        >
          {part.slice(1, -1)}
        </em>
      );
    } else {
      nodes.push(<span key={`${keyPrefix}-${index}`}>{part}</span>);
    }
  });
  return nodes;
}

function renderParagraph(block: string, blockIndex: number): ReactNode {
  const lines = block.split("\n").map(line => line.trim()).filter(Boolean);
  const elements: ReactNode[] = [];
  let listBuffer: { type: "ul" | "ol"; items: string[] } | null = null;

  const flushList = (key: string) => {
    if (!listBuffer) return;
    const items = listBuffer.items;
    elements.push(
      listBuffer.type === "ol" ? (
        <ol
          key={key}
          className="list-decimal space-y-1.5 pl-6 marker:font-bold marker:text-[#c9a34e]"
        >
          {items.map((item, i) => (
            <li key={i}>{renderInline(item, `${key}-${i}`)}</li>
          ))}
        </ol>
      ) : (
        <ul
          key={key}
          className="list-disc space-y-1.5 pl-6 marker:text-[#c9a34e]"
        >
          {items.map((item, i) => (
            <li key={i}>{renderInline(item, `${key}-${i}`)}</li>
          ))}
        </ul>
      )
    );
    listBuffer = null;
  };

  lines.forEach((line, lineIndex) => {
    const numbered = line.match(/^\d+[.)]\s+(.*)$/);
    const bulleted = line.match(/^[-•*]\s+(.*)$/);
    if (numbered) {
      if (listBuffer?.type !== "ol") {
        flushList(`list-${blockIndex}-${lineIndex}`);
        listBuffer = { type: "ol", items: [] };
      }
      listBuffer.items.push(numbered[1]);
    } else if (bulleted) {
      if (listBuffer?.type !== "ul") {
        flushList(`list-${blockIndex}-${lineIndex}`);
        listBuffer = { type: "ul", items: [] };
      }
      listBuffer.items.push(bulleted[1]);
    } else {
      flushList(`list-${blockIndex}-${lineIndex}`);
      const leadMatch = line.match(/^([^:\n]{2,60}):\s+(.*)$/);
      const isDefinitionStyle =
        leadMatch && /^[A-Z0-9][^.!?]*$/.test(leadMatch[1].trim());
      elements.push(
        <p key={`p-${blockIndex}-${lineIndex}`}>
          {isDefinitionStyle ? (
            <>
              <strong className="font-bold text-[#8b5e14]">
                {leadMatch[1].trim()}:
              </strong>{" "}
              {renderInline(leadMatch[2], `lead-${blockIndex}-${lineIndex}`)}
            </>
          ) : (
            renderInline(line, `line-${blockIndex}-${lineIndex}`)
          )}
        </p>
      );
    }
  });
  flushList(`list-${blockIndex}-end`);

  return <div key={blockIndex} className="space-y-3">{elements}</div>;
}

export function RichText({
  text,
  className = "text-[15px] leading-8 text-[#16243d]",
  dropCap = false,
}: {
  text?: string | null;
  className?: string;
  /** Render an editorial serif drop cap on the first paragraph. */
  dropCap?: boolean;
}) {
  if (!text) return null;
  const blocks = text.split(/\n{2,}/).map(block => block.trim()).filter(Boolean);
  return (
    <div className={`${dropCap ? "lesson-dropcap " : ""}${className} space-y-3`}>
      {blocks.map((block, index) => renderParagraph(block, index))}
    </div>
  );
}

export function ObjectivesList({ objectives }: { objectives: string[] }) {
  if (!objectives?.length) return null;
  return (
    <div className={panelClass} aria-label="Lesson Learning Outcomes">
      <div className="flex items-center gap-2">
        <Target size={16} className="shrink-0 text-[#c9a34e]" />
        <h4 className={eyebrowClass}>Lesson Learning Outcomes</h4>
      </div>
      <ol className="mt-3 space-y-2">
        {objectives.map((objective, index) => (
          <li key={index} className="flex gap-3 text-sm leading-6 text-[#16243d]">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#c9a34e]/20 text-[11px] font-black text-[#8b5e14]">
              {index + 1}
            </span>
            <span>{renderInline(objective, `objective-${index}`)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function QuotePanel({ quote }: { quote?: LessonQuote }) {
  if (!quote?.text) return null;
  return (
    <figure className="mt-6 rounded-3xl border-l-4 border-[#c9a34e] bg-[#fffaf0] p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2">
        <Quote size={16} className="shrink-0 text-[#c9a34e]" />
        <span className={eyebrowClass}>
          {quote.kind === "finding" ? "Research finding" : "Authoritative quote"}
        </span>
      </div>
      <blockquote className="display mt-3 text-lg italic leading-8 text-[#16243d]">
        “{quote.text}”
      </blockquote>
      <figcaption className="mt-2 text-xs font-semibold text-[#4a566a]">
        — {quote.attribution}
      </figcaption>
    </figure>
  );
}

export function FrameworkPanel({ framework }: { framework?: LessonFramework }) {
  if (!framework?.steps?.length) return null;
  return (
    <div className={panelClass} aria-label={`Framework: ${framework.title}`}>
      <div className="flex items-center gap-2">
        <BookOpen size={16} className="shrink-0 text-[#c9a34e]" />
        <h4 className={eyebrowClass}>Theoretical framework</h4>
      </div>
      <h5 className="display mt-2 text-xl text-[#16243d]">{framework.title}</h5>
      <p className="mt-1 text-xs font-semibold text-[#4a566a]">{framework.source}</p>
      <p className="mt-3 text-sm leading-7 text-[#16243d]">{framework.summary}</p>
      <ol className="mt-4 space-y-2">
        {framework.steps.map((step, index) => (
          <li
            key={index}
            className="flex gap-3 rounded-xl border border-[#16243d]/10 bg-[#fffaf0]/70 p-3 text-sm leading-6 text-[#16243d]"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#16243d] text-[11px] font-black text-white">
              {index + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function WorkedChart({ chart }: { chart?: LessonChart }) {
  if (!chart?.labels?.length || !chart.values?.length) return null;
  const max = Math.max(...chart.values, 1);
  return (
    <div className={panelClass} aria-label={`Worked chart: ${chart.title}`}>
      <div className="flex items-center gap-2">
        <BarChart3 size={16} className="shrink-0 text-[#c9a34e]" />
        <h4 className={eyebrowClass}>Worked chart</h4>
      </div>
      <h5 className="mt-2 text-base font-bold text-[#16243d]">{chart.title}</h5>
      <p className="text-xs font-semibold text-[#4a566a]">{chart.unit}</p>
      {chart.kind === "line" ? (
        <div className="mt-4">
          <svg
            viewBox="0 0 400 180"
            className="w-full"
            role="img"
            aria-label={`${chart.title}: ${chart.labels
              .map((label, i) => `${label} ${chart.values[i]}`)
              .join(", ")}`}
          >
            {[0.25, 0.5, 0.75].map(fraction => (
              <line
                key={fraction}
                x1="16"
                x2="384"
                y1={160 - 140 * fraction}
                y2={160 - 140 * fraction}
                stroke="#16243d"
                strokeOpacity="0.12"
                strokeDasharray="3 4"
              />
            ))}
            <polyline
              fill="none"
              stroke="#c9a34e"
              strokeWidth="3"
              strokeLinejoin="round"
              strokeLinecap="round"
              points={chart.values
                .map((value, i) => {
                  const x = chart.values.length === 1 ? 200 : 16 + (368 * i) / (chart.values.length - 1);
                  const y = 160 - (value / max) * 140;
                  return `${x},${y}`;
                })
                .join(" ")}
            />
            {chart.values.map((value, i) => {
              const x = chart.values.length === 1 ? 200 : 16 + (368 * i) / (chart.values.length - 1);
              const y = 160 - (value / max) * 140;
              return (
                <g key={i}>
                  <circle cx={x} cy={y} r="5" fill="#16243d" stroke="#fff" strokeWidth="2" />
                  <text x={x} y={y - 10} textAnchor="middle" fontSize="12" fontWeight="700" fill="#16243d">
                    {value}
                  </text>
                </g>
              );
            })}
          </svg>
          <div
            className="mt-1 grid text-center"
            style={{ gridTemplateColumns: `repeat(${chart.labels.length}, minmax(0, 1fr))` }}
          >
            {chart.labels.map(label => (
              <span key={label} className="px-1 text-[11px] font-semibold leading-tight text-[#4a566a]">
                {label}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div
          className="mt-4 grid items-end gap-2 sm:gap-3"
          style={{ gridTemplateColumns: `repeat(${chart.labels.length}, minmax(0, 1fr))` }}
          role="img"
          aria-label={`${chart.title}: ${chart.labels
            .map((label, i) => `${label} ${chart.values[i]}`)
            .join(", ")}`}
        >
          {chart.values.map((value, i) => (
            <div key={chart.labels[i]} className="flex min-w-0 flex-col items-center gap-1">
              <span className="text-xs font-black text-[#16243d]">{value}</span>
              <div
                className="w-full max-w-16 rounded-t-lg bg-[#c9a34e]"
                style={{ height: `${Math.max(12, Math.round((value / max) * 120))}px` }}
              />
              <span className="text-center text-[11px] font-semibold leading-tight text-[#4a566a]">
                {chart.labels[i]}
              </span>
            </div>
          ))}
        </div>
      )}
      <p className="mt-4 rounded-xl bg-[#fffaf0] p-3 text-xs leading-5 text-[#5d4613]">
        {chart.caption}
      </p>
    </div>
  );
}

function deterministicShuffle(items: string[], seedText: string): string[] {
  let hash = 0;
  for (let i = 0; i < seedText.length; i++) hash = (hash * 31 + seedText.charCodeAt(i)) >>> 0;
  const rotated = items.map((_, i) => items[(i + (hash % Math.max(items.length, 1))) % items.length]);
  const shuffled = rotated.map((item, i) => (i % 2 === 0 ? item : rotated[rotated.length - 1 - i]));
  return shuffled.join("|") === items.join("|") && shuffled.length > 1
    ? [...shuffled.slice(1), shuffled[0]]
    : shuffled;
}

export function SequenceExercise({
  exercise,
  lessonId,
}: {
  exercise?: LessonExercise;
  lessonId: string;
}) {
  const pool = useMemo(
    () => (exercise?.items?.length ? deterministicShuffle(exercise.items, lessonId) : []),
    [exercise, lessonId]
  );
  const [order, setOrder] = useState<string[]>([]);
  const [checked, setChecked] = useState<null | boolean>(null);

  useEffect(() => {
    setOrder([]);
    setChecked(null);
  }, [lessonId]);

  if (!exercise?.items?.length) return null;

  const toggle = (item: string) => {
    setChecked(null);
    setOrder(prev => (prev.includes(item) ? prev.filter(entry => entry !== item) : [...prev, item]));
  };

  const check = () => {
    setChecked(
      order.length === exercise.items.length &&
        order.every((item, index) => item === exercise.items[index])
    );
  };

  return (
    <div className={panelClass} aria-label="Interactive exercise">
      <div className="flex items-center gap-2">
        <ListOrdered size={16} className="shrink-0 text-[#c9a34e]" />
        <h4 className={eyebrowClass}>Interactive exercise</h4>
      </div>
      <p className="mt-2 text-sm font-semibold leading-6 text-[#16243d]">{exercise.prompt}</p>
      <p className="mt-1 text-xs leading-5 text-[#4a566a]">
        Tap the steps in the correct order, then check your sequence.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {pool.map(item => {
          const position = order.indexOf(item);
          const selected = position >= 0;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={selected}
              onClick={() => toggle(item)}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-left text-xs font-semibold leading-5 transition-colors ${
                selected
                  ? "border-[#16243d] bg-[#16243d] text-white"
                  : "border-[#16243d]/25 bg-white text-[#16243d] hover:border-[#c9a34e]"
              }`}
            >
              {selected && (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#c9a34e] text-[11px] font-black text-[#16243d]">
                  {position + 1}
                </span>
              )}
              {item}
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={check}
          disabled={order.length !== exercise.items.length}
          className="inline-flex items-center gap-2 rounded-xl bg-[#c9a34e] px-4 py-2 text-xs font-black uppercase tracking-wide text-[#16243d] transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCircle2 size={14} /> Check sequence
        </button>
        <button
          type="button"
          onClick={() => {
            setOrder([]);
            setChecked(null);
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-[#16243d]/25 px-4 py-2 text-xs font-black uppercase tracking-wide text-[#4a566a]"
        >
          <RotateCcw size={14} /> Reset
        </button>
        <span className="text-xs font-semibold text-[#4a566a]">
          {order.length} of {exercise.items.length} steps placed
        </span>
      </div>
      <div aria-live="polite">
        {checked === true && (
          <p className="mt-4 flex items-start gap-2 rounded-xl border border-[#2d6a4f]/30 bg-[#2d6a4f]/10 p-3 text-sm leading-6 text-[#16243d]">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#2d6a4f]" />
            Correct order. This is the loop you will run in the practice experiment.
          </p>
        )}
        {checked === false && (
          <div className="mt-4 rounded-xl border border-[#b2701e]/40 bg-[#fffaf0] p-3">
            <p className="flex items-start gap-2 text-sm font-semibold leading-6 text-[#16243d]">
              <XCircle size={18} className="mt-0.5 shrink-0 text-[#b2701e]" />
              Not quite. Compare with the framework order, then reset and try again.
            </p>
            <ol className="mt-2 list-decimal space-y-1 pl-8 text-sm leading-6 text-[#4a566a]">
              {exercise.items.map(item => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}

export function ScenarioExercise({
  simulation,
  lessonId,
}: {
  simulation?: LessonSimulation;
  lessonId: string;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const [followSelected, setFollowSelected] = useState<number | null>(null);

  useEffect(() => {
    setSelected(null);
    setFollowSelected(null);
  }, [lessonId]);

  if (!simulation?.options?.length) return null;
  const followUp = selected !== null ? simulation.followUps?.[selected] : null;

  return (
    <fieldset className={panelClass}>
      <legend className="sr-only">Scenario: choose the best response</legend>
      <div className="flex items-center gap-2" aria-hidden="true">
        <Lightbulb size={16} className="shrink-0 text-[#c9a34e]" />
        <span className={eyebrowClass}>Scenario — what would you do?</span>
      </div>
      <p className="mt-3 text-sm font-semibold leading-7 text-[#16243d]">{simulation.prompt}</p>
      <div className="mt-4 space-y-2">
        {simulation.options.map((option, index) => {
          const isSelected = selected === index;
          return (
            <button
              key={index}
              type="button"
              aria-pressed={isSelected}
              onClick={() => {
                setSelected(index);
                setFollowSelected(null);
              }}
              className={`block w-full rounded-xl border p-4 text-left text-sm leading-6 transition-colors ${
                isSelected
                  ? "border-[#16243d] bg-[#16243d] text-white"
                  : "border-[#16243d]/20 bg-white text-[#16243d] hover:border-[#c9a34e]"
              }`}
            >
              <span className="mr-2 font-black">{index + 1}.</span>
              {option}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {selected !== null && simulation.feedback[selected] && (
          <p className="mt-4 rounded-xl border border-[#c9a34e]/40 bg-[#fffaf0] p-4 text-sm leading-7 text-[#16243d]">
            <span className="font-black uppercase tracking-wide text-[#8b5e14]">Consequence: </span>
            {simulation.feedback[selected]}
          </p>
        )}
      </div>
      {followUp && (
        <div className="mt-4">
          <p className="text-sm font-semibold leading-7 text-[#16243d]">{followUp.prompt}</p>
          <div className="mt-3 space-y-2" role="group" aria-label="Follow-up choices">
            {followUp.options.map((option, index) => {
              const isSelected = followSelected === index;
              return (
                <button
                  key={index}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setFollowSelected(index)}
                  className={`block w-full rounded-xl border p-4 text-left text-sm leading-6 transition-colors ${
                    isSelected
                      ? "border-[#16243d] bg-[#16243d] text-white"
                      : "border-[#16243d]/20 bg-white text-[#16243d] hover:border-[#c9a34e]"
                  }`}
                >
                  <span className="mr-2 font-black">{index + 1}.</span>
                  {option}
                </button>
              );
            })}
          </div>
          <div aria-live="polite">
            {followSelected !== null && followUp.feedback[followSelected] && (
              <p className="mt-4 rounded-xl border border-[#2d6a4f]/30 bg-[#2d6a4f]/10 p-4 text-sm leading-7 text-[#16243d]">
                {followUp.feedback[followSelected]}
              </p>
            )}
          </div>
        </div>
      )}
    </fieldset>
  );
}

function ClozeExercise({
  exercise,
  lessonId,
}: {
  exercise: LessonExercise;
  lessonId: string;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [checked, setChecked] = useState<null | boolean>(null);
  useEffect(() => {
    setSelected(null);
    setChecked(null);
  }, [lessonId]);

  if (!exercise.blankedSentence || !exercise.options?.length) return null;
  const parts = exercise.blankedSentence.split("______");

  return (
    <div className={panelClass} aria-label="Interactive exercise">
      <div className="flex items-center gap-2">
        <PenLine size={16} className="shrink-0 text-[#c9a34e]" />
        <h4 className={eyebrowClass}>Interactive exercise · Fill the blank</h4>
      </div>
      <p className="mt-2 text-sm font-semibold leading-6 text-[#16243d]">
        {exercise.prompt}
      </p>
      <p className="mt-3 rounded-xl bg-[#fffaf0] p-4 text-sm leading-7 text-[#16243d]">
        {parts.map((part, index) => (
          <span key={index}>
            {part}
            {index < parts.length - 1 && (
              <span className="mx-1 inline-block min-w-16 rounded-md border-b-2 border-[#c9a34e] px-2 text-center font-black text-[#8b5e14]">
                {selected ?? "______"}
              </span>
            )}
          </span>
        ))}
      </p>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Blank options">
        {exercise.options.map(option => (
          <button
            key={option}
            type="button"
            aria-pressed={selected === option}
            onClick={() => {
              setSelected(option);
              setChecked(null);
            }}
            className={`rounded-full border px-3 py-2 text-xs font-semibold leading-5 transition-colors ${
              selected === option
                ? "border-[#16243d] bg-[#16243d] text-white"
                : "border-[#16243d]/25 bg-white text-[#16243d] hover:border-[#c9a34e]"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={!selected}
          onClick={() => setChecked(selected === exercise.answer)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#c9a34e] px-4 py-2 text-xs font-black uppercase tracking-wide text-[#16243d] transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCircle2 size={14} /> Check answer
        </button>
        <button
          type="button"
          onClick={() => {
            setSelected(null);
            setChecked(null);
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-[#16243d]/25 px-4 py-2 text-xs font-black uppercase tracking-wide text-[#4a566a]"
        >
          <RotateCcw size={14} /> Reset
        </button>
      </div>
      <div aria-live="polite">
        {checked === true && (
          <p className="mt-4 flex items-start gap-2 rounded-xl border border-[#2d6a4f]/30 bg-[#2d6a4f]/10 p-3 text-sm leading-6 text-[#16243d]">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#2d6a4f]" />
            <span>
              Correct — “{exercise.answer}” belongs in the blank.
              {exercise.explanation ? ` ${exercise.explanation}` : ""}
            </span>
          </p>
        )}
        {checked === false && (
          <p className="mt-4 flex items-start gap-2 rounded-xl border border-[#b2701e]/40 bg-[#fffaf0] p-3 text-sm leading-6 text-[#16243d]">
            <XCircle size={18} className="mt-0.5 shrink-0 text-[#b2701e]" />
            <span>
              Not quite — the missing term is “{exercise.answer}”.
              {exercise.explanation ? ` ${exercise.explanation}` : ""}
            </span>
          </p>
        )}
      </div>
    </div>
  );
}

function MatchExercise({
  exercise,
  lessonId,
}: {
  exercise: LessonExercise;
  lessonId: string;
}) {
  const pairs = exercise.pairs ?? [];
  const definitionPool = useMemo(
    () =>
      deterministicShuffle(
        pairs.map(pair => pair.definition),
        lessonId
      ),
    [pairs, lessonId]
  );
  const [selectedTerm, setSelectedTerm] = useState<string | null>(null);
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<null | boolean>(null);

  useEffect(() => {
    setSelectedTerm(null);
    setAssignments({});
    setChecked(null);
  }, [lessonId]);

  if (!pairs.length) return null;
  const assignedCount = Object.keys(assignments).length;

  const assign = (definition: string) => {
    if (!selectedTerm) return;
    setChecked(null);
    setAssignments(prev => {
      const next = { ...prev };
      for (const [termKey, definitionValue] of Object.entries(next)) {
        if (definitionValue === definition) delete next[termKey];
      }
      next[selectedTerm] = definition;
      return next;
    });
  };

  const check = () =>
    setChecked(
      pairs.every(pair => assignments[pair.term] === pair.definition)
    );

  return (
    <div className={panelClass} aria-label="Interactive exercise">
      <div className="flex items-center gap-2">
        <Shuffle size={16} className="shrink-0 text-[#c9a34e]" />
        <h4 className={eyebrowClass}>Interactive exercise · Match the pairs</h4>
      </div>
      <p className="mt-2 text-sm font-semibold leading-6 text-[#16243d]">
        {exercise.prompt}
      </p>
      <p className="mt-1 text-xs leading-5 text-[#4a566a]">
        Tap a term, then tap its meaning.
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="space-y-2" role="group" aria-label="Terms">
          {pairs.map(pair => (
            <button
              key={pair.term}
              type="button"
              aria-pressed={selectedTerm === pair.term}
              onClick={() => {
                setSelectedTerm(pair.term);
                setChecked(null);
              }}
              className={`block w-full rounded-xl border p-3 text-left text-sm font-semibold leading-6 transition-colors ${
                selectedTerm === pair.term
                  ? "border-[#16243d] bg-[#16243d] text-white"
                  : "border-[#16243d]/20 bg-white text-[#16243d] hover:border-[#c9a34e]"
              }`}
            >
              {pair.term}
            </button>
          ))}
        </div>
        <div className="space-y-2" role="group" aria-label="Meanings">
          {definitionPool.map(definition => {
            const owner = pairs.find(
              pair => assignments[pair.term] === definition
            )?.term;
            return (
              <button
                key={definition}
                type="button"
                aria-pressed={Boolean(owner)}
                aria-label={
                  owner ? `${definition} — assigned to ${owner}` : definition
                }
                onClick={() => assign(definition)}
                className={`block w-full rounded-xl border p-3 text-left text-sm leading-6 transition-colors ${
                  owner
                    ? "border-[#2d6a4f]/50 bg-[#2d6a4f]/10 text-[#16243d]"
                    : "border-[#16243d]/20 bg-white text-[#16243d] hover:border-[#c9a34e]"
                }`}
              >
                {definition}
                {owner && (
                  <span className="mt-1 block text-[11px] font-black uppercase tracking-[.12em] text-[#2d6a4f]">
                    → {owner}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={check}
          disabled={assignedCount !== pairs.length}
          className="inline-flex items-center gap-2 rounded-xl bg-[#c9a34e] px-4 py-2 text-xs font-black uppercase tracking-wide text-[#16243d] transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCircle2 size={14} /> Check matches
        </button>
        <button
          type="button"
          onClick={() => {
            setAssignments({});
            setSelectedTerm(null);
            setChecked(null);
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-[#16243d]/25 px-4 py-2 text-xs font-black uppercase tracking-wide text-[#4a566a]"
        >
          <RotateCcw size={14} /> Reset
        </button>
        <span className="text-xs font-semibold text-[#4a566a]">
          {assignedCount} of {pairs.length} pairs matched
        </span>
      </div>
      <div aria-live="polite">
        {checked === true && (
          <p className="mt-4 flex items-start gap-2 rounded-xl border border-[#2d6a4f]/30 bg-[#2d6a4f]/10 p-3 text-sm leading-6 text-[#16243d]">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#2d6a4f]" />
            All pairs matched correctly.
          </p>
        )}
        {checked === false && (
          <div className="mt-4 rounded-xl border border-[#b2701e]/40 bg-[#fffaf0] p-3">
            <p className="flex items-start gap-2 text-sm font-semibold leading-6 text-[#16243d]">
              <XCircle size={18} className="mt-0.5 shrink-0 text-[#b2701e]" />
              Some pairs are mismatched. The correct matches are:
            </p>
            <ul className="mt-2 space-y-1 text-sm leading-6 text-[#4a566a]">
              {pairs.map(pair => (
                <li key={pair.term}>
                  <strong className="text-[#16243d]">{pair.term}</strong> —{" "}
                  {pair.definition}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function JudgeExercise({
  exercise,
  lessonId,
}: {
  exercise: LessonExercise;
  lessonId: string;
}) {
  const [picked, setPicked] = useState<boolean | null>(null);
  useEffect(() => {
    setPicked(null);
  }, [lessonId]);

  if (!exercise.statement) return null;
  const checked = picked !== null ? picked === exercise.statementTrue : null;

  return (
    <div className={panelClass} aria-label="Interactive exercise">
      <div className="flex items-center gap-2">
        <Scale size={16} className="shrink-0 text-[#c9a34e]" />
        <h4 className={eyebrowClass}>Interactive exercise · True or false</h4>
      </div>
      <p className="mt-2 text-sm font-semibold leading-6 text-[#16243d]">
        {exercise.prompt}
      </p>
      <p className="mt-3 rounded-xl bg-[#fffaf0] p-4 text-sm leading-7 text-[#16243d]">
        “{exercise.statement}”
      </p>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="True or false">
        {[true, false].map(value => (
          <button
            key={String(value)}
            type="button"
            aria-pressed={picked === value}
            onClick={() => setPicked(value)}
            className={`min-h-11 rounded-xl border px-5 text-sm font-black uppercase tracking-wide transition-colors ${
              picked === value
                ? "border-[#16243d] bg-[#16243d] text-white"
                : "border-[#16243d]/25 bg-white text-[#16243d] hover:border-[#c9a34e]"
            }`}
          >
            {value ? "True" : "False"}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {picked !== null && (
          <p
            className={`mt-4 flex items-start gap-2 rounded-xl p-3 text-sm leading-6 ${
              checked
                ? "border border-[#2d6a4f]/30 bg-[#2d6a4f]/10 text-[#16243d]"
                : "border border-[#b2701e]/40 bg-[#fffaf0] text-[#16243d]"
            }`}
          >
            {checked ? (
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#2d6a4f]" />
            ) : (
              <XCircle size={18} className="mt-0.5 shrink-0 text-[#b2701e]" />
            )}
            <span>
              {checked
                ? "Correct judgement."
                : `Not quite — this statement is ${exercise.statementTrue ? "true" : "false"}.`}
              {exercise.explanation ? ` ${exercise.explanation}` : ""}
            </span>
          </p>
        )}
      </div>
    </div>
  );
}

function FillBlankExercise({
  exercise,
  lessonId,
}: {
  exercise: LessonExercise;
  lessonId: string;
}) {
  const [value, setValue] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [solved, setSolved] = useState(false);
  useEffect(() => {
    setValue("");
    setAttempts(0);
    setSolved(false);
  }, [lessonId]);
  if (!exercise.blankedSentence || !exercise.answer) return null;

  const accepted = [exercise.answer, ...(exercise.alternates ?? [])].map(a =>
    a.trim().toLowerCase()
  );
  const exhausted = attempts >= 3 && !solved;
  const parts = exercise.blankedSentence.split("______");

  const check = () => {
    if (solved || exhausted) return;
    if (accepted.includes(value.trim().toLowerCase())) {
      setSolved(true);
    } else {
      setAttempts(a => a + 1);
    }
  };

  return (
    <div className={panelClass} aria-label="Interactive exercise">
      <div className="flex items-center gap-2">
        <PenLine size={16} className="shrink-0 text-[#c9a34e]" />
        <h4 className={eyebrowClass}>Interactive exercise · Fill the blank</h4>
      </div>
      <p className="mt-2 text-sm font-semibold leading-6 text-[#16243d]">{exercise.prompt}</p>
      <p className="mt-3 rounded-xl bg-[#fffaf0] p-4 text-sm leading-7 text-[#16243d]">
        {parts.map((part, index) => (
          <span key={index}>
            {part}
            {index < parts.length - 1 && (
              <span className="mx-1 inline-block min-w-16 rounded-md border-b-2 border-[#c9a34e] px-2 text-center font-black text-[#8b5e14]">
                {solved || exhausted ? exercise.answer : "______"}
              </span>
            )}
          </span>
        ))}
      </p>
      <form
        className="mt-4 flex flex-wrap items-center gap-3"
        onSubmit={event => {
          event.preventDefault();
          check();
        }}
      >
        <label htmlFor={`fillblank-${lessonId}`} className="sr-only">
          Your answer for the blank
        </label>
        <input
          id={`fillblank-${lessonId}`}
          type="text"
          value={value}
          disabled={solved || exhausted}
          onChange={event => setValue(event.target.value)}
          placeholder="Type the missing word or phrase…"
          autoComplete="off"
          className="min-h-11 min-w-52 flex-1 rounded-xl border border-[#16243d]/25 bg-white px-3 py-2 text-sm text-[#16243d] outline-none focus:border-[#c9a34e] disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={!value.trim() || solved || exhausted}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#c9a34e] px-4 text-xs font-black uppercase tracking-wide text-[#16243d] transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCircle2 size={14} /> Check answer
        </button>
        <span className="text-xs font-semibold text-[#4a566a]" aria-live="polite">
          {solved
            ? "Solved"
            : exhausted
              ? "Attempts used — answer revealed"
              : `${attempts} of 3 attempts used`}
        </span>
      </form>
      <div aria-live="polite">
        {attempts >= 1 && !solved && !exhausted && exercise.hint && (
          <p className="mt-3 rounded-xl border border-[#b2701e]/40 bg-[#fffaf0] p-3 text-sm leading-6 text-[#16243d]">
            <strong>Hint:</strong> {exercise.hint}
            {attempts >= 2 ? ` One attempt left — think about the role this word plays in the sentence.` : ""}
          </p>
        )}
        {solved && (
          <p className="mt-3 flex items-start gap-2 rounded-xl border border-[#2d6a4f]/30 bg-[#2d6a4f]/10 p-3 text-sm leading-6 text-[#16243d]">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#2d6a4f]" />
            <span>
              Correct — “{exercise.answer}” belongs in the blank.
              {exercise.explanation ? ` ${exercise.explanation}` : ""}
            </span>
          </p>
        )}
        {exhausted && (
          <p className="mt-3 flex items-start gap-2 rounded-xl border border-[#b2701e]/40 bg-[#fffaf0] p-3 text-sm leading-6 text-[#16243d]">
            <XCircle size={18} className="mt-0.5 shrink-0 text-[#b2701e]" />
            <span>
              The missing term is “{exercise.answer}”.
              {exercise.explanation ? ` ${exercise.explanation}` : ""}
            </span>
          </p>
        )}
      </div>
    </div>
  );
}

function FlashcardsExercise({
  exercise,
  lessonId,
}: {
  exercise: LessonExercise;
  lessonId: string;
}) {
  const pairs = exercise.pairs ?? [];
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  useEffect(() => {
    setIndex(0);
    setFlipped(false);
  }, [lessonId]);
  if (!pairs.length) return null;
  const card = pairs[Math.min(index, pairs.length - 1)];

  const move = (delta: number) => {
    setFlipped(false);
    setIndex(i => (i + delta + pairs.length) % pairs.length);
  };

  return (
    <div className={panelClass} aria-label="Interactive exercise">
      <div className="flex items-center gap-2">
        <Layers size={16} className="shrink-0 text-[#c9a34e]" />
        <h4 className={eyebrowClass}>Interactive exercise · Flashcards</h4>
      </div>
      <p className="mt-2 text-sm font-semibold leading-6 text-[#16243d]">{exercise.prompt}</p>
      <button
        type="button"
        onClick={() => setFlipped(f => !f)}
        aria-expanded={flipped}
        className="mt-4 block w-full rounded-2xl border border-[#16243d]/20 bg-[#fffaf0] p-6 text-left transition-colors hover:border-[#c9a34e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]"
      >
        <span className="text-[11px] font-black uppercase tracking-[.14em] text-[#8b5e14]">
          {flipped ? "Meaning" : "Term"} · tap to reveal
        </span>
        <span className="display mt-2 block text-xl leading-8 text-[#16243d]">
          {flipped ? card.definition : card.term}
        </span>
        {!flipped && <span className="mt-2 block text-xs text-[#4a566a]">Say your answer out loud, then tap to check.</span>}
      </button>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => move(-1)} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#16243d]/25 px-4 text-xs font-black uppercase tracking-wide text-[#4a566a]">
          Previous
        </button>
        <button type="button" onClick={() => move(1)} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#c9a34e] px-4 text-xs font-black uppercase tracking-wide text-[#16243d]">
          Next card
        </button>
        <span className="text-xs font-semibold text-[#4a566a]" aria-live="polite">
          Card {Math.min(index + 1, pairs.length)} of {pairs.length}
        </span>
      </div>
    </div>
  );
}

function CategorizeExercise({
  exercise,
  lessonId,
}: {
  exercise: LessonExercise;
  lessonId: string;
}) {
  const pairs = exercise.pairs ?? [];
  const buckets = useMemo(
    () => exercise.buckets ?? [...new Set(pairs.map(p => p.definition))],
    [exercise.buckets, pairs]
  );
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<null | boolean>(null);
  useEffect(() => {
    setAssignments({});
    setChecked(null);
  }, [lessonId]);
  if (!pairs.length || !buckets.length) return null;

  const check = () =>
    setChecked(pairs.every(pair => assignments[pair.term] === pair.definition));

  return (
    <div className={panelClass} aria-label="Interactive exercise">
      <div className="flex items-center gap-2">
        <Shapes size={16} className="shrink-0 text-[#c9a34e]" />
        <h4 className={eyebrowClass}>Interactive exercise · Sort into categories</h4>
      </div>
      <p className="mt-2 text-sm font-semibold leading-6 text-[#16243d]">{exercise.prompt}</p>
      <div className="mt-4 space-y-3">
        {pairs.map(pair => (
          <div key={pair.term} className="rounded-xl border border-[#16243d]/15 bg-white p-3">
            <p className="text-sm font-semibold leading-6 text-[#16243d]">{pair.term}</p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={`Category for: ${pair.term}`}>
              {buckets.map(bucket => (
                <button
                  key={bucket}
                  type="button"
                  aria-pressed={assignments[pair.term] === bucket}
                  onClick={() => {
                    setAssignments(prev => ({ ...prev, [pair.term]: bucket }));
                    setChecked(null);
                  }}
                  className={`min-h-11 rounded-full border px-3 py-2 text-xs font-semibold leading-5 transition-colors ${
                    assignments[pair.term] === bucket
                      ? "border-[#16243d] bg-[#16243d] text-white"
                      : "border-[#16243d]/25 bg-white text-[#16243d] hover:border-[#c9a34e]"
                  }`}
                >
                  {bucket}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={check}
          disabled={Object.keys(assignments).length !== pairs.length}
          className="inline-flex items-center gap-2 rounded-xl bg-[#c9a34e] px-4 py-2 text-xs font-black uppercase tracking-wide text-[#16243d] transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CheckCircle2 size={14} /> Check sorting
        </button>
        <span className="text-xs font-semibold text-[#4a566a]">
          {Object.keys(assignments).length} of {pairs.length} items sorted
        </span>
      </div>
      <div aria-live="polite">
        {checked === true && (
          <p className="mt-4 flex items-start gap-2 rounded-xl border border-[#2d6a4f]/30 bg-[#2d6a4f]/10 p-3 text-sm leading-6 text-[#16243d]">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#2d6a4f]" /> Sorted correctly.
            {exercise.explanation ? ` ${exercise.explanation}` : ""}
          </p>
        )}
        {checked === false && (
          <div className="mt-4 rounded-xl border border-[#b2701e]/40 bg-[#fffaf0] p-3">
            <p className="flex items-start gap-2 text-sm font-semibold leading-6 text-[#16243d]">
              <XCircle size={18} className="mt-0.5 shrink-0 text-[#b2701e]" /> Not quite — the correct sorting is:
            </p>
            <ul className="mt-2 space-y-1 text-sm leading-6 text-[#4a566a]">
              {pairs.map(pair => (
                <li key={pair.term}>
                  <strong className="text-[#16243d]">{pair.term}</strong> → {pair.definition}
                </li>
              ))}
            </ul>
            {exercise.explanation && <p className="mt-2 text-sm leading-6 text-[#16243d]">{exercise.explanation}</p>}
          </div>
        )}
      </div>
    </div>
  );
}

function SentencePickExercise({
  exercise,
  lessonId,
}: {
  exercise: LessonExercise;
  lessonId: string;
}) {
  const sentences = exercise.sentences ?? exercise.items ?? [];
  const [picked, setPicked] = useState<string | null>(null);
  useEffect(() => {
    setPicked(null);
  }, [lessonId]);
  if (!sentences.length || !exercise.answer) return null;
  const isEvidence = exercise.kind === "evidenceHunt";
  const correct = picked === exercise.answer;

  return (
    <div className={panelClass} aria-label="Interactive exercise">
      <div className="flex items-center gap-2">
        <Search size={16} className="shrink-0 text-[#c9a34e]" />
        <h4 className={eyebrowClass}>
          Interactive exercise · {isEvidence ? "Evidence hunt" : "Spot the error"}
        </h4>
      </div>
      <p className="mt-2 text-sm font-semibold leading-6 text-[#16243d]">{exercise.prompt}</p>
      {exercise.statement && (
        <p className="mt-3 rounded-xl bg-[#fffaf0] p-4 text-sm font-semibold leading-7 text-[#16243d]">
          Claim: “{exercise.statement}”
        </p>
      )}
      <div className="mt-4 space-y-2" role="group" aria-label={isEvidence ? "Choose the supporting sentence" : "Choose the sentence with the error"}>
        {sentences.map((sentence, i) => {
          const isPicked = picked === sentence;
          return (
            <button
              key={i}
              type="button"
              aria-pressed={isPicked}
              onClick={() => setPicked(sentence)}
              className={`block w-full rounded-xl border p-4 text-left text-sm leading-6 transition-colors ${
                isPicked
                  ? "border-[#16243d] bg-[#16243d] text-white"
                  : "border-[#16243d]/20 bg-white text-[#16243d] hover:border-[#c9a34e]"
              }`}
            >
              <span className="mr-2 font-black">{i + 1}.</span>
              {sentence}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {picked !== null && (
          <p className={`mt-4 flex items-start gap-2 rounded-xl p-3 text-sm leading-6 ${correct ? "border border-[#2d6a4f]/30 bg-[#2d6a4f]/10 text-[#16243d]" : "border border-[#b2701e]/40 bg-[#fffaf0] text-[#16243d]"}`}>
            {correct ? (
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#2d6a4f]" />
            ) : (
              <XCircle size={18} className="mt-0.5 shrink-0 text-[#b2701e]" />
            )}
            <span>
              {correct
                ? isEvidence
                  ? "Exactly — that sentence quotes the support for the claim."
                  : "Found it — that is the sentence with the error."
                : isEvidence
                  ? `Not the exact support. Look for the sentence: “${exercise.answer}”`
                  : `Not that one. The error is in: “${exercise.answer}”`}
              {exercise.explanation ? ` ${exercise.explanation}` : ""}
            </span>
          </p>
        )}
      </div>
    </div>
  );
}

function CompareContrastExercise({
  exercise,
  lessonId,
}: {
  exercise: LessonExercise;
  lessonId: string;
}) {
  const [picked, setPicked] = useState<boolean | null>(null);
  useEffect(() => {
    setPicked(null);
  }, [lessonId]);
  if (!exercise.compareLeft?.length || !exercise.compareRight?.length) return null;
  const checked = picked !== null ? picked === exercise.statementTrue : null;

  return (
    <div className={panelClass} aria-label="Interactive exercise">
      <div className="flex items-center gap-2">
        <Scale size={16} className="shrink-0 text-[#c9a34e]" />
        <h4 className={eyebrowClass}>Interactive exercise · Compare and contrast</h4>
      </div>
      <p className="mt-2 text-sm font-semibold leading-6 text-[#16243d]">{exercise.prompt}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {[
          { title: exercise.compareLeftTitle ?? "Side A", items: exercise.compareLeft },
          { title: exercise.compareRightTitle ?? "Side B", items: exercise.compareRight },
        ].map(side => (
          <div key={side.title} className="rounded-xl border border-[#16243d]/15 bg-[#fffaf0] p-4">
            <h5 className="text-sm font-black text-[#16243d]">{side.title}</h5>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-6 text-[#3d4a61]">
              {side.items.map(item => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {exercise.statement && (
        <>
          <p className="mt-4 text-sm font-semibold leading-6 text-[#16243d]">
            Now judge this takeaway — true or false?
          </p>
          <p className="mt-2 rounded-xl bg-white p-4 text-sm leading-7 text-[#16243d]">“{exercise.statement}”</p>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="True or false">
            {[true, false].map(value => (
              <button
                key={String(value)}
                type="button"
                aria-pressed={picked === value}
                onClick={() => setPicked(value)}
                className={`min-h-11 rounded-xl border px-5 text-sm font-black uppercase tracking-wide transition-colors ${
                  picked === value
                    ? "border-[#16243d] bg-[#16243d] text-white"
                    : "border-[#16243d]/25 bg-white text-[#16243d] hover:border-[#c9a34e]"
                }`}
              >
                {value ? "True" : "False"}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            {picked !== null && (
              <p className={`mt-4 flex items-start gap-2 rounded-xl p-3 text-sm leading-6 ${checked ? "border border-[#2d6a4f]/30 bg-[#2d6a4f]/10 text-[#16243d]" : "border border-[#b2701e]/40 bg-[#fffaf0] text-[#16243d]"}`}>
                {checked ? (
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[#2d6a4f]" />
                ) : (
                  <XCircle size={18} className="mt-0.5 shrink-0 text-[#b2701e]" />
                )}
                <span>
                  {checked ? "Correct judgement." : `Not quite — this statement is ${exercise.statementTrue ? "true" : "false"}.`}
                  {exercise.explanation ? ` ${exercise.explanation}` : ""}
                </span>
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/**
 * Renders the lesson's interactive exercise in whichever format the lesson
 * carries (sequence / cloze / match / judge), so consecutive lessons use
 * different formats instead of repeating one pattern.
 */
export function VariedExercise({
  exercise,
  lessonId,
}: {
  exercise?: LessonExercise;
  lessonId: string;
}) {
  if (!exercise) return null;
  if (exercise.kind === "fillBlank") {
    return <FillBlankExercise exercise={exercise} lessonId={lessonId} />;
  }
  if (exercise.kind === "flashcards" && exercise.pairs?.length) {
    return <FlashcardsExercise exercise={exercise} lessonId={lessonId} />;
  }
  if (exercise.kind === "categorize" && exercise.pairs?.length) {
    return <CategorizeExercise exercise={exercise} lessonId={lessonId} />;
  }
  if (
    (exercise.kind === "spotError" || exercise.kind === "evidenceHunt") &&
    (exercise.sentences?.length || exercise.items?.length)
  ) {
    return <SentencePickExercise exercise={exercise} lessonId={lessonId} />;
  }
  if (exercise.kind === "compareContrast") {
    return <CompareContrastExercise exercise={exercise} lessonId={lessonId} />;
  }
  if (exercise.kind === "cloze" && exercise.blankedSentence) {
    return <ClozeExercise exercise={exercise} lessonId={lessonId} />;
  }
  if (exercise.kind === "match" && exercise.pairs?.length) {
    return <MatchExercise exercise={exercise} lessonId={lessonId} />;
  }
  if (exercise.kind === "judge" && exercise.statement) {
    return <JudgeExercise exercise={exercise} lessonId={lessonId} />;
  }
  return <SequenceExercise exercise={exercise} lessonId={lessonId} />;
}

export function ResponseTasksPanel({
  tasks,
  storageKey,
}: {
  tasks?: LessonResponseTask[];
  storageKey: string;
}) {
  const [values, setValues] = useState<Record<string, string>>(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      setValues(raw ? (JSON.parse(raw) as Record<string, string>) : {});
    } catch {
      setValues({});
    }
  }, [storageKey]);

  if (!tasks?.length) return null;

  const update = (id: string, value: string) => {
    setValues(prev => {
      const next = { ...prev, [id]: value };
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Storage may be unavailable; the panel still works in-memory.
      }
      return next;
    });
  };

  return (
    <div className={panelClass} aria-label="Short-answer check">
      <div className="flex items-center gap-2">
        <PenLine size={16} className="shrink-0 text-[#c9a34e]" />
        <h4 className={eyebrowClass}>Short-answer check</h4>
      </div>
      <p className="mt-1 text-xs leading-5 text-[#4a566a]">
        Answer in your own words. Responses save automatically on this device.
      </p>
      <div className="mt-4 space-y-4">
        {tasks.map(task => {
          const inputId = `${storageKey}-${task.id}`.replace(/[^a-zA-Z0-9_-]/g, "-");
          return (
            <div key={task.id}>
              <label htmlFor={inputId} className="text-sm font-semibold leading-6 text-[#16243d]">
                {task.prompt}
                {task.required && (
                  <span className="ml-2 rounded-full bg-[#c9a34e]/20 px-2 py-0.5 text-[11px] font-black uppercase tracking-wide text-[#8b5e14]">
                    Required
                  </span>
                )}
              </label>
              <textarea
                id={inputId}
                value={values[task.id] ?? ""}
                onChange={event => update(task.id, event.target.value)}
                placeholder={task.placeholder}
                rows={3}
                className="mt-2 w-full rounded-xl border border-[#16243d]/20 bg-white p-3 text-sm leading-6 text-[#16243d] outline-none placeholder:text-[#9aa3b4] focus:border-[#c9a34e]"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

