/* PIQ Career Guidance "Discover my pathway" matcher (profoundiqconsulting.com/discover).
   Keyword interest → Senior School pathway/track/subject matching, replicating the
   source page's chips, tags, match cards, career lists and combinations. */

export const DISCOVER_CHIPS = [
  "I love singing",
  "fixing cars",
  "helping sick people",
  "business and selling",
  "coding and computers",
] as const;

export const COMMON_SUBJECTS = [
  "English",
  "Kiswahili",
  "Mathematics",
  "Community Service Learning",
] as const;

export const COMPULSORY_NOTE =
  "Four compulsory subjects plus three electives makes the seven. Kiswahili may be taken as Kenya Sign Language. The combinations below are the approved sets of three.";

export type DiscoverSubjectData = {
  careersShown: string[];
  careersOther: string[];
  combinationsCount: number;
  combinationsSample: string[];
};

export type DiscoverCard = {
  pathway: string;
  track: string;
  /** Pathway accent used for the card header when shown as a secondary match. */
  accent: string;
  percent: number;
  subjects: string[];
  /** All subjects in the track (primary subjects first when relevant). */
  trackSubjects: string[];
  careersShown: string[];
  careersOther: string[];
  combinationsCount: number;
  combinationsSample: string[];
};

export type DiscoverMatch = {
  tags: string[];
  best: DiscoverCard;
  others: DiscoverCard[];
};

const PATHWAY_ACCENTS: Record<string, string> = {
  STEM: "#0f6ea8",
  "Social Sciences": "#073f63",
  "Arts and Sports Science": "#2e8b57",
};

const TRACK_SUBJECTS: Record<string, string[]> = {
  Arts: ["Music & Dance", "Fine Arts", "Theatre & Film"],
  "Technical Studies": [
    "Power Mechanics",
    "Aviation",
    "Building & Construction",
    "Electricity",
    "Marine & Fisheries",
    "Media Technology",
    "Metal Work",
    "Wood Work",
  ],
  "Pure Sciences": [
    "Biology",
    "Literature in English",
    "History & Citizenship",
    "Chemistry",
    "General Science",
    "Physics",
  ],
  "Applied Sciences": ["Computer Studies", "Agriculture", "Home Science"],
  "Humanities & Business Studies": [
    "Business Studies",
    "Christian Religious Education",
    "Geography",
    "Hindu Religious Education",
    "History & Citizenship",
    "Islamic Religious Education",
  ],
  "Languages & Literature": [
    "Literature in English",
    "Arabic",
    "Fasihi ya Kiswahili",
    "French",
    "German",
    "Indigenous Language",
    "Mandarin Chinese",
    "Sign Language",
  ],
};

