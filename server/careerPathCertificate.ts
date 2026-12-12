import QRCode from "qrcode";
import { CERTIFICATE_LOGO_DATA_URI } from "./certificateLogo";
import { PUBLISHED_SITE_ORIGIN } from "../shared/siteOrigin";
import type { CareerPathReport } from "../shared/careerPath";

const SITE_ORIGIN = PUBLISHED_SITE_ORIGIN;

export type CareerPathCertificateInput = {
  recipientName: string;
  recipientEmail?: string;
  report: CareerPathReport;
  certificateNumber: string;
  issuedOn: Date | string;
  verificationUrl?: string;
};

/* Profound IQ Consulting — CareerPath certificate (approved (13) design).
 *
 * 1100x778 landscape layout rasterised at 2200x1556: formal navy/gold
 * double border, institution header with logo, serif certificate title,
 * prominent recipient name, Primary Pathway / Fit Score achievement
 * cards, signature and date row, navy certificate-number strip, and a
 * verification QR code at bottom right.
 */
const VIEW_WIDTH = 1100;
const VIEW_HEIGHT = 778;
const RASTER_WIDTH = 2200;
const RASTER_HEIGHT = 1556;
const NAVY = "#101d35";
const GOLD = "#c9a34e";
const CREAM = "#f7f3e8";
const MUTED = "#657084";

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

function renderQrCode(value: string, x: number, y: number, boxSize: number) {
  const qr = QRCode.create(value, { errorCorrectionLevel: "M" });
  const size = qr.modules.size;
  const quiet = 2;
  const scale = boxSize / (size + quiet * 2);
  const cells = Array.from(qr.modules.data)
    .map((cell, index) =>
      cell
        ? `<rect x="${((index % size) + quiet) * scale}" y="${(Math.floor(index / size) + quiet) * scale}" width="${scale}" height="${scale}"/>`
        : ""
    )
    .join("");
  return `<g transform="translate(${x} ${y})"><rect x="0" y="0" width="${boxSize}" height="${boxSize}" fill="#ffffff"/><g fill="${NAVY}">${cells}</g></g>`;
}

