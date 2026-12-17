"use client";

import { useState, useEffect } from "react";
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
  getPathwayDashboardSummary,
  createOrUpdateProfile,
  getPathwayProfile,
  listSeniorSchoolPathways,
  generatePathwayRecommendations,
  listPathwayRecommendations,
  listTertiaryInstitutions,
  listTertiaryProgrammes,
  checkProgrammeEligibility,
  listProgrammeEligibilities,
  createPreparationPlan,
  listPreparationPlans,
  generateGuidanceReport,
  listGuidanceReports,
  saveProgramme,
  listSavedProgrammes,
  grantGuardianAccess,
  listGuardianAccess,
  type ProfileCreateRequest,
  type ProgrammeEligibilityRequest,
  type PreparationPlanRequest,
  type GuidanceReportRequest,
  type SavedProgrammeRequest,
  type GuardianAccessRequest,
  type PathwayRecommendationResponse,
  type ProgrammeEligibilityResponse,
  type TertiaryProgrammeResponse,
  type TertiaryInstitutionResponse,
  type SeniorSchoolPathwayResponse,
  type PreparationPlanResponse,
  type GuidanceReportResponse,
  type SavedProgrammeResponse,
  type GuardianAccessResponse,
  type DashboardSummaryResponse,
} from "@/lib/ai";
import DashboardLayout from "@/components/DashboardLayout";

const ELIGIBILITY_COLORS: Record<string, string> = {
  eligible: "bg-[var(--success)]/20 text-[var(--success)] border-[var(--success)]/50",
  potentially_eligible: "bg-[var(--warning)]/20 text-[var(--warning)] border-[var(--warning)]/50",
  not_currently_eligible: "bg-[var(--destructive)]/20 text-[var(--destructive)] border-[var(--destructive)]/50",
  insufficient_information: "bg-[var(--muted)]/20 text-[var(--muted-foreground)] border-[var(--border)]/50",
};

