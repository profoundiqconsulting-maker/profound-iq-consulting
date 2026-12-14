/* Profound IQ Consulting — Executive CareerPath certificate.
 *
 * Approved (13) design, used identically for the on-screen certificate,
 * the PNG download, and (via server/careerPathCertificate.ts) the
 * server-rendered PNG/PDF downloads: navy/gold double border,
 * institution header with logo and OFFICIAL DOCUMENT label, gold
 * accent bar, serif certificate title, prominent recipient name,
 * Primary Pathway / Fit Score achievement cards, signature and date
 * row, navy certificate-number strip, and verification QR code.
 */
import { useEffect, useState } from "react";
import { Download, Copy, Share2 } from "lucide-react";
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
const SERIF = "Georgia, 'Times New Roman', serif";

function escapeXml(value: string) {
  return value.replace(
    /[&<>"']/g,
    character =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      })[character] ?? character
  );
}

export function CareerPathCertificate({
  report,
  participantName,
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

  const nameFontSize =
    participantName.length > 32 ? 34 : participantName.length > 24 ? 42 : participantName.length > 18 ? 48 : 54;
  const pathwayFontSize = report.primary.label.length > 20 ? 26 : 30;

  const handleDownloadPng = async () => {
    const qrImage = qrcodeDataUrl
      ? `<image href="${qrcodeDataUrl}" x="948" y="594" width="112" height="112" />`
      : "";
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="1100" height="778" viewBox="0 0 1100 778">
        <defs>
          <radialGradient id="sealGradient" cx="50%" cy="50%" r="50%" fx="30%" fy="30%">
            <stop offset="0%" stop-color="#c9a34e" stop-opacity="0.35" />
            <stop offset="100%" stop-color="#c9a34e" stop-opacity="0.05" />
          </radialGradient>
        </defs>
        <rect width="1100" height="778" fill="#ffffff" />
        <circle cx="920" cy="640" r="130" fill="url(#sealGradient)" />
        <text x="920" y="645" font-family="Georgia, serif" font-weight="700" font-size="24" text-anchor="middle" fill="#c9a34e" opacity="0.15">PIQ</text>
        <rect x="5" y="5" width="1090" height="768" fill="none" stroke="#101d35" stroke-width="5" />
        <rect x="12" y="12" width="1076" height="754" fill="none" stroke="#c9a34e" stroke-width="2.5" />
        <rect x="40" y="114" width="1020" height="10" fill="#c9a34e" />
        <image href="${LOGO_URL}" x="40" y="30" width="60" height="60" />
        <text x="116" y="72" font-family="system-ui, sans-serif" font-weight="900" font-size="17" letter-spacing="4" fill="#101d35">PROFOUND IQ CONSULTING</text>
        <text x="116" y="94" font-family="system-ui, sans-serif" font-weight="700" font-size="11.5" letter-spacing="1.2" fill="#657084">CareerPath · Talent Fit Assessment</text>
        <text x="1060" y="70" font-family="system-ui, sans-serif" font-weight="900" font-size="10" letter-spacing="2" text-anchor="end" fill="#101d35">OFFICIAL DOCUMENT</text>
        <text x="550" y="148" font-family="system-ui, sans-serif" font-weight="900" font-size="14" letter-spacing="6" text-anchor="middle" fill="#c9a34e">CERTIFICATE OF COMPLETION</text>
        <text x="550" y="188" font-family="Georgia, serif" font-weight="700" font-size="44" text-anchor="middle" fill="#101d35">Career Pathway Assessment</text>
        <text x="550" y="218" font-family="system-ui, sans-serif" font-weight="600" font-size="14" text-anchor="middle" fill="#101d35">Profound IQ CareerPath Talent Fit Assessment</text>
        <text x="550" y="276" font-family="system-ui, sans-serif" font-weight="600" font-size="15" text-anchor="middle" fill="#657084">This is to certify that</text>
        <text x="550" y="340" font-family="Georgia, serif" font-weight="800" font-size="${nameFontSize}" text-anchor="middle" fill="#101d35">${escapeXml(participantName)}</text>
        <text x="550" y="394" font-family="system-ui, sans-serif" font-weight="500" font-size="13.5" text-anchor="middle" fill="#657084">has successfully completed the CareerPath Talent Fit Assessment and demonstrated a</text>
        <rect x="40" y="422" width="500" height="172" fill="#f7f3e8" stroke="#101d35" stroke-width="1.5" />
        <rect x="40" y="422" width="500" height="4" fill="#c9a34e" />
        <text x="74" y="456" font-family="system-ui, sans-serif" font-weight="900" font-size="11.5" letter-spacing="2.5" fill="#c9a34e">PRIMARY PATHWAY</text>
        <text x="74" y="494" font-family="Georgia, serif" font-weight="800" font-size="${pathwayFontSize}" fill="#101d35">${escapeXml(report.primary.label)}</text>
        <text x="74" y="524" font-family="system-ui, sans-serif" font-weight="700" font-size="11" letter-spacing="1.2" fill="#c9a34e">${escapeXml(report.primary.band)}</text>
        <rect x="560" y="422" width="500" height="172" fill="#f7f3e8" stroke="#101d35" stroke-width="1.5" />
        <rect x="560" y="422" width="500" height="4" fill="#c9a34e" />
        <text x="594" y="456" font-family="system-ui, sans-serif" font-weight="900" font-size="11.5" letter-spacing="2.5" fill="#c9a34e">FIT SCORE</text>
        <text x="594" y="498" font-family="Georgia, serif" font-weight="900" font-size="64" fill="#101d35">${report.primary.score}</text>
        <text x="742" y="512" font-family="system-ui, sans-serif" font-weight="700" font-size="17" fill="#657084">/ 100</text>
        <text x="594" y="536" font-family="system-ui, sans-serif" font-weight="700" font-size="11" letter-spacing="1.2" fill="#c9a34e">${escapeXml(report.primary.band)}</text>
        <text x="40" y="646" font-family="system-ui, sans-serif" font-weight="900" font-size="10.5" letter-spacing="2.5" fill="#c9a34e">AUTHORIZED SIGNATURE</text>
        <line x1="40" y1="664" x2="240" y2="664" stroke="#101d35" stroke-width="1.5" />
        <text x="40" y="690" font-family="Georgia, serif" font-weight="700" font-size="15" fill="#101d35">Profound IQ Consulting</text>
        <text x="916" y="656" font-family="system-ui, sans-serif" font-weight="900" font-size="10.5" letter-spacing="2.5" text-anchor="end" fill="#c9a34e">DATE ISSUED</text>
        <text x="916" y="674" font-family="Georgia, serif" font-weight="700" font-size="15" text-anchor="end" fill="#101d35">${escapeXml(dateIssued)}</text>
        <rect x="40" y="712" width="1020" height="40" fill="#101d35" />
        <text x="62" y="738" font-family="system-ui, sans-serif" font-weight="900" font-size="10.5" letter-spacing="2.5" fill="#c9a34e">Certificate No.</text>
        <text x="204" y="738" font-family="system-ui, sans-serif" font-weight="900" font-size="11.5" letter-spacing="1.2" fill="#ffffff">${escapeXml(certificateNumber)}</text>
        ${qrImage}
        <text x="1004" y="764" font-family="system-ui, sans-serif" font-weight="900" font-size="8" letter-spacing="1.5" text-anchor="middle" fill="#c9a34e">SCAN TO VERIFY</text>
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
        "relative w-full max-w-[1100px] mx-auto bg-white text-[#101d35] print:shadow-none print:border-0 print:max-w-full print:mx-0 print:bg-white print:w-[297mm] print:h-[210mm] print:overflow-visible",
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
      <div className="relative border-[3px] border-[#101d35] sm:border-[5px] print:border-[#101d35]">
        <div className="pointer-events-none absolute inset-[5px] border-2 border-[#c9a34e] print:border-[#c9a34e]"></div>
        <div className="relative px-5 py-6 sm:px-10 sm:py-8 print:px-10 print:py-8">
          {/* Institution header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src={LOGO_URL}
                alt="Profound IQ Consulting logo"
                className="h-[60px] w-[60px] shrink-0 object-contain print:block"
                onError={e => {
                  (e.currentTarget as HTMLImageElement).style.display = "none";
                }}
              />
              <div>
                <p className="text-[15px] leading-tight font-black tracking-[0.22em] text-[#101d35] uppercase sm:text-[17px] print:text-[#101d35]">
                  {INSTITUTION_NAME}
                </p>
                <p className="text-[11px] font-bold tracking-[0.06em] text-[#657084] sm:text-[11.5px] print:text-[#657084]">
                  {INSTITUTION_SUBTITLE}
                </p>
              </div>
            </div>
            <p className="hidden shrink-0 pt-1 text-[11px] font-black tracking-[0.18em] text-[#101d35] uppercase sm:block print:block print:text-[#101d35]">
              Official Document
            </p>
          </div>

          {/* Header accent bar */}
          <div className="mt-5 h-[10px] bg-[#c9a34e] print:bg-[#c9a34e]"></div>

          {/* Certificate title */}
          <div className="mt-8 text-center">
            <p className="text-sm font-black tracking-[0.32em] text-[#c9a34e] uppercase print:text-[#c9a34e]">
              Certificate of Completion
            </p>
            <p
              className="mt-3 text-[30px] leading-[1.15] font-bold text-[#101d35] sm:text-[44px] print:text-[#101d35]"
              style={{ fontFamily: SERIF }}
            >
              Career Pathway Assessment
            </p>
            <p className="mt-2 text-sm font-semibold text-[#101d35] print:text-[#101d35]">
              Profound IQ CareerPath Talent Fit Assessment
            </p>
          </div>

          {/* Certify body */}
          <div className="mt-10 text-center">
            <p className="text-[15px] font-semibold text-[#657084] print:text-[#657084]">
              This is to certify that
            </p>
            <p
              className="mt-4 leading-[1.1] font-extrabold break-words text-[#101d35] print:text-[#101d35]"
              style={{ fontFamily: SERIF, fontSize: `min(${nameFontSize}px, 10vw)` }}
            >
              {participantName}
            </p>
            <p className="mt-6 text-[13.5px] text-[#657084] print:text-[#657084]">
              has successfully completed the CareerPath Talent Fit Assessment and demonstrated a
            </p>
          </div>

          {/* Achievement cards */}
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <div className="relative h-[172px] border-[1.5px] border-[#101d35] bg-[#f7f3e8] px-8 py-8 print:bg-[#f7f3e8] print:border-[#101d35]">
              <div className="absolute inset-x-0 top-0 h-1 bg-[#c9a34e] print:bg-[#c9a34e]"></div>
              <p className="text-[11.5px] font-black tracking-[0.18em] text-[#c9a34e] uppercase print:text-[#c9a34e]">
                Primary Pathway
              </p>
              <p
                className="mt-4 leading-tight font-extrabold text-[#101d35] print:text-[#101d35]"
                style={{ fontFamily: SERIF, fontSize: `min(${pathwayFontSize}px, 7vw)` }}
              >
                {report.primary.label}
              </p>
              <p className="mt-3 text-[11px] font-bold tracking-[0.08em] text-[#c9a34e] print:text-[#c9a34e]">
                {report.primary.band}
              </p>
            </div>
            <div className="relative h-[172px] border-[1.5px] border-[#101d35] bg-[#f7f3e8] px-8 py-8 print:bg-[#f7f3e8] print:border-[#101d35]">
              <div className="absolute inset-x-0 top-0 h-1 bg-[#c9a34e] print:bg-[#c9a34e]"></div>
              <p className="text-[11.5px] font-black tracking-[0.18em] text-[#c9a34e] uppercase print:text-[#c9a34e]">
                Fit Score
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <span
                  className="leading-none font-black text-[#101d35] print:text-[#101d35]"
                  style={{ fontFamily: SERIF, fontSize: "64px" }}
                >
                  {report.primary.score}
                </span>
                <span className="text-[17px] font-bold text-[#657084] print:text-[#657084]">/ 100</span>
              </div>
              <p className="mt-3 text-[11px] font-bold tracking-[0.08em] text-[#c9a34e] print:text-[#c9a34e]">
                {report.primary.band}
              </p>
            </div>
          </div>

          {/* Signature, date and QR row */}
          <div className="mt-10 flex flex-wrap items-end gap-6">
            <div className="w-[200px] shrink-0">
              <p className="text-[10.5px] font-black tracking-[0.18em] text-[#c9a34e] uppercase print:text-[#c9a34e]">
                Authorized Signature
              </p>
              <div className="mt-5 border-t-[1.5px] border-[#101d35] print:border-[#101d35]"></div>
              <p
                className="mt-3 text-[15px] font-bold text-[#101d35] print:text-[#101d35]"
                style={{ fontFamily: SERIF }}
              >
                Profound IQ Consulting
              </p>
            </div>
            <div className="ml-auto text-right">
              <p className="text-[10.5px] font-black tracking-[0.18em] text-[#c9a34e] uppercase print:text-[#c9a34e]">
                Date Issued
              </p>
              <p
                className="mt-2 text-[15px] font-bold text-[#101d35] print:text-[#101d35]"
                style={{ fontFamily: SERIF }}
              >
                {dateIssued}
              </p>
            </div>
            <div className="flex w-[112px] shrink-0 flex-col items-center">
              {qrcodeDataUrl ? (
                <img
                  src={qrcodeDataUrl}
                  alt="Verification QR code"
                  className="h-[112px] w-[112px] print:block"
                />
              ) : (
                <div className="flex h-[112px] w-[112px] items-center justify-center bg-[#e7ebf0] text-[11px] text-[#657084]">
                  QR
                </div>
              )}
              <p className="mt-1 text-center text-[8px] font-black tracking-[0.18em] text-[#c9a34e] uppercase print:text-[#c9a34e]">
                Scan to verify
              </p>
            </div>
          </div>

          {/* Certificate number strip */}
          <div className="mt-8 flex h-10 items-center gap-5 bg-[#101d35] px-[22px] print:bg-[#101d35]">
            <span className="shrink-0 text-[10.5px] font-black tracking-[0.18em] text-[#c9a34e] uppercase print:text-[#c9a34e]">
              Certificate No.
            </span>
            <span className="text-[11.5px] font-black tracking-[0.06em] text-white print:text-white">
              {certificateNumber}
            </span>
          </div>
        </div>
      </div>

      {/* Print/download + share (screen only) */}
      <div id="certificate-download-container" className="fixed right-6 bottom-6 z-50 print:hidden">
        <div className="flex flex-col items-center gap-2">
          <button
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-2 rounded-full bg-[#101d35] px-5 py-2.5 text-xs font-black tracking-[0.1em] text-[#f7f3e8] uppercase shadow-lg shadow-[#101d35]/30 transition-colors hover:bg-[#c9a34e] hover:text-[#101d35]"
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
              className="inline-flex items-center gap-1.5 rounded-full border border-[#101d35]/50 px-3 py-2 text-[11px] font-black text-[#101d35] transition-colors hover:bg-[#c9a34e]/60 hover:text-[#101d35]"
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
                className="inline-flex items-center gap-1.5 rounded-full border border-[#101d35]/50 px-3 py-2 text-[11px] font-black text-[#101d35] transition-colors hover:bg-[#c9a34e]/60 hover:text-[#101d35]"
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

