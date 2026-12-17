/* Profound IQ — assessment completion prerequisite.
 *
 * Professional pathway courses require the learner to complete the
 * 100-question self-assessment at /assessment before undertaking the course.
 * Assessment progress is stored client-side in localStorage under
 * `piq-assessment-draft`; completion means every question has a response.
 */
export const ASSESSMENT_DRAFT_KEY = "piq-assessment-draft";
export const ASSESSMENT_TOTAL_QUESTIONS = 100;

export function isAssessmentComplete(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const saved = window.localStorage.getItem(ASSESSMENT_DRAFT_KEY);
    if (!saved) return false;
    const draft = JSON.parse(saved);
    const responses = draft?.responses ?? {};
    return Object.keys(responses).length >= ASSESSMENT_TOTAL_QUESTIONS;
  } catch {
    return false;
  }
}

export function assessmentDraft() {
  if (typeof window === "undefined") return null;
  try {
    const saved = window.localStorage.getItem(ASSESSMENT_DRAFT_KEY);
    if (!saved) return null;
    return JSON.parse(saved);
  } catch {
    return null;
  }
}
