"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Loader2 } from "lucide-react";
import {
  createCourseProject,
  generateCourseStructure,
  generateLessonContent,
  generateQualityReview,
  listCourseProjects,
  setCommercialSettings,
  type CourseProjectResponse,
  type CourseProjectCreateRequest,
  type LessonContentResponse,
  type QualityReviewResponse,
} from "@/lib/ai";
import DashboardLayout from "@/components/DashboardLayout";

const WORKFLOW_STAGES = [
  { key: "brief", label: "Course Brief", description: "Define course subject, audience, and objectives" },
  { key: "structure", label: "Structure", description: "Generate AI-powered course structure and modules" },
  { key: "lessons", label: "Lessons", description: "Generate detailed lesson content" },
  { key: "quality_review", label: "Quality Review", description: "Evaluate course quality and compliance" },
  { key: "human_editing", label: "Human Editing", description: "Review and edit AI-generated content" },
  { key: "approval", label: "Approval", description: "Obtain human approval for publishing" },
  { key: "commercial_packaging", label: "Commercialization", description: "Configure pricing, coupons, and sales page" },
  { key: "published", label: "Published", description: "Course published to LMS catalogue" },
];

const STAGE_INDEX: Record<string, number> = {
  brief: 0,
  structure: 1,
  lessons: 2,
  quality_review: 3,
  human_editing: 4,
  approval: 5,
  commercial_packaging: 6,
  published: 7,
};

