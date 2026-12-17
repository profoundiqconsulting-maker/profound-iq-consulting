/* CourseEnrollment — enrollment + payment page for DB-backed courses.
 *
 * Reached at /courses/:slug/enroll. Handles:
 * 1. Creating a courseLearnerEnrollment + payment stages (content.enroll)
 * 2. Paying for unpaid stages via Paystack (course.initializeStageInlinePayment
 *    + course.verifyStagePayment)
 * 3. Redirecting to the course player once enrolled and paid.
 */
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "wouter";
import { ArrowLeft, ArrowRight, Check, CreditCard, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import PaystackInlineModal, {
  type PaystackInlineProduct,
} from "@/components/PaystackInlineModal";

const fmtKes = (amount: number) => `KES ${amount.toLocaleString()}`;

interface StageRow {
  stage: number;
  amountKes: number;
  paymentStatus: string;
  paystackReference?: string;
}

export default function CourseEnrollment() {
  const { slug } = useParams<{ slug: string }>();
  const [, navigate] = useLocation();
  const { user, isAuthenticated, loading: authLoading } = useAuth({
    redirectOnUnauthenticated: true,
    redirectPath: `/courses/${slug ?? ""}/enroll`,
  });

  const courseQuery = trpc.content.coursesGet.useQuery(slug ?? "", {
    enabled: Boolean(slug),
  });

  const enrollmentStateQuery = trpc.content.enrollmentState.useQuery(
    { courseSlug: slug ?? "" },
    { enabled: isAuthenticated && Boolean(slug) }
  );

  const enrollMutation = trpc.content.enroll.useMutation({
    onSuccess: () => {
      void enrollmentStateQuery.refetch();
    },
    onError: err => toast.error(err.message),
  });

  const initializeStage = trpc.course.initializeStageInlinePayment.useMutation({
    onSuccess: () => {
      void enrollmentStateQuery.refetch();
    },
    onError: err => toast.error(err.message),
  });

  const verifyStage = trpc.course.verifyStagePayment.useMutation({
    onSuccess: () => {
      toast.success("Payment confirmed");
      void enrollmentStateQuery.refetch();
    },
    onError: err => toast.error(err.message),
  });

  const course = courseQuery.data?.course;
  const enrollmentState = enrollmentStateQuery.data;

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f3e8]">
        <Loader2 className="h-10 w-10 animate-spin text-[#16243d]" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-[var(--fg-muted)]">
        <h2 className="text-[var(--fg)] text-lg font-bold">Course not found</h2>
        <p className="mt-2">No published course matches that slug.</p>
        <Button asChild>
          <Link href="/courses">Browse courses</Link>
        </Button>
      </div>
    );
  }

  if (courseQuery.isError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-[var(--fg-danger)]">
        <h2 className="text-[var(--fg)] text-lg font-bold">
          Unable to load course
        </h2>
        <p className="mt-2">
          {String(courseQuery.error?.message ?? courseQuery.error)}
        </p>
      </div>
    );
  }

  // Already enrolled and can access → go to player.
  if (
    isAuthenticated &&
    enrollmentState &&
    enrollmentState.canAccess
  ) {
    return null;
  }

  const stages: StageRow[] = enrollmentState?.stages ?? [];
  const unpaidStages = stages.filter(s => s.paymentStatus !== "paid");
  const alreadyEnrolled = Boolean(enrollmentState);
  const enrollmentId = enrollmentState?.enrollmentId ?? null;

  const [paymentProduct, setPaymentProduct] =
    useState<PaystackInlineProduct | null>(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  const handleEnroll = useCallback(() => {
    if (!enrollmentId) {
      enrollMutation.mutate({ courseSlug: course.slug });
    }
  }, [course.slug, enrollmentId, enrollMutation]);

  const handlePayStage = useCallback(
    async (stage: StageRow) => {
      if (!enrollmentId || !user?.email) {
        toast.error("Enrollment not found", {
          description: "Please enroll in the course first.",
        });
        return;
      }
      try {
        const result = await initializeStage.mutateAsync({
          enrollmentId,
          stage: stage.stage,
        });
        if ((result as { paid?: boolean }).paid) {
          toast.success("Stage already paid");
          return;
        }
        const payment = result as {
          paid: boolean;
          authorizationUrl?: string;
          reference: string;
        };
        setPaymentProduct({
          accessCode: "",
          reference: payment.reference,
          amountKes: stage.amountKes,
          productName: course.title,
          productType: "course_stage",
          enrollmentId,
          courseSlug: course.slug,
          stage: stage.stage,
        });
        if (payment.authorizationUrl) {
          window.location.assign(payment.authorizationUrl);
        } else {
          setPaymentModalOpen(true);
        }
      } catch (error) {
        toast.error("Payment could not be started", {
          description:
            (error as { message?: string })?.message ?? "Please try again.",
        });
      }
    },
    [course.slug, course.title, enrollmentId, initializeStage, user?.email]
  );

  const handleVerify = (reference: string) => {
    verifyStage.mutate({ reference });
  };

  // Redirect to player once enrolled + paid.
  useEffect(() => {
    if (
      isAuthenticated &&
      enrollmentState &&
      enrollmentState.canAccess &&
      enrollmentState.enrollmentId
    ) {
      navigate(`/courses/${course.slug}/player`, { replace: true });
    }
  }, [
    course.slug,
    enrollmentState,
    isAuthenticated,
    navigate,
  ]);

  return (
    <div className="min-h-screen bg-[#f7f3e8] text-[var(--fg)]">
      <header className="border-b border-[#16243d]/10 bg-white/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              asChild
              variant="outline"
              size="sm"
              onClick={() => navigate(`/courses/${course.slug}`, { replace: true })}
            >
              <ArrowLeft size={16} /> Back to course
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-[var(--fg)] text-2xl font-bold tracking-tight">
            Enrol in {course.title}
          </h1>
          <p className="text-[var(--fg-muted)] text-sm mt-1">
            {course.strapline}
          </p>
        </div>

        {!alreadyEnrolled ? (
          <Card className="border-[#16243d]/10 bg-white/70">
            <CardHeader>
              <CardTitle className="text-lg font-bold">
                Start learning
              </CardTitle>
              <CardDescription>
                Create your enrolment and unlock the first module free of
                charge. Further stages require payment.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-[var(--fg-muted)] text-sm mb-6">
                You will be enrolled as{" "}
                <span className="font-semibold">
                  {user?.name ?? user?.openId ?? "a learner"}
                </span>
                .
              </p>
              <Button
                variant="brand"
                onClick={handleEnroll}
                disabled={enrollMutation.isPending}
                className="w-full"
              >
                {enrollMutation.isPending
                  ? "Enrolling..."
                  : "Enrol in course"}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="mb-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#16243d]/40 bg-[#fffaf0] px-3 py-1 text-[11px] font-black uppercase tracking-[.10em] text-[#8b5e14]">
              <Check size={14} /> Enrolled
            </span>
          </div>
        )}

        {(stages.length > 0 || unpaidStages.length > 0) && (
          <Card className="border-[#16243d]/10 bg-white/70">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Payment stages</CardTitle>
              <CardDescription>
                Pay by stage to unlock the course content.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-3">
                {stages.map(stage => {
                  const isPaid = stage.paymentStatus === "paid";
                  const isNextUnpaid =
                    unpaidStages.length > 0 &&
                    stage.stage === unpaidStages[0].stage;
                  return (
                    <div
                      key={stage.stage}
                      className="flex items-center justify-between py-3 border-b border-[#16243d]/5 last:border-0"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[var(--fg)]">
                          Stage {stage.stage}
                        </p>
                        <p className="text-xs text-[var(--fg-muted)]">
                          {fmtKes(stage.amountKes)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className={`text-xs font-bold px-2 py-1 rounded-full ${
                            isPaid
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-[#16243d]/10 text-[#16243d]"
                          }`}
                        >
                          {isPaid ? "Paid" : "Unpaid"}
                        </span>
                        {!isPaid && isNextUnpaid && (
                          <Button
                            variant="brand"
                            size="sm"
                            onClick={() => handlePayStage(stage)}
                            disabled={initializeStage.isPending}
                          >
                            {initializeStage.isPending
                              ? "Processing..."
                              : `Pay ${fmtKes(stage.amountKes)}`}
                          </Button>
                        )}
                        {!isPaid && !isNextUnpaid && (
                          <span className="text-xs text-[var(--fg-muted)]">
                            Unlocks after previous stage
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {alreadyEnrolled && unpaidStages.length === 0 && !enrollmentState?.canAccess && (
          <div className="mt-6 text-center text-[var(--fg-muted)] text-sm">
            All stages paid. Access will be enabled shortly.
          </div>
        )}
      </div>
      {paymentModalOpen && paymentProduct && (
        <PaystackInlineModal
          open={paymentModalOpen}
          product={paymentProduct}
          customerEmail={user?.email ?? ""}
          onClose={() => setPaymentModalOpen(false)}
          onSuccess={reference => {
            handleVerify(reference);
            setPaymentModalOpen(false);
            setPaymentProduct(null);
          }}
          onError={() => {
            setPaymentModalOpen(false);
            setPaymentProduct(null);
          }}
        />
      )}
    </div>
  );
}