const SUBJECT_DATA: Record<string, DiscoverSubjectData> = {
  "Music & Dance": {
    careersShown: [
      "Choreographer",
      "Music Producer",
      "Music Teacher",
      "Musician",
      "Performing Artist",
      "Sound Engineer",
      "Voice Coach",
    ],
    careersOther: [
      "Actor",
      "Animator",
      "Art Teacher",
      "Artist",
      "Curator",
      "Fashion Designer",
      "Film Director",
      "Film Producer",
      "Graphic Designer",
      "Illustrator",
      "Interior Designer",
      "Multimedia Designer",
      "Photographer",
      "Scriptwriter",
      "Theatre Artist",
    ],
    combinationsCount: 23,
    combinationsSample: [
      "Fine Arts, Music & Dance, Arabic",
      "Fine Arts, Music & Dance, Business Studies",
      "Fine Arts, Music & Dance, Christian Religious Education",
      "Fine Arts, Music & Dance, Computer Studies",
      "Fine Arts, Music & Dance, Fasihi ya Kiswahili",
      "Fine Arts, Music & Dance, French",
    ],
  },
  "Fine Arts": {
    careersShown: [
      "Animator",
      "Art Teacher",
      "Artist",
      "Curator",
      "Fashion Designer",
      "Graphic Designer",
      "Illustrator",
      "Interior Designer",
      "Multimedia Designer",
      "Photographer",
    ],
    careersOther: [
      "Actor",
      "Choreographer",
      "Film Director",
      "Film Producer",
      "Music Producer",
      "Music Teacher",
      "Musician",
      "Performing Artist",
      "Scriptwriter",
      "Sound Engineer",
      "Theatre Artist",
      "Voice Coach",
    ],
    combinationsCount: 32,
    combinationsSample: [
      "Fine Arts, Music & Dance, Arabic",
      "Fine Arts, Music & Dance, Business Studies",
      "Fine Arts, Music & Dance, Christian Religious Education",
      "Fine Arts, Music & Dance, Computer Studies",
      "Fine Arts, Music & Dance, Fasihi ya Kiswahili",
      "Fine Arts, Music & Dance, French",
    ],
  },
  "Power Mechanics": {
    careersShown: ["Automotive Technician", "Driver", "Mechanical Engineer"],
    careersOther: [
      "Aerospace Engineer",
      "Air Traffic Controller",
      "Architect",
      "Aviation Technician",
      "Carpenter",
      "Civil Engineer",
      "Electrical Engineer",
      "Electrician",
      "Film Editor",
      "Fisheries Officer",
      "Marine Biologist",
      "Media Producer",
      "Naval Engineer",
      "Oceanographer",
      "Pilot",
      "Plumber",
      "Quantity Surveyor",
      "Solar Energy Specialist",
      "Welder",
    ],
    combinationsCount: 24,
    combinationsSample: [
      "Biology, Business Studies, Power Mechanics",
      "Biology, Geography, Power Mechanics",
      "Business Studies, Chemistry, Power Mechanics",
      "Business Studies, Computer Studies, Power Mechanics",
      "Business Studies, General Science, Power Mechanics",
      "Business Studies, Home Science, Power Mechanics",
    ],
  },
  "Computer Studies": {
    careersShown: [
      "App Developer",
      "Cybersecurity Analyst",
      "Data Scientist",
      "Network Engineer",
      "Software Developer",
      "Web Developer",
    ],
    careersOther: [
      "Agricultural Extension Officer",
      "Agronomist",
      "Caterer",
      "Chef",
      "Dietitian",
      "Hairdresser & Barber",
      "Hotel Manager",
      "Housekeeper",
      "Tailor",
      "Waiter",
    ],
    combinationsCount: 56,
    combinationsSample: [
      "Agriculture, Aviation, Computer Studies",
      "Agriculture, Biology, Computer Studies",
      "Agriculture, Building & Construction, Computer Studies",
      "Agriculture, Business Studies, Computer Studies",
      "Agriculture, Chemistry, Computer Studies",
      "Agriculture, Computer Studies, Electricity",
    ],
  },
  "Business Studies": {
    careersShown: [
      "Accountant",
      "Bank Manager",
      "Banker",
      "Business Consultant",
      "Customs Officer",
      "Economist",
      "Entrepreneur",
      "Financial Analyst",
      "Human Resource Officer",
      "Marketing Manager",
      "Procurement Officer",
      "Real Estate Agent",
    ],
    careersOther: [
      "Archivist",
      "Chaplain",
      "Community Development Officer",
      "Counsellor",
      "Diplomat",
      "Environmental Manager",
      "Firefighter",
      "GIS Analyst",
      "Historian",
      "Immigration Officer",
      "Lawyer",
      "Museum Curator",
      "Police Officer",
      "Policy Analyst",
      "Prison Officer",
      "Public Administrator",
      "Social Worker",
      "Soldier (Defence Forces)",
      "Teacher",
      "Urban Planner",
    ],
    combinationsCount: 61,
    combinationsSample: [
      "Agriculture, Business Studies, Geography",
      "Arabic, Business Studies, Christian Religious Education",
      "Arabic, Business Studies, Geography",
      "Arabic, Business Studies, Hindu Religious Education",
      "Arabic, Business Studies, History & Citizenship",
      "Arabic, Business Studies, Islamic Religious Education",
    ],
  },
  Biology: {
    careersShown: [
      "Biotechnologist",
      "Clinical Officer",
      "Lab Technician",
      "Medical Doctor",
      "Nurse",
      "Pharmacist",
      "Veterinarian",
    ],
    careersOther: [
      "Biochemist",
      "Chemist",
      "Environmental Scientist",
      "Food Scientist",
      "Physicist",
      "Research Scientist",
    ],
    combinationsCount: 23,
    combinationsSample: [
      "Agriculture, Biology, Chemistry",
      "Aviation, Biology, Chemistry",
      "Biology, Building & Construction, Chemistry",
      "Biology, Business Studies, Chemistry",
      "Biology, Chemistry, Computer Studies",
      "Physics, Biology, Chemistry",
    ],
  },
};

