export type LessonContext = {
  courseSlug: string;
  lessonId: string;
  lessonTitle?: string;
  courseTitle?: string;
};

export type ChatMessage = {
  id: number;
  sessionId: number;
  role: "user" | "assistant";
  content: string;
  model?: string;
  promptTokens?: number;
  completionTokens?: number;
  createdAt: string;
};

export type ChatSession = {
  id: number;
  userOpenId: string;
  lessonContext: LessonContext;
  title: string;
  createdAt: string;
  updatedAt: string;
};

export type ChatHistory = {
  sessionId: number;
  messages: ChatMessage[];
};

export type FeedbackPayload = {
  messageId: number;
  rating: -1 | 1;
  comment?: string;
};

const API_BASE = "/api/v1/chat";

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {}),
    },
    credentials: "include",
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(error.detail || `HTTP ${res.status}`);
  }

  return res.json();
}

export async function createChatSession(
  lessonContext: LessonContext,
): Promise<ChatSession> {
  return fetchJson<ChatSession>(`${API_BASE}/sessions`, {
    method: "POST",
    body: JSON.stringify({ lesson_context: lessonContext }),
  });
}

export async function listChatSessions(): Promise<ChatSession[]> {
  return fetchJson<ChatSession[]>(`${API_BASE}/sessions`);
}

export async function getChatHistory(sessionId: number): Promise<ChatHistory> {
  return fetchJson<ChatHistory>(`${API_BASE}/sessions/${sessionId}/messages`);
}

