import QRCode from "qrcode";
import { getGeneratedCopy } from "../shared/generatedCopy";
import { CERTIFICATE_LOGO_DATA_URI } from "./certificateLogo";
import { CERTIFICATE_SIGNATURE_DATA_URI } from "./certificateSignature";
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

function renderQrCode(value: string, verifyLabel: string) {
  const qr = QRCode.create(value, { errorCorrectionLevel: "M" });
  const size = qr.modules.size;
  const scale = 2.5;
  const quiet = 3;
  const cells = Array.from(qr.modules.data)
    .map((cell, index) =>
      cell
        ? `<rect x="${((index % size) + quiet) * scale}" y="${(Math.floor(index / size) + quiet) * scale}" width="${scale}" height="${scale}"/>`
        : ""
    )
    .join("");
  const dimension = (size + quiet * 2) * scale;
  const padding = 18;
  const textHeight = 18;
  const boxWidth = Math.max(dimension + padding * 2, 160);
  const boxHeight = dimension + textHeight + padding * 2;
  const qrOffsetX = (boxWidth - dimension) / 2;
  const qrOffsetY = padding;
  const textX = boxWidth / 2;
  const textY = qrOffsetY + dimension + textHeight - 2;
  return `<g transform="translate(1760 1120)"><rect x="0" y="0" width="${boxWidth}" height="${boxHeight}" rx="8" fill="#ffffff" stroke="#c9a34e" stroke-width="4"/><g fill="#102b59" transform="translate(${qrOffsetX}, ${qrOffsetY})">${cells}</g><text x="${textX}" y="${textY}" text-anchor="middle" fill="#102b59" font-family="Arial,sans-serif" font-size="11" font-weight="700" letter-spacing="0.5">${escapeXml(verifyLabel)}</text></g>`;
}

function pathwayBar(score: number, maxWidth: number, color: string) {
  const width = Math.max(0, Math.min(maxWidth, (maxWidth * score) / 100));
  return `<rect x="0" y="0" width="${width}" height="18" rx="3" fill="${color}"/>`;
}

