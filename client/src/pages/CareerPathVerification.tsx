import { useMemo, useState } from "react";
import { CheckCircle2, ShieldCheck, XCircle } from "lucide-react";
import { Link } from "wouter";
import { TransformationNav } from "@/components/TransformationNav";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const copy = {
  en: [
    "CareerPath verification",
    "A credential you can trust.",
    "Use this public page to confirm that a Profound IQ Consulting CareerPath certificate was issued and remains active.",
    "Reference required",
    "Scan the QR code on a Profound IQ CareerPath certificate or open a link containing its reference number.",
    "Checking credential",
    "We are checking the certificate reference against the credential register.",
    "Verified · active credential",
    "Awarded to",
    "Certificate reference",
    "Primary pathway",
    "Fit score",
    "Issued",
    "Issuer",
    "Credential not found",
    "We could not match this certificate reference to an active credential.",
    "Verification service unavailable. Please try again shortly.",
    "Start your CareerPath assessment",
  ],
} as const;

export default function CareerPathVerification() {
  const [reference, setReference] = useState(
    () =>
      new URLSearchParams(window.location.search).get("reference")?.trim() ?? ""
  );
  const verification = trpc.careerPath.verify.useQuery(
    { reference },
    { enabled: reference.length >= 10, retry: false }
  );
  const certificate = verification.data;
  const [copied, setCopied] = useState(false);

  const verificationUrl = useMemo(
    () =>
      `${window.location.origin}/verify/careerpath?reference=${encodeURIComponent(reference)}`,
    [reference]
  );

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setReference(event.target.value.trim());
  };

  const copyVerificationUrl = async () => {
    try {
      await navigator.clipboard.writeText(verificationUrl);
      setCopied(true);
      toast.success("Verification link copied");
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      toast.error("Unable to copy the verification link");
    }
  };

  const [
    eyebrow,
    title,
    intro,
    required,
    scan,
    checking,
    checkingBody,
    active,
    awarded,
    number,
    primaryLabel,
    scoreLabel,
    issued,
    issuer,
    notFound,
    notFoundBody,
    unavailable,
    explore,
  ] = copy.en;

  const status = (icon: React.ReactNode, heading: string, body: string) => (
    <section className="mt-10 flex items-start gap-4 border-l-2 border-[var(--brand)] bg-white/65 p-6 sm:p-8">
      <div>{icon}</div>
      <div>
        <h2 className="display text-2xl">{heading}</h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{body}</p>
      </div>
    </section>
  );

  return (
    <div className="min-h-screen bg-[#f7f3e8] text-[var(--fg)]">
      <TransformationNav active="assessment" />
      <main className="container py-12 sm:py-20">
        <div className="mx-auto max-w-3xl">
          <p className="eyebrow text-[var(--brand)]">{eyebrow}</p>
          <h1 className="display mt-4 text-5xl leading-none sm:text-7xl">
            {title}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground">
            {intro}
          </p>
          {!reference ? (
            <div className="mt-10 border border-[var(--border)] bg-[var(--card)] p-6 sm:p-8 rounded-xl">
              <p className="text-sm font-semibold text-muted-foreground mb-3">
                {required}
              </p>
              <input
                type="text"
                value={reference}
                onChange={handleInputChange}
                placeholder="e.g. piq-career-2026-abc123def456"
                className="w-full border border-[var(--border)] rounded-lg px-4 py-3 text-sm focus:border-[var(--brand)] focus:outline-none"
                spellCheck={false}
              />
              <p className="mt-3 text-[10px] text-muted-foreground">
                {scan}
              </p>
            </div>
          ) : verification.isLoading ? (
            status(
              <ShieldCheck className="animate-pulse text-[var(--brand)]" size={28} />,
              checking,
              checkingBody
            )
          ) : certificate && certificate.verified ? (
            <section className="mt-10 border border-[var(--brand)]/70 bg-white/70 p-6 shadow-sm sm:p-10">
              <div className="flex items-start gap-4">
                <CheckCircle2 className="mt-1 shrink-0 text-emerald-800" size={30} />
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[.16em] text-emerald-800">
                    {active}
                  </p>
                  <h2 className="display mt-3 text-3xl sm:text-4xl">
                    {certificate.credentialTitle}
                  </h2>
                  <dl className="mt-7 grid gap-5 border-t border-[#16243d]/12 pt-6 sm:grid-cols-2">
                    <div>
                      <dt className="text-[10px] font-black uppercase tracking-[.14em] text-muted-foreground">
                        {awarded}
                      </dt>
                      <dd className="mt-2 text-lg font-semibold">
                        {certificate.recipientName}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-black uppercase tracking-[.14em] text-muted-foreground">
                        {number}
                      </dt>
                      <dd className="mt-2 break-all font-mono text-sm">
                        {certificate.reference}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-black uppercase tracking-[.14em] text-muted-foreground">
                        {primaryLabel}
                      </dt>
                      <dd className="mt-2 text-sm font-semibold">
                        {certificate.primaryPathway}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-black uppercase tracking-[.14em] text-muted-foreground">
                        {scoreLabel}
                      </dt>
                      <dd className="mt-2 text-sm font-semibold">
                        {certificate.primaryScore} / 100
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-black uppercase tracking-[.14em] text-muted-foreground">
                        {issued}
                      </dt>
                      <dd className="mt-2 text-sm">
                        {certificate.issuedAt ? new Date(certificate.issuedAt).toLocaleDateString() : ""}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-black uppercase tracking-[.14em] text-muted-foreground">
                        {issuer}
                      </dt>
                      <dd className="mt-2 text-sm">Profound IQ Consulting</dd>
                    </div>
                    <div className="sm:col-span-2 border-t border-[#16243d]/12 pt-5">
                      <dt className="text-[10px] font-black uppercase tracking-[.14em] text-muted-foreground">
                        Verification link
                      </dt>
                      <dd className="mt-2 break-all rounded-sm bg-[#16243d]/5 p-3 font-mono text-xs text-muted-foreground">
                        {verificationUrl}
                      </dd>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => void copyVerificationUrl()}
                          className="inline-flex items-center gap-2 border border-[#16243d]/25 px-3 py-2 text-[10px] font-black uppercase tracking-[.12em] hover:border-[var(--brand)]"
                        >
                          {copied ? "Copied" : "Copy link"}
                        </button>
                      </div>
                    </div>
                  </dl>
                </div>
              </div>
            </section>
          ) : (
            status(
              <XCircle className="text-red-700" size={28} />,
              notFound,
              notFoundBody
            )
          )}
          {verification.error && reference && (
            <p className="mt-4 text-sm text-red-800">{unavailable}</p>
          )}
          <Link
            href="/careerpath"
            className="mt-8 inline-flex items-center gap-2 border border-[#16243d]/25 px-5 py-3 text-[10px] font-black uppercase tracking-[.14em] hover:border-[var(--brand)]"
          >
            {explore}
          </Link>
        </div>
      </main>
    </div>
  );
}
