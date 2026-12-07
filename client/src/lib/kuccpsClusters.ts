/* Shared KUCCPS cluster requirements */
export interface ClusterReq { label: string; options: string[]; }

export interface ClusterDef {
  id: number;
  name: string;
  requirements: ClusterReq[];
}

export const KUCCPS_CLUSTERS: ClusterDef[] = [
  { id: 1, name: "Law", requirements: [
    { label: "Language", options: ["English", "Kiswahili"] },
    { label: "Maths/Science", options: ["Mathematics A", "Mathematics B", "Biology", "Physics", "Chemistry"] },
    { label: "Humanities", options: ["History & Govt", "Geography", "CRE", "IRE", "HRE"] },
    { label: "Any accepted", options: ["Biology", "Physics", "Chemistry", "History & Govt", "Geography", "CRE", "Home Science", "Agriculture", "Music", "French", "German"] },
  ]},
  { id: 2, name: "Business, Hospitality, Tourism", requirements: [
    { label: "Language", options: ["English", "Kiswahili"] },
    { label: "Mathematics", options: ["Mathematics A", "Mathematics B"] },
    { label: "Science or Humanities", options: ["Biology", "Physics", "Chemistry", "History & Govt", "Geography", "CRE"] },
    { label: "Any accepted", options: ["Biology", "Physics", "Chemistry", "History & Govt", "Geography", "CRE", "Home Science", "Agriculture", "Music", "French", "German"] },
  ]},
  { id: 5, name: "Engineering", requirements: [
    { label: "Mathematics", options: ["Mathematics A"] },
    { label: "Physics", options: ["Physics"] },
    { label: "Chemistry", options: ["Chemistry"] },
    { label: "Language", options: ["English", "Kiswahili"] },
  ]},
  { id: 7, name: "Computer Science, IT", requirements: [
    { label: "Mathematics", options: ["Mathematics A"] },
    { label: "Physics", options: ["Physics"] },
    { label: "Language", options: ["English", "Kiswahili"] },
    { label: "Science or Humanities", options: ["Biology", "Chemistry", "History & Govt", "Geography", "CRE"] },
  ]},
  { id: 13, name: "Medicine, Nursing, Pharmacy", requirements: [
    { label: "Biology", options: ["Biology"] },
    { label: "Chemistry", options: ["Chemistry"] },
    { label: "Maths or Physics", options: ["Mathematics A", "Physics"] },
    { label: "Language", options: ["English", "Kiswahili"] },
  ]},
  { id: 10, name: "Actuarial, Maths, Stats", requirements: [
    { label: "Mathematics", options: ["Mathematics A"] },
    { label: "Language", options: ["English", "Kiswahili"] },
    { label: "Science", options: ["Biology", "Physics", "Chemistry"] },
    { label: "Any accepted", options: ["History & Govt", "Geography", "CRE", "Home Science", "Agriculture", "Music", "French", "German"] },
  ]},
  { id: 14, name: "History, Archaeology, Geography", requirements: [
    { label: "History & Govt", options: ["History & Govt"] },
    { label: "Language", options: ["English", "Kiswahili"] },
    { label: "Maths or Science", options: ["Mathematics A", "Mathematics B", "Biology", "Physics", "Chemistry"] },
    { label: "Any accepted", options: ["Biology", "Physics", "Chemistry", "History & Govt", "Geography", "CRE", "Home Science", "Agriculture", "Music", "French", "German"] },
  ]},
  { id: 15, name: "Agriculture, Food, Environment", requirements: [
    { label: "Biology", options: ["Biology"] },
    { label: "Chemistry", options: ["Chemistry"] },
    { label: "Maths", options: ["Mathematics A", "Mathematics B"] },
    { label: "Physics/Geography/Agriculture", options: ["Physics", "Geography", "Agriculture"] },
  ]},
];