const LANGUAGES_MULTI_DATA: DiscoverSubjectData = {
  careersShown: [
    "Author",
    "Content Creator",
    "Copywriter",
    "Editor",
    "Journalist",
    "Publisher",
    "Speechwriter",
    "Writer",
  ],
  careersOther: [
    "Communication Officer",
    "Foreign Correspondent",
    "Interpreter",
    "Language Teacher",
    "Sign Language Interpreter",
    "Tourism Guide",
    "Translator",
  ],
  combinationsCount: 78,
  combinationsSample: [
    "Arabic, French, History & Citizenship",
    "Arabic, History & Citizenship, Sign Language",
    "Arabic, Indigenous Language, Literature in English",
    "Business Studies, Fasihi ya Kiswahili, Literature in English",
    "Business Studies, Indigenous Language, Literature in English",
    "Christian Religious Education, Indigenous Language, Literature in English",
  ],
};

type DiscoverRule = {
  tag: string;
  keywords: string[];
  subject: string;
  pathway: string;
  track: string;
  percent: number;
};

const RULES: DiscoverRule[] = [
  {
    tag: "Singing",
    keywords: ["sing"],
    subject: "Music & Dance",
    pathway: "Arts and Sports Science",
    track: "Arts",
    percent: 95,
  },
  {
    tag: "Drawing and painting",
    keywords: ["drawing", "paint", "draw"],
    subject: "Fine Arts",
    pathway: "Arts and Sports Science",
    track: "Arts",
    percent: 90,
  },
  {
    tag: "Repairing machinery",
    keywords: ["fix", "repair", "mend"],
    subject: "Power Mechanics",
    pathway: "STEM",
    track: "Technical Studies",
    percent: 93,
  },
  {
    tag: "Cars and engines",
    keywords: ["car", "engine", "mechanic", "garage"],
    subject: "Power Mechanics",
    pathway: "STEM",
    track: "Technical Studies",
    percent: 93,
  },
  {
    tag: "Coding and computers",
    keywords: ["coding", "programming", "code"],
    subject: "Computer Studies",
    pathway: "STEM",
    track: "Applied Sciences",
    percent: 95,
  },
  {
    tag: "Computers",
    keywords: ["computer"],
    subject: "Computer Studies",
    pathway: "STEM",
    track: "Applied Sciences",
    percent: 95,
  },
  {
    tag: "Business and trade",
    keywords: ["business", "trade", "trading"],
    subject: "Business Studies",
    pathway: "Social Sciences",
    track: "Humanities & Business Studies",
    percent: 93,
  },
  {
    tag: "Selling and enterprise",
    keywords: ["selling", "sell", "enterprise"],
    subject: "Business Studies",
    pathway: "Social Sciences",
    track: "Humanities & Business Studies",
    percent: 93,
  },
  {
    tag: "Caring for the sick",
    keywords: ["sick", "illness", "caring"],
    subject: "Biology",
    pathway: "STEM",
    track: "Pure Sciences",
    percent: 90,
  },
  {
    tag: "Speaking to people",
    keywords: ["speaking", "talking", "helping", "communicat", "people"],
    subject: "Literature in English",
    pathway: "STEM",
    track: "Pure Sciences",
    percent: 90,
  },
  {
    tag: "Police and keeping people safe",
    keywords: ["police", "safe", "people"],
    subject: "History & Citizenship",
    pathway: "STEM",
    track: "Pure Sciences",
    percent: 90,
  },
];

