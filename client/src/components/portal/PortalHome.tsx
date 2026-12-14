/* Profound IQ — Portal Home (redirects to user's portal) */
import { useEffect } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";

export function PortalHome() {
  const [, navigate] = useLocation();
  const { data, isLoading } = trpc.portal.myPortal.useQuery();

  useEffect(() => {
    if (!isLoading && data?.portal) {
      navigate(`/portal/${data.portal}`, { replace: true });
    }
  }, [isLoading, data, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <Loader2 className="h-6 w-6 animate-spin text-[#c9a34e]" />
    </div>
  );
}

