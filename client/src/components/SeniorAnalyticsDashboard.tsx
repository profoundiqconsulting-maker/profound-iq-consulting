import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, TrendingUp, Users, Download, Filter, ChevronRight } from "lucide-react";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "trends", label: "Trends" },
  { id: "comparisons", label: "Comparisons" },
];

function StatCard({ title, value, change, icon: Icon }: { title: string; value: string; change: string; icon: any }) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-[#4a566a] uppercase tracking-wide">{title}</p>
          <p className="text-2xl font-bold text-[#16243d] mt-1">{value}</p>
          <p className="text-xs text-[#c9a34e] mt-1">{change}</p>
        </div>
        <div className="h-10 w-10 rounded-xl bg-[#16243d]/5 flex items-center justify-center">
          <Icon className="h-5 w-5 text-[#16243d]" />
        </div>
      </div>
    </Card>
  );
}

const MODULE_NAMES = [
  "Introduction & Roadmap",
  "KUCCPS Cluster Points",
  "Subject Matcher",
  "UniPath Psychometric",
  "University Match",
  "Reports & Analytics",
  "Pre-University Mentorship",
];

import { trpc } from "@/lib/trpc";
import { ReportButton } from "@/components/ReportButton";

export function SeniorAnalyticsDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const stateQuery = trpc.preUniMentorship.state.useQuery(undefined, { refetchInterval: 15000 });

  const completedCount = stateQuery.data?.enrolled ? stateQuery.data.progress.completedLessons.length : 0;
  const passedQuizzes = stateQuery.data?.enrolled ? stateQuery.data.progress.passedQuizModules.length : 0;
  const totalLessons = 49;
  const completionPct = Math.round((completedCount / totalLessons) * 100);
  const quizAvg = passedQuizzes > 0 ? Math.round((passedQuizzes / 7) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Action bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-[#16243d]">Analytics Dashboard</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-1" /> Filter
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-1" /> Export
          </Button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Lessons Completed" value={`${completedCount}/${totalLessons}`} change={`${completionPct}% complete`} icon={BarChart3} />
        <StatCard title="Quizzes Passed" value={`${passedQuizzes}/7`} change={`${quizAvg}% pass rate`} icon={TrendingUp} />
        <StatCard title="Modules Done" value={`${stateQuery.data?.enrolled ? stateQuery.data.progress.completedModules.length : 0}/7`} change="In progress" icon={Users} />
        <StatCard title="Certificates" value={stateQuery.data?.enrolled ? "1" : "0"} change="Earned" icon={ChevronRight} />
      </div>

      {/* Reports */}
      <Card className="p-6">
        <h3 className="font-semibold text-[#16243d] mb-4">Reports</h3>
        <div className="flex flex-wrap gap-2">
          <ReportButton label="Lessons Completed">
            <p className="text-sm text-[#4a566a]">Completed lessons: {completedCount} of {totalLessons}</p>
          </ReportButton>
          <ReportButton label="Quizzes Passed">
            <p className="text-sm text-[#4a566a]">Quizzes passed: {passedQuizzes} of 7</p>
          </ReportButton>
          <ReportButton label="Modules Done">
            <p className="text-sm text-[#4a566a]">Modules completed: {stateQuery.data?.enrolled ? stateQuery.data.progress.completedModules.length : 0} of 7</p>
          </ReportButton>
          <ReportButton label="Certificates">
            <p className="text-sm text-[#4a566a]">Certificates earned: {stateQuery.data?.enrolled ? 1 : 0}</p>
          </ReportButton>
          <ReportButton label="Psychometrics">
            <p className="text-sm text-[#4a566a]">Psychometric test reports will appear here.</p>
          </ReportButton>
          <ReportButton label="Payments">
            <p className="text-sm text-[#4a566a]">Payment history and reports will appear here.</p>
          </ReportButton>
          <ReportButton label="Subjects Match">
            <p className="text-sm text-[#4a566a]">Completed subjects and matching data will appear here.</p>
          </ReportButton>
          <ReportButton label="Cluster Points">
            <p className="text-sm text-[#4a566a]">Cluster point calculations will appear here.</p>
          </ReportButton>
          <ReportButton label="University Match">
            <p className="text-sm text-[#4a566a]">University matching results will appear here.</p>
          </ReportButton>
        </div>
      </Card>
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          {TABS.map((t) => (
            <TabsTrigger key={t.id} value={t.id}>
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="mt-4">
          <Card className="p-6">
            <h3 className="font-semibold text-[#16243d] mb-4">Progress Overview</h3>
            <div className="space-y-3">
              {[1, 2, 3, 4, 5, 6, 7].map((m) => {
                const done = stateQuery.data?.enrolled && stateQuery.data.progress.completedModules.includes(m - 1);
                return (
                <div key={m} className="flex items-center gap-3">
                  <span className="text-sm font-medium w-44 truncate">
                    Module {m}: {MODULE_NAMES[m - 1]}
                  </span>
                  <div className="flex-1 h-2 rounded-full bg-[#16243d]/10">
                    <div
                      className="h-2 rounded-full bg-[#c9a34e]"
                      style={{ width: done ? "100%" : "0%" }}
                    />
                  </div>
                  <Badge variant="outline" className="text-[10px]">
                    {done ? "Done" : "Pending"}
                  </Badge>
                </div>
                );
              })}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="mt-4">
          <Card className="p-6">
            <h3 className="font-semibold text-[#16243d] mb-4">Learning Trends</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Your completion rate</span>
                <span className="font-bold">{completionPct}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Cohort average</span>
                <span className="font-bold text-[#4a566a]">62%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Quiz pass rate</span>
                <span className="font-bold">{quizAvg}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Cohort quiz average</span>
                <span className="font-bold text-[#4a566a]">71%</span>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="comparisons" className="mt-4">
          <Card className="p-6">
            <h3 className="font-semibold text-[#16243d] mb-4">Peer Comparisons</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Your progress vs cohort</span>
                <span className={`font-bold ${completionPct >= 62 ? "text-[#2d6a4f]" : "text-[#c9a34e]"}`}>
                  {completionPct >= 62 ? "Above average" : "Below average"}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Modules completed (you)</span>
                <span className="font-bold">{stateQuery.data?.enrolled ? stateQuery.data.progress.completedModules.length : 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Cohort average modules</span>
                <span className="font-bold text-[#4a566a]">4.2</span>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default SeniorAnalyticsDashboard;