const DOCTOR_RULE: DiscoverRule = {
  tag: "Doctors and hospitals",
  keywords: ["doctor", "hospital", "patient", "medical", "clinic"],
  subject: "Biology",
  pathway: "STEM",
  track: "Pure Sciences",
  percent: 92,
};

function buildCard(
  pathway: string,
  track: string,
  percent: number,
  subjects: string[],
  data: DiscoverSubjectData,
): DiscoverCard {
  return {
    pathway,
    track,
    accent: PATHWAY_ACCENTS[pathway] ?? "#0f6ea8",
    percent,
    subjects,
    trackSubjects: TRACK_SUBJECTS[track] ?? subjects,
    careersShown: data.careersShown,
    careersOther: data.careersOther,
    combinationsCount: data.combinationsCount,
    combinationsSample: data.combinationsSample,
  };
}

/** Match free-text interests to PIQ pathway cards. Returns null when nothing matches. */
export function matchDiscover(raw: string): DiscoverMatch | null {
  const input = raw.trim().toLowerCase();
  if (!input) return null;

  const hit = (rule: DiscoverRule) =>
    rule.keywords.some(keyword => input.includes(keyword));

  // Doctor/hospital phrasing maps straight to Biology, as on the source page.
  if (hit(DOCTOR_RULE)) {
    return {
      tags: [DOCTOR_RULE.tag],
      best: buildCard("STEM", "Pure Sciences", 92, ["Biology"], SUBJECT_DATA.Biology),
      others: [],
    };
  }

  const matched = RULES.filter(hit);
  if (matched.length === 0) return null;

  const tags: string[] = [];
  for (const rule of matched) {
    if (!tags.includes(rule.tag)) tags.push(rule.tag);
  }

  // Group by pathway + track, preserving first-seen order.
  type Group = { pathway: string; track: string; percent: number; subjects: string[] };
  const groups: Group[] = [];
  for (const rule of matched) {
    let group = groups.find(g => g.pathway === rule.pathway && g.track === rule.track);
    if (!group) {
      group = { pathway: rule.pathway, track: rule.track, percent: rule.percent, subjects: [] };
      groups.push(group);
    }
    group.percent = Math.max(group.percent, rule.percent);
    if (!group.subjects.includes(rule.subject)) group.subjects.push(rule.subject);
  }

  groups.sort((a, b) => b.percent - a.percent);
  const [bestGroup, ...otherGroups] = groups;

  const dataFor = (group: Group): DiscoverSubjectData =>
    SUBJECT_DATA[group.subjects[0]] ??
    SUBJECT_DATA.Biology;

  const best = buildCard(
    bestGroup.pathway,
    bestGroup.track,
    bestGroup.percent,
    bestGroup.subjects,
    dataFor(bestGroup),
  );

  const others: DiscoverCard[] = otherGroups.map(group =>
    buildCard(group.pathway, group.track, group.percent, group.subjects, dataFor(group)),
  );

  // Caring + speaking + safety interests also fit Languages & Literature (source behaviour).
  const pureTriple =
    best.track === "Pure Sciences" &&
    best.subjects.includes("Biology") &&
    best.subjects.includes("Literature in English") &&
    best.subjects.includes("History & Citizenship");
  if (pureTriple && !others.some(card => card.track === "Languages & Literature")) {
    others.push(
      buildCard(
        "Social Sciences",
        "Languages & Literature",
        83,
        [...best.subjects],
        LANGUAGES_MULTI_DATA,
      ),
    );
  }

  return { tags, best, others };
}
