/* Profound IQ — Senior Portal Dashboard */
import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { SiteNavigation } from "@/components/SiteNavigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Home, Calendar, Bell, BookOpen, Award, TrendingUp, HelpCircle, ArrowRight } from "lucide-react";
import { KuccpsCalculator } from "@/components/portal/KuccpsCalculator";
import { CollapsibleSection } from "@/components/portal/CollapsibleSection";
import { WhatsAppBookingForm } from "@/components/portal/WhatsAppBookingForm";
import { Link } from "wouter";

const MOCK_PROFILE = {
  name: "Student",
  school: "Senior School",
  grade: "Form 4",
  completedAssessments: 2,
  totalAssessments: 5,
};

const MOCK_APPOINTMENTS = [
  { id: 1, title: "Career Counselling Session", date: "2026-12-15", time: "10:00 AM", counsellor: "Dr. Amina Osei" },
  { id: 2, title: "Subject Selection Review", date: "2026-12-20", time: "2:00 PM", counsellor: "Mr. James Mwangi" },
];

const MOCK_ANNOUNCEMENTS = [
  { id: 1, title: "KUCCPS Application Window Opens", date: "2026-12-10", body: "Applications for the 2027 intake are now open. Visit the KUCCPS portal to apply." },
  { id: 2, title: "New Psychometric Tests Available", date: "2026-12-08", body: "Advanced reasoning tests are now available in the assessment section." },
  { id: 3, title: "University Fair — Nairobi", date: "2026-12-22", body: "Meet representatives from 30+ universities at the Nairobi Convention Centre." },
];

const MOCK_METRICS = [
  { label: "Assessment Completion", value: 40, color: "bg-[#c9a34e]" },
  { label: "Career Exploration", value: 65, color: "bg-blue-500" },
  { label: "University Shortlist", value: 30, color: "bg-green-500" },
];