export function CourseCreationWizard() {
  const [projects, setProjects] = useState<CourseProjectResponse[]>([]);
  const [selectedProject, setSelectedProject] = useState<CourseProjectResponse | null>(null);
  const [activeStep, setActiveStep] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const result = await listCourseProjects();
      setProjects(result);
    } catch (err) {
      console.error("Failed to load projects:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const createProject = async (payload: CourseProjectCreateRequest) => {
    setCreating(true);
    try {
      const result = await createCourseProject(payload);
      const newProject: CourseProjectResponse = {
        project_id: result.project_id,
        course_title: result.course_title,
        subject: result.subject,
        target_audience: result.target_audience,
        education_level: result.education_level,
        duration_weeks: result.duration_weeks,
        num_modules: result.num_modules,
        lessons_per_module: result.lessons_per_module,
        delivery_format: result.delivery_format,
        curriculum_framework: result.curriculum_framework,
        workflow_stage: result.workflow_stage,
        status: result.status,
        is_commercial: result.is_commercial,
        course_slug: result.course_slug,
        created_at: result.created_at,
        updated_at: result.updated_at,
      };
      setProjects([newProject, ...projects]);
      setSelectedProject(newProject);
      setActiveStep(STAGE_INDEX[newProject.workflow_stage] || 0);
    } catch (err) {
      console.error("Failed to create project:", err);
      throw err;
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <DashboardLayout title="AI Course Creation Studio">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              Course Creation & Commercialization Studio
            </h1>
            <p className="text-[var(--muted-foreground)]">
              Create, generate, review, and publish commercially viable courses
              through the existing LMS.
            </p>
          </div>
          <Button
            variant="brand"
            onClick={() => {
              setSelectedProject(null);
              setActiveStep(0);
            }}
            disabled={creating}
          >
            {creating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-1" />
                Creating...
              </>
            ) : (
              "New Course"
            )}
          </Button>
        </div>

        <Separator />

        {/* Existing Projects */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Your Course Projects</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {projects.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-[var(--muted-foreground)]">
                <p>No course projects yet. Create your first course.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {projects.map((project) => (
                  <div
                    key={project.project_id}
                    onClick={() => {
                      setSelectedProject(project);
                      setActiveStep(STAGE_INDEX[project.workflow_stage] || 0);
                    }}
                    className="flex items-center justify-between p-3 rounded-lg border border-[var(--border)]/50 hover:bg-[var(--muted)]/20 cursor-pointer transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[var(--foreground)]">
                        {project.course_title}
                      </p>
                      <p className="text-[10px] text-[var(--muted-foreground)]">
                        {project.subject} • {project.education_level} • {project.curriculum_framework || "Professional"}
                      </p>
                      <div className="flex items-center gap-1 mt-1">
                        <Badge variant="secondary" className="text-[10px]">
                          {project.workflow_stage.replace(/_/g, " ").toUpperCase()}
                        </Badge>
                        <Badge variant="outline" className="text-[10px]">
                          {project.status}
                        </Badge>
                      </div>
                    </div>
                    <span className="text-[10px] text-[var(--muted-foreground)]">
                      {project.created_at.slice(0, 10)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Creation Form */}
        {!selectedProject && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Create New Course</CardTitle>
              <CardDescription className="text-[10px]">
                Start by defining your course brief. AI will help generate the rest.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              <CreateBriefForm onCreate={createProject} />
            </CardContent>
          </Card>
        )}

        {/* Wizard Steps */}
        {selectedProject && (
          <>
            <div className="flex items-center gap-2 mb-4">
              {WORKFLOW_STAGES.map((stage, idx) => (
                <div
                  key={stage.key}
                  className="flex items-center gap-2"
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-all ${
                      activeStep > idx
                        ? "bg-[var(--success)] text-white"
                        : activeStep === idx
                        ? "bg-[var(--brand)] text-white"
                        : "bg-[var(--muted)] text-[var(--muted-foreground)]"
                    }`}
                  >
                    {idx + 1}
                  </div>
                  {idx < WORKFLOW_STAGES.length - 1 && (
                    <div
                      className={`h-1 mx-1 ${
                        activeStep > idx ? "bg-[var(--success)]" : "bg-[var(--border)]"
                      }`}
                    />
                  )}
                  <span
                    className={`text-[10px] font-medium ${
                      activeStep >= idx
                        ? "text-[var(--foreground)]"
                        : "text-[var(--muted-foreground)]"
                    }`}
                  >
                    {stage.label}
                  </span>
                </div>
              ))}
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-semibold">
                  {WORKFLOW_STAGES[activeStep].label}
                </CardTitle>
                <CardDescription className="text-[10px]">
                  {WORKFLOW_STAGES[activeStep].description}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <WizardStepContent
                  stage={WORKFLOW_STAGES[activeStep].key}
                  project={selectedProject}
                  onStageChange={(nextStage) => {
                    setActiveStep(STAGE_INDEX[nextStage]);
                  }}
                />
              </CardContent>
            </Card>

            <div className="flex items-center justify-between pt-4">
              {activeStep > 0 && (
                <Button
                  variant="outline"
                  onClick={() => setActiveStep(activeStep - 1)}
                >
                  Previous
                </Button>
              )}
              {activeStep < WORKFLOW_STAGES.length - 1 && (
                <Button variant="brand" onClick={() => setActiveStep(activeStep + 1)}>
                  Next
                </Button>
              )}
              {activeStep === WORKFLOW_STAGES.length - 1 && (
                <Button variant="brand" onClick={() => setActiveStep(0)}>
                  Done
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

interface CreateBriefFormProps {
  onCreate: (payload: CourseProjectCreateRequest) => void;
}

function CreateBriefForm({ onCreate }: CreateBriefFormProps) {
  const [courseTitle, setCourseTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [subject, setSubject] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [educationLevel, setEducationLevel] = useState("");
  const [country, setCountry] = useState("");
  const [curriculumFramework, setCurriculumFramework] = useState<string | null>(null);
  const [durationWeeks, setDurationWeeks] = useState(8);
  const [numModules, setNumModules] = useState(1);
  const [lessonsPerModule, setLessonsPerModule] = useState(1);
  const [deliveryFormat, setDeliveryFormat] = useState("online");
  const [learningObjectives, setLearningObjectives] = useState<string[]>([]);
  const [expectedOutcomes, setExpectedOutcomes] = useState<string[]>([]);
  const [prerequisites, setPrerequisites] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);

  const frameworks = [
    { value: null, label: "Professional / Industry (not officially aligned)" },
    { value: "CBE", label: "CBE (Competency-Based Education)" },
    { value: "CBET", label: "CBET (TVET)" },
    { value: "UNIVERSITY", label: "University Higher Education" },
  ];

  const educationLevels = [
    "PP1", "PP2", "G1", "G2", "G3", "G4", "G5", "G6", "G7", "G8", "G9", "G10", "G11", "G12",
    "Level 1", "Level 2", "Level 3", "Level 4", "Level 5", "Level 6",
    "Certificate", "Diploma", "Bachelor", "Masters", "PhD",
    "Professional",
  ];

  const addItem = (arr: string[], setArr: (v: string[]) => void, input: string, setInput: (v: string) => void) => {
    if (!input.trim()) return;
    setArr([...arr, input.trim()]);
    setInput("");
  };

  const removeItem = (arr: string[], setArr: (v: string[]) => void, index: number) => {
    setArr(arr.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle.trim() || !subject.trim() || !targetAudience.trim() || !educationLevel.trim()) {
      return;
    }
    setCreating(true);
    try {
      onCreate({
        course_title: courseTitle,
        subtitle: subtitle || undefined,
        description: description || undefined,
        subject,
        target_audience: targetAudience,
        education_level: educationLevel,
        country: country || undefined,
        curriculum_framework: curriculumFramework || undefined,
        learning_objectives: learningObjectives,
        expected_outcomes: expectedOutcomes,
        duration_weeks: durationWeeks,
        num_modules: numModules,
        lessons_per_module: lessonsPerModule,
        delivery_format: deliveryFormat,
        assessment_requirements: [],
        certificate_requirements: [],
        prerequisites,
      });
    } finally {
      setCreating(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-xs text-[var(--muted-foreground)]">Course Title *</label>
          <input
            className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
            placeholder="e.g., Introduction to Data Science"
            value={courseTitle}
            onChange={(e) => setCourseTitle(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs text-[var(--muted-foreground)]">Subtitle</label>
          <input
            className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
            placeholder="A catchy subtitle"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-xs text-[var(--muted-foreground)]">Description</label>
        <textarea
          className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
          rows={3}
          placeholder="Describe your course..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-1">
          <label className="text-xs text-[var(--muted-foreground)]">Subject *</label>
          <input
            className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
            placeholder="e.g., Data Science"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs text-[var(--muted-foreground)]">Target Audience *</label>
          <input
            className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
            placeholder="e.g., Secondary school students"
            value={targetAudience}
            onChange={(e) => setTargetAudience(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs text-[var(--muted-foreground)]">Education Level *</label>
          <select
            className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
            value={educationLevel}
            onChange={(e) => setEducationLevel(e.target.value)}
          >
            {educationLevels.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-1">
          <label className="text-xs text-[var(--muted-foreground)]">Country</label>
          <input
            className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
            placeholder="e.g., Kenya"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs text-[var(--muted-foreground)]">Curriculum Framework</label>
          <select
            className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
            value={curriculumFramework || ""}
            onChange={(e) => setCurriculumFramework(e.target.value || null)}
          >
            {frameworks.map((f) => (
              <option key={f.value} value={f.value || ""}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs text-[var(--muted-foreground)]">Duration (weeks)</label>
          <input
            type="number"
            className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
            value={durationWeeks}
            onChange={(e) => setDurationWeeks(parseInt(e.target.value) || 8)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-xs text-[var(--muted-foreground)]">Number of Modules</label>
          <input
            type="number"
            className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
            value={numModules}
            onChange={(e) => setNumModules(parseInt(e.target.value) || 1)}
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs text-[var(--muted-foreground)]">Lessons per Module</label>
          <input
            type="number"
            className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
            value={lessonsPerModule}
            onChange={(e) => setLessonsPerModule(parseInt(e.target.value) || 1)}
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-xs text-[var(--muted-foreground)]">Delivery Format</label>
        <select
          className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
          value={deliveryFormat}
          onChange={(e) => setDeliveryFormat(e.target.value)}
        >
          <option value="online">Online</option>
          <option value="blended">Blended</option>
          <option value="in-person">In-Person</option>
        </select>
      </div>

      <div className="space-y-2">
        <ListEditor
          label="Learning Objectives"
          items={learningObjectives}
          setItems={setLearningObjectives}
          placeholder="e.g., Understand core concepts"
        />
        <ListEditor
          label="Expected Outcomes"
          items={expectedOutcomes}
          setItems={setExpectedOutcomes}
          placeholder="e.g., Build a complete project"
        />
        <ListEditor
          label="Prerequisites"
          items={prerequisites}
          setItems={setPrerequisites}
          placeholder="e.g., Basic computer skills"
        />
      </div>

      <Button
        type="submit"
        variant="brand"
        disabled={creating || !courseTitle.trim()}
        className="w-full"
      >
        {creating ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin mr-1" />
            Creating Project...
          </>
        ) : (
          "Create Course Project"
        )}
      </Button>
    </form>
  );
}

interface ListEditorProps {
  label: string;
  items: string[];
  setItems: (v: string[]) => void;
  placeholder: string;
}

function ListEditor({ label, items, setItems, placeholder }: ListEditorProps) {
  const [input, setInput] = useState("");

  const addItem = () => {
    if (!input.trim()) return;
    setItems([...items, input.trim()]);
    setInput("");
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-1">
      <label className="text-xs text-[var(--muted-foreground)]">{label}</label>
      <div className="flex gap-2">
        <input
          className="flex-1 px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
          placeholder={placeholder}
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button
          onClick={addItem}
          className="px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm hover:bg-[var(--muted)]/50"
        >
          Add
        </button>
      </div>
      <div className="flex flex-wrap gap-1">
        {items.map((item: string, idx: number) => (
          <span
            key={idx}
            className="px-2 py-1 rounded bg-[var(--muted)]/20 text-[10px] text-[var(--muted-foreground)] flex items-center gap-1"
          >
            {item}
            <button
              onClick={() => removeItem(idx)}
              className="ml-1 hover:text-[var(--foreground)]"
            >
              ×
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}

interface WizardStepContentProps {
  stage: string;
  project: CourseProjectResponse;
  onStageChange: (nextStage: string) => void;
}

function WizardStepContent({ stage, project, onStageChange }: WizardStepContentProps) {
  switch (stage) {
    case "brief":
      return <BriefStep project={project} />;
    case "structure":
      return <StructureStep project={project} onStageChange={onStageChange} />;
    case "lessons":
      return <LessonStep project={project} onStageChange={onStageChange} />;
    case "quality_review":
      return <QualityReviewStep project={project} onStageChange={onStageChange} />;
    case "human_editing":
      return <HumanEditingStep project={project} />;
    case "approval":
      return <ApprovalStep project={project} onStageChange={onStageChange} />;
    case "commercial_packaging":
      return <CommercialStep project={project} onStageChange={onStageChange} />;
    case "published":
      return <PublishedStep project={project} />;
    default:
      return <div>Unknown stage</div>;
  }
}

function BriefStep({ project }: { project: CourseProjectResponse }) {
  return (
    <div className="space-y-4">
      <p className="text-[var(--muted-foreground)]">
        Course brief has been created. You can edit details or proceed to generate
        the course structure with AI.
      </p>
      <div className="space-y-2">
        <div className="flex items-start gap-3 p-3 rounded-lg border border-[var(--border)]/50">
          <span className="text-[10px] font-medium text-[var(--foreground)]">{project.course_title}</span>
          <span className="text-[10px] text-[var(--muted-foreground)] ml-auto">{project.subject}</span>
        </div>
        <div className="flex items-start gap-3 p-3 rounded-lg border border-[var(--border)]/50">
          <span className="text-[10px] font-medium text-[var(--foreground)]">Target Audience</span>
          <span className="text-[10px] text-[var(--muted-foreground)] ml-auto">{project.target_audience}</span>
        </div>
        <div className="flex items-start gap-3 p-3 rounded-lg border border-[var(--border)]/50">
          <span className="text-[10px] font-medium text-[var(--foreground)]">Education Level</span>
          <span className="text-[10px] text-[var(--muted-foreground)] ml-auto">{project.education_level}</span>
        </div>
      </div>
    </div>
  );
}

function StructureStep({
  project,
  onStageChange,
}: { project: CourseProjectResponse; onStageChange: (nextStage: string) => void }) {
  const [generating, setGenerating] = useState(false);
  const [structure, setStructure] = useState<Record<string, unknown> | null>(null);
  const [modules, setModules] = useState<Array<{ module_id: number; title: string }>>([]);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const result = await generateCourseStructure({ project_id: project.project_id });
      setStructure(result);
      setModules((result.modules as Array<{ module_id: number; title: string }>) || []);
      onStageChange("lessons");
    } catch (err) {
      console.error("Failed to generate structure:", err);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-4">
      {structure ? (
        <div className="space-y-4">
          <div className="p-3 rounded-lg border border-[var(--border)]/50 bg-[var(--muted)]/20">
            <p className="text-[10px] text-[var(--muted-foreground)] mb-2">AI-Generated Structure</p>
            <pre className="text-[9px] overflow-x-auto font-mono text-[var(--muted-foreground)]">
              {JSON.stringify(structure, null, 2).slice(0, 500)}
            </pre>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-medium text-[var(--foreground)]">Modules ({modules.length})</p>
            {modules.map((m) => (
              <div key={m.module_id} className="flex items-center justify-between p-2 rounded border border-[var(--border)]/50">
                <span className="text-sm text-[var(--foreground)]">{m.title}</span>
                <Badge variant="secondary" className="text-[10px]">AI Generated</Badge>
              </div>
            ))}
          </div>
          <Button variant="brand" onClick={() => onStageChange("lessons")}>
            Proceed to Lessons
          </Button>
        </div>
      ) : (
        <Button variant="brand" onClick={handleGenerate} disabled={generating}>
          {generating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-1" />
              Generating Structure...
            </>
          ) : (
            "Generate Course Structure with AI"
          )}
        </Button>
      )}
    </div>
  );
}

function LessonStep({
  project,
  onStageChange,
}: { project: CourseProjectResponse; onStageChange: (nextStage: string) => void }) {
  const [generating, setGenerating] = useState(false);
  const [content, setContent] = useState<LessonContentResponse | null>(null);

  const handleGenerate = async (lessonId: number) => {
    setGenerating(true);
    try {
      const result = await generateLessonContent({ project_id: project.project_id, lesson_id: lessonId });
      setContent(result);
    } catch (err) {
      console.error("Failed to generate lesson content:", err);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-[var(--muted-foreground)]">
        Generate detailed content for each lesson. AI will create examples, case studies,
        activities, quizzes, assignments, and more.
      </p>
      <Button variant="outline" onClick={() => onStageChange("quality_review")} disabled={!content}>
        Proceed to Quality Review
      </Button>
      {content && (
        <div className="p-3 rounded-lg border border-[var(--border)]/50 bg-[var(--muted)]/20">
          <p className="text-[10px] text-[var(--muted-foreground)] mb-2">Generated Content</p>
          <p className="text-xs text-[var(--foreground)]">{content.body.slice(0, 200)}...</p>
        </div>
      )}
    </div>
  );
}

function QualityReviewStep({
  project,
  onStageChange,
}: { project: CourseProjectResponse; onStageChange: (nextStage: string) => void }) {
  const [generating, setGenerating] = useState(false);
  const [review, setReview] = useState<QualityReviewResponse | null>(null);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const result = await generateQualityReview({ project_id: project.project_id });
      setReview(result);
    } catch (err) {
      console.error("Failed to generate quality review:", err);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-4">
      {review ? (
        <div className="space-y-4">
          <div className="flex items-center gap-4 mb-4">
            <div className="text-2xl font-bold">
              {review.overall_score}/100
            </div>
            <div className="flex-1">
              <p className="text-xs text-[var(--muted-foreground)]">Overall Quality Score</p>
              <div className="w-full bg-[var(--border)]/50 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full bg-[var(--brand)] width-[${review.overall_score}%]`}
                />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 rounded-lg border border-[var(--border)]/50">
              <p className="text-[10px] font-medium text-[var(--muted-foreground)]">Strengths</p>
              <ul className="text-xs text-[var(--foreground)] space-y-1">
                {review.strengths.map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            </div>
            <div className="p-3 rounded-lg border border-[var(--border)]/50">
              <p className="text-[10px] font-medium text-[var(--muted-foreground)]">Weaknesses</p>
              <ul className="text-xs text-[var(--foreground)] space-y-1">
                {review.weaknesses.map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="p-3 rounded-lg border border-[var(--border)]/50">
            <p className="text-[10px] font-medium text-[var(--muted-foreground)]">Recommendations</p>
            <ul className="text-xs text-[var(--foreground)] space-y-1">
              {review.recommendations.map((r, i) => (
                <li key={i}>• {r}</li>
              ))}
            </ul>
          </div>
          <Button variant="brand" onClick={() => onStageChange("human_editing")}>
            Proceed to Human Editing
          </Button>
        </div>
      ) : (
        <Button variant="brand" onClick={handleGenerate} disabled={generating}>
          {generating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-1" />
              Generating Review...
            </>
          ) : (
            "Generate AI Quality Review"
          )}
        </Button>
      )}
    </div>
  );
}

function HumanEditingStep({ project }: { project: CourseProjectResponse }) {
  return (
    <div className="space-y-4">
      <p className="text-[var(--muted-foreground)]">
        Review and edit AI-generated content before approval. All content remains
        editable until published.
      </p>
      <div className="p-3 rounded-lg border border-[var(--border)]/50 bg-[var(--muted)]/20">
        <p className="text-xs text-[var(--muted-foreground)]">Content editing interface will appear here.</p>
      </div>
    </div>
  );
}

function ApprovalStep({
  project,
  onStageChange,
}: { project: CourseProjectResponse; onStageChange: (nextStage: string) => void }) {
  return (
    <div className="space-y-4">
      <p className="text-[var(--muted-foreground)]">
        Obtain human approval before proceeding to commercialization. Approved
        courses can be published to the LMS catalogue.
      </p>
      <Button variant="brand" onClick={() => onStageChange("commercial_packaging")}>
        Mark as Approved
      </Button>
    </div>
  );
}

function CommercialStep({
  project,
  onStageChange,
}: { project: CourseProjectResponse; onStageChange: (nextStage: string) => void }) {
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("KES");
  const [generating, setGenerating] = useState(false);

  const handleSave = async () => {
    setGenerating(true);
    try {
      await setCommercialSettings({
        project_id: project.project_id,
        price: parseInt(price) || 0,
        currency,
      });
      onStageChange("published");
    } catch (err) {
      console.error("Failed to save commercial settings:", err);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-[var(--muted-foreground)]">
        Configure commercial settings for your course before publishing.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-1">
          <label className="text-xs text-[var(--muted-foreground)]">Price</label>
          <input
            type="number"
            className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs text-[var(--muted-foreground)]">Currency</label>
          <select
            className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            <option value="KES">KES</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
          </select>
        </div>
      </div>
      <Button variant="brand" onClick={handleSave} disabled={generating}>
        {generating ? "Saving..." : "Save Commercial Settings"}
      </Button>
    </div>
  );
}

function PublishedStep({ project }: { project: CourseProjectResponse }) {
  return (
    <div className="space-y-4">
      <div className="p-3 rounded-lg border border-[var(--success)]/50 bg-[var(--success)]/20">
        <p className="text-xs font-medium text-[var(--success)]">
          ✓ Course Published Successfully
        </p>
        <p className="text-xs text-[var(--muted-foreground)]">
          Your course is now available in the LMS catalogue.
        </p>
      </div>
      <div className="space-y-2">
        <div className="flex items-start gap-3 p-3 rounded-lg border border-[var(--border)]/50">
          <span className="text-[10px] font-medium text-[var(--foreground)]">Course Slug</span>
          <span className="text-[10px] text-[var(--muted-foreground)] ml-auto">{project.course_slug || "N/A"}</span>
        </div>
        <div className="flex items-start gap-3 p-3 rounded-lg border border-[var(--border)]/50">
          <span className="text-[10px] font-medium text-[var(--foreground)]">Status</span>
          <span className="text-[10px] text-[var(--muted-foreground)] ml-auto">{project.status}</span>
        </div>
      </div>
    </div>
  );
}