export function renderCareerPathCertificateSvg(input: CareerPathCertificateInput) {
  const recipient = input.recipientName.trim();
  const number = escapeXml(input.certificateNumber.trim());
  const issuedDate = new Date(input.issuedOn);
  const issuedOn = escapeXml(
    issuedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    })
  );
  const verificationUrl =
    input.verificationUrl ??
    `${SITE_ORIGIN}/verify/certificate?certificate=${encodeURIComponent(input.certificateNumber.trim())}`;

  const primary = input.report.primary;
  const primaryLabel = escapeXml(primary.label);
  const primaryBand = escapeXml(primary.band);

  const nameFontSize = recipient.length > 32 ? 34 : recipient.length > 24 ? 42 : recipient.length > 18 ? 48 : 54;
  const nameTextLength =
    recipient.length > 18 ? ` textLength="1000" lengthAdjust="spacingAndGlyphs"` : "";
  const pathwayFontSize = primary.label.length > 20 ? 26 : 30;

  const logoImage = CERTIFICATE_LOGO_DATA_URI
    ? `<image href="${CERTIFICATE_LOGO_DATA_URI}" x="40" y="30" width="60" height="60"/>`
    : "";
  const qrCode = renderQrCode(verificationUrl, 948, 594, 112);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${RASTER_WIDTH}" height="${RASTER_HEIGHT}" viewBox="0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}" role="img" aria-labelledby="certTitle">
  <rect width="${VIEW_WIDTH}" height="${VIEW_HEIGHT}" fill="#ffffff"/>
  <rect x="5" y="5" width="1090" height="768" fill="none" stroke="${NAVY}" stroke-width="5"/>
  <rect x="12" y="12" width="1076" height="754" fill="none" stroke="${GOLD}" stroke-width="2.5"/>
  <rect x="40" y="114" width="1020" height="10" fill="${GOLD}"/>
  ${logoImage}
  <text x="116" y="72" font-family="system-ui,sans-serif" font-weight="900" font-size="17" letter-spacing="4" fill="${NAVY}">PROFOUND IQ CONSULTING</text>
  <text x="116" y="94" font-family="system-ui,sans-serif" font-weight="700" font-size="11.5" letter-spacing="1.2" fill="${MUTED}">CareerPath · Talent Fit Assessment</text>
  <text x="1060" y="70" font-family="system-ui,sans-serif" font-weight="900" font-size="10" letter-spacing="2" text-anchor="end" fill="${NAVY}">OFFICIAL DOCUMENT</text>
  <text id="certTitle" x="550" y="148" font-family="system-ui,sans-serif" font-weight="900" font-size="14" letter-spacing="6" text-anchor="middle" fill="${GOLD}">CERTIFICATE OF COMPLETION</text>
  <text x="550" y="188" font-family="Georgia,serif" font-weight="700" font-size="44" text-anchor="middle" fill="${NAVY}">Career Pathway Assessment</text>
  <text x="550" y="218" font-family="system-ui,sans-serif" font-weight="600" font-size="14" text-anchor="middle" fill="${NAVY}">Profound IQ CareerPath Talent Fit Assessment</text>
  <text x="550" y="276" font-family="system-ui,sans-serif" font-weight="600" font-size="15" text-anchor="middle" fill="${MUTED}">This is to certify that</text>
  <text x="550" y="340" font-family="Georgia,serif" font-weight="800" font-size="${nameFontSize}"${nameTextLength} text-anchor="middle" fill="${NAVY}">${escapeXml(recipient)}</text>
  <text x="550" y="394" font-family="system-ui,sans-serif" font-weight="500" font-size="13.5" text-anchor="middle" fill="${MUTED}">has successfully completed the CareerPath Talent Fit Assessment and demonstrated a</text>
  <rect x="40" y="422" width="500" height="172" fill="${CREAM}" stroke="${NAVY}" stroke-width="1.5"/>
  <rect x="40" y="422" width="500" height="4" fill="${GOLD}"/>
  <text x="74" y="456" font-family="system-ui,sans-serif" font-weight="900" font-size="11.5" letter-spacing="2.5" fill="${GOLD}">PRIMARY PATHWAY</text>
  <text x="74" y="494" font-family="Georgia,serif" font-weight="800" font-size="${pathwayFontSize}" fill="${NAVY}">${primaryLabel}</text>
  <text x="74" y="524" font-family="system-ui,sans-serif" font-weight="700" font-size="11" letter-spacing="1.2" fill="${GOLD}">${primaryBand}</text>
  <rect x="560" y="422" width="500" height="172" fill="${CREAM}" stroke="${NAVY}" stroke-width="1.5"/>
  <rect x="560" y="422" width="500" height="4" fill="${GOLD}"/>
  <text x="594" y="456" font-family="system-ui,sans-serif" font-weight="900" font-size="11.5" letter-spacing="2.5" fill="${GOLD}">FIT SCORE</text>
  <text x="594" y="498" font-family="Georgia,serif" font-weight="900" font-size="64" fill="${NAVY}">${primary.score}</text>
  <text x="742" y="512" font-family="system-ui,sans-serif" font-weight="700" font-size="17" fill="${MUTED}">/ 100</text>
  <text x="594" y="536" font-family="system-ui,sans-serif" font-weight="700" font-size="11" letter-spacing="1.2" fill="${GOLD}">${primaryBand}</text>
  <text x="40" y="646" font-family="system-ui,sans-serif" font-weight="900" font-size="10.5" letter-spacing="2.5" fill="${GOLD}">AUTHORIZED SIGNATURE</text>
  <line x1="40" y1="664" x2="240" y2="664" stroke="${NAVY}" stroke-width="1.5"/>
  <text x="40" y="690" font-family="Georgia,serif" font-weight="700" font-size="15" fill="${NAVY}">Profound IQ Consulting</text>
  <text x="916" y="656" font-family="system-ui,sans-serif" font-weight="900" font-size="10.5" letter-spacing="2.5" text-anchor="end" fill="${GOLD}">DATE ISSUED</text>
  <text x="916" y="674" font-family="Georgia,serif" font-weight="700" font-size="15" text-anchor="end" fill="${NAVY}">${issuedOn}</text>
  <rect x="40" y="712" width="1020" height="40" fill="${NAVY}"/>
  <text x="62" y="738" font-family="system-ui,sans-serif" font-weight="900" font-size="10.5" letter-spacing="2.5" fill="${GOLD}">Certificate No.</text>
  <text x="204" y="738" font-family="system-ui,sans-serif" font-weight="900" font-size="11.5" letter-spacing="1.2" fill="#ffffff">${number}</text>
  ${qrCode}
  <text x="1004" y="764" font-family="system-ui,sans-serif" font-weight="900" font-size="8" letter-spacing="1.5" text-anchor="middle" fill="${GOLD}">SCAN TO VERIFY</text>
</svg>`;
}

export async function renderCareerPathCertificatePdf(input: CareerPathCertificateInput): Promise<Buffer> {
  const PDFDocument = (await import("pdfkit")).default;
  const doc = new PDFDocument({
    size: "A4",
    layout: "landscape",
    compress: false,
    margins: { top: 0, right: 0, bottom: 0, left: 0 },
    info: {
      Title: "Profound IQ CareerPath Certificate",
      Author: "Profound IQ Consulting",
    },
  });
  const chunks: Buffer[] = [];
  doc.on("data", (chunk: Buffer) => chunks.push(chunk));
  const finished = new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });
  const pngBuffer = await renderCareerPathCertificatePng(input);
  doc.image(pngBuffer, 0, 0, { width: 841.89, height: 595.28 });
  doc.end();
  return finished;
}

export async function renderCareerPathCertificatePng(input: CareerPathCertificateInput): Promise<Buffer> {
  const svg = renderCareerPathCertificateSvg(input);
  const sharp = (await import("sharp")).default;
  return sharp(Buffer.from(svg)).png().toBuffer();
}