export function renderCareerPathCertificateSvg(input: CareerPathCertificateInput) {
  const copy = getGeneratedCopy();
  const recipient = escapeXml(input.recipientName.trim());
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
  const secondary = input.report.secondary;
  const alternative = input.report.alternative;

  const pathwayColors: Record<string, string> = {
    STEM: "#0f6ea8",
    "Social Sciences": "#073f63",
    "Arts and Sports Science": "#2e8b57",
  };

  const trackScores = input.report.tracks
    .slice()
    .sort((a, b) => b.score - a.score);

  const trackBars = trackScores
    .map(track => {
      const pathway = primary.label; // Use primary pathway color for all
      const color = pathwayColors[pathway] ?? "#0f6ea8";
      const barWidth = 480;
      const filledWidth = (barWidth * track.score) / 100;
      return `
        <g transform="translate(200 ${1080 + trackScores.indexOf(track) * 55})">
          <text x="0" y="14" font-family="Georgia,serif" font-size="16" font-weight="600" fill="#102b59">${escapeXml(track.label)}</text>
          <rect x="0" y="22" width="${barWidth}" height="18" rx="3" fill="#e6dfd0"/>
          ${pathwayBar(track.score, barWidth, color)}
          <text x="${barWidth + 10}" y="36" font-family="Arial,sans-serif" font-size="14" font-weight="700" fill="#102b59" text-anchor="start">${track.score}</text>
        </g>
      `;
    })
    .join("");

  const topPathways = `
    <g transform="translate(200 820)">
      <text x="0" y="0" font-family="Georgia,serif" font-size="22" font-weight="700" fill="#102b59">Pathway Scores</text>
      ${[
        { label: primary.label, score: primary.score, band: primary.band, color: pathwayColors[primary.label] ?? "#0f6ea8" },
        { label: secondary.label, score: secondary.score, band: secondary.band, color: pathwayColors[secondary.label] ?? "#0f6ea8" },
        { label: alternative.label, score: alternative.score, band: alternative.band, color: pathwayColors[alternative.label] ?? "#0f6ea8" },
      ]
        .map((p, i) => `
          <g transform="translate(0 ${i * 70})">
            <text x="0" y="0" font-family="Georgia,serif" font-size="18" font-weight="700" fill="${p.color}">${escapeXml(p.label)}</text>
            <text x="0" y="30" font-family="Arial,sans-serif" font-size="14" fill="#657084">${escapeXml(p.band)} · ${p.score}/100</text>
            <rect x="0" y="45" width="480" height="12" rx="2" fill="#e6dfd0"/>
            <rect x="0" y="45" width="${(480 * p.score) / 100}" height="12" rx="2" fill="${p.color}"/>
          </g>
        `)
        .join("")}
    </g>
  `;

  const qrCode = renderQrCode(verificationUrl, "Verify at profound-iq.org");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="2480" height="1754" viewBox="0 0 2480 1754" role="img" aria-labelledby="certTitle">
  <defs>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#f8e6b1"/>
      <stop offset="100%" style="stop-color:#c9a34e"/>
    </linearGradient>
    <linearGradient id="navyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#102b59"/>
      <stop offset="100%" style="stop-color:#0d1f3d"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="#f7f3e8"/>
  <!-- Decorative border -->
  <rect x="40" y="40" width="2400" height="1674" rx="20" fill="none" stroke="url(#goldGrad)" stroke-width="8"/>
  <rect x="60" y="60" width="2360" height="1634" rx="12" fill="none" stroke="#c9a34e" stroke-width="2" stroke-dasharray="10,8"/>
  <!-- Top decorative line -->
  <line x1="200" y1="160" x2="2280" y2="160" stroke="url(#goldGrad)" stroke-width="4"/>
  <!-- Header -->
  <text id="certTitle" x="1240" y="240" text-anchor="middle" font-family="Georgia,serif" font-size="48" font-weight="700" fill="url(#navyGrad)">
    ${escapeXml(copy.certificateOfCompletion)}
  </text>
  <text x="1240" y="300" text-anchor="middle" font-family="Georgia,serif" font-size="28" font-weight="500" fill="#102b59">
    CareerPath Talent Fit Assessment
  </text>
  <line x1="800" y1="320" x2="1680" y2="320" stroke="#c9a34e" stroke-width="3"/>
  <!-- Recipient -->
  <g transform="translate(200 400)">
    <text x="0" y="0" font-family="Arial,sans-serif" font-size="16" font-weight="600" fill="#657084" letter-spacing="1.5">Awarded to</text>
    <text x="0" y="40" font-family="Georgia,serif" font-size="42" font-weight="700" fill="#102b59">${recipient}</text>
  </g>
  <!-- Certificate number and date -->
  <g transform="translate(200 520)">
    <text x="0" y="0" font-family="Arial,sans-serif" font-size="14" font-weight="600" fill="#657084" letter-spacing="1">Certificate No.</text>
    <text x="0" y="28" font-family="Arial,sans-serif" font-size="20" font-weight="700" fill="#102b59">${number}</text>
    <text x="1000" y="0" font-family="Arial,sans-serif" font-size="14" font-weight="600" fill="#657084" letter-spacing="1" text-anchor="end">Issued</text>
    <text x="1000" y="28" font-family="Arial,sans-serif" font-size="20" font-weight="700" fill="#102b59" text-anchor="end">${issuedOn}</text>
  </g>
  <!-- Pathway scores -->
  ${topPathways}
  <!-- Track scores -->
  <g transform="translate(200 1050)">
    <text x="0" y="0" font-family="Georgia,serif" font-size="22" font-weight="700" fill="#102b59">Track Scores</text>
    ${trackBars}
  </g>
  <!-- Verification QR and URL -->
  <g transform="translate(1800 820)">
    ${qrCode}
    <text x="-150" y="340" font-family="Arial,sans-serif" font-size="12" fill="#657084" text-anchor="end">
      ${escapeXml(verificationUrl)}
    </text>
  </g>
  <!-- Signature line replaced with CareerPath URL -->
  <g transform="translate(200 1520)">
    <line x1="0" y1="0" x2="800" y2="0" stroke="#c9a34e" stroke-width="2"/>
    <text x="0" y="30" font-family="Arial,sans-serif" font-size="14" font-weight="600" fill="#102b59">CareerPath Assessment</text>
    <text x="0" y="55" font-family="Arial,sans-serif" font-size="14" font-weight="700" fill="#0f6ea8">${SITE_ORIGIN}/careerpath</text>
    <text x="0" y="80" font-family="Arial,sans-serif" font-size="12" fill="#657084">Verification: ${verificationUrl}</text>
  </g>
  <!-- Footer -->
  <text x="1240" y="1700" text-anchor="middle" font-family="Arial,sans-serif" font-size="12" fill="#657084">
    Profound IQ Consulting · Educational Guidance · ${SITE_ORIGIN}
  </text>
</svg>`;
}

export async function renderCareerPathCertificatePdf(input: CareerPathCertificateInput): Promise<Buffer> {
  const PDFDocument = (await import("pdfkit")).default;
  const doc = new PDFDocument({
    size: "A4",
    compress: false,
    margins: { top: 52, right: 52, bottom: 52, left: 52 },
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
  const svg = renderCareerPathCertificateSvg(input);
  const sharp = (await import("sharp")).default;
  const pngBuffer = await sharp(Buffer.from(svg)).png().toBuffer();
  doc.image(pngBuffer, 52, 52, { fit: [491, 742] });
  doc.end();
  return finished;
}

export async function renderCareerPathCertificatePng(input: CareerPathCertificateInput): Promise<Buffer> {
  const svg = renderCareerPathCertificateSvg(input);
  const sharp = (await import("sharp")).default;
  return sharp(Buffer.from(svg)).png().toBuffer();
}