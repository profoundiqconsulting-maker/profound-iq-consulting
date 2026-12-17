import { useAuth } from "@/_core/hooks/useAuth";
import { Loader2 } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { VoiceTutor } from "@/components/VoiceTutor";

export default function VoiceTutorPage() {
  const { user, isAuthenticated, loading: authLoading } = useAuth({
    redirectOnUnauthenticated: true,
  });

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <DashboardLayout title="Voice Tutor">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              Voice Tutor
            </h1>
            <p className="text-[var(--muted-foreground)]">
              Speak with your AI tutor using voice. Coming in a future release.
            </p>
          </div>
        </div>

        <VoiceTutor />
      </div>
    </DashboardLayout>
  );
}