export default function PathwayGuidanceDashboard() {
  const [summary, setSummary] = useState<DashboardSummaryResponse | null>(null);
  const [pathways, setPathways] = useState<SeniorSchoolPathwayResponse[]>([]);
  [pathways, setPathways];
  const [recommendations, setRecommendations] = useState<PathwayRecommendationResponse[]>([]);
  const [programmes, setProgrammes] = useState<TertiaryProgrammeResponse[]>([]);
  const [eligibilities, setEligibilities] = useState<ProgrammeEligibilityResponse[]>([]);
  const [plans, setPlans] = useState<PreparationPlanResponse[]>([]);
  const [reports, setReports] = useState<GuidanceReportResponse[]>([]);
  const [saved, setSaved] = useState<SavedProgrammeResponse[]>([]);
  const [guardians, setGuardians] = useState<GuardianAccessResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [summaryResult, pathwaysResult] = await Promise.all([
        getPathwayDashboardSummary(),
        listSeniorSchoolPathways(),
      ]);
      setSummary(summaryResult);
      setPathways(pathwaysResult);

      if (summaryResult?.recommendations) {
        setRecommendations(summaryResult.recommendations as PathwayRecommendationResponse[]);
      }
      if (summaryResult?.eligibilities) {
        setEligibilities(summaryResult.eligibilities as ProgrammeEligibilityResponse[]);
      }
      if (summaryResult?.saved_programmes) {
        setSaved(summaryResult.saved_programmes as SavedProgrammeResponse[]);
      }
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProfile = async () => {
    const payload: ProfileCreateRequest = {
      current_level: "GRADE_9",
      transition_type: "junior_to_senior",
      learning_interests: ["technology", "science"],
      career_aspirations: ["engineering", "medicine"],
    };
    try {
      await createOrUpdateProfile(payload);
      await loadData();
    } catch (err) {
      console.error("Failed to create profile:", err);
    }
  };

  const handleGenerateRecommendations = async () => {
    try {
      const profile = await getPathwayProfile();
      if (!profile) {
        await handleCreateProfile();
      }
      const result = await generatePathwayRecommendations({ profile_id: (await getPathwayProfile())!.profile_id });
      setRecommendations([result, ...recommendations]);
    } catch (err) {
      console.error("Failed to generate recommendations:", err);
    }
  };

  const handleCheckEligibility = async (programme: TertiaryProgrammeResponse) => {
    const profile = await getPathwayProfile();
    if (!profile) return;
    try {
      const payload: ProgrammeEligibilityRequest = {
        profile_id: profile.profile_id,
        programme_id: programme.programme_id,
        admission_cycle: "2026",
      };
      const result = await checkProgrammeEligibility(payload);
      setEligibilities([result, ...eligibilities]);
    } catch (err) {
      console.error("Failed to check eligibility:", err);
    }
  };

  const handleSaveProgramme = async (programme: TertiaryProgrammeResponse) => {
    const profile = await getPathwayProfile();
    if (!profile) return;
    try {
      const payload: SavedProgrammeRequest = {
        programme_id: programme.programme_id,
        institution_id: programme.institution_id,
      };
      const result = await saveProgramme(payload);
      setSaved([result, ...saved]);
    } catch (err) {
      console.error("Failed to save programme:", err);
    }
  };

  const handleGenerateReport = async () => {
    const profile = await getPathwayProfile();
    if (!profile) return;
    try {
      const payload: GuidanceReportRequest = {
        profile_id: profile.profile_id,
        report_type: "comprehensive",
      };
      const result = await generateGuidanceReport(payload);
      setReports([result, ...reports]);
    } catch (err) {
      console.error("Failed to generate report:", err);
    }
  };

  const handleGrantGuardianAccess = async () => {
    try {
      const payload: GuardianAccessRequest = {
        guardian_open_id: "guardian_001",
        guardian_type: "parent",
        access_level: "limited",
        consent_given: true,
      };
      const result = await grantGuardianAccess(payload);
      setGuardians([result, ...guardians]);
    } catch (err) {
      console.error("Failed to grant guardian access:", err);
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
    <DashboardLayout title="AI Pathway & Tertiary Guidance">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              Pathway & Tertiary Guidance
            </h1>
            <p className="text-[var(--muted-foreground)]">
              Educational transition guidance: Junior → Senior School → Tertiary
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleCreateProfile} disabled={!!summary?.profile}>
              Create Profile
            </Button>
            <Button variant="brand" onClick={handleGenerateRecommendations}>
              Get Recommendations
            </Button>
          </div>
        </div>

        <Separator />

        {/* Tabs */}
        <div className="flex gap-1 border-b border-[var(--border)]/50 mb-4">
          {[
            { key: "overview", label: "Overview" },
            { key: "pathways", label: "Senior School Pathways" },
            { key: "tertiary", label: "Tertiary Programmes" },
            { key: "preparation", label: "Preparation Plans" },
            { key: "reports", label: "Guidance Reports" },
            { key: "guardian", label: "Guardian Access" },
          ].map((tab) => (
            <Button
              key={tab.key}
              variant={activeTab === tab.key ? "outline" : "ghost"}
              onClick={() => setActiveTab(tab.key)}
              className="border-b-2 px-3 py-2 text-sm transition-all"
              // @ts-ignore
              className={`
                border-b-2 px-3 py-2 text-sm transition-all ${
                  activeTab === tab.key
                    ? "border-[var(--brand)] text-[var(--brand)] bg-[var(--brand)]/10"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                }
              `}
            >
              {tab.label}
            </Button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <OverviewTab
            summary={summary}
            pathways={pathways}
            recommendations={recommendations}
            eligibilities={eligibilities}
            plans={plans}
            saved={saved}
          />
        )}

        {/* Senior School Pathways Tab */}
        {activeTab === "pathways" && (
          <PathwaysTab pathways={pathways} />
        )}

        {/* Tertiary Programmes Tab */}
        {activeTab === "tertiary" && (
          <TertiaryTab
            eligibilities={eligibilities}
            onCheckEligibility={handleCheckEligibility}
            onSaveProgramme={handleSaveProgramme}
          />
        )}

        {/* Preparation Plans Tab */}
        {activeTab === "preparation" && (
          <PreparationTab plans={plans} />
        )}

        {/* Guidance Reports Tab */}
        {activeTab === "reports" && (
          <ReportsTab reports={reports} onGenerateReport={handleGenerateReport} />
        )}

        {/* Guardian Access Tab */}
        {activeTab === "guardian" && (
          <GuardianTab guardians={guardians} onGrantAccess={handleGrantGuardianAccess} />
        )}
      </div>
    </DashboardLayout>
  );
}

function OverviewTab({
  summary,
  pathways,
  recommendations,
  eligibilities,
  plans,
  saved,
}: {
  summary: DashboardSummaryResponse | null;
  pathways: SeniorSchoolPathwayResponse[];
  recommendations: PathwayRecommendationResponse[];
  eligibilities: ProgrammeEligibilityResponse[];
  plans: PreparationPlanResponse[];
  saved: SavedProgrammeResponse[];
}) {
  return (
    <div className="space-y-6">
      {/* Profile Status */}
      {summary?.profile ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Learner Profile</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-2">
            <div className="flex items-center justify-between p-3 rounded-lg border border-[var(--border)]/50">
              <div>
                <p className="text-sm font-medium text-[var(--foreground)]">
                  {summary.profile.current_level}
                </p>
                <p className="text-[10px] text-[var(--muted-foreground)]">
                  {summary.profile.transition_type.replace(/_/g, " ").toUpperCase()}
                </p>
              </div>
              <Badge
                variant={summary.profile.profile_complete ? "default" : "secondary"}
                className="text-[10px] px-2 py-1"
              >
                {summary.profile.profile_complete ? "Complete" : "Incomplete"}
              </Badge>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Learner Profile</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-[var(--muted-foreground)] text-sm">
              No profile yet. Create one to get personalized recommendations.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Eligibility Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Programme Eligibility Summary</CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <EligibilityStatCard
              title="Eligible"
              value={summary?.eligibility_states.eligible || 0}
              color="bg-[var(--success)]/20 text-[var(--success)]"
            />
            <EligibilityStatCard
              title="Potentially Eligible"
              value={summary?.eligibility_states.potentially_eligible || 0}
              color="bg-[var(--warning)]/20 text-[var(--warning)]"
            />
            <EligibilityStatCard
              title="Not Eligible"
              value={summary?.eligibility_states.not_currently_eligible || 0}
              color="bg-[var(--destructive)]/20 text-[var(--destructive)]"
            />
            <EligibilityStatCard
              title="Insufficient Info"
              value={summary?.eligibility_states.insufficient_information || 0}
              color="bg-[var(--muted)]/20 text-[var(--muted-foreground)]"
            />
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Button variant="outline" onClick={() => {}} className="w-full text-[10px]">
              View All Pathways
            </Button>
            <Button variant="outline" onClick={() => {}} className="w-full text-[10px]">
              Browse Programmes
            </Button>
            <Button variant="outline" onClick={() => {}} className="w-full text-[10px]">
              Create Preparation Plan
            </Button>
            <Button variant="outline" onClick={() => {}} className="w-full text-[10px]">
              Generate Report
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Recent Recommendations */}
      {recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Recent Pathway Recommendations</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-2">
            {recommendations.slice(0, 3).map((rec) => (
              <div
                key={rec.recommendation_id}
                className="p-3 rounded-lg border border-[var(--border)]/50 bg-[var(--muted)]/20"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-[var(--foreground)]">
                    Recommended: {rec.recommended_pathway || "N/A"}
                  </span>
                  <Badge variant="secondary" className="text-[9px] px-2 py-1">
                    {rec.confidence_score}/100
                  </Badge>
                </div>
                <p className="text-[10px] text-[var(--muted-foreground)]">
                  {rec.suitability_explanations[0] || "No explanation available"}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Saved Programmes */}
      {saved.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Saved Programmes</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-2">
            {saved.slice(0, 3).map((s) => (
              <div
                key={s.saved_programme_id}
                className="flex items-center justify-between p-2 text-xs border-b border-[var(--border)]/50"
              >
                <span className="text-[var(--foreground)]">Programme #{s.programme_id}</span>
                <span className="text-[9px] text-[var(--muted-foreground)]">
                  {s.saved_at.slice(0, 10)}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function EligibilityStatCard({ title, value, color }: { title: string; value: number; color: string }) {
  return (
    <div className={`p-3 rounded-lg border border-[var(--border)]/50 ${color}`}>
      <p className="text-[9px] text-[var(--muted-foreground)] uppercase">{title}</p>
      <span className="text-xl font-bold text-[var(--foreground)]">{value}</span>
    </div>
  );
}

function PathwaysTab({ pathways }: { pathways: SeniorSchoolPathwayResponse[] }) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Senior School Pathways (CBE)</CardTitle>
          <CardDescription className="text-[10px]">
            Grade 9 learners choose one of three pathways for Grade 10.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0 space-y-4">
          {pathways.length === 0 ? (
            <p className="text-[var(--muted-foreground)] text-sm">
              No pathways available.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {pathways.map((p) => (
                <div
                  key={p.pathway_id}
                  className="p-4 rounded-lg border border-[var(--border)]/50 bg-[var(--muted)]/20"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-[var(--foreground)]">
                      {p.pathway_name}
                    </span>
                    <Badge variant="secondary" className="text-[9px] px-2 py-1">
                      {p.pathway_code}
                    </Badge>
                  </div>
                  <p className="text-[10px] text-[var(--muted-foreground)] mb-3">
                    {p.description}
                  </p>
                  <div className="space-y-1">
                    <p className="text-[9px] font-medium text-[var(--muted-foreground)]">
                      Core Subjects
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {p.core_subjects.map((s, i) => (
                        <span key={i} className="text-[9px] bg-[var(--border)]/20 px-1.5 py-0.5 rounded">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-3 space-y-1">
                    <p className="text-[9px] font-medium text-[var(--muted-foreground)]">
                      Career Directions
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {p.career_directions.slice(0, 3).map((c, i) => (
                        <span key={i} className="text-[9px] text-[var(--foreground)]">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function TertiaryTab({
  eligibilities,
  onCheckEligibility,
  onSaveProgramme,
}: {
  eligibilities: ProgrammeEligibilityResponse[];
  onCheckEligibility: (p: TertiaryProgrammeResponse) => void;
  onSaveProgramme: (p: TertiaryProgrammeResponse) => void;
}) {
  const [programmes, setProgrammes] = useState<TertiaryProgrammeResponse[]>([]);
  const [institutions, setInstitutions] = useState<TertiaryInstitutionResponse[]>([]);

  useEffect(() => {
    listTertiaryProgrammes({}).then(setProgrammes).catch(console.error);
    listTertiaryInstitutions().then(setInstitutions).catch(console.error);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex gap-2 mb-4">
        <Button
          variant="outline"
          onClick={() =>
            listTertiaryProgrammes({}).then((ps) => setProgrammes(ps))
          }
          className="text-[10px]"
        >
          Refresh Programmes
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Tertiary Programmes</CardTitle>
          <CardDescription className="text-[10px]">
            Verified programmes from KUCCPS, universities, TVETA, TVET CDACC,
            and professional bodies.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          {programmes.length === 0 ? (
            <p className="text-[var(--muted-foreground)] text-sm text-center py-8">
              No programmes available. Load programmes to see options.
            </p>
          ) : (
            <div className="space-y-2">
              {programmes.map((p) => {
                const eligibility = eligibilities.find(
                  (e) => e.programme_id === p.programme_id
                );
                const institution = institutions.find(
                  (i) => i.institution_id === p.institution_id
                );
                return (
                  <div
                    key={p.programme_id}
                    className="p-3 rounded-lg border border-[var(--border)]/50 bg-[var(--muted)]/10"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="text-sm font-medium text-[var(--foreground)]">
                          {p.programme_name}
                        </p>
                        <p className="text-[9px] text-[var(--muted-foreground)]">
                          {p.qualification_level} • {p.duration}
                        </p>
                      </div>
                      {eligibility && (
                        <Badge
                          variant="default"
                          className={`text-[9px] px-2 py-1 ${ELIGIBILITY_COLORS[eligibility.eligibility_state] || ""}`}
                        >
                          {eligibility.eligibility_state.replace(/_/g, " ").toUpperCase()}
                        </Badge>
                      )}
                    </div>
                    {institution && (
                      <p className="text-[9px] text-[var(--muted-foreground)] mb-2">
                        {institution.institution_name} (
                        {institution.institution_type})
                      </p>
                    )}
                    <div className="flex gap-2">
                      {!eligibility && (
                        <Button
                          variant="outline"
                          onClick={() => onCheckEligibility(p)}
                          className="text-[10px] px-2 py-1 flex-1"
                        >
                          Check Eligibility
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        onClick={() => onSaveProgramme(p)}
                        className="text-[10px] px-2 py-1"
                      >
                        Save
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function PreparationTab({ plans }: { plans: PreparationPlanResponse[] }) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Preparation Plans</CardTitle>
          <CardDescription className="text-[10px]">
            Subject preparation, competency development, and application
            preparation for your educational transition.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0 space-y-4">
          {plans.length === 0 ? (
            <p className="text-[var(--muted-foreground)] text-sm text-center py-8">
              No preparation plans yet. Create one to get started.
            </p>
          ) : (
            <div className="space-y-3">
              {plans.map((plan) => (
                <div
                  key={plan.plan_id}
                  className="p-3 rounded-lg border border-[var(--border)]/50 bg-[var(--muted)]/20"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-[var(--foreground)]">
                      {plan.transition_type.replace(/_/g, " ").toUpperCase()}
                    </span>
                    <Badge variant="secondary" className="text-[9px] px-2 py-1">
                      {plan.status}
                    </Badge>
                  </div>
                  {plan.target_pathway_or_programme && (
                    <p className="text-[10px] text-[var(--muted-foreground)] mb-2">
                      Target: {plan.target_pathway_or_programme}
                    </p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-2 rounded bg-[var(--border)]/10">
                      <p className="text-[9px] font-medium text-[var(--muted-foreground)] mb-1">
                        Subject Preparation
                      </p>
                      <ul className="text-[9px] text-[var(--foreground)] list-disc list-inside space-y-0.5">
                        {plan.subject_preparation.slice(0, 3).map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-2 rounded bg-[var(--border)]/10">
                      <p className="text-[9px] font-medium text-[var(--muted-foreground)] mb-1">
                        Competency Development
                      </p>
                      <ul className="text-[9px] text-[var(--foreground)] list-disc list-inside space-y-0.5">
                        {plan.competency_development.slice(0, 3).map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  {plan.linked_lms_resources.length > 0 && (
                    <div className="mt-2 p-2 rounded bg-[var(--success)]/10 border border-[var(--success)]/30">
                      <p className="text-[9px] font-medium text-[var(--success)] mb-1">
                        Linked LMS Resources
                      </p>
                      <ul className="text-[9px] text-[var(--success)] list-disc list-inside space-y-0.5">
                        {plan.linked_lms_resources.slice(0, 3).map((r, i) => (
                          <li key={i}>
                            {typeof r === "string"
                                ? r
                                : String(
                                    (r as Record<string, unknown>)?.title ||
                                      "Resource"
                                  )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ReportsTab({
  reports,
  onGenerateReport,
}: {
  reports: GuidanceReportResponse[];
  onGenerateReport: () => void;
}) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Guidance Reports</CardTitle>
          <CardDescription className="text-[10px]">
            Comprehensive reports with academic profile, psychometric insights,
            competency profile, recommendations, and preparation plans.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          <Button variant="brand" onClick={onGenerateReport} className="w-full">
            Generate Comprehensive Report
          </Button>

          {reports.length === 0 ? (
            <p className="text-[var(--muted-foreground)] text-sm text-center py-4">
              No reports yet. Generate your first report.
            </p>
          ) : (
            <div className="space-y-2">
              {reports.map((r) => (
                <div
                  key={r.report_id}
                  className="p-3 rounded-lg border border-[var(--border)]/50 bg-[var(--muted)]/20"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-[var(--foreground)]">
                      {r.report_type.replace(/_/g, " ").toUpperCase()} Report
                    </span>
                    <Badge variant="secondary" className="text-[9px] px-2 py-1">
                      {r.status}
                    </Badge>
                  </div>
                  <p className="text-[9px] text-[var(--muted-foreground)] mb-2">
                    {r.recommendation_explanations[0] || "No explanation available"}
                  </p>
                  {r.is_downloadable && r.file_url && (
                    <Button variant="outline" size="sm" className="text-[10px]">
                      Download
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function GuardianTab({
  guardians,
  onGrantAccess,
}: {
  guardians: GuardianAccessResponse[];
  onGrantAccess: () => void;
}) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Guardian & Teacher Access</CardTitle>
          <CardDescription className="text-[10px]">
            Controlled access for parents, guardians, and teachers.
            Private tutor conversations are never shared.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          <Button variant="outline" onClick={onGrantAccess} className="w-full">
            Grant Access
          </Button>

          {guardians.length === 0 ? (
            <p className="text-[var(--muted-foreground)] text-sm text-center py-4">
              No access grants yet.
            </p>
          ) : (
            <div className="space-y-2">
              {guardians.map((g) => (
                <div
                  key={g.access_id}
                  className="p-3 rounded-lg border border-[var(--border)]/50 bg-[var(--muted)]/20"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-[var(--foreground)]">
                      {g.guardian_type}
                    </span>
                    <Badge variant={g.is_active ? "default" : "secondary"} className="text-[9px] px-2 py-1">
                      {g.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <div className="space-y-1 text-[9px]">
                    <p className="text-[var(--muted-foreground)]">
                      Access Level: {g.access_level}
                    </p>
                    <p className="text-[var(--muted-foreground)]">
                      Can View Reports: {g.can_view_reports ? "Yes" : "No"}
                    </p>
                    <p className="text-[var(--destructive)]">
                      Can View Private Conversations: No (never shared)
                    </p>
                    <p className="text-[var(--muted-foreground)]">
                      Consent: {g.consent_given ? "Given" : "Not Given"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="pt-3 border-t border-[var(--border)]/50">
            <p className="text-[9px] text-[var(--muted-foreground)]">
              Privacy: Private AI tutor conversations are never shared with
              guardians or teachers. Only guidance reports are accessible.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
