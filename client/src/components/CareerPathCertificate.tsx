/* Profound IQ Consulting — Executive CareerPath certificate.
 *
 * Clean, classic, industry-standard certificate: formal border frame,
 * institution branding, "certify that" language, prominent recipient name,
 * achievement details, signature line, verifiable serial number, QR code,
 * and shareable PNG export.
 */
import { useEffect, useState } from "react";
import { Download, Copy, Share2, X } from "lucide-react";
import QRCode from "qrcode";
import { cn } from "@/lib/utils";
import { downloadCertificatePng } from "@/lib/certificatePng";
import { toast } from "sonner";
import type { CareerPathReport } from "@shared/careerPath";

type CareerPathCertificateProps = {
  report: CareerPathReport;
  participantName: string;
  participantEmail?: string;
  reference?: string | null;
  issuedAt?: Date | string;
  className?: string;
};

const INSTITUTION_NAME = "PROFOUND IQ CONSULTING";
const INSTITUTION_SUBTITLE = "CareerPath · Talent Fit Assessment";
const LOGO_URL = "/assets/logo/piq-logo.png";

export function CareerPathCertificate({
  report,
  participantName,
  participantEmail,
  reference,
  issuedAt,
  className,
}: CareerPathCertificateProps) {
  const issued = issuedAt ? new Date(issuedAt) : new Date();
  const certificateNumber = reference
    ? `PIQ-${issued.getFullYear()}-${reference.replace(/[^A-Za-z0-9]/g, "").slice(0, 10).toUpperCase()}`
    : `PIQ-${issued.getFullYear()}-${Math.random().toString(36).toUpperCase().slice(2, 10)}`;
  const dateIssued = issued.toLocaleDateString("en-KE", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const verificationUrl = `${window.location.origin}/verify/careerpath?reference=${encodeURIComponent(reference ?? "")}`;
  const [qrcodeDataUrl, setQrcodeDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!reference) return;
      try {
        const dataUrl = await QRCode.toDataURL(verificationUrl, {
          width: 220,
          margin: 2,
          color: { dark: "#101d35", light: "#ffffff" },
        });
        if (!cancelled) setQrcodeDataUrl(dataUrl);
      } catch {
        /* QR generation is best-effort; certificate remains verifiable via URL. */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reference, verificationUrl]);

  const handleDownloadPng = async () => {
    const qrImage = qrcodeDataUrl
      ? `<image href="${qrcodeDataUrl}" x="920" y="590" width="120" height="120" />`
      : "";
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="1100" height="778" viewBox="0 0 1100 778">
        <defs>
          <radialGradient id="sealGradient" cx="50%" cy="50%" r="50%" fx="30%" fy="30%">
            <stop offset="0%" stop-color="#c9a34e" stop-opacity="0.35" />
            <stop offset="100%" stop-color="#c9a34e" stop-opacity="0.05" />
          </radialGradient>
        </defs>
        <!-- Background -->
        <rect width="1100" height="778" fill="#ffffff" />
        <!-- Subtle watermark seal (bottom right, behind content) -->
        <circle cx="920" cy="640" r="130" fill="url(#sealGradient)" />
        <text x="920" y="645" font-family="Georgia, serif" font-weight="700" font-size="24" text-anchor="middle" fill="#c9a34e" opacity="0.15">PIQ</text>
        <!-- Outer decorative border -->
        <rect x="5" y="5" width="1090" height="768" fill="none" stroke="#101d35" stroke-width="5" />
        <rect x="12" y="12" width="1076" height="754" fill="none" stroke="#c9a34e" stroke-width="2.5" />
        <!-- Header accent bar -->
        <rect x="40" y="114" width="1020" height="10" fill="#c9a34e" />
        <!-- Institution branding -->
        <image href="${LOGO_URL}" x="40" y="30" width="60" height="60" />
        <text x="116" y="72" font-family="system-ui, sans-serif" font-weight="900" font-size="17" letter-spacing="4" fill="#c9a34e">PROFOUND IQ CONSULTING</text>
        <text x="116" y="94" font-family="system-ui, sans-serif" font-weight="700" font-size="11.5" letter-spacing="1.2" fill="#657084">CareerPath · Talent Fit Assessment</text>
        <!-- Official document label -->
        <text x="1060" y="70" font-family="system-ui, sans-serif" font-weight="900" font-size="10" letter-spacing="2" text-anchor="end" fill="#101d35">OFFICIAL DOCUMENT</text>
        <!-- Certificate title -->
        <text x="550" y="148" font-family="system-ui, sans-serif" font-weight="900" font-size="14" letter-spacing="6" text-anchor="middle" fill="#c9a34e">CERTIFICATE OF COMPLETION</text>
        <text x="550" y="188" font-family="Georgia, serif" font-weight="700" font-size="44" text-anchor="middle" fill="#101d35">Career Pathway Assessment</text>
        <text x="550" y="218" font-family="system-ui, sans-serif" font-weight="600" font-size="14" text-anchor="middle" fill="#101d35">Profound IQ CareerPath Talent Fit Assessment</text>
        <!-- Certify body -->
        <text x="550" y="276" font-family="system-ui, sans-serif" font-weight="600" font-size="15" text-anchor="middle" fill="#657084">This is to certify that</text>
        <text x="550" y="340" font-family="Georgia, serif" font-weight="800" font-size="54" text-anchor="middle" fill="#101d35">${participantName}</text>
        <text x="550" y="394" font-family="system-ui, sans-serif" font-weight="500" font-size="13.5" text-anchor="middle" fill="#657084">has successfully completed the CareerPath Talent Fit Assessment and demonstrated a</text>
        <!-- Achievement cards -->
        <rect x="40" y="422" width="500" height="172" fill="#f7f3e8" stroke="#101d35" stroke-width="1.5" />
        <rect x="40" y="422" width="500" height="4" fill="#c9a34e" />
        <text x="74" y="456" font-family="system-ui, sans-serif" font-weight="900" font-size="11.5" letter-spacing="2.5" fill="#c9a34e">PRIMARY PATHWAY</text>
        <text x="74" y="494" font-family="Georgia, serif" font-weight="800" font-size="30" fill="#101d35">${report.primary.label}</text>
        <text x="74" y="524" font-family="system-ui, sans-serif" font-weight="700" font-size="11" letter-spacing="1.2" fill="#c9a34e">${report.primary.band}</text>
        <rect x="560" y="422" width="500" height="172" fill="#f7f3e8" stroke="#101d35" stroke-width="1.5" />
        <rect x="560" y="422" width="500" height="4" fill="#c9a34e" />
        <text x="594" y="456" font-family="system-ui, sans-serif" font-weight="900" font-size="11.5" letter-spacing="2.5" fill="#c9a34e">FIT SCORE</text>
        <text x="594" y="498" font-family="Georgia, serif" font-weight="900" font-size="64" fill="#101d35">${report.primary.score}</text>
        <text x="742" y="512" font-family="system-ui, sans-serif" font-weight="700" font-size="17" fill="#657084">/ 100</text>
        <text x="594" y="536" font-family="system-ui, sans-serif" font-weight="700" font-size="11" letter-spacing="1.2" fill="#c9a34e">${report.primary.band}</text>
        <!-- Signature & date row -->
        <text x="40" y="646" font-family="system-ui, sans-serif" font-weight="900" font-size="10.5" letter-spacing="2.5" fill="#c9a34e">AUTHORIZED SIGNATURE</text>
        <line x1="40" y1="664" x2="240" y2="664" stroke="#101d35" stroke-width="1.5" />
        <text x="40" y="690" font-family="Georgia, serif" font-weight="700" font-size="15" fill="#101d35">Profound IQ Consulting</text>
        <text x="900" y="656" font-family="system-ui, sans-serif" font-weight="900" font-size="10.5" letter-spacing="2.5" text-anchor="end" fill="#c9a34e">DATE ISSUED</text>
        <text x="1060" y="674" font-family="Georgia, serif" font-weight="700" font-size="15" text-anchor="end" fill="#101d35">${dateIssued}</text>
        <!-- Certificate number strip (full width, above QR code bottom) -->
        <rect x="40" y="712" width="1020" height="40" fill="#101d35" />
        <text x="62" y="738" font-family="system-ui, sans-serif" font-weight="900" font-size="10.5" letter-spacing="2.5" fill="#c9a34e">Certificate No.</text>
        <text x="204" y="738" font-family="system-ui, sans-serif" font-weight="900" font-size="11.5" letter-spacing="1.2" fill="#ffffff">${certificateNumber}</text>
        <!-- QR code + verification (bottom right, below strip) -->
        ${qrImage}
        <text x="980" y="768" font-family="system-ui, sans-serif" font-weight="900" font-size="8" letter-spacing="1.5" text-anchor="middle" fill="#c9a34e">SCAN TO VERIFY</text>
      </svg>
    `;
    try {
      await downloadCertificatePng(svg, `profound-iq-careerpath-certificate-${certificateNumber}`);
    } catch {
      toast.error("Unable to generate certificate PNG. Please try printing instead.");
    }
  };

  return (
    <section
      id="careerpath-certificate"
      className={cn(
        "relative w-full max-w-[1100px] mx-auto aspect-[1.414] min-h-[778px] bg-white text-[#16243d] overflow-hidden print:shadow-none print:border-0 print:max-w-full print:min-h-auto print:mx-0 print:bg-white print:w-[297mm] print:h-[210mm] print:overflow-visible",
        className
      )}
    >
      <style>{`
        @page { size: 297mm 210mm; margin: 0; }
        @media print {
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          body { background: #fff !important; margin: 0 !important; }
          #careerpath-certificate {
            width: 297mm !important;
            height: auto !important;
            max-height: none !important;
            min-height: none !important;
            margin: 0 !important;
            border: none !important;
            box-shadow: none !important;
            overflow: visible !important;
            position: static !important;
          }
          #certificate-download-container { display: none !important; }
          .print\\:hidden { display: none !important; }
          .print\\:block { display: block !important; }
          .print\\:shadow-none { box-shadow: none !important; }
          .print\\:border-0 { border: none !important; }
          .print\\:max-w-full { max-width: none !important; }
          .print\\:min-h-auto { min-height: auto !important; }
          .print\\:mx-0 { margin-left: 0 !important; margin-right: 0 !important; }
          .print\\:bg-white { background: #fff !important; }
          img { max-width: 100% !important; }
        }
      `}</style>
      {/* Outer decorative certificate border */}
      <div className="print:block p-4 sm:p-6 relative z-0">
        <div className="absolute inset-[4px] border border-[#101d35] rounded-2xl print:border print:border-[#101d35]"></div>
        <div className="absolute inset-[7px] border-2 border-[#c9a34e]/60 rounded-[24px] print:border print:border-[#c9a34e]/60"></div>

        {/* Inner content area */}
        <div className="relative z-10 p-5 sm:p-7 text-center print:p-7">
          {/* Institution header */}
          <div className="mb-4 sm:mb-6 flex flex-col items-center gap-1">
            <img
              src={LOGO_URL}
              alt="Profound IQ Consulting logo"
              className="h-8 w-8 sm:h-10 sm:w-10 object-contain print:block"
              onError={e => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
            <div className="text-[9px] font-black uppercase tracking-[.2em] leading-none print:text-[#c9a34e]">
              {INSTITUTION_NAME}
            </div>
            <div className="text-[8px] font-semibold tracking-[.1em] text-[#657084] print:text-[#657084]">
              {INSTITUTION_SUBTITLE}
            </div>
          </div>

          {/* Certificate title */}
          <div className="mb-5 sm:mb-7">
            <p className="text-[9px] font-black uppercase tracking-[.2em] text-[#c9a34e] mb-2 print:text-[#c9a34e]">
              Certificate of Completion
            </p>
            <p className="mt-2 text-[11px] sm:text-[13px] font-medium text-[#101d35]/90 uppercase tracking-[.12em] print:text-[#101d35]">
              Profound IQ CareerPath Talent Fit Assessment
            </p>
          </div>

          {/* Certify body */}
          <div className="mb-6 sm:mb-8">
            <p className="text-[10px] text-[#16243d]/85 leading-relaxed mb-3 print:text-[#16243d]/85">
              This is to certify that
            </p>
            <div className="text-[20px] sm:text-[24px] font-black text-[#101d35] mb-1 print:text-[#101d35]">
              {participantName}
            </div>
            {participantEmail && (
              <p className="text-[9px] text-[#657084] print:text-[#657084]">
                {participantEmail}
              </p>
            )}
            <p className="mt-5 sm:mt-6 text-[10px] text-[#16243d]/85 leading-relaxed print:text-[#16243d]/85">
              has successfully completed the{" "}
              <span className="font-bold text-[#c9a34e] print:text-[#c9a34e]">
                CareerPath Talent Fit Assessment
              </span>{" "}
              and demonstrated a
            </p>
          </div>

          {/* Achievement: primary pathway + score */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <div className="flex flex-col items-center gap-1 p-3 sm:p-4 rounded-xl border border-[#16243d]/15 bg-[#f7f3e8]/40 print:bg-[#f7f3e8]/40 print:border print:border-[#16243d]/15">
              <p className="text-[8px] font-black uppercase tracking-[.14em] text-[#a27e2e] print:text-[#a27e2e]">
                Primary Pathway
              </p>
              <p className="text-[14px] sm:text-[18px] font-bold text-[#101d35] leading-tight print:text-[#101d35]">
                {report.primary.label}
              </p>
              <span className="text-[9px] font-semibold uppercase tracking-[.12em] text-[#c9a34e] print:text-[#c9a34e]">
                {report.primary.band}
              </span>
            </div>
            <div className="flex flex-col items-center gap-1 p-3 sm:p-4 rounded-xl border border-[#16243d]/15 bg-[#f7f3e8]/40 print:bg-[#f7f3e8]/40 print:border print:border-[#16243d]/15">
              <p className="text-[8px] font-black uppercase tracking-[.14em] text-[#a27e2e] print:text-[#a27e2e]">
                Fit Score
              </p>
              <div className="flex items-baseline gap-1">
                <span className="text-[24px] sm:text-[32px] font-black text-[#101d35] print:text-[#101d35]">
                  {report.primary.score}
                </span>
                <span className="text-[10px] sm:text-[12px] font-semibold text-[#657084] print:text-[#657084]">/ 100</span>
              </div>
            </div>
          </div>

          {/* Signature & date row */}
          <div className="flex flex-col sm:flex-row sm:justify-between gap-4 sm:gap-0 items-end">
            <div className="flex-1 border-t border-[#16243d]/40 pt-3 sm:pt-4 text-left print:border print:border-[#16243d]/40">
              <p className="text-[8px] font-black uppercase tracking-[.14em] text-[#657084] mb-1 print:text-[#657084]">
                Authorized Signature
              </p>
              <p className="text-[10px] sm:text-[12px] font-semibold text-[#101d35] print:text-[#101d35]">
                Profound IQ Consulting
              </p>
            </div>
            <div className="flex-1 text-right sm:text-right print:text-right">
              <p className="text-[8px] font-black uppercase tracking-[.14em] text-[#657084] mb-1 print:text-[#657084]">
                Date Issued
              </p>
              <p className="text-[10px] sm:text-[12px] font-semibold text-[#101d35] print:text-[#101d35]">
                {dateIssued}
              </p>
            </div>
          </div>

          {/* Certificate number */}
          <div className="mt-6 sm:mt-8">
            <p className="text-[8px] font-black uppercase tracking-[.2em] text-[#c9a34e] print:text-[#c9a34e]">
              Certificate No. {certificateNumber}
            </p>
          </div>

          {/* Disclaimer */}
          <p className="mt-5 sm:mt-6 text-[7px] leading-4 text-[#657084] italic print:text-[#657084]">
            This certificate confirms completion of the Profound IQ CareerPath Talent Fit Assessment.
            Results indicate relative fit signals within this assessment and are intended for educational
            guidance; they do not determine a career or guarantee future performance.
          </p>

          {/* QR code + verify panel */}
          <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border border-[#16243d]/20 rounded-xl p-4 sm:p-6 bg-[#f7f3e8]/30 print:bg-[#f7f3e8]/30 print:border print:border-[#16243d]/20">
            <div className="flex flex-col items-center">
              {qrcodeDataUrl ? (
                <img
                  src={qrcodeDataUrl}
                  alt="Verification QR code"
                  className="w-24 h-24 sm:w-32 sm:h-32 print:block"
                />
              ) : (
                <div className="w-24 h-24 sm:w-32 sm:h-32 rounded bg-[#e7ebf0] flex items-center justify-center text-[var(--muted-foreground)] text-[10px]">
                  QR
                </div>
              )}
              <p className="mt-2 text-[8px] font-black uppercase tracking-[.14em] text-[#a27e2e] print:text-[#a27e2e]">
                Scan to verify
              </p>
            </div>
            <div className="flex-1 text-left sm:text-left">
              <p className="text-[8px] font-black uppercase tracking-[.14em] text-[#657084] mb-1 print:text-[#657084]">
                Verifiable serial number
              </p>
              <p className="text-[10px] sm:text-[11px] font-mono font-bold text-[#101d3d] print:text-[#101d3d] break-all">
                {certificateNumber}
              </p>
              <p className="mt-1 text-[8px] text-[#657084] leading-5 print:text-[#657084]">
                Scan the QR code or visit the verification link below to confirm this credential.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Print/download + share (screen only) */}
      <div id="certificate-download-container" className="fixed bottom-6 right-6 z-50 print:hidden">
        <div className="flex flex-col items-center gap-2">
          <button
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-2 rounded-full bg-[#101d35] px-5 py-2.5 text-xs font-black text-[#f7f3e8] uppercase tracking-[.1em] transition-colors hover:bg-[#c9a34e] hover:text-[#101d35] shadow-lg shadow-[#101d35]/30"
          >
            <Download size={14} />
            Download PNG
          </button>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                navigator.clipboard.writeText(verificationUrl);
                toast.success("Certificate link copied");
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#101d35]/50 px-3 py-2 text-[10px] font-black text-[#101d35] transition-colors hover:bg-[#c9a34e]/60 hover:text-[#101d35]"
              title="Copy verification link"
            >
              <Copy size={13} />
            </button>
            {typeof navigator !== "undefined" && "share" in navigator ? (
              <button
                onClick={async () => {
                  try {
                    await navigator.share({
                      title: `${participantName} — CareerPath Certificate`,
                      text: `View and verify my CareerPath certificate: ${certificateNumber}`,
                      url: verificationUrl,
                    });
                  } catch {
                    /* User cancelled sharing. */
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#101d35]/50 px-3 py-2 text-[10px] font-black text-[#101d35] transition-colors hover:bg-[#c9a34e]/60 hover:text-[#101d35]"
                title="Share certificate"
              >
                <Share2 size={13} />
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
