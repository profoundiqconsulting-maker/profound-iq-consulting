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
import { Loader2, Plus, Building, MapPin, GraduationCap, Users } from "lucide-react";
import {
  createInstitution,
  listInstitutions,
  getInstitution,
  createCampus,
  listCampuses,
  createDepartment,
  listDepartments,
  createFaculty,
  listFaculties,
  createSchool,
  listSchools,
  createProgramme,
  listProgrammes,
  getInstitutionalAnalytics,
} from "@/lib/ai";
import DashboardLayout from "@/components/DashboardLayout";

export default function InstitutionManagement() {
  const [institutions, setInstitutions] = useState<Array<Record<string, unknown>>>([]);
  const [selectedInstitution, setSelectedInstitution] = useState<Record<string, unknown> | null>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newInstName, setNewInstName] = useState("");
  const [newInstCode, setNewInstCode] = useState("");
  const [newInstType, setNewInstType] = useState("SCHOOL");

  useEffect(() => {
    loadInstitutions();
  }, []);

  const loadInstitutions = async () => {
    setLoading(true);
    try {
      const insts = await listInstitutions();
      setInstitutions(insts);
    } catch (err) {
      console.error("Failed to load institutions:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateInstitution = async () => {
    if (!newInstName.trim() || !newInstCode.trim()) return;
    setCreating(true);
    try {
      await createInstitution({
        institution_code: newInstCode,
        institution_name: newInstName,
        institution_type: newInstType,
      });
      setNewInstName("");
      setNewInstCode("");
      await loadInstitutions();
    } catch (err) {
      console.error("Failed to create institution:", err);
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
    <DashboardLayout title="Institutional Management">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              Institutional Management
            </h1>
            <p className="text-[var(--muted-foreground)]">
              Manage institutions, campuses, departments, faculties, schools,
              and programmes with multi-tenant isolation.
            </p>
          </div>
          <Button variant="brand" onClick={() => setActiveTab("overview")}>
            Overview
          </Button>
        </div>

        <Separator />

        {/* Institution Creation */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Register Institution</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-[var(--muted-foreground)]">Institution Code *</label>
                <input
                  className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
                  value={newInstCode}
                  onChange={(e) => setNewInstCode(e.target.value)}
                  placeholder="e.g., KNEC"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--muted-foreground)]">Institution Name *</label>
                <input
                  className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
                  value={newInstName}
                  onChange={(e) => setNewInstName(e.target.value)}
                  placeholder="e.g., Nairobi High School"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--muted-foreground)]">Type</label>
                <select
                  className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
                  value={newInstType}
                  onChange={(e) => setNewInstType(e.target.value)}
                >
                  <option value="SCHOOL">School</option>
                  <option value="TVET_COLLEGE">TVET College</option>
                  <option value="UNIVERSITY">University</option>
                  <option value="PROFESSIONAL_BODY">Professional Body</option>
                </select>
              </div>
              <Button
                variant="brand"
                onClick={handleCreateInstitution}
                disabled={creating || !newInstName.trim() || !newInstCode.trim()}
                className="w-full"
              >
                {creating ? "Creating..." : "Register Institution"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-[var(--border)]/50 mb-4">
          {[
            { key: "overview", label: "Overview" },
            { key: "campuses", label: "Campuses" },
            { key: "departments", label: "Departments" },
            { key: "faculties", label: "Faculties" },
            { key: "schools", label: "Schools" },
            { key: "programmes", label: "Programmes" },
          ].map((tab) => (
            <Button
              key={tab.key}
              variant={activeTab === tab.key ? "outline" : "ghost"}
              onClick={() => setActiveTab(tab.key)}
              className="border-b-2 px-3 py-2 text-sm"
              // @ts-ignore
              className={`
                border-b-2 px-3 py-2 text-sm ${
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
          <OverviewTab institutions={institutions} onSelect={setSelectedInstitution} />
        )}

        {/* Selected Institution Tabs */}
        {selectedInstitution && (
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[var(--foreground)]">
                {String(selectedInstitution?.institution_name || selectedInstitution?.institutionName)}
              </h2>
              <Badge variant="secondary" className="text-[10px]">
                {String(selectedInstitution?.institution_type || selectedInstitution?.institutionType)}
              </Badge>
            </div>

            {activeTab === "campuses" && <CampusesTab instId={Number(selectedInstitution?.institution_id || selectedInstitution?.id || 0)} />}
            {activeTab === "departments" && <DepartmentsTab instId={Number(selectedInstitution?.institution_id || selectedInstitution?.id || 0)} />}
            {activeTab === "faculties" && <FacultiesTab instId={Number(selectedInstitution?.institution_id || selectedInstitution?.id || 0)} />}
            {activeTab === "schools" && <SchoolsTab instId={Number(selectedInstitution?.institution_id || selectedInstitution?.id || 0)} />}
            {activeTab === "programmes" && <ProgrammesTab instId={Number(selectedInstitution?.institution_id || selectedInstitution?.id || 0)} />}
            {activeTab === "overview" && <InstOverviewTab instId={Number(selectedInstitution?.institution_id || selectedInstitution?.id || 0)} />}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

function OverviewTab({
  institutions,
  onSelect,
}: {
  institutions: Array<Record<string, unknown>>;
  onSelect: (inst: Record<string, unknown>) => void;
}) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Institutions</CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          {institutions.length === 0 ? (
            <p className="text-[var(--muted-foreground)] text-sm text-center py-4">
              No institutions found. Register your first institution above.
            </p>
          ) : (
            <div className="space-y-2">
              {institutions.map((inst) => (
                <div
                  key={String(inst.institution_id || inst.id || "")}
                  onClick={() => onSelect(inst)}
                  className="flex items-center justify-between p-3 rounded-lg border border-[var(--border)]/50 hover:bg-[var(--muted)]/20 cursor-pointer transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-[var(--foreground)]">
                      {String(inst.institution_name || inst.institutionName)}
                    </p>
                    <p className="text-[10px] text-[var(--muted-foreground)]">
                      {String(inst.institution_code || inst.institutionCode)} •
                      {String(inst.institution_type || inst.institutionType)}
                    </p>
                  </div>
                  <Badge variant="secondary" className="text-[10px] px-2 py-1">
                    {inst.is_active ? "Active" : "Inactive"}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function InstOverviewTab({ instId }: { instId: number }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-semibold">Institution Overview</CardTitle>
      </CardHeader>
      <CardContent className="pt-0 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCardSimple title="Campuses" value="0" icon={<MapPin className="h-5 w-5" />} />
          <StatCardSimple title="Departments" value="0" icon={<GraduationCap className="h-5 w-5" />} />
          <StatCardSimple title="Faculties" value="0" icon={<Building className="h-5 w-5" />} />
          <StatCardSimple title="Schools" value="0" icon={<Users className="h-5 w-5" />} />
        </div>
        <div className="mt-4">
          <Button variant="outline" onClick={() => {}} className="w-full">
            View Institutional Analytics
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function StatCardSimple({ title, value, icon }: { title: string; value: number | string; icon: React.ReactElement }) {
  return (
    <div className="p-3 rounded-lg border border-[var(--border)]/50 bg-[var(--muted)]/20">
      <div className="flex items-center justify-between">
        <p className="text-[9px] text-[var(--muted-foreground)]">{title}</p>
        <div className="p-1.5 bg-[var(--border)]/20 rounded">{icon}</div>
      </div>
      <p className="mt-1 text-sm font-bold text-[var(--foreground)]">{value}</p>
    </div>
  );
}

function CampusesTab({ instId }: { instId: number }) {
  const [campuses, setCampuses] = useState<Array<Record<string, unknown>>>([]);
  const [newCampusCode, setNewCampusCode] = useState("");
  const [newCampusName, setNewCampusName] = useState("");

  useEffect(() => {
    loadCampuses();
  }, [instId]);

  const loadCampuses = async () => {
    try {
      const c = await listCampuses(instId);
      setCampuses(c);
    } catch (err) {
      console.error("Failed to load campuses:", err);
    }
  };

  const handleCreateCampus = async () => {
    if (!newCampusCode.trim() || !newCampusName.trim()) return;
    try {
      await createCampus({
        institution_id: instId,
        campus_code: newCampusCode,
        campus_name: newCampusName,
      });
      setNewCampusCode("");
      setNewCampusName("");
      await loadCampuses();
    } catch (err) {
      console.error("Failed to create campus:", err);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Campuses</CardTitle>
          <CardDescription className="text-[10px]">
            Manage campuses within this institution.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
            <input
              className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
              value={newCampusCode}
              onChange={(e) => setNewCampusCode(e.target.value)}
              placeholder="Campus Code"
            />
            <input
              className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
              value={newCampusName}
              onChange={(e) => setNewCampusName(e.target.value)}
              placeholder="Campus Name"
            />
            <Button variant="brand" onClick={handleCreateCampus}>
              Add Campus
            </Button>
          </div>
          {campuses.length === 0 ? (
            <p className="text-[var(--muted-foreground)] text-sm text-center py-4">
              No campuses yet.
            </p>
          ) : (
            <div className="space-y-1">
              {campuses.map((c) => (
                <div
                  key={String(c.campus_id || c.id || "")}
                  className="flex items-center justify-between p-2 rounded border border-[var(--border)]/50"
                >
                  <span className="text-xs text-[var(--foreground)]">
                    {String(c.campus_name || c.campusName)}
                  </span>
                  <Badge variant="outline" className="text-[9px] px-2 py-1">
                    {String(c.campus_code || c.campusCode)}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function DepartmentsTab({ instId }: { instId: number }) {
  const [departments, setDepartments] = useState<Array<Record<string, unknown>>>([]);
  const [newDeptCode, setNewDeptCode] = useState("");
  const [newDeptName, setNewDeptName] = useState("");

  useEffect(() => {
    loadDepartments();
  }, [instId]);

  const loadDepartments = async () => {
    try {
      const d = await listDepartments(instId);
      setDepartments(d);
    } catch (err) {
      console.error("Failed to load departments:", err);
    }
  };

  const handleCreateDepartment = async () => {
    if (!newDeptCode.trim() || !newDeptName.trim()) return;
    try {
      await createDepartment({
        institution_id: instId,
        department_code: newDeptCode,
        department_name: newDeptName,
      });
      setNewDeptCode("");
      setNewDeptName("");
      await loadDepartments();
    } catch (err) {
      console.error("Failed to create department:", err);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Departments</CardTitle>
          <CardDescription className="text-[10px]">
            Manage academic departments within this institution.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
            <input
              className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
              value={newDeptCode}
              onChange={(e) => setNewDeptCode(e.target.value)}
              placeholder="Department Code"
            />
            <input
              className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
              value={newDeptName}
              onChange={(e) => setNewDeptName(e.target.value)}
              placeholder="Department Name"
            />
            <Button variant="brand" onClick={handleCreateDepartment}>
              Add Department
            </Button>
          </div>
          {departments.length === 0 ? (
            <p className="text-[var(--muted-foreground)] text-sm text-center py-4">
              No departments yet.
            </p>
          ) : (
            <div className="space-y-1">
              {departments.map((d) => (
                <div
                  key={String(d.department_id || d.id || "")}
                  className="flex items-center justify-between p-2 rounded border border-[var(--border)]/50"
                >
                  <span className="text-xs text-[var(--foreground)]">
                    {String(d.department_name || d.departmentName)}
                  </span>
                  <Badge variant="outline" className="text-[9px] px-2 py-1">
                    {String(d.department_code || d.departmentCode)}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function FacultiesTab({ instId }: { instId: number }) {
  const [faculties, setFaculties] = useState<Array<Record<string, unknown>>>([]);
  const [newFacultyCode, setNewFacultyCode] = useState("");
  const [newFacultyName, setNewFacultyName] = useState("");

  useEffect(() => {
    loadFaculties();
  }, [instId]);

  const loadFaculties = async () => {
    try {
      const f = await listFaculties(instId);
      setFaculties(f);
    } catch (err) {
      console.error("Failed to load faculties:", err);
    }
  };

  const handleCreateFaculty = async () => {
    if (!newFacultyCode.trim() || !newFacultyName.trim()) return;
    try {
      await createFaculty({
        institution_id: instId,
        faculty_code: newFacultyCode,
        faculty_name: newFacultyName,
      });
      setNewFacultyCode("");
      setNewFacultyName("");
      await loadFaculties();
    } catch (err) {
      console.error("Failed to create faculty:", err);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Faculties</CardTitle>
          <CardDescription className="text-[10px]">
            Manage faculties within this institution.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
            <input
              className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
              value={newFacultyCode}
              onChange={(e) => setNewFacultyCode(e.target.value)}
              placeholder="Faculty Code"
            />
            <input
              className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
              value={newFacultyName}
              onChange={(e) => setNewFacultyName(e.target.value)}
              placeholder="Faculty Name"
            />
            <Button variant="brand" onClick={handleCreateFaculty}>
              Add Faculty
            </Button>
          </div>
          {faculties.length === 0 ? (
            <p className="text-[var(--muted-foreground)] text-sm text-center py-4">
              No faculties yet.
            </p>
          ) : (
            <div className="space-y-1">
              {faculties.map((f) => (
                <div
                  key={String(f.faculty_id || f.id || "")}
                  className="flex items-center justify-between p-2 rounded border border-[var(--border)]/50"
                >
                  <span className="text-xs text-[var(--foreground)]">
                    {String(f.faculty_name || f.facultyName)}
                  </span>
                  <Badge variant="outline" className="text-[9px] px-2 py-1">
                    {String(f.faculty_code || f.facultyCode)}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function SchoolsTab({ instId }: { instId: number }) {
  const [schools, setSchools] = useState<Array<Record<string, unknown>>>([]);
  const [newSchoolCode, setNewSchoolCode] = useState("");
  const [newSchoolName, setNewSchoolName] = useState("");

  useEffect(() => {
    loadSchools();
  }, [instId]);

  const loadSchools = async () => {
    try {
      const s = await listSchools(instId);
      setSchools(s);
    } catch (err) {
      console.error("Failed to load schools:", err);
    }
  };

  const handleCreateSchool = async () => {
    if (!newSchoolCode.trim() || !newSchoolName.trim()) return;
    try {
      await createSchool({
        institution_id: instId,
        school_code: newSchoolCode,
        school_name: newSchoolName,
      });
      setNewSchoolCode("");
      setNewSchoolName("");
      await loadSchools();
    } catch (err) {
      console.error("Failed to create school:", err);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Schools</CardTitle>
          <CardDescription className="text-[10px]">
            Manage schools within this institution.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
            <input
              className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
              value={newSchoolCode}
              onChange={(e) => setNewSchoolCode(e.target.value)}
              placeholder="School Code"
            />
            <input
              className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
              value={newSchoolName}
              onChange={(e) => setNewSchoolName(e.target.value)}
              placeholder="School Name"
            />
            <Button variant="brand" onClick={handleCreateSchool}>
              Add School
            </Button>
          </div>
          {schools.length === 0 ? (
            <p className="text-[var(--muted-foreground)] text-sm text-center py-4">
              No schools yet.
            </p>
          ) : (
            <div className="space-y-1">
              {schools.map((s) => (
                <div
                  key={String(s.school_id || s.id || "")}
                  className="flex items-center justify-between p-2 rounded border border-[var(--border)]/50"
                >
                  <span className="text-xs text-[var(--foreground)]">
                    {String(s.school_name || s.schoolName)}
                  </span>
                  <Badge variant="outline" className="text-[9px] px-2 py-1">
                    {String(s.school_code || s.schoolCode)}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ProgrammesTab({ instId }: { instId: number }) {
  const [programmes, setProgrammes] = useState<Array<Record<string, unknown>>>([]);
  const [newProgCode, setNewProgCode] = useState("");
  const [newProgName, setNewProgName] = useState("");
  const [newProgLevel, setNewProgLevel] = useState("CERTIFICATE");

  useEffect(() => {
    loadProgrammes();
  }, [instId]);

  const loadProgrammes = async () => {
    try {
      const p = await listProgrammes(instId);
      setProgrammes(p);
    } catch (err) {
      console.error("Failed to load programmes:", err);
    }
  };

  const handleCreateProgramme = async () => {
    if (!newProgCode.trim() || !newProgName.trim()) return;
    try {
      await createProgramme({
        institution_id: instId,
        programme_code: newProgCode,
        programme_name: newProgName,
        qualification_level: newProgLevel,
      });
      setNewProgCode("");
      setNewProgName("");
      await loadProgrammes();
    } catch (err) {
      console.error("Failed to create programme:", err);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Programmes</CardTitle>
          <CardDescription className="text-[10px]">
            Manage academic programmes within this institution.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
            <input
              className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
              value={newProgCode}
              onChange={(e) => setNewProgCode(e.target.value)}
              placeholder="Programme Code"
            />
            <input
              className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
              value={newProgName}
              onChange={(e) => setNewProgName(e.target.value)}
              placeholder="Programme Name"
            />
            <select
              className="w-full px-3 py-2 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-sm"
              value={newProgLevel}
              onChange={(e) => setNewProgLevel(e.target.value)}
            >
              <option value="CERTIFICATE">Certificate</option>
              <option value="DIPLOMA">Diploma</option>
              <option value="DEGREE">Degree</option>
              <option value="CBET">CBET</option>
            </select>
            <Button variant="brand" onClick={handleCreateProgramme}>
              Add Programme
            </Button>
          </div>
          {programmes.length === 0 ? (
            <p className="text-[var(--muted-foreground)] text-sm text-center py-4">
              No programmes yet.
            </p>
          ) : (
            <div className="space-y-1">
              {programmes.map((p) => (
                <div
                  key={String(p.programme_id || p.id || "")}
                  className="flex items-center justify-between p-2 rounded border border-[var(--border)]/50"
                >
                  <span className="text-xs text-[var(--foreground)]">
                    {String(p.programme_name || p.programmeName)}
                  </span>
                  <Badge variant="outline" className="text-[9px] px-2 py-1">
                    {String(p.qualification_level || "")}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
