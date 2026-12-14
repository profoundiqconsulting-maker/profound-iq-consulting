import React, { useState, useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ChevronLeft, ChevronRight, CheckCircle2, AlertCircle } from "lucide-react";
import { z } from "zod";

// ─── Unified Registration + Enrollment Wizard ────────────────────────────────
// Combines auth.register and course.enroll into a single multi-step flow.
// Steps: 1) Account  2) Personal  3) Contact  4) Education  5) Emergency  6) Review & Enroll

const STEPS = [
  { id: "account", title: "Account", description: "Create your login credentials" },
  { id: "personal", title: "Personal Info", description: "Tell us about yourself" },
  { id: "contact", title: "Contact Details", description: "How can we reach you" },
  { id: "education", title: "Education", description: "Your academic background" },
  { id: "emergency", title: "Emergency Contact", description: "In case of emergency" },
  { id: "review", title: "Review & Enroll", description: "Confirm and submit" },
] as const;

type StepId = (typeof STEPS)[number]["id"];

interface WizardData {
  // Step 1: Account
  name: string;
  email: string;
  phone: string;
  username: string;
  password: string;
  passwordConfirm: string;
  // Step 2: Personal
  fullName: string;
  preferredName: string;
  dob: string;
  nationality: string;
  idNumber: string;
  // Step 3: Contact
  altPhone: string;
  city: string;
  address: string;
  country: string;
  postal: string;
  // Step 4: Education
  qualification: string;
  fieldOfStudy: string;
  institution: string;
  gradYear: string;
  priorCoursework: Array<{ title: string; issuer: string; date: string }>;
  // Step 5: Emergency
  ecName: string;
  ecRelation: string;
  ecPhone: string;
  ecEmail: string;
  // Step 6: Declaration
  declaration: boolean;
  signature: string;
  signDate: string;
  // Meta
  courseSlug: string;
  portal: string;
}

const INITIAL_DATA: WizardData = {
  name: "", email: "", phone: "", username: "", password: "", passwordConfirm: "",
  fullName: "", preferredName: "", dob: "", nationality: "", idNumber: "",
  altPhone: "", city: "", address: "", country: "", postal: "",
  qualification: "", fieldOfStudy: "", institution: "", gradYear: "", priorCoursework: [],
  ecName: "", ecRelation: "", ecPhone: "", ecEmail: "",
  declaration: false, signature: "", signDate: new Date().toISOString().slice(0, 10),
  courseSlug: "", portal: "general",
};

interface UnifiedAuthEnrollmentWizardProps {
  courseSlug: string;
  portal?: string;
  onSuccess?: (result: { enrollmentId: number; learnerId: string }) => void;
  onCancel?: () => void;
}