export async function sendChatMessage(
  sessionId: number,
  content: string,
): Promise<ChatMessage> {
  return fetchJson<ChatMessage>(`${API_BASE}/sessions/${sessionId}/messages`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
}

export async function submitFeedback(payload: FeedbackPayload): Promise<{
  id: number;
  messageId: number;
  userOpenId: string;
  rating: number;
  comment?: string;
  createdAt: string;
}> {
  return fetchJson("/api/v1/feedback", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// ===== AI Personal Tutor Extended API =====

export type TutorMode = {
  key: string;
  label: string;
  description: string;
};

export type TutorSessionCreate = {
  courseSlug: string;
  lessonId: string;
  lessonTitle?: string;
  courseTitle?: string;
  mode?: string;
  frameworkType?: string;
  educationLevelId?: number;
  learningAreaId?: number;
  strandId?: number;
  subStrandId?: number;
  institutionId?: number;
};

export type TutorSessionResponse = {
  sessionId: number;
  title: string;
  lessonContext: any;
  mode: string;
  modeLabel: string;
  createdAt: string;
};

export type TutorMessageSend = {
  content: string;
  mode?: string;
};

export type TutorMessageResponse = {
  messageId: number;
  content: string;
  model: string;
  mode: string;
  modeLabel: string;
  sources: any[];
  validation: any;
  adaptation: any;
  createdAt: string;
};

export type TutorMessageHistory = {
  sessionId: number;
  messages: any[];
};

export type FrameworkContextRequest = {
  countryCode: string;
  frameworkType: string;
  educationLevelCode?: string;
  learningAreaCode?: string;
};

export type FrameworkContextResponse = {
  countryId: number;
  countryCode: string;
  countryName: string;
  frameworkId: number;
  frameworkType: string;
  frameworkName: string;
  frameworkVersionId?: number;
  frameworkVersion?: string;
  approvalStatus?: string;
  educationLevelId?: number;
  educationLevelCode?: string;
  educationLevelName?: string;
  learningAreaId?: number;
  learningAreaCode?: string;
  learningAreaName?: string;
};

const PERSONAL_TUTOR_BASE = "/api/v1/ai-tutor/personal";

export async function createPersonalTutorSession(
  payload: TutorSessionCreate,
): Promise<TutorSessionResponse> {
  return fetchJson<TutorSessionResponse>(`${PERSONAL_TUTOR_BASE}/sessions`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function listPersonalTutorSessions(): Promise<TutorSessionResponse[]> {
  return fetchJson<TutorSessionResponse[]>(`${PERSONAL_TUTOR_BASE}/sessions`);
}

export async function getPersonalTutorSession(sessionId: number): Promise<TutorSessionResponse> {
  return fetchJson<TutorSessionResponse>(`${PERSONAL_TUTOR_BASE}/sessions/${sessionId}`);
}

export async function sendPersonalTutorMessage(
  sessionId: number,
  payload: TutorMessageSend,
): Promise<TutorMessageResponse> {
  return fetchJson<TutorMessageResponse>(
    `${PERSONAL_TUTOR_BASE}/sessions/${sessionId}/messages`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function getPersonalTutorMessageHistory(
  sessionId: number,
): Promise<TutorMessageHistory> {
  return fetchJson<TutorMessageHistory>(
    `${PERSONAL_TUTOR_BASE}/sessions/${sessionId}/messages`,
  );
}

export async function listTutorModes(): Promise<TutorMode[]> {
  return fetchJson<TutorMode[]>(`${PERSONAL_TUTOR_BASE}/modes`);
}

export async function resolveFrameworkContext(
  payload: FrameworkContextRequest,
): Promise<FrameworkContextResponse> {
  return fetchJson<FrameworkContextResponse>(
    `${PERSONAL_TUTOR_BASE}/resolve-context`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function submitPersonalTutorFeedback(
  messageId: number,
  rating: number,
  comment?: string,
): Promise<{ success: boolean; messageId: number; rating: number }> {
  return fetchJson(`${PERSONAL_TUTOR_BASE}/feedback`, {
    method: "POST",
    body: JSON.stringify({ messageId, rating, comment }),
  });
}

// ===== AI Study Assistant API =====

export type StudyMaterialType = {
  key: string;
  label: string;
  description: string;
};

export type StudyMaterialRequest = {
  materialType: string;
  topic: string;
  courseSlug: string;
  lessonId?: string;
  frameworkType?: string;
  frameworkVersionId?: number;
  educationLevelId?: number;
  learningAreaId?: number;
  strandId?: number;
  subStrandId?: number;
  institutionId?: number;
  customInstructions?: string;
};

export type StudyMaterialResponse = {
  materialType: string;
  materialLabel: string;
  topic: string;
  content: string;
  model: string;
  sources: any[];
  validation: any;
  courseSlug: string;
  lessonId?: string;
  frameworkType?: string;
  createdAt: string;
};

const STUDY_ASSISTANT_BASE = "/api/v1/ai-tutor/study-assistant";

export async function listStudyMaterialTypes(): Promise<StudyMaterialType[]> {
  return fetchJson<StudyMaterialType[]>(`${STUDY_ASSISTANT_BASE}/material-types`);
}

export async function generateStudyMaterial(
  payload: StudyMaterialRequest,
): Promise<StudyMaterialResponse> {
  return fetchJson<StudyMaterialResponse>(`${STUDY_ASSISTANT_BASE}/generate`, {
    method: "POST",
    body: JSON.stringify({
      material_type: payload.materialType,
      topic: payload.topic,
      course_slug: payload.courseSlug,
      lesson_id: payload.lessonId,
      framework_type: payload.frameworkType,
      framework_version_id: payload.frameworkVersionId,
      education_level_id: payload.educationLevelId,
      learning_area_id: payload.learningAreaId,
      strand_id: payload.strandId,
      sub_strand_id: payload.subStrandId,
      institution_id: payload.institutionId,
      custom_instructions: payload.customInstructions,
    }),
  });
}

export async function generateStudyNotes(
  payload: StudyMaterialRequest,
): Promise<StudyMaterialResponse> {
  return fetchJson<StudyMaterialResponse>(
    `${STUDY_ASSISTANT_BASE}/study-notes`,
    {
      method: "POST",
      body: JSON.stringify({
        material_type: "study_notes",
        topic: payload.topic,
        course_slug: payload.courseSlug,
        lesson_id: payload.lessonId,
        framework_type: payload.frameworkType,
        framework_version_id: payload.frameworkVersionId,
        education_level_id: payload.educationLevelId,
        learning_area_id: payload.learningAreaId,
        strand_id: payload.strandId,
        sub_strand_id: payload.subStrandId,
        institution_id: payload.institutionId,
        custom_instructions: payload.customInstructions,
      }),
    },
  );
}

export async function generateSummary(
  payload: StudyMaterialRequest,
): Promise<StudyMaterialResponse> {
  return fetchJson<StudyMaterialResponse>(
    `${STUDY_ASSISTANT_BASE}/summary`,
    {
      method: "POST",
      body: JSON.stringify({
        material_type: "summary",
        topic: payload.topic,
        course_slug: payload.courseSlug,
        lesson_id: payload.lessonId,
        framework_type: payload.frameworkType,
        framework_version_id: payload.frameworkVersionId,
        education_level_id: payload.educationLevelId,
        learning_area_id: payload.learningAreaId,
        strand_id: payload.strandId,
        sub_strand_id: payload.subStrandId,
        institution_id: payload.institutionId,
        custom_instructions: payload.customInstructions,
      }),
    },
  );
}

export async function generateKeyConcepts(
  payload: StudyMaterialRequest,
): Promise<StudyMaterialResponse> {
  return fetchJson<StudyMaterialResponse>(
    `${STUDY_ASSISTANT_BASE}/key-concepts`,
    {
      method: "POST",
      body: JSON.stringify({
        material_type: "key_concepts",
        topic: payload.topic,
        course_slug: payload.courseSlug,
        lesson_id: payload.lessonId,
        framework_type: payload.frameworkType,
        framework_version_id: payload.frameworkVersionId,
        education_level_id: payload.educationLevelId,
        learning_area_id: payload.learningAreaId,
        strand_id: payload.strandId,
        sub_strand_id: payload.subStrandId,
        institution_id: payload.institutionId,
        custom_instructions: payload.customInstructions,
      }),
    },
  );
}

export async function generateDefinitions(
  payload: StudyMaterialRequest,
): Promise<StudyMaterialResponse> {
  return fetchJson<StudyMaterialResponse>(
    `${STUDY_ASSISTANT_BASE}/definitions`,
    {
      method: "POST",
      body: JSON.stringify({
        material_type: "definitions",
        topic: payload.topic,
        course_slug: payload.courseSlug,
        lesson_id: payload.lessonId,
        framework_type: payload.frameworkType,
        framework_version_id: payload.frameworkVersionId,
        education_level_id: payload.educationLevelId,
        learning_area_id: payload.learningAreaId,
        strand_id: payload.strandId,
        sub_strand_id: payload.subStrandId,
        institution_id: payload.institutionId,
        custom_instructions: payload.customInstructions,
      }),
    },
  );
}

export async function generateRevisionQuestions(
  payload: StudyMaterialRequest,
): Promise<StudyMaterialResponse> {
  return fetchJson<StudyMaterialResponse>(
    `${STUDY_ASSISTANT_BASE}/revision-questions`,
    {
      method: "POST",
      body: JSON.stringify({
        material_type: "revision_questions",
        topic: payload.topic,
        course_slug: payload.courseSlug,
        lesson_id: payload.lessonId,
        framework_type: payload.frameworkType,
        framework_version_id: payload.frameworkVersionId,
        education_level_id: payload.educationLevelId,
        learning_area_id: payload.learningAreaId,
        strand_id: payload.strandId,
        sub_strand_id: payload.subStrandId,
        institution_id: payload.institutionId,
        custom_instructions: payload.customInstructions,
      }),
    },
  );
}

export async function generateConceptComparisons(
  payload: StudyMaterialRequest,
): Promise<StudyMaterialResponse> {
  return fetchJson<StudyMaterialResponse>(
    `${STUDY_ASSISTANT_BASE}/concept-comparisons`,
    {
      method: "POST",
      body: JSON.stringify({
        material_type: "concept_comparisons",
        topic: payload.topic,
        course_slug: payload.courseSlug,
        lesson_id: payload.lessonId,
        framework_type: payload.frameworkType,
        framework_version_id: payload.frameworkVersionId,
        education_level_id: payload.educationLevelId,
        learning_area_id: payload.learningAreaId,
        strand_id: payload.strandId,
        sub_strand_id: payload.subStrandId,
        institution_id: payload.institutionId,
        custom_instructions: payload.customInstructions,
      }),
    },
  );
}

export async function generateRevisionSchedule(
  payload: StudyMaterialRequest,
): Promise<StudyMaterialResponse> {
  return fetchJson<StudyMaterialResponse>(
    `${STUDY_ASSISTANT_BASE}/revision-schedule`,
    {
      method: "POST",
      body: JSON.stringify({
        material_type: "revision_schedule",
        topic: payload.topic,
        course_slug: payload.courseSlug,
        lesson_id: payload.lessonId,
        framework_type: payload.frameworkType,
        framework_version_id: payload.frameworkVersionId,
        education_level_id: payload.educationLevelId,
        learning_area_id: payload.learningAreaId,
        strand_id: payload.strandId,
        sub_strand_id: payload.subStrandId,
        institution_id: payload.institutionId,
        custom_instructions: payload.customInstructions,
      }),
    },
  );
}

export async function generateTopicExplanation(
  payload: StudyMaterialRequest,
): Promise<StudyMaterialResponse> {
  return fetchJson<StudyMaterialResponse>(
    `${STUDY_ASSISTANT_BASE}/topic-explanation`,
    {
      method: "POST",
      body: JSON.stringify({
        material_type: "topic_explanation",
        topic: payload.topic,
        course_slug: payload.courseSlug,
        lesson_id: payload.lessonId,
        framework_type: payload.frameworkType,
        framework_version_id: payload.frameworkVersionId,
        education_level_id: payload.educationLevelId,
        learning_area_id: payload.learningAreaId,
        strand_id: payload.strandId,
        sub_strand_id: payload.subStrandId,
        institution_id: payload.institutionId,
        custom_instructions: payload.customInstructions,
      }),
    },
  );
}

export async function generatePracticeActivities(
  payload: StudyMaterialRequest,
): Promise<StudyMaterialResponse> {
  return fetchJson<StudyMaterialResponse>(
    `${STUDY_ASSISTANT_BASE}/practice-activities`,
    {
      method: "POST",
      body: JSON.stringify({
        material_type: "practice_activities",
        topic: payload.topic,
        course_slug: payload.courseSlug,
        lesson_id: payload.lessonId,
        framework_type: payload.frameworkType,
        framework_version_id: payload.frameworkVersionId,
        education_level_id: payload.educationLevelId,
        learning_area_id: payload.learningAreaId,
        strand_id: payload.strandId,
        sub_strand_id: payload.subStrandId,
        institution_id: payload.institutionId,
        custom_instructions: payload.customInstructions,
      }),
    },
  );
}

// ===== AI Document Tutor API =====

export type DocumentInfo = {
  documentId: number;
  filename: string;
  fileType: string;
  fileSize: number;
  processingStatus: string;
  totalChunks: number;
  indexedChunks: number;
  malwareScanResult?: string;
  createdAt: string;
  indexedAt?: string;
  institutionId?: number;
  isReady: boolean;
};

export type DocumentChunk = {
  chunkId: number;
  chunkIndex: number;
  content: string;
  chromaId: string;
  metadata: any;
};

export type DocumentQuestionRequest = {
  documentId: number;
  question: string;
  nResults?: number;
  similarityThreshold?: number;
};

export type DocumentQuestionResponse = {
  documentId: number;
  documentName: string;
  question: string;
  answer: string;
  model: string;
  sources: any[];
  validation: any;
  createdAt: string;
};

export type DocumentSummaryRequest = {
  documentId: number;
  maxLength?: number;
};

export type DocumentSummaryResponse = {
  documentId: number;
  documentName: string;
  summary: string;
  model: string;
  validation: any;
  createdAt: string;
};

export type DocumentKeyPointsRequest = {
  documentId: number;
  maxPoints?: number;
};

export type DocumentKeyPointsResponse = {
  documentId: number;
  documentName: string;
  keyPoints: string;
  model: string;
  validation: any;
  createdAt: string;
};

export type DocumentFlashcardsRequest = {
  documentId: number;
  numCards?: number;
};

export type DocumentFlashcardsResponse = {
  documentId: number;
  documentName: string;
  flashcards: string;
  model: string;
  validation: any;
  createdAt: string;
};

export type DocumentPracticeQuestionsRequest = {
  documentId: number;
  numQuestions?: number;
};

export type DocumentPracticeQuestionsResponse = {
  documentId: number;
  documentName: string;
  practiceQuestions: string;
  model: string;
  validation: any;
  createdAt: string;
};

export type DocumentRevisionNotesRequest = {
  documentId: number;
};

export type DocumentRevisionNotesResponse = {
  documentId: number;
  documentName: string;
  revisionNotes: string;
  model: string;
  validation: any;
  createdAt: string;
};

export type DocumentConceptExplanationRequest = {
  documentId: number;
  concept: string;
};

export type DocumentConceptExplanationResponse = {
  documentId: number;
  documentName: string;
  concept: string;
  explanation: string;
  model: string;
  sources: any[];
  validation: any;
  createdAt: string;
};

export type DocumentTutorMode = {
  key: string;
  label: string;
  description: string;
};

const DOCUMENT_TUTOR_BASE = "/api/v1/ai-tutor/document";

export async function uploadDocument(
  file: File,
  institutionId?: number,
  collectionId?: number,
  courseSlug?: string,
): Promise<DocumentUploadResponse> {
  const formData = new FormData();
  formData.append("file", file);
  if (institutionId) formData.append("institution_id", institutionId.toString());
  if (collectionId) formData.append("collection_id", collectionId.toString());
  if (courseSlug) formData.append("course_slug", courseSlug);

  const res = await fetch(`${DOCUMENT_TUTOR_BASE}/upload`, {
    method: "POST",
    body: formData,
    credentials: "include",
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(error.detail || `HTTP ${res.status}`);
  }

  return res.json();
}

export async function listDocuments(
  institutionId?: number,
): Promise<DocumentInfo[]> {
  const params = new URLSearchParams();
  if (institutionId) params.append("institution_id", institutionId.toString());

  return fetchJson<DocumentInfo[]>(
    `${DOCUMENT_TUTOR_BASE}/documents?${params.toString()}`,
  );
}

export async function getDocumentChunks(
  documentId: number,
  limit?: number,
  offset?: number,
): Promise<DocumentChunk[]> {
  const params = new URLSearchParams();
  if (limit) params.append("limit", limit.toString());
  if (offset) params.append("offset", offset.toString());

  return fetchJson<DocumentChunk[]>(
    `${DOCUMENT_TUTOR_BASE}/documents/${documentId}/chunks?${params.toString()}`,
  );
}

export async function deleteDocument(documentId: number): Promise<void> {
  await fetch(`${DOCUMENT_TUTOR_BASE}/documents/${documentId}`, {
    method: "DELETE",
    credentials: "include",
  });
}

export async function askDocumentQuestion(
  payload: DocumentQuestionRequest,
): Promise<DocumentQuestionResponse> {
  return fetchJson<DocumentQuestionResponse>(
    `${DOCUMENT_TUTOR_BASE}/qa`,
    {
      method: "POST",
      body: JSON.stringify({
        document_id: payload.documentId,
        question: payload.question,
        n_results: payload.nResults,
        similarity_threshold: payload.similarityThreshold,
      }),
    },
  );
}

export async function summarizeDocument(
  payload: DocumentSummaryRequest,
): Promise<DocumentSummaryResponse> {
  return fetchJson<DocumentSummaryResponse>(
    `${DOCUMENT_TUTOR_BASE}/summary`,
    {
      method: "POST",
      body: JSON.stringify({
        document_id: payload.documentId,
        max_length: payload.maxLength,
      }),
    },
  );
}

export async function extractKeyPoints(
  payload: DocumentKeyPointsRequest,
): Promise<DocumentKeyPointsResponse> {
  return fetchJson<DocumentKeyPointsResponse>(
    `${DOCUMENT_TUTOR_BASE}/key-points`,
    {
      method: "POST",
      body: JSON.stringify({
        document_id: payload.documentId,
        max_points: payload.maxPoints,
      }),
    },
  );
}

export async function generateDocumentFlashcards(
  payload: DocumentFlashcardsRequest,
): Promise<DocumentFlashcardsResponse> {
  return fetchJson<DocumentFlashcardsResponse>(
    `${DOCUMENT_TUTOR_BASE}/flashcards`,
    {
      method: "POST",
      body: JSON.stringify({
        document_id: payload.documentId,
        num_cards: payload.numCards,
      }),
    },
  );
}

export async function generateDocumentPracticeQuestions(
  payload: DocumentPracticeQuestionsRequest,
): Promise<DocumentPracticeQuestionsResponse> {
  return fetchJson<DocumentPracticeQuestionsResponse>(
    `${DOCUMENT_TUTOR_BASE}/practice-questions`,
    {
      method: "POST",
      body: JSON.stringify({
        document_id: payload.documentId,
        num_questions: payload.numQuestions,
      }),
    },
  );
}

export async function generateDocumentRevisionNotes(
  payload: DocumentRevisionNotesRequest,
): Promise<DocumentRevisionNotesResponse> {
  return fetchJson<DocumentRevisionNotesResponse>(
    `${DOCUMENT_TUTOR_BASE}/revision-notes`,
    {
      method: "POST",
      body: JSON.stringify({
        document_id: payload.documentId,
      }),
    },
  );
}

export async function explainDocumentConcept(
  payload: DocumentConceptExplanationRequest,
): Promise<DocumentConceptExplanationResponse> {
  return fetchJson<DocumentConceptExplanationResponse>(
    `${DOCUMENT_TUTOR_BASE}/concept-explanation`,
    {
      method: "POST",
      body: JSON.stringify({
        document_id: payload.documentId,
        concept: payload.concept,
      }),
    },
  );
}

export async function listDocumentTutorModes(): Promise<DocumentTutorMode[]> {
  return fetchJson<DocumentTutorMode[]>(
    `${DOCUMENT_TUTOR_BASE}/modes`,
  );
}

export type DocumentUploadResponse = {
  success: boolean;
  stage: string;
  document_upload_id?: number;
  filename?: string;
  file_type?: string;
  file_size?: number;
  total_chunks?: number;
  indexed_chunks?: number;
  malware_scan_result?: string;
  processing_status?: string;
  errors?: string[];
};

// ===== AI Assessment Engine API =====

export type QuestionBankResponse = {
  bank_id: number;
  bank_name: string;
  framework_type: string;
  competency_id: string;
  competency_code: string;
  question_count: number;
  is_active: boolean;
  created_at: string;
};

export type QuestionBankCreateRequest = {
  framework_type: string;
  competency_id: string;
  competency_code: string;
  bank_name: string;
  framework_version_id?: number;
  description?: string;
  institution_id?: number;
};

export type QuestionCreateRequest = {
  bank_id: number;
  question_code: string;
  question_type: string;
  question_text: string;
  correct_answer: any;
  options?: any[];
  explanation?: string;
  difficulty?: string;
  bloom_level?: string;
  points?: number;
  learning_outcome_id?: string;
  competency_id?: string;
  tags?: string[];
};

export type QuestionResponse = {
  question_id: number;
  question_code: string;
  question_type: string;
  question_text: string;
  difficulty: string;
  points: number;
};

export type AssessmentGenerateRequest = {
  template_id: number;
  competency_id: string;
  course_slug?: string;
  institution_id?: number;
};

export type AssessmentInstanceResponse = {
  instance_id: number;
  template_id: number;
  instance_name: string;
  assessment_type: string;
  total_points: number;
  passing_score: number;
  time_limit_minutes?: number;
  max_attempts: number;
  status: string;
  questions: any[];
  instructions?: string;
  created_at: string;
};

export type AnswerSubmitRequest = {
  question_id: number;
  answer: any;
};

export type AssessmentSubmitRequest = {
  instance_id: number;
  answers: AnswerSubmitRequest[];
};

export type AssessmentResultResponse = {
  instance_id: number;
  status: string;
  total_points: number;
  points_possible: number;
  percentage_score: number;
  passed: boolean;
  passing_score: number;
  feedback?: string;
  question_results: any[];
};

export type RubricCreateRequest = {
  framework_type: string;
  competency_id: string;
  rubric_name: string;
  framework_version_id?: number;
  rubric_description?: string;
  total_points?: number;
  passing_score?: number;
  criteria: any[];
};

export type RubricResponse = {
  rubric_id: number;
  rubric_name: string;
  competency_id: string;
  criteria_count: number;
};

export type MasteryUpdateRequest = {
  competency_id: string;
  competency_code: string;
  score: number;
  passed?: boolean;
  course_slug?: string;
};

export type MasteryUpdateResponse = {
  competency_id: string;
  competency_code: string;
  current_mastery_level: string;
  mastery_label: string;
  current_score: number;
  target_mastery_level: string;
  confidence_score: number;
  attempts_count: number;
  improved: boolean;
};

export type LearningPathResponse = {
  competency_id: string;
  competency_code: string;
  current_mastery_level: string;
  mastery_label: string;
  current_score: number;
  target_mastery_level: string;
  confidence_score: number;
  attempts_count: number;
  last_assessed_at?: string;
  is_active: boolean;
  needs_attention: boolean;
};

export type RemediationRecommendationRequest = {
  competency_id: string;
  competency_code: string;
  current_score: number;
  course_slug?: string;
  framework_type?: string;
};

export type RemediationRecommendationResponse = {
  recommendation_id: number;
  recommendation_type: string;
  title: string;
  description: string;
  content_url?: string;
  content_type?: string;
  priority: number;
  estimated_minutes?: number;
  is_completed: boolean;
  created_at: string;
};

export type SchemeOfWorkCreateRequest = {
  framework_type: string;
  framework_version_id?: string | null;
  country_id?: string | null;
  education_level_id?: string | null;
  learning_area_id?: string | null;
  senior_school_pathway_id?: string | null;
  strand_id?: string | null;
  sub_strand_id?: string | null;
  competency_id?: string | null;
  scheme_name: string;
  academic_year: string;
  term_or_semester: string;
  teaching_weeks: number;
  lessons_per_week: number;
  start_date?: string | null;
  end_date?: string | null;
};

export type SchemeOfWorkResponse = {
  scheme_id: string;
  scheme_name: string;
  framework_type: string;
  academic_year: string;
  term_or_semester: string;
  teaching_weeks: number;
  lessons_per_week: number;
  status: string;
  created_at: string;
};

export type RecommendationCompleteRequest = {
  recommendation_id: number;
};

export type MasterySummaryResponse = {
  total_competencies: number;
  mastered_count: number;
  developing_count: number;
  needs_attention_count: number;
  average_score: number;
  overall_mastery_level: string;
};

const AI_ASSESSMENT_ENGINE_BASE = "/api/v1/ai-tutor/assessment-engine";
const AI_ADAPTIVE_LEARNING_BASE = "/api/v1/ai-tutor/adaptive-learning";
const AI_TEACHING_STUDIO_BASE = "/api/v1/ai-tutor/teaching-studio";

// ===== AI Assessment Engine API Functions =====

export async function createQuestionBank(
  payload: QuestionBankCreateRequest,
): Promise<QuestionBankResponse> {
  return fetchJson<QuestionBankResponse>(
    `${AI_ASSESSMENT_ENGINE_BASE}/question-banks`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function listQuestionBanks(
  frameworkType?: string,
  competencyId?: string,
): Promise<QuestionBankResponse[]> {
  const params = new URLSearchParams();
  if (frameworkType) params.append("framework_type", frameworkType);
  if (competencyId) params.append("competency_id", competencyId);

  return fetchJson<QuestionBankResponse[]>(
    `${AI_ASSESSMENT_ENGINE_BASE}/question-banks?${params.toString()}`,
  );
}

export async function createQuestion(
  payload: QuestionCreateRequest,
): Promise<QuestionResponse> {
  return fetchJson<QuestionResponse>(
    `${AI_ASSESSMENT_ENGINE_BASE}/questions`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function generateAssessment(
  payload: AssessmentGenerateRequest,
): Promise<AssessmentInstanceResponse> {
  return fetchJson<AssessmentInstanceResponse>(
    `${AI_ASSESSMENT_ENGINE_BASE}/generate`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function submitAssessment(
  payload: AssessmentSubmitRequest,
): Promise<AssessmentResultResponse> {
  return fetchJson<AssessmentResultResponse>(
    `${AI_ASSESSMENT_ENGINE_BASE}/submit`,
    {
      method: "POST",
      body: JSON.stringify({
        instance_id: payload.instance_id,
        answers: payload.answers,
      }),
    },
  );
}

export async function createRubric(
  payload: RubricCreateRequest,
): Promise<RubricResponse> {
  return fetchJson<RubricResponse>(
    `${AI_ASSESSMENT_ENGINE_BASE}/rubrics`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function listAssessmentTemplates(
  frameworkType?: string,
  assessmentType?: string,
): Promise<AssessmentResultResponse[]> {
  const params = new URLSearchParams();
  if (frameworkType) params.append("framework_type", frameworkType);
  if (assessmentType) params.append("assessment_type", assessmentType);

  return fetchJson<AssessmentResultResponse[]>(
    `${AI_ASSESSMENT_ENGINE_BASE}/templates?${params.toString()}`,
  );
}

export async function getAssessmentInstance(
  instanceId: number,
): Promise<AssessmentInstanceResponse> {
  return fetchJson<AssessmentInstanceResponse>(
    `${AI_ASSESSMENT_ENGINE_BASE}/instances/${instanceId}`,
  );
}

// ===== Adaptive Learning API Functions =====

export async function updateMastery(
  payload: MasteryUpdateRequest,
): Promise<MasteryUpdateResponse> {
  return fetchJson<MasteryUpdateResponse>(
    `${AI_ADAPTIVE_LEARNING_BASE}/mastery/update`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function getLearningPaths(
  competencyId?: string,
  courseSlug?: string,
): Promise<LearningPathResponse[]> {
  const params = new URLSearchParams();
  if (competencyId) params.append("competency_id", competencyId);
  if (courseSlug) params.append("course_slug", courseSlug);

  return fetchJson<LearningPathResponse[]>(
    `${AI_ADAPTIVE_LEARNING_BASE}/mastery/paths?${params.toString()}`,
  );
}

export async function getMasteryLevels(): Promise<any[]> {
  return fetchJson<any[]>(`${AI_ADAPTIVE_LEARNING_BASE}/mastery/levels`);
}

export async function generateRemediationRecommendations(
  payload: RemediationRecommendationRequest,
): Promise<RemediationRecommendationResponse[]> {
  return fetchJson<RemediationRecommendationResponse[]>(
    `${AI_ADAPTIVE_LEARNING_BASE}/recommendations/generate`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function getRemediationRecommendations(
  competencyId?: string,
): Promise<RemediationRecommendationResponse[]> {
  const params = new URLSearchParams();
  if (competencyId) params.append("competency_id", competencyId);

  return fetchJson<RemediationRecommendationResponse[]>(
    `${AI_ADAPTIVE_LEARNING_BASE}/recommendations?${params.toString()}`,
  );
}

export async function completeRecommendation(
  recommendationId: number,
): Promise<any> {
  return fetchJson<any>(
    `${AI_ADAPTIVE_LEARNING_BASE}/recommendations/${recommendationId}/complete`,
    {
      method: "POST",
    },
  );
}

export async function generateSchemeOfWork(
  payload: SchemeOfWorkCreateRequest,
): Promise<SchemeOfWorkResponse> {
  return fetchJson<SchemeOfWorkResponse>(
    `${AI_TEACHING_STUDIO_BASE}/schemes-of-work`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function getSchemesOfWork(
  frameworkType?: string,
): Promise<SchemeOfWorkResponse[]> {
  const params = new URLSearchParams();
  if (frameworkType) params.append("framework_type", frameworkType);

  return fetchJson<SchemeOfWorkResponse[]>(
    `${AI_TEACHING_STUDIO_BASE}/schemes-of-work?${params.toString()}`,
  );
}

export async function getMasterySummary(): Promise<MasterySummaryResponse> {
  return fetchJson<MasterySummaryResponse>(
    `${AI_ADAPTIVE_LEARNING_BASE}/mastery/summary`,
  );
}

/* ===== AI Course Creation & Commercialization Studio ===== */

const AI_COURSE_CREATION_BASE = "/api/v1/ai-tutor/courses";

export type CourseProjectCreateRequest = {
  course_title: string;
  subtitle?: string;
  description?: string;
  subject: string;
  target_audience: string;
  education_level: string;
  country?: string;
  curriculum_framework?: string;
  framework_version_id?: number;
  learning_objectives: string[];
  expected_outcomes: string[];
  duration_weeks: number;
  num_modules: number;
  lessons_per_module: number;
  delivery_format: string;
  assessment_requirements: string[];
  certificate_requirements: string[];
  prerequisites: string[];
  institution_id?: number;
};

export type CourseProjectUpdateRequest = {
  course_title?: string;
  subtitle?: string;
  description?: string;
  subject?: string;
  target_audience?: string;
  education_level?: string;
  country?: string;
  curriculum_framework?: string;
  framework_version_id?: number;
  learning_objectives?: string[];
  expected_outcomes?: string[];
  duration_weeks?: number;
  num_modules?: number;
  lessons_per_module?: number;
  delivery_format?: string;
  assessment_requirements?: string[];
  certificate_requirements?: string[];
  prerequisites?: string[];
};

export type CourseProjectResponse = {
  project_id: number;
  course_title: string;
  subject: string;
  target_audience: string;
  education_level: string;
  duration_weeks: number;
  num_modules: number;
  lessons_per_module: number;
  delivery_format: string;
  curriculum_framework?: string;
  workflow_stage: string;
  status: string;
  is_commercial: boolean;
  course_slug?: string;
  created_at: string;
  updated_at: string;
};

export type WorkflowStageRequest = {
  next_stage: string;
};

export type CourseStructureRequest = {
  project_id: number;
};

export type LessonContentRequest = {
  project_id: number;
  lesson_id: number;
};

export type LearningMaterialRequest = {
  project_id: number;
  material_type: string;
  title: string;
  module_id?: number;
  lesson_id?: number;
  content?: Record<string, unknown>;
  target_audience?: string;
};

export type LearningMaterialResponse = {
  material_id: number;
  project_id: number;
  material_type: string;
  title: string;
  content: Record<string, unknown>;
  target_audience: string;
  is_published: boolean;
  created_at: string;
};

export type QualityReviewRequest = {
  project_id: number;
  reviewer_open_id?: string;
  review_type?: string;
};

export type QualityReviewResponse = {
  review_id: number;
  project_id: number;
  review_type: string;
  overall_score: number;
  outcome_alignment: number;
  completeness: number;
  accuracy: number;
  readability: number;
  content_consistency: number;
  lesson_progression: number;
  assessment_alignment: number;
  duplication_score: number;
  source_quality: number;
  citation_quality: number;
  practical_relevance: number;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  required_changes: string[];
  is_editable: boolean;
  status: string;
  created_at: string;
};

export type CommercialSettingsRequest = {
  project_id: number;
  price: number;
  currency?: string;
  promotional_price?: number;
  coupon_code?: string;
  coupon_discount_percent?: number;
  coupon_valid_until?: string;
  free_preview?: boolean;
  free_preview_lessons?: number;
  access_duration_days?: number;
  subscription_eligible?: boolean;
  certificate_eligible?: boolean;
  visibility?: string;
  sales_page_content?: Record<string, unknown>;
  marketing_copy?: Record<string, unknown>;
  seo_metadata?: Record<string, unknown>;
  faq_content?: Array<Record<string, unknown>>;
  email_campaign_drafts?: Array<Record<string, unknown>>;
  preview_lesson_ids?: number[];
};

export type CommercialSettingsResponse = {
  setting_id: number;
  project_id: number;
  price: number;
  currency: string;
  promotional_price?: number;
  coupon_code?: string;
  coupon_discount_percent?: number;
  free_preview: boolean;
  free_preview_lessons: number;
  access_duration_days?: number;
  subscription_eligible: boolean;
  certificate_eligible: boolean;
  visibility: string;
  sales_page_content: Record<string, unknown>;
  marketing_copy: Record<string, unknown>;
  seo_metadata: Record<string, unknown>;
  faq_content: Array<Record<string, unknown>>;
  email_campaign_drafts: Array<Record<string, unknown>>;
  preview_lesson_ids: number[];
  created_at: string;
  updated_at: string;
};

export type SalesPageRequest = {
  project_id: number;
};

export type SalesPageResponse = {
  project_id: number;
  sales_page_content: Record<string, unknown>;
  course_description: string;
  course_benefits: Array<Record<string, unknown>>;
  faq_content: Array<Record<string, unknown>>;
  seo_metadata: Record<string, unknown>;
  marketing_copy: Record<string, unknown>;
  email_campaign_drafts: Array<Record<string, unknown>>;
  ai_content: string;
  created_at: string;
};

export type PublishRequest = {
  project_id: number;
  approved_by_open_id?: string;
  publish_notes?: string;
};

export type PublishResponse = {
  publishing_id: number;
  project_id: number;
  course_slug: string;
  version: string;
  is_published: boolean;
  is_active: boolean;
  published_at?: string;
  approved_by_open_id?: string;
  content_snapshot: Record<string, unknown>;
};

export type NewVersionRequest = {
  project_id: number;
  version: string;
  change_summary: string;
};

export type NewVersionResponse = {
  version_id: number;
  publishing_id: number;
  version: string;
  change_summary: string;
  changed_by_open_id: string;
  changed_at: string;
  is_frozen: boolean;
};

export type PublishingHistoryResponse = {
  publishing_id: number;
  course_slug: string;
  version: string;
  is_active: boolean;
  is_published: boolean;
  published_by_open_id?: string;
  published_at?: string;
  approved_by_open_id?: string;
  approved_at?: string;
  content_snapshot: Record<string, unknown>;
  versions: Array<{
    version: string;
    change_summary?: string;
    changed_by_open_id: string;
    changed_at: string;
    is_frozen: boolean;
  }>;
};

export type AnalyticsRecordRequest = {
  project_id: number;
  course_slug: string;
  course_views?: number;
  enrolments?: number;
  paid_enrolments?: number;
  gross_revenue?: number;
  discounts?: number;
  refunds?: number;
  fees?: number;
  net_revenue?: number;
  completion_rate?: number;
  learner_feedback?: Array<Record<string, unknown>>;
};

export type AnalyticsResponse = {
  analytics_id: number;
  project_id: number;
  course_slug: string;
  course_views: number;
  enrolments: number;
  paid_enrolments: number;
  gross_revenue: number;
  discounts: number;
  refunds: number;
  fees: number;
  net_revenue: number;
  completion_rate: number;
  learner_feedback: Array<Record<string, unknown>>;
  created_at: string;
};

export type ModuleResponse = {
  module_id: number;
  module_number: number;
  title: string;
  description: string;
  learning_outcomes: string[];
  estimated_hours: number;
  position: number;
  is_ai_generated: boolean;
};

export type LessonResponse = {
  lesson_id: number;
  module_id: number;
  lesson_number: number;
  title: string;
  summary: string;
  learning_outcomes: string[];
  duration_minutes: number;
  position: number;
  is_ai_generated: boolean;
  is_editable: boolean;
};

export type LessonContentResponse = {
  content_id: number;
  lesson_id: number;
  content_type: string;
  title?: string;
  body: string;
  examples: unknown[];
  case_studies: unknown[];
  activities: unknown[];
  practical_exercises: unknown[];
  quizzes: unknown[];
  assignments: unknown[];
  projects: unknown[];
  capstone_assessment: Record<string, unknown>;
  certification_criteria: unknown[];
  is_editable: boolean;
  position: number;
  created_at: string;
  updated_at: string;
};

/* ===== Project API Functions ===== */

export async function createCourseProject(
  payload: CourseProjectCreateRequest,
): Promise<CourseProjectResponse> {
  return fetchJson<CourseProjectResponse>(
    `${AI_COURSE_CREATION_BASE}/projects`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function listCourseProjects(): Promise<CourseProjectResponse[]> {
  return fetchJson<CourseProjectResponse[]>(
    `${AI_COURSE_CREATION_BASE}/projects`,
  );
}

export async function getCourseProject(
  projectId: number,
): Promise<CourseProjectResponse> {
  return fetchJson<CourseProjectResponse>(
    `${AI_COURSE_CREATION_BASE}/projects/${projectId}`,
  );
}

export async function updateCourseProjectBrief(
  projectId: number,
  payload: CourseProjectUpdateRequest,
): Promise<Record<string, unknown>> {
  return fetchJson<Record<string, unknown>>(
    `${AI_COURSE_CREATION_BASE}/projects/${projectId}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
  );
}

export async function advanceWorkflowStage(
  projectId: number,
  nextStage: string,
): Promise<Record<string, unknown>> {
  return fetchJson<Record<string, unknown>>(
    `${AI_COURSE_CREATION_BASE}/projects/${projectId}/workflow-stage`,
    {
      method: "POST",
      body: JSON.stringify({ next_stage: nextStage }),
    },
  );
}

/* ===== Course Generation API Functions ===== */

export async function generateCourseStructure(
  payload: CourseStructureRequest,
): Promise<Record<string, unknown>> {
  return fetchJson<Record<string, unknown>>(
    `${AI_COURSE_CREATION_BASE}/generate-structure`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function generateLessonContent(
  payload: LessonContentRequest,
): Promise<LessonContentResponse> {
  return fetchJson<LessonContentResponse>(
    `${AI_COURSE_CREATION_BASE}/generate-lesson-content`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function getCourseModules(
  projectId: number,
): Promise<ModuleResponse[]> {
  return fetchJson<ModuleResponse[]>(
    `${AI_COURSE_CREATION_BASE}/projects/${projectId}/modules`,
  );
}

export async function getModuleLessons(
  moduleId: number,
): Promise<LessonResponse[]> {
  return fetchJson<LessonResponse[]>(
    `${AI_COURSE_CREATION_BASE}/modules/${moduleId}/lessons`,
  );
}

/* ===== Learning Material API Functions ===== */

export async function generateLearningMaterial(
  payload: LearningMaterialRequest,
): Promise<LearningMaterialResponse> {
  return fetchJson<LearningMaterialResponse>(
    `${AI_COURSE_CREATION_BASE}/learning-materials`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function listLearningMaterials(
  projectId: number,
): Promise<LearningMaterialResponse[]> {
  return fetchJson<LearningMaterialResponse[]>(
    `${AI_COURSE_CREATION_BASE}/projects/${projectId}/learning-materials`,
  );
}

/* ===== Quality Review API Functions ===== */

export async function generateQualityReview(
  payload: QualityReviewRequest,
): Promise<QualityReviewResponse> {
  return fetchJson<QualityReviewResponse>(
    `${AI_COURSE_CREATION_BASE}/quality-reviews`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function listQualityReviews(
  projectId: number,
): Promise<QualityReviewResponse[]> {
  return fetchJson<QualityReviewResponse[]>(
    `${AI_COURSE_CREATION_BASE}/projects/${projectId}/quality-reviews`,
  );
}

/* ===== Commercial Settings API Functions ===== */

export async function setCommercialSettings(
  payload: CommercialSettingsRequest,
): Promise<CommercialSettingsResponse> {
  return fetchJson<CommercialSettingsResponse>(
    `${AI_COURSE_CREATION_BASE}/commercial-settings`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function getCommercialSettings(
  projectId: number,
): Promise<CommercialSettingsResponse> {
  return fetchJson<CommercialSettingsResponse>(
    `${AI_COURSE_CREATION_BASE}/projects/${projectId}/commercial-settings`,
  );
}

/* ===== Sales Page API Functions ===== */

export async function generateSalesPage(
  payload: SalesPageRequest,
): Promise<SalesPageResponse> {
  return fetchJson<SalesPageResponse>(
    `${AI_COURSE_CREATION_BASE}/sales-page`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

/* ===== Publishing API Functions ===== */

export async function publishCourse(
  payload: PublishRequest,
): Promise<PublishResponse> {
  return fetchJson<PublishResponse>(
    `${AI_COURSE_CREATION_BASE}/publish`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function createNewVersion(
  payload: NewVersionRequest,
): Promise<NewVersionResponse> {
  return fetchJson<NewVersionResponse>(
    `${AI_COURSE_CREATION_BASE}/versions`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function getPublishingHistory(
  projectId: number,
): Promise<PublishingHistoryResponse[]> {
  return fetchJson<PublishingHistoryResponse[]>(
    `${AI_COURSE_CREATION_BASE}/projects/${projectId}/publishing-history`,
  );
}

/* ===== Analytics API Functions ===== */

export async function recordAnalytics(
  payload: AnalyticsRecordRequest,
): Promise<AnalyticsResponse> {
  return fetchJson<AnalyticsResponse>(
    `${AI_COURSE_CREATION_BASE}/analytics`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function getAnalytics(
  projectId: number,
): Promise<AnalyticsResponse[]> {
  return fetchJson<AnalyticsResponse[]>(
    `${AI_COURSE_CREATION_BASE}/projects/${projectId}/analytics`,
  );
}

/* ===== AI Pathway & Tertiary Course Guidance (Prompt 9) ===== */

const AI_PATHWAY_GUIDANCE_BASE = "/api/v1/ai-tutor/guidance";

export type ProfileCreateRequest = {
  current_level: string;
  transition_type: string;
  academic_performance?: Record<string, unknown>;
  subject_results?: Record<string, unknown>;
  assessment_trends?: Array<Record<string, unknown>>;
  practical_project_performance?: Array<Record<string, unknown>>;
  cbe_competency_evidence?: Array<Record<string, unknown>>;
  psychometric_insights?: Record<string, unknown>;
  learning_interests?: string[];
  career_aspirations?: string[];
  learner_preferences?: Record<string, unknown>;
  senior_school_pathway?: string;
  subjects_studied?: string[];
  academic_grades?: Record<string, unknown>;
  competency_profile?: Record<string, unknown>;
  institution_preferences?: string[];
};

export type ProfileResponse = {
  profile_id: number;
  user_open_id: string;
  institution_id?: number;
  current_level: string;
  transition_type: string;
  academic_performance: Record<string, unknown>;
  subject_results: Record<string, unknown>;
  assessment_trends: Array<Record<string, unknown>>;
  practical_project_performance: Array<Record<string, unknown>>;
  cbe_competency_evidence: Array<Record<string, unknown>>;
  psychometric_insights: Record<string, unknown>;
  learning_interests: string[];
  career_aspirations: string[];
  learner_preferences: Record<string, unknown>;
  senior_school_pathway?: string;
  subjects_studied: string[];
  academic_grades: Record<string, unknown>;
  competency_profile: Record<string, unknown>;
  institution_preferences: string[];
  profile_complete: boolean;
  created_at: string;
  updated_at: string;
};

export type SeniorSchoolPathwayResponse = {
  pathway_id: number;
  pathway_code: string;
  pathway_name: string;
  description?: string;
  focus_areas: string[];
  core_subjects: string[];
  optional_subjects: string[];
  entry_requirements: Record<string, unknown>;
  career_directions: string[];
  is_active: boolean;
};

export type PathwayRecommendationRequest = {
  profile_id: number;
};

export type PathwayRecommendationResponse = {
  recommendation_id: number;
  profile_id: number;
  recommended_pathway?: string;
  alternative_pathways: Array<Record<string, unknown>>;
  suitability_explanations: string[];
  subject_combinations: Array<Record<string, unknown>>;
  preparation_recommendations: string[];
  career_directions: string[];
  evaluation_criteria: Record<string, unknown>;
  confidence_score: number;
  is_single_score_basis: boolean;
  status: string;
  ai_content?: string;
  created_at: string;
};

export type TertiaryInstitutionResponse = {
  institution_id: number;
  institution_code: string;
  institution_name: string;
  institution_type: string;
  country: string;
  county?: string;
  accreditation_body?: string;
  is_accredited: boolean;
  accreditation_number?: string;
  programmes_offered: Array<Record<string, unknown>>;
  contact_info: Record<string, unknown>;
  website_url?: string;
  is_verified: boolean;
  source_url?: string;
};

export type TertiaryProgrammeResponse = {
  programme_id: number;
  programme_code: string;
  institution_id: number;
  programme_name: string;
  qualification_level: string;
  programme_type: string;
  duration: string;
  entry_requirements: Record<string, unknown>;
  cluster_requirements: Record<string, unknown>;
  subject_requirements: Array<Record<string, unknown>>;
  minimum_grades: Record<string, unknown>;
  prerequisites: Array<Record<string, unknown>>;
  career_directions: Array<Record<string, unknown>>;
  tuition_fees: Record<string, unknown>;
  is_accredited: boolean;
  accreditation_body?: string;
  is_verified: boolean;
  source_url?: string;
  admission_cycle: string;
  is_active: boolean;
};

export type ProgrammeEligibilityRequest = {
  profile_id: number;
  programme_id: number;
  admission_cycle: string;
};

export type ProgrammeEligibilityResponse = {
  eligibility_id: number;
  profile_id: number;
  programme_id: number;
  institution_id: number;
  institution_name?: string;
  programme_name: string;
  qualification_level: string;
  eligibility_state: string; // 'eligible', 'potentially_eligible', 'not_currently_eligible', 'insufficient_information'
  academic_eligibility: string;
  subject_requirement_met: boolean;
  cluster_requirement_met: boolean;
  minimum_grade_met: boolean;
  prerequisite_met: boolean;
  psychometric_alignment?: string;
  interest_alignment?: string;
  competency_alignment?: string;
  career_alignment?: string;
  missing_requirements: string[];
  recommendations: string[];
  confidence_score: number;
  admission_cycle: string;
  is_psychometric_substitution: boolean; // always false
  entry_requirements: Record<string, unknown>;
  cluster_requirements: Record<string, unknown>;
  subject_requirements: Array<Record<string, unknown>>;
  minimum_grades: Record<string, unknown>;
  prerequisites: Array<Record<string, unknown>>;
  created_at: string;
};

export type PreparationPlanRequest = {
  profile_id: number;
  transition_type: string;
  target_pathway_or_programme?: string;
};

export type PreparationPlanResponse = {
  plan_id: number;
  profile_id: number;
  transition_type: string;
  target_pathway_or_programme?: string;
  subject_preparation: string[];
  competency_development: string[];
  career_exploration: string[];
  entry_requirement_gaps: string[];
  subject_improvement: string[];
  bridging_opportunities: string[];
  application_preparation: string[];
  funding_scholarship_research: string[];
  alternative_pathways: string[];
  linked_lms_resources: Array<Record<string, unknown>>;
  timeline: Record<string, unknown>;
  status: string;
  created_at: string;
};

export type GuidanceReportRequest = {
  profile_id: number;
  report_type?: string;
};

export type GuidanceReportResponse = {
  report_id: number;
  profile_id: number;
  report_type: string;
  academic_profile: Record<string, unknown>;
  psychometric_insights: Record<string, unknown>;
  competency_profile: Record<string, unknown>;
  interests_and_aspirations: Record<string, unknown>;
  recommended_pathways: Array<Record<string, unknown>>;
  recommendation_explanations: string[];
  eligibility_analysis: Record<string, unknown>;
  alternative_options: Array<Record<string, unknown>>;
  identified_gaps: string[];
  preparation_plan: Record<string, unknown>;
  parent_guardian_guidance: Record<string, unknown>;
  teacher_observations: Record<string, unknown>;
  is_downloadable: boolean;
  file_url?: string;
  file_type?: string;
  status: string;
  generated_at: string;
  ai_content?: string;
};

export type SavedProgrammeRequest = {
  programme_id: number;
  institution_id: number;
  notes?: string;
};

export type SavedProgrammeResponse = {
  saved_programme_id: number;
  programme_id: number;
  institution_id: number;
  saved_at: string;
  notes?: string;
};

export type GuardianAccessRequest = {
  guardian_open_id: string;
  guardian_type: string;
  access_level?: string;
  consent_given?: boolean;
  expires_at?: string;
};

export type GuardianAccessResponse = {
  access_id: number;
  guardian_open_id: string;
  guardian_type: string;
  access_level: string;
  consent_given: boolean;
  can_view_reports: boolean;
  can_view_private_conversations: boolean; // always false
  is_active: boolean;
  granted_at: string;
  expires_at?: string;
};

export type DashboardSummaryResponse = {
  profile?: ProfileResponse;
  recommendations_count: number;
  recommendations: Array<Record<string, unknown>>;
  eligibilities_count: number;
  eligibilities: Array<Record<string, unknown>>;
  eligibility_states: {
    eligible: number;
    potentially_eligible: number;
    not_currently_eligible: number;
    insufficient_information: number;
  };
  plans_count: number;
  reports_count: number;
  saved_programmes_count: number;
  saved_programmes: Array<Record<string, unknown>>;
};

/* ===== Profile API Functions ===== */

export async function createOrUpdateProfile(
  payload: ProfileCreateRequest,
): Promise<ProfileResponse> {
  return fetchJson<ProfileResponse>(
    `${AI_PATHWAY_GUIDANCE_BASE}/profile`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function getPathwayProfile(): Promise<ProfileResponse> {
  return fetchJson<ProfileResponse>(`${AI_PATHWAY_GUIDANCE_BASE}/profile`);
}

/* ===== Senior School Pathways API Functions ===== */

export async function listSeniorSchoolPathways(): Promise<SeniorSchoolPathwayResponse[]> {
  return fetchJson<SeniorSchoolPathwayResponse[]>(
    `${AI_PATHWAY_GUIDANCE_BASE}/senior-school-pathways`,
  );
}

/* ===== Pathway Recommendations API Functions ===== */

export async function generatePathwayRecommendations(
  payload: PathwayRecommendationRequest,
): Promise<PathwayRecommendationResponse> {
  return fetchJson<PathwayRecommendationResponse>(
    `${AI_PATHWAY_GUIDANCE_BASE}/pathway-recommendations`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function listPathwayRecommendations(
  profileId?: number,
): Promise<PathwayRecommendationResponse[]> {
  const params = new URLSearchParams();
  if (profileId) params.append("profile_id", profileId.toString());

  return fetchJson<PathwayRecommendationResponse[]>(
    `${AI_PATHWAY_GUIDANCE_BASE}/pathway-recommendations?${params.toString()}`,
  );
}

/* ===== Tertiary Institutions API Functions ===== */

export async function listTertiaryInstitutions(
  institutionType?: string,
  isVerified?: boolean,
): Promise<TertiaryInstitutionResponse[]> {
  const params = new URLSearchParams();
  if (institutionType) params.append("institution_type", institutionType);
  if (isVerified !== undefined) params.append("is_verified", String(isVerified));

  return fetchJson<TertiaryInstitutionResponse[]>(
    `${AI_PATHWAY_GUIDANCE_BASE}/tertiary-institutions?${params.toString()}`,
  );
}

/* ===== Tertiary Programmes API Functions ===== */

export async function listTertiaryProgrammes({
  institutionId,
  qualificationLevel,
  programmeType,
  admissionCycle,
  isVerified,
}: {
  institutionId?: number;
  qualificationLevel?: string;
  programmeType?: string;
  admissionCycle?: string;
  isVerified?: boolean;
}): Promise<TertiaryProgrammeResponse[]> {
  const params = new URLSearchParams();
  if (institutionId) params.append("institution_id", String(institutionId));
  if (qualificationLevel) params.append("qualification_level", qualificationLevel);
  if (programmeType) params.append("programme_type", programmeType);
  if (admissionCycle) params.append("admission_cycle", admissionCycle);
  if (isVerified !== undefined) params.append("is_verified", String(isVerified));

  return fetchJson<TertiaryProgrammeResponse[]>(
    `${AI_PATHWAY_GUIDANCE_BASE}/tertiary-programmes?${params.toString()}`,
  );
}

/* ===== Programme Eligibility API Functions ===== */

export async function checkProgrammeEligibility(
  payload: ProgrammeEligibilityRequest,
): Promise<ProgrammeEligibilityResponse> {
  return fetchJson<ProgrammeEligibilityResponse>(
    `${AI_PATHWAY_GUIDANCE_BASE}/programme-eligibility`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function listProgrammeEligibilities(
  profileId?: number,
): Promise<ProgrammeEligibilityResponse[]> {
  const params = new URLSearchParams();
  if (profileId) params.append("profile_id", profileId.toString());

  return fetchJson<ProgrammeEligibilityResponse[]>(
    `${AI_PATHWAY_GUIDANCE_BASE}/programme-eligibility?${params.toString()}`,
  );
}

/* ===== Preparation Plans API Functions ===== */

export async function createPreparationPlan(
  payload: PreparationPlanRequest,
): Promise<PreparationPlanResponse> {
  return fetchJson<PreparationPlanResponse>(
    `${AI_PATHWAY_GUIDANCE_BASE}/preparation-plans`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function listPreparationPlans(
  profileId?: number,
): Promise<PreparationPlanResponse[]> {
  const params = new URLSearchParams();
  if (profileId) params.append("profile_id", profileId.toString());

  return fetchJson<PreparationPlanResponse[]>(
    `${AI_PATHWAY_GUIDANCE_BASE}/preparation-plans?${params.toString()}`,
  );
}

/* ===== Guidance Reports API Functions ===== */

export async function generateGuidanceReport(
  payload: GuidanceReportRequest,
): Promise<GuidanceReportResponse> {
  return fetchJson<GuidanceReportResponse>(
    `${AI_PATHWAY_GUIDANCE_BASE}/guidance-reports`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function listGuidanceReports(
  profileId?: number,
): Promise<GuidanceReportResponse[]> {
  const params = new URLSearchParams();
  if (profileId) params.append("profile_id", profileId.toString());

  return fetchJson<GuidanceReportResponse[]>(
    `${AI_PATHWAY_GUIDANCE_BASE}/guidance-reports?${params.toString()}`,
  );
}

/* ===== Saved Programmes API Functions ===== */

export async function saveProgramme(
  payload: SavedProgrammeRequest,
): Promise<SavedProgrammeResponse> {
  return fetchJson<SavedProgrammeResponse>(
    `${AI_PATHWAY_GUIDANCE_BASE}/saved-programmes`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function listSavedProgrammes(): Promise<SavedProgrammeResponse[]> {
  return fetchJson<SavedProgrammeResponse[]>(
    `${AI_PATHWAY_GUIDANCE_BASE}/saved-programmes`,
  );
}

/* ===== Guardian Access API Functions ===== */

export async function grantGuardianAccess(
  payload: GuardianAccessRequest,
): Promise<GuardianAccessResponse> {
  return fetchJson<GuardianAccessResponse>(
    `${AI_PATHWAY_GUIDANCE_BASE}/guardian-access`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function listGuardianAccess(): Promise<GuardianAccessResponse[]> {
  return fetchJson<GuardianAccessResponse[]>(
    `${AI_PATHWAY_GUIDANCE_BASE}/guardian-access`,
  );
}

/* ===== Dashboard Summary API Functions ===== */

export async function getPathwayDashboardSummary(): Promise<DashboardSummaryResponse> {
  return fetchJson<DashboardSummaryResponse>(
    `${AI_PATHWAY_GUIDANCE_BASE}/dashboard-summary`,
  );
}

/* ===== Teacher Workspace & Institutional Management (Prompt 10) ===== */

const AI_TEACHER_WORKSPACE_BASE = "/api/v1/ai-tutor/teacher";
const AI_INSTITUTION_BASE = "/api/v1/ai-tutor/institution";
const AI_ANALYTICS_BASE = "/api/v1/ai-tutor/analytics";

export type ClassCreateRequest = {
  institution_id: number;
  class_code: string;
  class_name: string;
  education_level: string;
  academic_year: string;
  term_or_semester: string;
  campus_id?: number;
  department_id?: number;
  programme_id?: number;
  class_teacher_open_id?: string;
  max_learners?: number;
};

export type ClassEnrolmentRequest = {
  class_id: number;
  user_open_id: string;
  cohort_id?: number;
};

export type TeacherAssignmentRequest = {
  institution_id: number;
  teacher_open_id: string;
  class_id?: number;
  subject_id?: number;
  assignment_type?: string;
  academic_year: string;
  term_or_semester: string;
};

export type SubjectCreateRequest = {
  institution_id: number;
  subject_code: string;
  subject_name: string;
  subject_category?: string;
  education_level?: string;
  is_compulsory?: boolean;
};

export type AssignmentCreateRequest = {
  institution_id: number;
  class_id: number;
  title: string;
  assignment_type: string;
  teacher_open_id?: string;
  subject_id?: number;
  description?: string;
  total_points?: number;
  passing_score?: number;
  due_date?: string;
  instructions?: string;
  rubric_id?: number;
};

export type GradeSubmissionRequest = {
  submission_id: number;
  score: number;
  feedback?: string;
  graded_by_open_id?: string;
};

export type InstitutionUserRequest = {
  institution_id: number;
  user_open_id: string;
  role: string;
  campus_id?: number;
  department_id?: number;
  is_primary?: boolean;
};

export type InstitutionCreateRequest = {
  institution_code: string;
  institution_name: string;
  institution_type: string;
  country?: string;
  county?: string;
  domain?: string;
  accreditation_body?: string;
  accreditation_number?: string;
  contact_email?: string;
  contact_phone?: string;
  address?: string;
  website_url?: string;
  subscription_tier?: string;
};

export type CampusCreateRequest = {
  institution_id: number;
  campus_code: string;
  campus_name: string;
  address?: string;
  contact_email?: string;
  contact_phone?: string;
};

export type DepartmentCreateRequest = {
  institution_id: number;
  department_code: string;
  department_name: string;
  campus_id?: number;
  head_of_department_open_id?: string;
  description?: string;
};

export type FacultyCreateRequest = {
  institution_id: number;
  faculty_code: string;
  faculty_name: string;
  dean_open_id?: string;
  description?: string;
};

export type SchoolCreateRequest = {
  institution_id: number;
  school_code: string;
  school_name: string;
  campus_id?: number;
  principal_open_id?: string;
  description?: string;
};

export type ProgrammeCreateRequest = {
  institution_id: number;
  programme_code: string;
  programme_name: string;
  faculty_id?: number;
  department_id?: number;
  qualification_level?: string;
  duration_months?: number;
  total_credits?: number;
  entry_requirements?: Record<string, unknown>;
  description?: string;
};

/* ===== Teacher Dashboard ===== */

export async function getTeacherDashboard(): Promise<Record<string, unknown>> {
  return fetchJson<Record<string, unknown>>(
    `${AI_TEACHER_WORKSPACE_BASE}/dashboard`,
  );
}

/* ===== Class Management ===== */

export async function createClass(
  payload: ClassCreateRequest,
): Promise<Record<string, unknown>> {
  return fetchJson<Record<string, unknown>>(
    `${AI_TEACHER_WORKSPACE_BASE}/classes`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function listClasses(
  institutionId: number,
): Promise<Array<Record<string, unknown>>> {
  return fetchJson<Array<Record<string, unknown>>>(
    `${AI_TEACHER_WORKSPACE_BASE}/classes?institution_id=${institutionId}`,
  );
}

export async function enrolLearner(
  payload: ClassEnrolmentRequest,
): Promise<Record<string, unknown>> {
  return fetchJson<Record<string, unknown>>(
    `${AI_TEACHER_WORKSPACE_BASE}/classes/${payload.class_id}/enrol`,
    {
      method: "POST",
      body: JSON.stringify({
        user_open_id: payload.user_open_id,
        cohort_id: payload.cohort_id,
      }),
    },
  );
}

export async function listClassLearners(
  classId: number,
): Promise<Array<Record<string, unknown>>> {
  return fetchJson<Array<Record<string, unknown>>>(
    `${AI_TEACHER_WORKSPACE_BASE}/classes/${classId}/learners`,
  );
}

/* ===== Teacher Assignments ===== */

export async function assignTeacher(
  payload: TeacherAssignmentRequest,
): Promise<Record<string, unknown>> {
  return fetchJson<Record<string, unknown>>(
    `${AI_TEACHER_WORKSPACE_BASE}/teacher-assignments`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function listTeacherAssignments(
  institutionId: number,
  teacherOpenId?: string,
): Promise<Array<Record<string, unknown>>> {
  const params = new URLSearchParams();
  params.append("institution_id", institutionId.toString());
  if (teacherOpenId) params.append("teacher_open_id", teacherOpenId);

  return fetchJson<Array<Record<string, unknown>>>(
    `${AI_TEACHER_WORKSPACE_BASE}/teacher-assignments?${params.toString()}`,
  );
}

/* ===== Subjects ===== */

export async function createSubject(
  payload: SubjectCreateRequest,
): Promise<Record<string, unknown>> {
  return fetchJson<Record<string, unknown>>(
    `${AI_TEACHER_WORKSPACE_BASE}/subjects`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function listSubjects(
  institutionId: number,
): Promise<Array<Record<string, unknown>>> {
  return fetchJson<Array<Record<string, unknown>>>(
    `${AI_TEACHER_WORKSPACE_BASE}/subjects?institution_id=${institutionId}`,
  );
}

/* ===== Assignments ===== */

export async function createAssignment(
  payload: AssignmentCreateRequest,
): Promise<Record<string, unknown>> {
  return fetchJson<Record<string, unknown>>(
    `${AI_TEACHER_WORKSPACE_BASE}/assignments`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function listAssignments(
  classId?: number,
  teacherOpenId?: string,
): Promise<Array<Record<string, unknown>>> {
  const params = new URLSearchParams();
  if (classId) params.append("class_id", classId.toString());
  if (teacherOpenId) params.append("teacher_open_id", teacherOpenId);

  return fetchJson<Array<Record<string, unknown>>>(
    `${AI_TEACHER_WORKSPACE_BASE}/assignments?${params.toString()}`,
  );
}

export async function getAssignmentSubmissions(
  assignmentId: number,
): Promise<Array<Record<string, unknown>>> {
  return fetchJson<Array<Record<string, unknown>>>(
    `${AI_TEACHER_WORKSPACE_BASE}/assignments/${assignmentId}/submissions`,
  );
}

export async function gradeSubmission(
  payload: GradeSubmissionRequest,
): Promise<Record<string, unknown>> {
  return fetchJson<Record<string, unknown>>(
    `${AI_TEACHER_WORKSPACE_BASE}/submissions/${payload.submission_id}/grade`,
    {
      method: "POST",
      body: JSON.stringify({
        score: payload.score,
        feedback: payload.feedback,
        graded_by_open_id: payload.graded_by_open_id,
      }),
    },
  );
}

/* ===== Learner Progress ===== */

export async function getLearnerProgress(
  classId?: number,
  userOpenId?: string,
): Promise<Array<Record<string, unknown>>> {
  const params = new URLSearchParams();
  if (classId) params.append("class_id", classId.toString());
  if (userOpenId) params.append("user_open_id", userOpenId);

  return fetchJson<Array<Record<string, unknown>>>(
    `${AI_TEACHER_WORKSPACE_BASE}/learner-progress?${params.toString()}`,
  );
}

/* ===== Rubrics ===== */

export async function listRubrics(
  institutionId?: number,
): Promise<Array<Record<string, unknown>>> {
  const params = new URLSearchParams();
  if (institutionId) params.append("institution_id", institutionId.toString());

  return fetchJson<Array<Record<string, unknown>>>(
    `${AI_TEACHER_WORKSPACE_BASE}/rubrics?${params.toString()}`,
  );
}

/* ===== Remediation Recommendations ===== */

export async function getTeacherRemediationRecommendations(
  competencyId: string,
): Promise<Array<Record<string, unknown>>> {
  return fetchJson<Array<Record<string, unknown>>>(
    `${AI_TEACHER_WORKSPACE_BASE}/remediation-recommendations?competency_id=${competencyId}`,
  );
}

/* ===== Institution Users (Multi-tenancy) ===== */

export async function addInstitutionUser(
  payload: InstitutionUserRequest,
): Promise<Record<string, unknown>> {
  return fetchJson<Record<string, unknown>>(
    `${AI_TEACHER_WORKSPACE_BASE}/institution-users`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function listInstitutionUsers(
  institutionId: number,
): Promise<Array<Record<string, unknown>>> {
  return fetchJson<Array<Record<string, unknown>>>(
    `${AI_TEACHER_WORKSPACE_BASE}/institution-users?institution_id=${institutionId}`,
  );
}

/* ===== Scheme of Work ===== */

export async function getTeacherSchemeOfWork(
  classId: number,
): Promise<Array<Record<string, unknown>>> {
  return fetchJson<Array<Record<string, unknown>>>(
    `${AI_TEACHER_WORKSPACE_BASE}/scheme-of-work?class_id=${classId}`,
  );
}

/* ===== Institution Management ===== */

export async function createInstitution(
  payload: InstitutionCreateRequest,
): Promise<Record<string, unknown>> {
  return fetchJson<Record<string, unknown>>(
    `${AI_INSTITUTION_BASE}/institutions`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function listInstitutions(): Promise<Array<Record<string, unknown>>> {
  return fetchJson<Array<Record<string, unknown>>>(
    `${AI_INSTITUTION_BASE}/institutions`,
  );
}

export async function getInstitution(
  institutionId: number,
): Promise<Record<string, unknown>> {
  return fetchJson<Record<string, unknown>>(
    `${AI_INSTITUTION_BASE}/institutions/${institutionId}`,
  );
}

export async function createCampus(
  payload: CampusCreateRequest,
): Promise<Record<string, unknown>> {
  return fetchJson<Record<string, unknown>>(
    `${AI_INSTITUTION_BASE}/campuses`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function listCampuses(
  institutionId: number,
): Promise<Array<Record<string, unknown>>> {
  return fetchJson<Array<Record<string, unknown>>>(
    `${AI_INSTITUTION_BASE}/campuses?institution_id=${institutionId}`,
  );
}

export async function createDepartment(
  payload: DepartmentCreateRequest,
): Promise<Record<string, unknown>> {
  return fetchJson<Record<string, unknown>>(
    `${AI_INSTITUTION_BASE}/departments`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function listDepartments(
  institutionId: number,
): Promise<Array<Record<string, unknown>>> {
  return fetchJson<Array<Record<string, unknown>>>(
    `${AI_INSTITUTION_BASE}/departments?institution_id=${institutionId}`,
  );
}

export async function createFaculty(
  payload: FacultyCreateRequest,
): Promise<Record<string, unknown>> {
  return fetchJson<Record<string, unknown>>(
    `${AI_INSTITUTION_BASE}/faculties`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function listFaculties(
  institutionId: number,
): Promise<Array<Record<string, unknown>>> {
  return fetchJson<Array<Record<string, unknown>>>(
    `${AI_INSTITUTION_BASE}/faculties?institution_id=${institutionId}`,
  );
}

export async function createSchool(
  payload: SchoolCreateRequest,
): Promise<Record<string, unknown>> {
  return fetchJson<Record<string, unknown>>(
    `${AI_INSTITUTION_BASE}/schools`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function listSchools(
  institutionId: number,
): Promise<Array<Record<string, unknown>>> {
  return fetchJson<Array<Record<string, unknown>>>(
    `${AI_INSTITUTION_BASE}/schools?institution_id=${institutionId}`,
  );
}

export async function createProgramme(
  payload: ProgrammeCreateRequest,
): Promise<Record<string, unknown>> {
  return fetchJson<Record<string, unknown>>(
    `${AI_INSTITUTION_BASE}/programmes`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function listProgrammes(
  institutionId: number,
): Promise<Array<Record<string, unknown>>> {
  return fetchJson<Array<Record<string, unknown>>>(
    `${AI_INSTITUTION_BASE}/programmes?institution_id=${institutionId}`,
  );
}

/* ===== Institutional Analytics ===== */

export async function getInstitutionalAnalytics(
  institutionId: number,
): Promise<Record<string, unknown>> {
  return fetchJson<Record<string, unknown>>(
    `${AI_ANALYTICS_BASE}/institutions/${institutionId}/analytics`,
  );
}