export function canBypassCoursePayment(input: { hasAccessGrant: boolean }) {
  return input.hasAccessGrant;
}

export function qualityControlQuizScore(input: { rawScore: number }) {
  return input.rawScore;
}

/**
 * Certificate output is available only for the owning account with a computed
 * report. Payment must be completed.
 */
export function canAccessAssessmentCertificate(input: {
  identityMatches: boolean;
  paymentStatus: string | null | undefined;
  hasReport: boolean;
}) {
  return (
    input.identityMatches && input.hasReport && input.paymentStatus === "paid"
  );
}

export type CourseAccessInput = {
  isAuthenticated: boolean;
  paidStages: number;
  totalModules?: number;
};

/**
 * Returns the installment required before a module's lessons may be opened.
 * Standard 10-module courses: Module 1 is free (stage 0), Stage 2 unlocks
 * Modules 2–4, Stage 3 unlocks Modules 5–7, Stage 4 unlocks Modules 8–10.
 * Seven-module courses (Pre-University Mentorship Certificate) use their
 * published 3-stage plan: Stage 1 unlocks Modules 1–2, Stage 2 unlocks
 * Modules 3–5, Stage 3 unlocks Modules 6–7 and the certificate.
 * Modules are 1-indexed in learner-facing copy.
 */
export function requiredPaymentStageForModule(
  moduleIndex: number,
  totalModules?: number,
) {
  if (totalModules === 7) {
    return moduleIndex < 2 ? 1 : moduleIndex < 5 ? 2 : 3;
  }
  return moduleIndex >= 7 ? 4 : moduleIndex >= 4 ? 3 : moduleIndex >= 1 ? 2 : 0;
}

/**
 * Learner-facing module range unlocked by a payment stage, derived from the
 * same boundary mapping above so gate copy always matches enforcement.
 * Standard courses: Stage 2 unlocks Modules 2–4, Stage 3 unlocks Modules
 * 5–7, Stage 4 unlocks Modules 8–10. Seven-module courses: Stage 1 unlocks
 * Modules 1–2, Stage 2 unlocks Modules 3–5, Stage 3 unlocks Modules 6–7
 * (clamped to the course length).
 */
export function moduleRangeForStage(
  requiredStage: number,
  totalModules: number,
): { from: number; to: number } | null {
  let from: number | null = null;
  let to: number | null = null;
  for (let index = 0; index < totalModules; index += 1) {
    if (requiredPaymentStageForModule(index, totalModules) === requiredStage) {
      if (from === null) from = index + 1;
      to = index + 1;
    }
  }
  return from === null || to === null ? null : { from, to };
}

/** Formats a stage range for unlock copy, e.g. "Modules 2–4" or "Module 1". */
export function formatStageModuleRange(
  requiredStage: number,
  totalModules: number,
): string {
  const range = moduleRangeForStage(requiredStage, totalModules);
  if (!range) return "this module";
  return range.from === range.to
    ? `Module ${range.from}`
    : `Modules ${range.from}–${range.to}`;
}

export function canAccessModuleLessons({
  moduleIndex,
  paidStages,
  totalModules,
}: {
  moduleIndex: number;
  paidStages: number;
  totalModules?: number;
}) {
  return paidStages >= requiredPaymentStageForModule(moduleIndex, totalModules);
}

export function canAccessCourseLessons({
  isAuthenticated,
  paidStages,
}: CourseAccessInput) {
  return isAuthenticated;
}

export function courseAccessReason({
  isAuthenticated,
  paidStages,
  totalModules,
}: CourseAccessInput) {
  if (totalModules === 7) {
    if (!isAuthenticated)
      return "Sign in or register first. Stages 1–3 unlock Modules 1–2, 3–5, and 6–7 with the certificate.";
    if (paidStages < 1)
      return "Complete Stage 1 to unlock Modules 1–2, Stage 2 for Modules 3–5, and Stage 3 for Modules 6–7 plus the certificate.";
    return "Detailed lessons are available.";
  }
  if (!isAuthenticated)
    return "Sign in or register first. Module 1 is free; stages 2–4 require payment.";
  if (paidStages < 1)
    return "Module 1 is free. Complete Stage 2 to unlock Modules 2–4, Stage 3 for Modules 5–7, and Stage 4 for Modules 8–10.";
  return "Detailed lessons are available.";
}