export function UnifiedAuthEnrollmentWizard({
  courseSlug,
  portal = "general",
  onSuccess,
  onCancel,
}: UnifiedAuthEnrollmentWizardProps) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<WizardData>({ ...INITIAL_DATA, courseSlug, portal });
  const [errors, setErrors] = useState<Partial<Record<keyof WizardData, string>>>({});
  const queryClient = useQueryClient();

  const registerMutation = trpc.auth.register.useMutation();
  const enrollMutation = trpc.course.enroll.useMutation();

  const registerAndEnroll = useMutation({
    mutationFn: async (payload: WizardData) => {
      const regResult = await registerMutation.mutateAsync({
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        username: payload.username || undefined,
        password: payload.password,
        portal: payload.portal,
      });

      const enrollResult = await enrollMutation.mutateAsync({
        courseSlug: payload.courseSlug,
        name: payload.fullName || payload.name,
        email: payload.email,
        consent: true as const,
        application: {
          fullName: payload.fullName || payload.name,
          preferredName: payload.preferredName || "",
          dob: payload.dob,
          nationality: payload.nationality,
          idNumber: payload.idNumber,
          email: payload.email,
          phone: payload.phone,
          altPhone: payload.altPhone || "",
          city: payload.city,
          address: payload.address,
          country: payload.country,
          postal: payload.postal || "",
          qualification: payload.qualification,
          fieldOfStudy: payload.fieldOfStudy,
          institution: payload.institution,
          gradYear: payload.gradYear,
          credentials: [],
          ecName: payload.ecName,
          ecRelation: payload.ecRelation,
          ecPhone: payload.ecPhone,
          ecEmail: payload.ecEmail || "",
          declaration: true,
          signature: payload.signature,
          signDate: payload.signDate,
        },
      });

      return { registration: regResult, enrollment: enrollResult };
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["auth.me"] });
      onSuccess?.({
        enrollmentId: result.enrollment.enrollmentId,
        learnerId: (result.registration as any).learnerId ?? "",
      });
    },
  });

  const updateField = useCallback((field: keyof WizardData, value: any) => {
    setData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }, []);

  const validateStep = (stepIndex: number): boolean => {
    const newErrors: Partial<Record<keyof WizardData, string>> = {};
    switch (stepIndex) {
      case 0: // Account
        if (!data.name.trim()) newErrors.name = "Name is required";
        if (!data.email.trim()) newErrors.email = "Email is required";
        if (!data.phone.trim()) newErrors.phone = "Phone is required";
        if (data.password.length < 10) newErrors.password = "Password must be at least 10 characters";
        if (data.password !== data.passwordConfirm) newErrors.passwordConfirm = "Passwords must match";
        break;
      case 1: // Personal
        if (!data.fullName.trim()) newErrors.fullName = "Full name is required";
        if (!data.dob) newErrors.dob = "Date of birth is required";
        if (!data.nationality.trim()) newErrors.nationality = "Nationality is required";
        if (!data.idNumber.trim()) newErrors.idNumber = "ID number is required";
        break;
      case 2: // Contact
        if (!data.city.trim()) newErrors.city = "City is required";
        if (!data.address.trim()) newErrors.address = "Address is required";
        if (!data.country.trim()) newErrors.country = "Country is required";
        break;
      case 3: // Education
        if (!data.qualification.trim()) newErrors.qualification = "Qualification is required";
        if (!data.fieldOfStudy.trim()) newErrors.fieldOfStudy = "Field of study is required";
        if (!data.institution.trim()) newErrors.institution = "Institution is required";
        if (!data.gradYear.trim()) newErrors.gradYear = "Graduation year is required";
        break;
      case 4: // Emergency
        if (!data.ecName.trim()) newErrors.ecName = "Emergency contact name is required";
        if (!data.ecRelation.trim()) newErrors.ecRelation = "Relationship is required";
        if (!data.ecPhone.trim()) newErrors.ecPhone = "Emergency phone is required";
        break;
      case 5: // Review
        if (!data.declaration) newErrors.declaration = "You must accept the declaration";
        if (!data.signature.trim()) newErrors.signature = "Signature is required";
        break;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const goNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(s + 1, STEPS.length - 1));
    }
  };

  const goPrev = () => setStep((s) => Math.max(s - 1, 0));

  const handleSubmit = () => {
    if (validateStep(step)) {
      registerAndEnroll.mutate(data);
    }
  };

  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <Card className="mx-auto w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="text-lg font-bold">Register & Enroll</CardTitle>
        <Progress value={progress} className="mt-2" />
        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
          {STEPS.map((s, i) => (
            <span key={s.id} className={i === step ? "font-bold text-foreground" : ""}>
              {s.title}
            </span>
          ))}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {registerAndEnroll.isError && (
          <div className="flex items-center gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4" />
            {(registerAndEnroll.error as any)?.message ?? "Registration failed. Please try again."}
          </div>
        )}

        {/* Step 0: Account */}
        {step === 0 && (
          <div className="space-y-3">
            <div>
              <Label>Full Name</Label>
              <Input value={data.name} onChange={(e) => updateField("name", e.target.value)} />
              {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
            </div>
            <div>
              <Label>Email</Label>
              <Input type="email" value={data.email} onChange={(e) => updateField("email", e.target.value)} />
              {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
            </div>
            <div>
              <Label>Phone</Label>
              <Input value={data.phone} onChange={(e) => updateField("phone", e.target.value)} />
              {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
            </div>
            <div>
              <Label>Username (optional)</Label>
              <Input value={data.username} onChange={(e) => updateField("username", e.target.value)} />
            </div>
            <div>
              <Label>Password</Label>
              <Input type="password" value={data.password} onChange={(e) => updateField("password", e.target.value)} />
              {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
            </div>
            <div>
              <Label>Confirm Password</Label>
              <Input type="password" value={data.passwordConfirm} onChange={(e) => updateField("passwordConfirm", e.target.value)} />
              {errors.passwordConfirm && <p className="text-xs text-destructive">{errors.passwordConfirm}</p>}
            </div>
          </div>
        )}

        {/* Step 1: Personal */}
        {step === 1 && (
          <div className="space-y-3">
            <div>
              <Label>Full Legal Name</Label>
              <Input value={data.fullName} onChange={(e) => updateField("fullName", e.target.value)} />
              {errors.fullName && <p className="text-xs text-destructive">{errors.fullName}</p>}
            </div>
            <div>
              <Label>Preferred Name</Label>
              <Input value={data.preferredName} onChange={(e) => updateField("preferredName", e.target.value)} />
            </div>
            <div>
              <Label>Date of Birth</Label>
              <Input type="date" value={data.dob} onChange={(e) => updateField("dob", e.target.value)} />
              {errors.dob && <p className="text-xs text-destructive">{errors.dob}</p>}
            </div>
            <div>
              <Label>Nationality</Label>
              <Input value={data.nationality} onChange={(e) => updateField("nationality", e.target.value)} />
              {errors.nationality && <p className="text-xs text-destructive">{errors.nationality}</p>}
            </div>
            <div>
              <Label>ID / Passport Number</Label>
              <Input value={data.idNumber} onChange={(e) => updateField("idNumber", e.target.value)} />
              {errors.idNumber && <p className="text-xs text-destructive">{errors.idNumber}</p>}
            </div>
          </div>
        )}

        {/* Step 2: Contact */}
        {step === 2 && (
          <div className="space-y-3">
            <div>
              <Label>Alternate Phone</Label>
              <Input value={data.altPhone} onChange={(e) => updateField("altPhone", e.target.value)} />
            </div>
            <div>
              <Label>City</Label>
              <Input value={data.city} onChange={(e) => updateField("city", e.target.value)} />
              {errors.city && <p className="text-xs text-destructive">{errors.city}</p>}
            </div>
            <div>
              <Label>Address</Label>
              <Input value={data.address} onChange={(e) => updateField("address", e.target.value)} />
              {errors.address && <p className="text-xs text-destructive">{errors.address}</p>}
            </div>
            <div>
              <Label>Country</Label>
              <Input value={data.country} onChange={(e) => updateField("country", e.target.value)} />
              {errors.country && <p className="text-xs text-destructive">{errors.country}</p>}
            </div>
            <div>
              <Label>Postal Code</Label>
              <Input value={data.postal} onChange={(e) => updateField("postal", e.target.value)} />
            </div>
          </div>
        )}

        {/* Step 3: Education */}
        {step === 3 && (
          <div className="space-y-3">
            <div>
              <Label>Highest Qualification</Label>
              <Input value={data.qualification} onChange={(e) => updateField("qualification", e.target.value)} />
              {errors.qualification && <p className="text-xs text-destructive">{errors.qualification}</p>}
            </div>
            <div>
              <Label>Field of Study</Label>
              <Input value={data.fieldOfStudy} onChange={(e) => updateField("fieldOfStudy", e.target.value)} />
              {errors.fieldOfStudy && <p className="text-xs text-destructive">{errors.fieldOfStudy}</p>}
            </div>
            <div>
              <Label>Institution</Label>
              <Input value={data.institution} onChange={(e) => updateField("institution", e.target.value)} />
              {errors.institution && <p className="text-xs text-destructive">{errors.institution}</p>}
            </div>
            <div>
              <Label>Graduation Year</Label>
              <Input value={data.gradYear} onChange={(e) => updateField("gradYear", e.target.value)} />
              {errors.gradYear && <p className="text-xs text-destructive">{errors.gradYear}</p>}
            </div>
          </div>
        )}

        {/* Step 4: Emergency */}
        {step === 4 && (
          <div className="space-y-3">
            <div>
              <Label>Emergency Contact Name</Label>
              <Input value={data.ecName} onChange={(e) => updateField("ecName", e.target.value)} />
              {errors.ecName && <p className="text-xs text-destructive">{errors.ecName}</p>}
            </div>
            <div>
              <Label>Relationship</Label>
              <Input value={data.ecRelation} onChange={(e) => updateField("ecRelation", e.target.value)} />
              {errors.ecRelation && <p className="text-xs text-destructive">{errors.ecRelation}</p>}
            </div>
            <div>
              <Label>Emergency Phone</Label>
              <Input value={data.ecPhone} onChange={(e) => updateField("ecPhone", e.target.value)} />
              {errors.ecPhone && <p className="text-xs text-destructive">{errors.ecPhone}</p>}
            </div>
            <div>
              <Label>Emergency Email (optional)</Label>
              <Input type="email" value={data.ecEmail} onChange={(e) => updateField("ecEmail", e.target.value)} />
            </div>
          </div>
        )}

        {/* Step 5: Review */}
        {step === 5 && (
          <div className="space-y-3">
            <div className="rounded-md bg-muted p-4 text-sm">
              <p className="font-semibold">Account: {data.name} ({data.email})</p>
              <p>Phone: {data.phone}</p>
              <p>Course: {data.courseSlug}</p>
              <p>Full Name: {data.fullName || data.name}</p>
              <p>Qualification: {data.qualification}</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={data.declaration}
                onChange={(e) => updateField("declaration", e.target.checked)}
                id="declaration"
              />
              <Label htmlFor="declaration">I declare that all information provided is accurate and complete.</Label>
            </div>
            {errors.declaration && <p className="text-xs text-destructive">{errors.declaration}</p>}
            <div>
              <Label>Digital Signature</Label>
              <Input value={data.signature} onChange={(e) => updateField("signature", e.target.value)} placeholder="Type your full name" />
              {errors.signature && <p className="text-xs text-destructive">{errors.signature}</p>}
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between pt-4">
          <Button type="button" variant="outline" onClick={step === 0 ? onCancel : goPrev} disabled={registerAndEnroll.isPending}>
            <ChevronLeft className="mr-1 h-4 w-4" />
            {step === 0 ? "Cancel" : "Back"}
          </Button>
          {step < STEPS.length - 1 ? (
            <Button type="button" onClick={goNext}>
              Next <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          ) : (
            <Button type="button" onClick={handleSubmit} disabled={registerAndEnroll.isPending}>
              {registerAndEnroll.isPending ? "Submitting..." : "Register & Enroll"}
              <CheckCircle2 className="ml-1 h-4 w-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default UnifiedAuthEnrollmentWizard;

