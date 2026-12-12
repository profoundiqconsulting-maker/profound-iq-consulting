import { renderCareerPathCertificateSvg, renderCareerPathCertificatePdf, renderCareerPathCertificatePng } from "./server/careerPathCertificate";

const mockReport = {
  primary: { label: "STEM", score: 85, band: "Strong Match" },
  secondary: { label: "Social Sciences", score: 65, band: "Good Match" },
  alternative: { label: "Arts and Sports Science", score: 45, band: "Moderate Match" },
  tracks: [
    { label: "Pure Sciences", score: 90 },
    { label: "Applied Sciences", score: 80 },
    { label: "Technical Studies", score: 75 },
    { label: "Languages and Literature", score: 60 },
    { label: "Humanities and Business Studies", score: 55 },
    { label: "Arts", score: 50 },
    { label: "Sports Science", score: 40 },
  ],
};

const input = {
  recipientName: "John Doe",
  recipientEmail: "john@example.com",
  report: mockReport,
  certificateNumber: "PIQ-2026-TEST1234",
  issuedOn: new Date(),
  verificationUrl: "https://profound-iq.org/verify/certificate?certificate=PIQ-2026-TEST1234",
};

async function test() {
  try {
    console.log("Testing SVG generation...");
    const svg = renderCareerPathCertificateSvg(input);
    console.log("SVG length:", svg.length);
    console.log("SVG starts with:", svg.substring(0, 100));
    
    console.log("\nTesting PNG generation...");
    const png = await renderCareerPathCertificatePng(input);
    console.log("PNG size:", png.length, "bytes");
    
    console.log("\nTesting PDF generation...");
    const pdf = await renderCareerPathCertificatePdf(input);
    console.log("PDF size:", pdf.length, "bytes");
    
    console.log("\nAll tests passed!");
  } catch (error) {
    console.error("Error:", error);
  }
}

test();