export default function SeniorDashboard() {
  const { user, logout } = useAuth();
  const displayName = user?.name || "Student";
  const [profileOpen, setProfileOpen] = useState(false);
  const progressPct = Math.round((MOCK_PROFILE.completedAssessments / MOCK_PROFILE.totalAssessments) * 100);

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      {!user && <SiteNavigation variant="public" />}
      <main className="container mx-auto px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#16243d]/10 bg-white text-[#16243d] hover:bg-[#f7f3e8]" aria-label="Home">
              <Home className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-[#16243d]">📊 Senior Dashboard</h1>
              <p className="mt-1 text-[#4a566a]">Welcome back, {displayName}</p>
            </div>
          </div>
          <div className="relative">
            <button
              onClick={() => setProfileOpen(o => !o)}
              className="rounded-full border border-[#16243d]/20 bg-white px-3 py-1 text-sm text-[#16243d] hover:bg-[#f7f3e8]"
              aria-expanded={profileOpen}
              aria-haspopup="menu"
            >
              {MOCK_PROFILE.grade} • {MOCK_PROFILE.school}
            </button>
            {profileOpen && (
              <div className="absolute right-0 z-50 mt-2 w-48 rounded-lg border border-[#16243d]/10 bg-white p-2 shadow-lg" role="menu">
                <p className="px-3 py-2 text-xs text-[#4a566a]">{user?.email || "-"}</p>
                <Link href="/dashboard/settings" className="block w-full rounded px-3 py-2 text-left text-sm text-[#16243d] hover:bg-[#f7f3e8]" role="menuitem">
                  Edit Profile
                </Link>
                <button
                  onClick={() => { if (confirm("Are you sure you want to log out?")) logout(); }}
                  className="w-full rounded px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                  role="menuitem"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Top Quick Links */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
            <Link href="/portal/senior/psychometric" className="flex items-center gap-2 rounded-lg border border-[#16243d]/10 bg-white p-3 text-sm text-[#16243d] hover:bg-[#f7f3e8]">
              <BookOpen className="h-4 w-4 text-[#c9a34e]" /> Psychometric Test
            </Link>
          <Link href="/portal/senior/subject-matcher" className="flex items-center gap-2 rounded-lg border border-[#16243d]/10 bg-white p-3 text-sm text-[#16243d] hover:bg-[#f7f3e8]">
            <TrendingUp className="h-4 w-4 text-[#c9a34e]" /> Subject Matcher
          </Link>
          <Link href="/portal/senior/university-match" className="flex items-center gap-2 rounded-lg border border-[#16243d]/10 bg-white p-3 text-sm text-[#16243d] hover:bg-[#f7f3e8]">
            <Award className="h-4 w-4 text-[#c9a34e]" /> University Match
          </Link>
          <Link href="/portal/senior/ai-assistant" className="flex items-center gap-2 rounded-lg border border-[#16243d]/10 bg-white p-3 text-sm text-[#16243d] hover:bg-[#f7f3e8]">
            <HelpCircle className="h-4 w-4 text-[#c9a34e]" /> AI Assistant
          </Link>
          <Link href="/portal/senior/psychometric" className="flex items-center gap-2 rounded-lg border border-[#16243d]/10 bg-white p-3 text-sm text-[#16243d] hover:bg-[#f7f3e8]">
            <Award className="h-4 w-4 text-[#c9a34e]" /> Psychometric
          </Link>
        </div>

        {/* Profile Overview */}
        <Card className="mb-6 p-5">
          <h2 className="text-lg font-semibold text-[#16243d]">Profile Overview</h2>
          <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-[#c9a34e]">{MOCK_PROFILE.completedAssessments}</p>
              <p className="text-xs text-[#4a566a]">Assessments Done</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-[#c9a34e]">{MOCK_PROFILE.totalAssessments - MOCK_PROFILE.completedAssessments}</p>
              <p className="text-xs text-[#4a566a]">Remaining</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-[#c9a34e]">{progressPct}%</p>
              <p className="text-xs text-[#4a566a]">Progress</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-[#c9a34e]">3</p>
              <p className="text-xs text-[#4a566a]">Saved Reports</p>
            </div>
          </div>
          <div className="mt-4">
            <Progress value={progressPct} className="h-2" />
          </div>
        </Card>

        {/* Health Metrics */}
        <Card className="mb-6 p-5">
          <h2 className="text-lg font-semibold text-[#16243d]">Progress Metrics</h2>
          <div className="mt-3 space-y-3">
            {MOCK_METRICS.map(m => (
              <div key={m.label}>
                <div className="mb-1 flex justify-between text-xs text-[#4a566a]">
                  <span>{m.label}</span>
                  <span>{m.value}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#16243d]/10">
                  <div className={"h-full " + m.color} style={{ width: `${m.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Upcoming Appointments */}
          <Card className="p-5">
            <div className="mb-3 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-[#c9a34e]" />
              <h2 className="text-lg font-semibold text-[#16243d]">Upcoming Appointments</h2>
            </div>
            <ul className="space-y-3">
              {MOCK_APPOINTMENTS.map(a => (
                <li key={a.id} className="rounded-lg bg-[#f7f3e8]/50 p-3">
                  <p className="font-medium text-[#16243d]">{a.title}</p>
                  <p className="text-xs text-[#4a566a]">{a.date} at {a.time} — {a.counsellor}</p>
                </li>
              ))}
            </ul>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => document.getElementById("booking-form")?.scrollIntoView({ behavior: "smooth" })}>
            Book New Session
          </Button>
          </Card>

          {/* Announcements */}
          <Card className="p-5">
            <div className="mb-3 flex items-center gap-2">
              <Bell className="h-5 w-5 text-[#c9a34e]" />
              <h2 className="text-lg font-semibold text-[#16243d]">Announcements</h2>
            </div>
            <ul className="space-y-3">
              {MOCK_ANNOUNCEMENTS.map(a => (
                <li key={a.id} className="rounded-lg bg-[#f7f3e8]/50 p-3">
                  <p className="font-medium text-[#16243d]">{a.title}</p>
                  <p className="text-xs text-[#4a566a]">{a.date}</p>
                  <p className="mt-1 text-xs text-[#4a566a]">{a.body}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* KUCCPS Calculator */}
        <CollapsibleSection title="KUCCPS Cluster Points Calculator">
          <KuccpsCalculator />
        </CollapsibleSection>

        {/* WhatsApp Booking */}
        <div id="booking-form">
          <CollapsibleSection title="Book a Counselling Session">
            <WhatsAppBookingForm />
          </CollapsibleSection>
        </div>

      </main>
    </div>
  );
}
