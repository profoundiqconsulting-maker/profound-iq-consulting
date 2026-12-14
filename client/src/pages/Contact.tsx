/* Profound IQ Consulting — Contact page: low-friction inquiry capture with a real-photo hero,
   clear privacy and response expectations, and support routes that work without the form. */
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  RefreshCw,
  Send,
  ShieldCheck,
} from "lucide-react";
import { Link } from "wouter";
import { PublicPageShell } from "@/components/PublicPageShell";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";

const categories = [
  ["professional-courses", "Professional courses"],
  ["educational-consulting", "Educational consulting"],
  ["psychometric-testing", "Psychometric testing"],
  ["research-surveys", "Research surveys"],
  ["organizational-development", "Organizational development"],
  ["general", "General question"],
] as const;

const inputClass =
  "min-h-12 w-full border border-[#16243d]/25 bg-[#fffaf0] px-4 text-base font-normal text-[#16243d] placeholder:text-[#7a8496] outline-none transition-[border-color,box-shadow] focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/30";
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f3e8]";
const requiredMark = (
  <span aria-hidden="true" className="text-[#a33b3b]">
    *
  </span>
);

function newNumber() {
  return Math.floor(Math.random() * 9) + 2;
}

export default function Contact() {
  const [sent, setSent] = useState(false);
  const [ticket, setTicket] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [mathA, setMathA] = useState(newNumber);
  const [mathB, setMathB] = useState(newNumber);
  const inquiry = trpc.inquiry.create.useMutation();
  const successRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);

  /* Move focus to the outcome region so keyboard and screen-reader users
     are taken to the result instead of being left at the submit button. */
  useEffect(() => {
    if (sent) successRef.current?.focus();
  }, [sent]);
  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(false);
    setTicket(null);
    setError(null);
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    inquiry.mutate(
      {
        name: String(form.get("name")),
        email: String(form.get("email")),
        category: String(form.get("category")) as
          | "professional-courses"
          | "educational-consulting"
          | "psychometric-testing"
          | "research-surveys"
          | "organizational-development"
          | "general",
        message: String(form.get("message")),
        mathA,
        mathB,
        mathAnswer: Number(form.get("mathAnswer")),
      },
      {
        onSuccess: data => {
          setTicket(data.ticketNumber);
          setSent(true);
          setMessage("");
          formElement.reset();
          setMathA(newNumber());
          setMathB(newNumber());
        },
        onError: requestError =>
          setError(
            requestError.message ||
              "We could not send your inquiry. Please try again."
          ),
      }
    );
  };

  const contactMethods = [
    {
      icon: Mail,
      label: "Email us",
      value: "admin@profoundiqconsulting.com",
      hint: "Email the consulting team directly",
      href: "mailto:admin@profoundiqconsulting.com",
    },
    {
      icon: Phone,
      label: "Call us",
      value: "+254 727 374 055",
      hint: "Call during office hours",
      href: "tel:+254727374055",
    },
    {
      icon: MessageCircle,
      label: "WhatsApp",
      value: "WhatsApp quick support",
      hint: "Direct route for practical questions",
      href: "https://wa.me/254727374055",
      external: true,
    },
  ];

  return (
    <PublicPageShell
      eyebrow="06 / Contact"
      title={
        <>
          Bring us the question{" "}
          <em className="font-normal text-[var(--brand)]">
            behind the question.
          </em>
        </>
      }
      intro="Tell us what you are trying to improve, understand, or build. We will use your context to guide the next conversation."
      breadcrumbs={[{ label: "Contact" }]}
      hideHero
    >

      {/* ---------- Main: contact routes + inquiry form ---------- */}
      <section
        aria-labelledby="contact-page-heading"
        className="section-py bg-[#f7f3e8]"
      >
        <div className="container">
          <div className="max-w-3xl">
            <p className="eyebrow flex items-center gap-3 text-[#5d4613]">
              <span className="h-px w-12 bg-[var(--brand)]" aria-hidden="true" />
              06 / Contact
            </p>
            <h1
              id="contact-page-heading"
              className="display mt-6 text-4xl leading-[1.02] tracking-[-.03em] text-[#16243d] sm:text-5xl lg:text-6xl"
            >
              Bring us the question{" "}
              <em className="font-normal text-[var(--brand)]">
                behind the question.
              </em>
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-[#33415c]">
              Tell us what you are trying to improve, understand, or build.
              You do not need a finished brief — your context guides the next
              conversation.
            </p>
          </div>
          <div className="mt-12 grid items-start gap-12 lg:mt-16 lg:grid-cols-[.85fr_1.15fr] lg:gap-16">
            {/* Form first on mobile — it is the primary conversion path */}
            <div
              id="inquiry-form"
              className="order-1 scroll-mt-28 border border-[#16243d]/15 bg-[var(--bg-elevated)] p-6 shadow-[0_20px_60px_rgba(16,29,53,.08)] sm:p-10 lg:order-2"
            >
              <div className="flex items-start justify-between gap-6">
                <div>
                  <p className="eyebrow text-[#5d4613]">Inquiry form</p>
                  <h2
                    id="contact-form-heading"
                    className="mt-4 text-2xl font-semibold text-[var(--fg)]"
                  >
                    What would you like to move forward?
                  </h2>
                  <p className="mt-2 max-w-md text-sm leading-6 text-[var(--fg-muted)]">
                    A few fields — about a minute. Fields marked{" "}
                    {requiredMark} are required.
                  </p>
                </div>
                <Send
                  size={24}
                  className="mt-1 shrink-0 text-[var(--brand)]"
                  aria-hidden="true"
                />
              </div>

              {sent ? (
                <div
                  ref={successRef}
                  tabIndex={-1}
                  role="status"
                  className="mt-8 border-l-4 border-[#2d6a4f] bg-[#eef5ea] p-6 text-[#29452c] outline-none"
                >
                  <CheckCircle2 size={26} aria-hidden="true" />
                  <p className="mt-3 text-lg font-semibold">
                    Your inquiry has been received.
                  </p>
                  <p className="mt-2 text-sm leading-6">
                    Thank you. The team will review the context and follow up
                    through the email address you provided.
                    {ticket ? (
                      <>
                        {" "}
                        Your reference is{" "}
                        <strong className="font-bold">{ticket}</strong> —
                        quote it if you follow up.
                      </>
                    ) : null}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSent(false);
                      setTicket(null);
                      setMathA(newNumber());
                      setMathB(newNumber());
                    }}
                    className={cn(
                      "mt-6 inline-flex min-h-11 items-center gap-2 px-2 text-[11px] font-black uppercase tracking-[.14em] text-[#29452c] underline decoration-2 underline-offset-4 hover:text-[#16243d]",
                      focusRing
                    )}
                  >
                    Send another inquiry
                  </button>
                </div>
              ) : (
                <form
                  {...({
                    toolname: "submit_contact_inquiry",
                    tooldescription:
                      "Send a message to Profound IQ Consulting about services, courses, or school solutions. A human reviews it before anything is sent.",
                  } as Record<string, string>)}
                  className="mt-8 space-y-6"
                  onSubmit={submit}
                  noValidate={false}
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="grid gap-2">
                      <label
                        htmlFor="contact-name"
                        className="text-sm font-semibold text-[var(--fg)]"
                      >
                        Name {requiredMark}
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        required
                        minLength={2}
                        autoComplete="name"
                        aria-required="true"
                        className={inputClass}
                        placeholder="Your name"
                      />
                    </div>
                    <div className="grid gap-2">
                      <label
                        htmlFor="contact-email"
                        className="text-sm font-semibold text-[var(--fg)]"
                      >
                        Email {requiredMark}
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        required
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        aria-required="true"
                        aria-describedby="contact-email-hint"
                        className={inputClass}
                        placeholder="you@example.com"
                      />
                      <p
                        id="contact-email-hint"
                        className="text-xs leading-5 text-[var(--fg-muted)]"
                      >
                        We use this only to reply to your inquiry.
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-2">
                    <label
                      htmlFor="contact-category"
                      className="text-sm font-semibold text-[var(--fg)]"
                    >
                      Inquiry category {requiredMark}
                    </label>
                    <select
                      id="contact-category"
                      name="category"
                      defaultValue="general"
                      required
                      aria-required="true"
                      aria-describedby="contact-category-hint"
                      className={cn(inputClass, "pr-10")}
                    >
                      {categories.map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                    <p
                      id="contact-category-hint"
                      className="text-xs leading-5 text-[var(--fg-muted)]"
                    >
                      Pick the closest match — it helps us route your message
                      to the right team.
                    </p>
                  </div>

                  <div className="grid gap-2">
                    <label
                      htmlFor="contact-message"
                      className="text-sm font-semibold text-[var(--fg)]"
                    >
                      Message {requiredMark}
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      required
                      minLength={10}
                      maxLength={4000}
                      rows={6}
                      value={message}
                      onChange={event => setMessage(event.target.value)}
                      aria-required="true"
                      aria-describedby="contact-message-hint"
                      className="w-full resize-y border border-[#16243d]/25 bg-[#fffaf0] px-4 py-3 text-base font-normal text-[#16243d] placeholder:text-[#7a8496] outline-none transition-[border-color,box-shadow] focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/30"
                      placeholder="Tell us about the context, audience, and outcome you have in mind."
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p
                        id="contact-message-hint"
                        className="text-xs leading-5 text-[var(--fg-muted)]"
                      >
                        A sentence or two is enough to start (at least 10
                        characters).
                      </p>
                      <p
                        aria-hidden="true"
                        className="text-[11px] tabular-nums text-[var(--fg-muted)]"
                      >
                        {message.length.toLocaleString()} / 4,000
                      </p>
                    </div>
                  </div>

                  <div className="border border-[#16243d]/15 bg-[#f7f3e8] p-4 sm:p-5">
                    <label
                      htmlFor="contact-math"
                      className="grid gap-2 text-sm font-semibold text-[var(--fg)]"
                    >
                      Quick verification {requiredMark}
                      <span className="text-xs font-normal text-[var(--fg-muted)]">
                        What is {mathA} + {mathB}? This keeps automated spam
                        out of the inbox.
                      </span>
                    </label>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <input
                        id="contact-math"
                        name="mathAnswer"
                        required
                        aria-required="true"
                        inputMode="numeric"
                        autoComplete="off"
                        pattern="[0-9]+"
                        className="min-h-12 w-28 border border-[#16243d]/25 bg-white px-3 text-base text-[#16243d] outline-none transition-[border-color,box-shadow] focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/30"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setMathA(newNumber());
                          setMathB(newNumber());
                        }}
                        className={cn(
                          "inline-flex min-h-12 items-center gap-2 border border-[#16243d]/25 bg-white px-4 text-[11px] font-black uppercase tracking-[.12em] text-[var(--fg)] transition-colors hover:border-[var(--brand)] hover:text-[var(--brand)]"
                        )}
                        aria-label="Get a new verification question"
                      >
                        <RefreshCw size={14} aria-hidden="true" /> New question
                      </button>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <input
                      id="contact-consent"
                      type="checkbox"
                      name="consent"
                      required
                      aria-required="true"
                      className="mt-0.5 h-6 w-6 shrink-0 cursor-pointer accent-[#16243d]"
                    />
                    <label
                      htmlFor="contact-consent"
                      className="cursor-pointer text-sm leading-6 text-[var(--fg-muted)]"
                    >
                      I agree that Profound IQ Consulting may use my submitted
                      details to respond to this inquiry. Read the{" "}
                      <Link
                        href="/privacy"
                        className={cn(
                          "font-semibold text-[var(--fg)] underline decoration-[var(--brand)] decoration-2 underline-offset-4 hover:text-[var(--brand)]"
                        )}
                      >
                        Privacy Policy
                      </Link>
                      . {requiredMark}
                    </label>
                  </div>

                  {error && (
                    <p
                      ref={errorRef}
                      tabIndex={-1}
                      className="border-l-4 border-[#a33b3b] bg-[#fbf0f3] p-4 text-sm leading-6 text-[#6e2434] outline-none"
                      role="alert"
                    >
                      {error}
                    </p>
                  )}

                  <div>
                    <button
                      type="submit"
                      disabled={inquiry.isPending}
                      aria-busy={inquiry.isPending}
                      className="inline-flex min-h-12 w-full items-center justify-center gap-3 bg-[#16243d] px-8 text-[11px] font-black uppercase tracking-[.14em] text-[#f7f3e8] transition-colors hover:bg-[#22365a] disabled:cursor-wait disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-white sm:w-auto"
                    >
                      {inquiry.isPending ? (
                        <>
                          Sending inquiry…
                          <Loader2
                            size={16}
                            className="motion-safe:animate-spin"
                            aria-hidden="true"
                          />
                        </>
                      ) : (
                        <>
                          Send inquiry
                          <Send size={15} aria-hidden="true" />
                        </>
                      )}
                    </button>
                    <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-[var(--fg-muted)]">
                      <ShieldCheck
                        size={15}
                        className="mt-0.5 shrink-0 text-[var(--brand)]"
                        aria-hidden="true"
                      />
                      Submitting this form records an inquiry for follow-up.
                      It does not confirm a booking or engagement.
                    </p>
                  </div>
                </form>
              )}
            </div>

            {/* Contact routes rail */}
            <div className="order-2 lg:order-1">
              <p className="eyebrow text-[#5d4613]">Start here</p>
              <h2 className="display mt-5 heading-clamp text-[#16243d]">
                A useful first message is enough.
              </h2>
              <p className="mt-6 max-w-md text-fluid-base leading-8 text-[var(--fg-muted)]">
                You do not need to have the full brief ready. Share the
                situation, audience, and desired direction, and the team can
                help shape the right pathway.
              </p>

              <ul className="mt-10 grid gap-3 sm:mt-12">
                {contactMethods.map(method => (
                  <li key={method.label}>
                    <a
                      href={method.href}
                      {...(method.external
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                      className={cn(
                        "group flex min-h-16 items-center gap-4 border border-[#16243d]/15 bg-[var(--bg-elevated)] p-4 transition-colors hover:border-[#c9a34e] sm:p-5",
                        focusRing
                      )}
                      aria-label={
                        method.external
                          ? `${method.label}: ${method.value} (opens in a new tab)`
                          : `${method.label}: ${method.value}`
                      }
                    >
                      <span className="grid h-11 w-11 shrink-0 place-items-center bg-[#16243d] text-[#f0d48a]">
                        <method.icon size={20} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[11px] font-black uppercase tracking-[.14em] text-[#5d4613]">
                          {method.label}
                        </span>
                        <span className="mt-0.5 block truncate text-base font-bold text-[#16243d]">
                          {method.value}
                        </span>
                        <span className="mt-0.5 block text-xs text-[var(--fg-muted)]">
                          {method.hint}
                          {method.external ? (
                            <span className="sr-only"> (opens in a new tab)</span>
                          ) : null}
                        </span>
                      </span>
                      <ArrowRight
                        size={18}
                        className="shrink-0 text-[#16243d]/40 transition-transform group-hover:translate-x-0.5 group-hover:text-[#8b5e14]"
                        aria-hidden="true"
                      />
                    </a>
                  </li>
                ))}
                <li className="flex min-h-16 items-center gap-4 border border-dashed border-[#16243d]/25 p-4 sm:p-5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center bg-[#16243d]/8 text-[#8b5e14]">
                    <Clock3 size={20} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-[11px] font-black uppercase tracking-[.14em] text-[#5d4613]">
                      Office hours
                    </span>
                    <span className="mt-0.5 block text-base font-bold text-[#16243d]">
                      Monday to Saturday
                    </span>
                    <span className="mt-0.5 block text-xs text-[var(--fg-muted)]">
                      Nairobi (EAT) · Online / global reach
                    </span>
                  </span>
                </li>
              </ul>

              {/* Founder route — a person, not just a form */}
              <div className="mt-8 flex items-center gap-4 border border-[#16243d]/15 bg-[#16243d] p-5 text-[#f7f3e8]">
                <img
                  src="/assets/about/team-stephen-mwihaki.jpg"
                  alt=""
                  width={900}
                  height={1350}
                  loading="lazy"
                  decoding="async"
                  className="h-16 w-16 shrink-0 object-cover object-top"
                />
                <div className="min-w-0">
                  <p className="text-base font-bold">Prefer a person?</p>
                  <p className="mt-1 text-sm leading-6 text-[#c3ccd9]">
                    Message Stephen Mwihaki, Founder &amp; MD, on WhatsApp and
                    we will route you from there.
                  </p>
                  <a
                    href="https://wa.me/254727374055?text=Hello%20Profound%20IQ%2C%20I%27d%20like%20to%20ask%20about…"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex min-h-11 items-center gap-2 border border-[#c9a34e] px-4 text-[11px] font-black uppercase tracking-[.12em] text-[#f0d48a] transition-colors hover:bg-[#c9a34e] hover:text-[#16243d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0d48a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#16243d]"
                  >
                    <MessageCircle size={15} aria-hidden="true" />
                    Chat on WhatsApp
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </div>
              </div>

              <ul className="mt-8 space-y-2.5 text-sm leading-6 text-[var(--fg-muted)]">
                {[
                  "Your details are used only to respond to this inquiry.",
                  "A human reviews every message before anything is sent.",
                  "Submitting the form does not confirm a booking.",
                ].map(point => (
                  <li key={point} className="flex items-start gap-2.5">
                    <Check
                      size={16}
                      className="mt-1 shrink-0 text-[#8b5e14]"
                      aria-hidden="true"
                    />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* What happens next */}
          <div className="mt-16 lg:mt-20">
            <h2 className="display heading-clamp text-[#16243d]">
              What happens next
            </h2>
            <ol className="mt-8 grid gap-3 md:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "We read and route",
                  body: "Your message is reviewed by a person and routed by category to the right member of the consulting team.",
                },
                {
                  step: "02",
                  title: "We reply by email",
                  body: "We follow up at the address you provided — quote your reference number if you write again.",
                },
                {
                  step: "03",
                  title: "We shape the next step",
                  body: "Together we turn the first message into a clear pathway: a course, an assessment, or a consulting engagement.",
                },
              ].map(item => (
                <li
                  key={item.step}
                  className="border border-[#16243d]/15 bg-[var(--bg-elevated)] p-6"
                >
                  <span
                    aria-hidden="true"
                    className="text-3xl font-black text-[#c9a34e]"
                  >
                    {item.step}
                  </span>
                  <h3 className="mt-3 text-lg font-bold text-[#16243d]">
                    {item.step}. {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--fg-muted)]">
                    {item.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}

