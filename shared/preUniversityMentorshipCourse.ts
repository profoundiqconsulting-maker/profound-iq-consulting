/**
 * Mentoring Course: Essential Life Skills — single source of truth.
 *
 * Curriculum: 7 modules x 7 lessons = 49 lessons, 10 sections per lesson,
 * 10-question end-of-module quiz per module (70 questions total: 7 MCQ
 * from the lesson simulations + 3 True/False statements). Every lesson
 * also carries an authoritative quote/finding, a named theoretical
 * framework, a labelled worked-example chart, and an interactive
 * sequence exercise (see LessonEnhancements rendering).
 * Modules (Kenyan teens' essential life skills):
 *   M1 Money & Budgeting · M2 Personal Healthcare & First Aid ·
 *   M3 Social Skills & Manners · M4 Organization & Presentation ·
 *   M5 Communication & Behaviour · M6 Coping with Emotions ·
 *   M7 Problem-Solving.
 * The course catalog (CourseWorkspace) adapts this definition; the preUni
 * server procedures serve it directly. Lesson ids use the stable
 * `pre-uni-m{module}-lesson-{lesson}` scheme so stored progress remains
 * valid across content revisions.
 */
import { enrichCourseLesson } from "./lessonEnrichment";

export type PreUniLessonSection = {
  heading: string;
  body: string;
  callout?: string;
};
export type PreUniLessonSimulation = {
  prompt: string;
  options: string[];
  feedback: string[];
};
export type PreUniLessonResponseTask = {
  id: string;
  prompt: string;
  placeholder: string;
  required: boolean;
};
export type PreUniLessonIllustration = {
  label: string;
  caption: string;
  accent: string;
  explanatory: string;
  applicational: string;
  experiential: string;
  visualUrl: string;
  visualAlt: string;
  experientialQuestion: string;
  experientialOptions: string[];
  experientialFeedback: string[];
  experientialReflectionPrompt: string;
};
export type PreUniLessonQuote = {
  text: string;
  attribution: string;
  kind: "quote" | "finding";
};
export type PreUniLessonFramework = {
  title: string;
  source: string;
  summary: string;
  steps: string[];
};
export type PreUniLessonChart = {
  title: string;
  kind: "bar" | "line";
  unit: string;
  labels: string[];
  values: number[];
  caption: string;
};
export type PreUniLessonExercise = {
  kind?: "sequence" | "cloze" | "match" | "judge";
  prompt: string;
  items: string[];
  blankedSentence?: string;
  options?: string[];
  answer?: string;
  pairs?: { term: string; definition: string }[];
  statement?: string;
  statementTrue?: boolean;
  explanation?: string;
};
export type PreUniCourseLesson = {
  id: string;
  title: string;
  summary: string;
  outcome: string;
  durationMinutes: number;
  objectives: string[];
  sections: PreUniLessonSection[];
  example: { context: string; move: string; result: string };
  simulation: PreUniLessonSimulation;
  responseTasks: PreUniLessonResponseTask[];
  deepDive: string;
  reflectionPrompt: string;
  keyTakeaway: string;
  illustration: PreUniLessonIllustration;
  quote: PreUniLessonQuote;
  framework: PreUniLessonFramework;
  chart: PreUniLessonChart;
  exercise: PreUniLessonExercise;
  milestone: string;
};
export type PreUniQuizQuestion = {
  id: string;
  prompt: string;
  options: string[];
  correctOption: number;
  format: "mcq" | "trueFalse";
  sourceLessonId: string;
  sourceLessonTitle: string;
  explanation: string;
  optionExplanations: string[];
};
export type PreUniCourseModule = {
  id: string;
  title: string;
  promise: string;
  milestone: string;
  lessons: PreUniCourseLesson[];
  quiz: PreUniQuizQuestion[];
};
export type PreUniCourseDefinition = {
  slug: string;
  title: string;
  strapline: string;
  description: string;
  audience: string;
  duration: string;
  outcomes: readonly string[];
  priceKes: number;
  stageAmountsKes: readonly number[];
  modules: PreUniCourseModule[];
  category: "Communication & Career";
  skillLevel: "Foundation";
  coverImage: string;
};

const motifAlts = [
  "A rising pathway connecting insight to purposeful action.",
  "A circular feedback loop connecting observation, interpretation, action, and learning.",
  "A decision matrix with a marker moving toward a high-value quadrant.",
  "An iceberg showing visible behaviour above deeper assumptions and systems.",
  "A bridge connecting theory to everyday practice.",
  "Steps rising toward a goal marker, one level at a time.",
  "A radar sweep locating signals across fields of interest and strength.",
] as const;

type EnhancementSeed = { text: string; attribution: string; kind: "quote" | "finding" };

const LESSON_QUOTES: EnhancementSeed[] = [
  { text: "Money is a tool for living well, not a measure of your worth — manage it deliberately and it serves your goals.", attribution: "Module 1 synthesis: budgeting skills", kind: "finding" },
  { text: "A budget is telling your money where to go instead of wondering where it went.", attribution: "Attributed to John C. Maxwell", kind: "quote" },
  { text: "What gets recorded gets remembered; what gets reviewed gets managed.", attribution: "Module 1 synthesis: financial records", kind: "finding" },
  { text: "Save first, spend what remains — the order of operations is the whole habit.", attribution: "Module 1 synthesis: savings first", kind: "finding" },
  { text: "The wise buyer compares cost per unit, not the size of the packet or the loudness of the advert.", attribution: "Module 1 synthesis: judging market value", kind: "finding" },
  { text: "Between stimulus and response there is a space. In that space lies your power to choose.", attribution: "Attributed to Viktor Frankl", kind: "quote" },
  { text: "A written one-month plan turns money from a monthly surprise into a monthly decision.", attribution: "Module 1 synthesis: money plan portfolio", kind: "finding" },
  { text: "Health is not valued until sickness comes.", attribution: "Proverb (attributed to Thomas Fuller)", kind: "quote" },
  { text: "Rest, fluids, and watchful care resolve many minor illnesses — escalation is a skill, not a failure.", attribution: "Module 2 synthesis: home care and escalation", kind: "finding" },
  { text: "Knowing when to seek care early is worth more than enduring symptoms bravely and late.", attribution: "Module 2 synthesis: timely care-seeking", kind: "finding" },
  { text: "Clean the wound, cover the wound, and get proper help — first aid buys time safely.", attribution: "Module 2 synthesis: wound care sequence", kind: "finding" },
  { text: "In an emergency: stay calm, call for help, do the simple safe steps, and hand over to professionals.", attribution: "Module 2 synthesis: emergency response order", kind: "finding" },
  { text: "Daily habits — food, sleep, movement, cleanliness — protect health more than crisis responses do.", attribution: "Module 2 synthesis: preventive habits", kind: "finding" },
  { text: "A stocked kit and a written health card turn panic into procedure.", attribution: "Module 2 synthesis: preparedness portfolio", kind: "finding" },
  { text: "Manners are the gentle language of respect that lets strangers become neighbours.", attribution: "Module 3 synthesis: manners and respect", kind: "finding" },
  { text: "Shared interests are bridges: hobbies turn strangers into companions.", attribution: "Module 3 synthesis: pursuing hobbies", kind: "finding" },
  { text: "Friendship is tested less by big speeches than by small promises kept.", attribution: "Module 3 synthesis: maintaining friendships", kind: "finding" },
  { text: "Good conversation is half listening — people feel heard before they feel persuaded.", attribution: "Module 3 synthesis: conversation and courtesy", kind: "finding" },
  { text: "Valuing people is showing it: gratitude expressed, help offered, wrongs repaired.", attribution: "Module 3 synthesis: nurturing relationships", kind: "finding" },
  { text: "Respect crosses age, faith, and background — courtesy that depends on sameness is not yet character.", attribution: "Module 3 synthesis: respect across differences", kind: "finding" },
  { text: "Confidence in company is built by practice: greet, join, listen, contribute, repair.", attribution: "Module 3 synthesis: social confidence plan", kind: "finding" },
  { text: "A place for everything, and everything in its place.", attribution: "Proverb, popularised by Benjamin Franklin", kind: "quote" },
  { text: "Organization is a system you can run tired, hungry, and hurried — not a mood you must feel.", attribution: "Module 4 synthesis: organisation systems", kind: "finding" },
  { text: "Checklists convert memory into reliability; organised people blunder less because the system remembers.", attribution: "Module 4 synthesis: checklists and reliability", kind: "finding" },
  { text: "Dress for the occasion, fit, and cleanliness — appearance communicates before words do.", attribution: "Module 4 synthesis: personal presentation", kind: "finding" },
  { text: "Clean, ironed, folded: cared-for clothes carry their owner with quiet confidence.", attribution: "Module 4 synthesis: clothing care", kind: "finding" },
  { text: "Read the label, mind the fabric, mend early — small maintenance prevents big replacements.", attribution: "Module 4 synthesis: fabric labels and repairs", kind: "finding" },
  { text: "Order kept daily in small resets beats order restored in rare, exhausting clean-ups.", attribution: "Module 4 synthesis: daily reset routine", kind: "finding" },
  { text: "Communication works when the receiver understands — clarity is a courtesy.", attribution: "Module 5 synthesis: clear communication", kind: "finding" },
  { text: "Seek first to understand, then to be understood.", attribution: "Stephen R. Covey, The 7 Habits of Highly Effective People", kind: "quote" },
  { text: "Owning a mistake quickly costs pride once; hiding it costs trust repeatedly.", attribution: "Module 5 synthesis: responsibility", kind: "finding" },
  { text: "A real apology names the wrong, says sorry plainly, and changes the behaviour.", attribution: "Module 5 synthesis: apologising well", kind: "finding" },
  { text: "Character is what you repeatedly do when nobody is checking.", attribution: "Module 5 synthesis: healthy behaviour", kind: "finding" },
  { text: "Morality is standing for what is right, especially when it costs you something.", attribution: "Module 5 synthesis: morality and conscience", kind: "finding" },
  { text: "Words commit us; kept words build the reputation relationships run on.", attribution: "Module 5 synthesis: communication commitments", kind: "finding" },
  { text: "No emotion is bad or good. Emotions are signals; actions are choices.", attribution: "Module 6 synthesis: accepting emotions", kind: "finding" },
  { text: "Self-management is the pause between feeling and doing — think and act, rather than react.", attribution: "Module 6 synthesis: think before reacting", kind: "finding" },
  { text: "Impulse spends in minutes what consequences collect for months.", attribution: "Module 6 synthesis: avoiding impulsive decisions", kind: "finding" },
  { text: "Loneliness is eased by connection routines, not by waiting to feel less lonely first.", attribution: "Module 6 synthesis: coping with loneliness", kind: "finding" },
  { text: "Stress managed early in small doses rarely grows into crisis later.", attribution: "Module 6 synthesis: stress management", kind: "finding" },
  { text: "Movement, prayer or meditation, music, and honest talk are trained responses, not weaknesses.", attribution: "Module 6 synthesis: healthy coping routes", kind: "finding" },
  { text: "A toolkit written while calm is available when feelings run high.", attribution: "Module 6 synthesis: coping toolkit", kind: "finding" },
  { text: "Problems faced step by step shrink; problems avoided grow in the dark.", attribution: "Module 7 synthesis: facing problems", kind: "finding" },
  { text: "The first step in solving a problem is naming exactly what is bothering you and why.", attribution: "Module 7 synthesis: identifying the problem", kind: "finding" },
  { text: "Options listed before judging multiply the chances of a wise choice.", attribution: "Module 7 synthesis: generating solutions", kind: "finding" },
  { text: "Weigh each option by its likely result, cost, and risk — not by which feels easiest now.", attribution: "Module 7 synthesis: analysing options", kind: "finding" },
  { text: "A decision is complete when it has an owner, an action, and a review date.", attribution: "Module 7 synthesis: deciding and acting", kind: "finding" },
  { text: "Test the chosen solution against reality, then adjust — solving is a loop, not a leap.", attribution: "Module 7 synthesis: apply and review", kind: "finding" },
  { text: "Adults are made by handled problems: define, list, weigh, decide, act, review.", attribution: "Module 7 synthesis: problem-solving portfolio", kind: "finding" },
];

type FrameworkSeed = { title: string; source: string; steps: string[] };

const MODULE_FRAMEWORKS: FrameworkSeed[] = [
  {
    title: "Earn, Plan, Record, Review",
    source: "Personal-budgeting practice: income is planned against needs and wants, tracked daily, and reviewed weekly against the plan",
    steps: [
      "Plan: list income and split it into needs, wants, and savings before spending begins",
      "Spend deliberately: apply {term} at the moment of choice, not after the money is gone",
      "Record: log every expense the same day, however small",
      "Review: compare actuals with the budget weekly and adjust one line at a time",
    ],
  },
  {
    title: "Prevent, Care, Escalate, Record",
    source: "Basic personal-health guidance: daily prevention, safe home care for minor illness, timely professional escalation, and kept health records",
    steps: [
      "Prevent: protect {term} with hygiene, balanced food, sleep, and a clean environment",
      "Care: manage minor illness at home with rest, fluids, and label-directed remedies only",
      "Escalate: seek a clinician promptly when warning signs appear or symptoms persist",
      "Record: keep your health card, medicines list, and emergency contacts updated",
    ],
  },
  {
    title: "Meet, Join, Nurture, Repair",
    source: "Social-skills synthesis: courtesy opens contact, shared activities build friendship, appreciation sustains it, and repair restores it",
    steps: [
      "Meet: approach others with greetings, courtesy, and genuine listening",
      "Join: use {term} through hobbies and clubs to meet like-minded people",
      "Nurture: keep promises, show gratitude, and invest time in the relationship",
      "Repair: apologise for friction quickly and restore warmth before it cools",
    ],
  },
  {
    title: "Place, Store, Reset, Improve",
    source: "Kaizen home organisation: a fixed place for everything, storage by frequency of use, a daily reset, and weekly small improvements",
    steps: [
      "Place: assign one fixed home to everything you own and label it",
      "Store: arrange items by how often you use them, daily-use items within reach",
      "Reset: restore {term} to order in a short evening reset, every day",
      "Improve: fix one friction point weekly — the search, the pile, the missed item",
    ],
  },
  {
    title: "Prepare, Listen, Own, Repair",
    source: "Respectful-communication practice (after Covey): prepare the message, listen to understand, own your part, and repair harm promptly",
    steps: [
      "Prepare: decide the message and the words that carry it without offence",
      "Listen: seek to understand the other person before you assert your view",
      "Own: accept your share of every mistake and act on {term} without excuses",
      "Repair: apologise cleanly, make amends, and follow through on your word",
    ],
  },
  {
    title: "Name, Pause, Choose, Act",
    source: "Emotion-regulation practice (after Gross): identify the feeling, pause the reaction, choose a healthy response, then act and review",
    steps: [
      "Name: accept and label the emotion — no feeling is bad or good, it is information",
      "Pause: create a gap between feeling and action; breathe, step away, count",
      "Choose: select a healthy response to {term} instead of the first impulse",
      "Act and review: carry out the chosen response and note what helped you cope",
    ],
  },
  {
    title: "Define, List, Weigh, Decide, Review",
    source: "Reflective problem-solving sequence (after Dewey): define the problem, generate options, weigh consequences, decide, act, and check the result",
    steps: [
      "Define: state the problem in one sentence — how is today different from how you want it to be?",
      "List: write down every possible solution before judging any of them",
      "Weigh: test each option of {term} against its likely result, cost, and risk",
      "Decide, act, review: choose the best fit, apply it, then check whether it worked",
    ],
  },
];

type ChartSeed = { title: string; kind: "bar" | "line"; unit: string; labels: string[]; values: number[]; caption: string };

const MODULE_CHARTS: ChartSeed[] = [
  { title: "Where one month's money goes", kind: "bar", unit: "KES '000 in the month (worked example)", labels: ["Food & essentials", "Transport", "School items", "Airtime & data", "Saving"], values: [12, 3, 4, 2, 3], caption: "Worked example. Replace these bars with your own records from the practice experiment." },
  { title: "Evening energy across the week", kind: "line", unit: "energy / 10 (worked example)", labels: ["Mon", "Tue", "Wed", "Thu", "Fri"], values: [6, 7, 6, 8, 7], caption: "Worked example. Plot your own daily energy and sleep alongside to spot the habits that lift it." },
  { title: "Social time by activity in a week", kind: "bar", unit: "hours per week (worked example)", labels: ["Family time", "Friends", "Clubs & hobbies", "Helping others"], values: [6, 4, 3, 2], caption: "Worked example. Replace these bars with your own one-week social-time log." },
  { title: "Minutes lost searching each day", kind: "bar", unit: "minutes per day (worked example)", labels: ["Mon", "Tue", "Wed", "Thu", "Fri"], values: [15, 10, 18, 8, 12], caption: "Worked example. Track your own search minutes before and after installing fixed places." },
  { title: "Calm, respectful conversations held", kind: "line", unit: "conversations per week (worked example)", labels: ["Week 1", "Week 2", "Week 3", "Week 4"], values: [1, 2, 2, 3], caption: "Worked example. Count your own calm, respectful conversations weekly as the habit builds." },
  { title: "Evening calm check-ins", kind: "line", unit: "calm / 10 (worked example)", labels: ["Mon", "Tue", "Wed", "Thu", "Fri"], values: [5, 6, 4, 7, 8], caption: "Worked example. Plot your own evening calm scores and note which coping steps helped." },
  { title: "Problem-solving steps completed", kind: "bar", unit: "steps done / 5 (worked example)", labels: ["Defined", "Options listed", "Options weighed", "Decision made", "Result reviewed"], values: [5, 4, 3, 2, 1], caption: "Worked example. Score your own current problem against the same five steps." },
];

type ExerciseSeed = { items: string[] };

const MODULE_EXERCISES: ExerciseSeed[] = [
  { items: ["Record every expense for seven days", "Sort expenses into needs and wants", "Build next month's budget on paper", "Set a savings target with a date", "Review actual spending against the budget"] },
  { items: ["Keep your body and surroundings clean daily", "Eat balanced meals and sleep enough", "Care for minor illness safely at home", "Watch for red-flag warning signs", "Visit a clinician promptly when needed"] },
  { items: ["Greet people warmly and listen fully", "Join a hobby or club activity", "Keep a small promise to a friend", "Thank and appreciate someone specific", "Repair a small misunderstanding quickly"] },
  { items: ["Give every item a fixed home place", "Store things by frequency of use", "Reset your space every evening", "Use a checklist before school or outings", "Improve one storage spot every week"] },
  { items: ["Prepare your message clearly in advance", "Listen first, then speak respectfully", "Admit a mistake promptly and plainly", "Apologise and make amends for harm", "Follow through on the word you gave"] },
  { items: ["Name the feeling you are carrying", "Pause before reacting to it", "Choose one healthy response", "Talk, move, pray, or write it out", "Review what helped you cope"] },
  { items: ["Define the problem in one sentence", "List several possible solutions", "Weigh each option's likely result", "Choose one option and act on it", "Review the result and adjust"] },
];


type PreUniLessonSeed = {
  t: string;
  o: string;
  k: [string, string][];
  c: string;
  m: string;
  s: [string, string, string];
  d: string;
  e: string;
  p: string;
  so: [string, string, string];
  sf: [string, string, string];
  tk: string;
  r: string;
};

type PreUniModuleSeed = {
  title: string;
  milestone: string;
  artifact: string;
  promise: string;
  wrongDefinition: string;
  integration: { p: string; o: [string, string, string, string]; e: string };
  tf: { statement: string; answer: boolean; explanation: string }[];
  lessons: PreUniLessonSeed[];
};

const PRE_UNI_CURRICULUM: PreUniModuleSeed[] = [
  {
    title: "Money & Budgeting Skills: Spend, Save, and Plan Well",
    milestone: "Mentoring Course — Module 1: Money & Budgeting Skills",
    artifact: "One-month personal budget and savings plan (Lesson 7 portfolio)",
    promise:
      "Build the money habits adulthood demands: make a budget and keep it, record your spending, open and feed a savings account, and judge prices like a careful buyer — so earnings serve your comfort instead of controlling you.",
    wrongDefinition:
      "Spending whatever arrives, keeping no records, and hoping money remains at month-end.",
    integration: {
      p: "Amina receives KES 6,000 from her holiday job. Which first-week move best launches the money system this module teaches?",
      o: [
        "Record the income, split it in her budget into needs, wants, and a dated savings target, and log every expense for the week.",
        "Spend the money on items she has wanted, keeping receipts only if problems arise.",
        "Keep the cash in her bag uncounted, trusting that money lasts when she is careful.",
        "Lend part to a friend at interest and plan to budget only when money runs low.",
      ],
      e: "Correct: money skill is a system, not a mood. Recording, budgeting, and a dated savings target turn sporadic income into planned progress; unrecorded cash always leaks away.",
    },
    tf: [
      {
        statement: "A budget assigns expected income to needs, wants, and saving before the month begins.",
        answer: true,
        explanation: "the budget is a written pre-commitment: income is allocated to essentials, capped wants, and a saving line decided in advance, then reviewed weekly.",
      },
      {
        statement: "Keeping cash uncounted in your bag is a reliable way to know exactly what you have spent.",
        answer: false,
        explanation: "uncounted cash is invisible leakage; same-day written records are what reveal where small daily spending actually goes.",
      },
      {
        statement: "Saving whatever remains after spending is the module's recommended savings habit.",
        answer: false,
        explanation: "the habit taught is save first: move the saving amount off the top on payday, then budget the rest.",
      },
    ],
    lessons: [
      {
        t: "Why Money Skills Matter: From Earning to Managing",
        o: "By the end of this lesson you can explain why employability alone does not produce financial comfort, and name the money habits that bridge the gap.",
        k: [
          ["Financial literacy", "The knowledge and habits needed to earn, spend, save, borrow, and protect money wisely across everyday life."],
          ["Money management", "The repeatable system — budget, records, saving, and price judgement — that converts income into stability and comfort."],
        ],
        c: "Education gives knowledge and employability, but it rarely teaches a graduate to manage earnings, control spending, or save consistently. Money may not be the most important thing in life, yet it is vital for a comfortable one: school fees, transport, food, data, and emergencies all pass through it. Financial literacy closes that gap. It begins with a simple shift of identity — from 'someone who receives money' to 'someone who directs money'. In this module you will build that direction with four core skills: budgeting and sticking to it, keeping financial records, saving in an account, and assessing the real market value of what you buy.",
        m: "The mechanism is intention before spending. Money that arrives without a plan gets absorbed by whichever want appears first — airtime, snacks, a matatu ride you could have walked. Money assigned beforehand (this much for food, this much for transport, this much saved today) resists impulse because every shilling already has a job. Teenagers who practise this on small amounts — pocket money, holiday earnings, HELB support later — carry the habit into their first salary, when the amounts and temptations are larger.",
        s: [
          "Brian, 19, started a supermarket job in Nakuru earning KES 28,000 a month. By the 20th he was borrowing from colleagues; by month-end, his phone was off for lack of airtime. Brian could earn — he simply had no system between earning and spending.",
          "His older sister set a rule for the next salary: on payday, move KES 5,000 to savings first, write a simple budget for rent, food, transport and airtime, and record each expense in a notebook.",
          "Two months later Brian still spent on enjoyment, but month-end no longer meant borrowing, and his savings account held KES 10,000 — the first buffer he had ever built.",
        ],
        d: "Deep dive — financial literacy is a life skill, not a talent. Surveys across many countries find the same pattern: people who keep records and save regularly report far less money anxiety than higher earners who do neither. Two dangers to name early: lifestyle creep, where spending rises automatically with income, and borrowing to fund wants, where interest quietly taxes every future month. The antidotes are boring and effective — a written budget, daily records, and paying yourself first. None requires mathematics beyond addition and subtraction.",
        e: "Module 1 artifact, step 1: open your money notebook (paper or phone notes) and start your records today. Write down every amount you receive and spend for the next seven days without judging yourself — observation first, correction next.",
        p: "Your cousin earns well but borrows every month-end. Which explanation best fits this module's diagnosis?",
        so: [
          "He can earn but has no management system — no budget, records, or saving habit between income and spending.",
          "His salary is secretly too small, so nothing he does matters until he earns more.",
          "Borrowing is normal for young workers and needs no change while he is young.",
        ],
        sf: [
          "Correct: the gap is management, not earning. Budgeting, recording, and saving-first convert the same income into comfort.",
          "Income level matters, but month-end borrowing with zero saved usually signals leakage, not destiny.",
          "Normalising monthly borrowing trains the most expensive habit a young worker can build.",
        ],
        tk: "Earning starts the story; budgeting, records, and saving are what make money serve a comfortable life.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Making a Budget — and Sticking to It",
        o: "By the end of this lesson you can draft a simple monthly budget that separates needs from wants and assigns every shilling a job before the month begins.",
        k: [
          ["Budget", "A written plan that assigns expected income to spending categories and saving before the period begins, so money is directed rather than discovered spent."],
          ["Needs vs wants", "Needs are essential costs (food, transport, school items, airtime for schoolwork contact); wants are enjoyable but optional (extra snacks, fashion, entertainment)."],
        ],
        c: "A budget answers one question in advance: when money arrives, where does it go? Start with income — pocket money, holiday earnings, family support. List needs first, honestly priced: food, transport to school or work, required school items, soap and toiletries, airtime. Then wants, with limits you set calmly now rather than negotiably at the shop counter. Finally, saving comes off the top as its own line — many households use a rough 50/30/20 guide (essentials, flexible spending, saving and debt repayment), adapted to real income. The budget's power is not precision; it is pre-decision. Sticking to it means reviewing weekly and adjusting one line with reasons, not abandoning the plan at the first overspend.",
        m: "The mechanism is pre-commitment. Choices made in advance, when calm, bind choices made later, when tempted. A teenager who has written 'airtime: KES 500 this month' meets a data-bundle offer with a rule, not a negotiation with himself. Weekly review keeps the budget alive: if transport costs more than planned, you trim a want deliberately instead of silently eating into savings. Sticking to a budget is therefore not rigidity — it is conscious adjustment, recorded.",
        s: [
          "Wanjiku receives KES 4,000 monthly from her parents at boarding school. Her budget: food supplements 1,500, toiletries 600, airtime 500, transport home 800, saving 600.",
          "In week two, a classmate's birthday treats temptation appears. Wanjiku checks her budget — the treats line is already spent — so she contributes a card and her baking help instead of cash.",
          "At month-end her saving line is intact and she still enjoyed the month. The budget, not her willpower at the counter, did the refusing.",
        ],
        d: "Deep dive — why budgets fail: (1) fantasy income — budgeting money you merely hope to receive; (2) no categories — 'miscellaneous' becomes a hiding place for leakage; (3) no review date — an unreviewed budget is a wish. Fix each: budget only confirmed income, name every shilling's category, and review every Sunday for ten minutes. Also budget for irregular needs (school trips, replacement shoes) by saving a small monthly slice into a 'soon-come' envelope or account sub-goal, so predictable surprises stop breaking the plan.",
        e: "Module 1 artifact, step 2: draft your budget for next month — confirmed income at the top, needs priced at real costs, wants with firm limits, and a saving line decided before anything else. Keep it where you will see it weekly.",
        p: "Mid-month, your transport costs exceed the budget line because fares rose. What is the budget-faithful response?",
        so: [
          "Review the budget, confirm the fare change, and trim a want category by the same amount so the saving line survives.",
          "Abandon the budget for the rest of the month since it no longer fits reality.",
          "Keep spending exactly as planned and let the shortfall come from future months unnoticed.",
        ],
        sf: [
          "Correct: sticking to a budget means conscious adjustment — one line moves, another compensates, saving is protected.",
          "A budget that cannot bend will break; adjust it deliberately instead of discarding it.",
          "Silent borrowing from future months is exactly the leakage a budget exists to prevent.",
        ],
        tk: "Decide where money goes before the month starts; adjust the plan weekly — never abandon it silently.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Keeping Financial Records You Can Trust",
        o: "By the end of this lesson you can keep a simple daily money record and use it to find where your spending actually leaks.",
        k: [
          ["Financial record", "A dated note of money received and spent — amount, item, and category — kept the same day so the record matches reality."],
          ["Spending leak", "A small, repeated, unnoticed expense (daily snacks, forgotten subscriptions, impulse airtime) that quietly drains a budget."],
        ],
        c: "Memory is a poor accountant: it remembers the big purchase and forgets the twelve small ones. A financial record fixes that. For each transaction note the date, amount, item, and category — a line in a notebook, a phone note, or a spreadsheet. M-Pesa confirmations help, but cash spending still needs writing down. Review weekly: total each category, compare with your budget lines, and hunt for leaks — the KES 80 snack five days a week is KES 1,600 a month, a school trip or a term's airtime. Records also protect you socially: when money goes missing or a debt is disputed, dated notes settle arguments that memory would only prolong.",
        m: "The mechanism is visibility. Behaviour changes when it becomes countable: teenagers who log for one week routinely discover that 'small' daily spending rivalled their food budget. Recording also slows impulse — writing 'snacks KES 150' at the counter introduces a ten-second pause in which the budget can speak. Over a month, records become evidence for better decisions: which transport option truly costs less, which month the fares rise, and whether the saving line kept its promise.",
        s: [
          "Otieno, a Form 3 boarder, kept KES 3,000 for the term and ran dry by week five. His teacher challenged him to log everything for one week at the school kiosk and on trips home.",
          "The log shocked him: KES 120 daily on snacks and a KES 300 weekend spend on games he did not remember choosing. Together: over KES 1,400 in leaks from a KES 3,000 budget.",
          "Next term Otieno set a kiosk cap of KES 500 weekly, written in his record book. The same allowance now lasted the term, with a small saving intact.",
        ],
        d: "Deep dive — good records share three habits: same-day entry (end-of-week reconstruction invents data), complete capture (income as well as spending, so balances reconcile), and weekly totals (a record nobody reads is decoration). Keep receipts or M-Pesa messages for larger items. For shared expenses — a group contribution, a fare split — note who paid and who owes; records turn loans between friends from memory contests into settled facts. If writing feels slow, a structured phone note with date-amount-item lines works; the medium matters less than the discipline.",
        e: "Module 1 artifact, step 3: continue your seven-day record from Lesson 1, then total each category and circle your largest leak. Write one corrective cap for it in your budget.",
        p: "You are sure your money 'just disappears' despite small purchases. Which move reveals the truth fastest?",
        so: [
          "Log every receipt and spend same-day for a week, total the categories, and compare them with your budget lines.",
          "Ask friends where they think your money goes and adjust by their guesses.",
          "Skip recording and simply try to spend less next month by willpower.",
        ],
        sf: [
          "Correct: leaks are invisible to memory and obvious in a dated record reviewed weekly.",
          "Friends see fragments; your own dated record sees the whole pattern.",
          "Unmeasured intentions repeat the same month; measurement is what changes it.",
        ],
        tk: "Record same-day, total weekly — leaks you can see are leaks you can fix.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Opening a Savings Account and Building the Habit",
        o: "By the end of this lesson you can explain how a savings account protects money from impulse and structure a first saving goal with a date.",
        k: [
          ["Savings account", "A bank or regulated savings account that holds your money apart from daily spending, making saving deliberate and withdrawal a conscious act."],
          ["Savings goal", "A named target with an amount and a date (e.g. 'KES 10,000 for school shoes by December'), funded by a fixed weekly or monthly amount."],
        ],
        c: "Cash kept in a pocket or bag is spending waiting for permission — every purchase is affordable because the money is right there. A savings account changes the physics: money moves into a separate home, withdrawal takes intention, and the balance becomes visible progress. Opening one needs a parent or guardian involved where you are underage; banks and Saccos offer junior accounts, and mobile money wallets can serve as a first savings tool when used with a clear rule. The account matters less than the habit: pay yourself first — transfer the saving amount the moment income arrives, before wants compete for it. Small, regular deposits beat occasional large intentions.",
        m: "The mechanism is separation plus automation of decision. When saving leaves the same day income arrives, there is nothing left to 'decide' later at the shop. A named goal with a date converts saving from vague virtue into arithmetic: KES 10,000 by December from June means KES 250 weekly — specific enough to act on, small enough to survive a tight week. Watching the balance grow also rewires motivation: after months of deposits, withdrawing for impulse feels like undoing visible work, which is precisely the friction that protects savings.",
        s: [
          "Faith, 17, sold second-hand clothes online but spent each payout within days. With her mother she opened a junior savings account and set a goal: KES 15,000 for a laptop fund by her January birthday.",
          "Every payout, Faith transferred 30% to the account before anything else, recording the deposit in her money book.",
          "By December the account held KES 13,200 — short of target, so she added January's first payout and bought the laptop without borrowing. The account's separation, not her income, made the difference.",
        ],
        d: "Deep dive — choose the account by safety and access rules, not by gifts or freebies: confirm the institution is regulated, understand any fees, and agree withdrawal rules with your guardian (for predictable goals, an account that discourages casual withdrawal protects better). Never chase 'double your money' schemes promising quick returns — if a savings opportunity sounds too good to be true, it is a fraud risk, and earned money deserves scepticism. Keep your PINs private, confirm deposits on statements or messages, and reconcile the balance monthly against your record book.",
        e: "Module 1 artifact, step 4: with a parent or guardian, open (or designate) your savings account or wallet, name your first savings goal with amount and date, and compute the weekly deposit it requires. Make the first deposit today, however small.",
        p: "Saving feels impossible because 'nothing is left at month-end'. Which change applies this module's solution?",
        so: [
          "Transfer a fixed saving amount into a separate account on the day income arrives, before spending begins.",
          "Save whatever remains at month-end if the month happens to go well.",
          "Keep cash savings at home and trust yourself not to touch them during temptations.",
        ],
        sf: [
          "Correct: pay-yourself-first plus separation removes the daily negotiation that always defeats saving.",
          "Residual saving rarely happens — unplanned months end at zero by design.",
          "Home cash faces daily temptation with zero friction; friction is the protection.",
        ],
        tk: "Separate the money, save first, and give the goal a name, an amount, and a date.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Judging What Things Should Cost: Market Value Basics",
        o: "By the end of this lesson you can assess a purchase's basic market value by unit price, comparison, and quality — and spot pricing tricks before paying.",
        k: [
          ["Unit price", "The cost per standard measure (per kilogram, per litre, per piece) that makes different pack sizes honestly comparable."],
          ["Market value", "What a good or service normally costs among sellers in your area at a fair quality — the reference price against which any single offer is judged."],
        ],
        c: "Buyers who cannot judge market value overpay quietly for years. The core skill is comparison: price per unit, not per packet. A 2 kg bag at KES 380 costs KES 190 per kilo; a 1 kg bag at KES 210 looks cheaper to carry but costs more per kilo. Compare the same quality across two or three sellers — the market, a supermarket, and a local shop — and note the normal range for items you buy often: unga, rice, soap, fares, airtime bundles. Quality qualifies price: the cheapest shoes that fail in a month cost more than mid-priced shoes that last a year. Assess value as price for expected use and life, not price alone.",
        m: "The mechanism is reference pricing. Once you know that fare is KES 150, soap KES 120, and a genuine bundle costs a known amount, abnormal prices announce themselves — overcharging, urgency tricks ('last piece, pay now'), and brand premiums you may choose but should choose knowingly. Sellers sense informed buyers and quote them fairly; uninformed hurry is the most expensive shopping style there is. Keeping a short 'usual prices' list in your record book operationalises this: check before you pay, every time, until it is reflex.",
        s: [
          "Kamau needed school shoes. A hawker offered 'leather' shoes at KES 1,800; a nearby shop charged KES 2,400 for a branded pair Kamau's cousin had worn for two years.",
          "Kamau compared: hawker shoes of thin stitching typically lasted a term, making the year's cost KES 5,400 in replacements, against KES 2,400 lasting two years.",
          "He bought the shop pair, recorded the decision and prices, and by the following year his cost-per-year reasoning had saved his family roughly KES 3,000.",
        ],
        d: "Deep dive — common pricing traps: giant-pack illusion (big packet, worse unit price), 'offer' anchoring (was-price invented), and urgency pressure at the till. Counter-moves: compute unit price on the spot (price ÷ size), ask the price at two other sellers, and practise walking away from pressure — a fair price is still available tomorrow from an honest seller. For services, ask the total cost before agreeing: transport to school, tailoring, printing. Value judgement also includes timing: buying soap or exercise books in bulk during fair-price seasons, where storage allows, beats emergency buying at any price.",
        e: "Module 1 artifact, step 5: build your 'usual prices' list — record the market price of ten items you buy often from two different sellers each, with unit prices where sizes differ.",
        p: "A 2-litre bottle costs KES 260 and a 1-litre KES 150. Which is the better buy for a family's monthly use?",
        so: [
          "Compare unit prices: 2-litre at KES 130 per litre beats 1-litre at KES 150, assuming you will use it before it spoils.",
          "Buy the 1-litre because the ticket price looks smaller at the counter.",
          "Buy whichever the advert calls a special offer without checking sizes.",
        ],
        sf: [
          "Correct: unit price makes pack sizes comparable; the bigger pack is cheaper per litre if it will be used in time.",
          "Ticket size misleads — per-unit cost is the honest comparison for repeat purchases.",
          "Offers frame; arithmetic decides. Check the unit price before any 'deal'.",
        ],
        tk: "Judge every purchase by unit price and usual market value — compare before you pay.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Needs, Wants, and the Impulse Pause",
        o: "By the end of this lesson you can apply a waiting rule to non-essential purchases and classify spending honestly as need, want, or impulse.",
        k: [
          ["Impulse buying", "An unplanned purchase triggered by the moment — display, discount pressure, or mood — rather than by a prior decision."],
          ["Cooling-off rule", "A personal delay (for example 24–48 hours, or until the next budget review) before buying any want above a set amount."],
        ],
        c: "Budgets rarely die from one big decision; they bleed through impulses — the displayed shoes, the '50% off ends today' banner, the snack bought while bored. The defence is classification plus delay. Ask three questions: Is it a need (health, school, transport, food)? Is it a want I planned and budgeted? Or is it an impulse — would I still want it tomorrow at full price? For wants above your personal threshold, apply a cooling-off rule: wait 24–48 hours or until Sunday's budget review. Most impulses expire during the wait; the ones that survive arrive knowingly, funded by trimming another want rather than raiding savings.",
        m: "The mechanism is separating desire from urgency. Marketers manufacture now-or-never feelings because delay kills most unplanned purchases. Your rule reclaims the timeline: the seller's deadline is not your decision deadline. Practically, keep a 'waiting list' in your record book — desired wants with their prices and the date first wanted. At the weekly review, promote survivors into next month's budget with a funding line. You still enjoy wants; you simply stop funding them accidentally.",
        s: [
          "Njeri saw trendy sneakers at KES 2,500 near the school gate — her waiting-list rule required a 48-hour wait for anything above KES 800.",
          "She listed them Monday. Wednesday, still keen, she checked her budget: sneakers were not funded, but her birthday saving goal was KES 900 short.",
          "Njeri promoted sneakers to next month's want, trimmed by skipping two planned treats, and bought them three weeks later — knowingly, without touching savings or borrowing.",
        ],
        d: "Deep dive — impulse has triggers you can audit: walking past shops hungry or bored, shopping with friends who pressure, late-night scrolling of sales. Design around them: carry only the budgeted cash amount, shop alone for planned items, and keep the waiting list visible. Emotional spending deserves naming too — buying when sad, proud, or stressed rarely satisfies the feeling and always invoices the budget. The cooling-off rule works because feelings change faster than budgets should; give feelings a day, give money a plan.",
        e: "Module 1 artifact, step 6: start your waiting list today — write every current want with its price and the date you first wanted it, and set your personal cooling-off threshold and delay in writing.",
        p: "A limited-time discount urges you to buy KES 1,800 headphones 'now or never'. Your budget has no such line. Best response?",
        so: [
          "Apply your cooling-off rule: list the headphones, wait 48 hours, and only buy if they survive to a budget review with funding identified.",
          "Buy immediately because discounts this deep rarely repeat, and adjust the budget afterwards.",
          "Borrow the difference from a friend and repay from next month's allowance.",
        ],
        sf: [
          "Correct: manufactured urgency is a sales tool, not your decision schedule. Delay exposes whether the want is real and fundable.",
          "'Never again' pressure is precisely the trick; honest prices return, and unbudgeted buys raid other lines.",
          "Borrowing for wants converts a delay problem into a debt problem.",
        ],
        tk: "Classify honestly, fund wants deliberately, and let every impulse cool off before it spends.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "My Money Plan: One Month, Fully Directed",
        o: "By the end of this lesson you can assemble your records, budget, savings goal, price list, and waiting list into a one-month money plan you will actually run.",
        k: [
          ["Money plan", "The assembled system — income, budget lines, records, savings target, usual prices, and waiting list — reviewed weekly for one month."],
          ["Financial review", "The scheduled weekly check comparing actual spending with the budget and adjusting one line with reasons recorded."],
        ],
        c: "Skills become character when assembled into a system run on schedule. Your money plan now lives on few pages: confirmed income, budget lines with the savings amount decided first, your usual-prices list, the waiting list with cooling-off dates, and the record book's weekly totals. Run it for one month with a fixed rhythm: record daily, review every Sunday for ten minutes, adjust one line with a written reason, and check the savings balance against the goal's weekly deposit. Expect imperfection — a fare rise, a birthday, a broken shoe. The plan absorbs shocks because the review catches drift while it is still small and fixable.",
        m: "The mechanism is feedback with a date. Monthly intentions fail quietly; weekly reviews fail loudly and early, when correction is cheap. At each review ask the same four questions: Did income match the plan? Which line leaked, and why? Is the savings deposit on schedule? Which waiting-list item, if any, earns promotion next month? Answers recorded in two lines each turn the month into evidence about your own habits — the most reliable budgeting teacher available.",
        s: [
          "Mercy ran her money plan through a holiday month of irregular income: tutoring payments, a cousin's gift, and market sales.",
          "Week two showed transport overspending (extra trips home). Her review trimmed the wants line by KES 400 and moved one trip to a lift with a neighbour.",
          "Month-end: savings deposit completed, wants enjoyed within limits, and her record book showed exactly why the plan held — adjustments made early, in writing.",
        ],
        d: "Deep dive — graduates of this system report the same surprise: control feels like freedom, not restriction, because planned wants are enjoyed without guilt and emergencies stop being catastrophes. Extend the plan forward: map the next term's predictable large costs (fees top-ups, trips, replacements) into monthly sinking slices inside the savings goal. As income grows — holiday work, first salary, HELB — scale the percentages rather than abandoning the structure. The amounts will change; the order — save first, budget, record, review — should not.",
        e: "Module 1 portfolio, final: compile your one-month money plan — budget, seven-day records with leak analysis, savings account and goal with weekly deposit, usual-prices list, waiting list, and your first weekly review entry. This is the artifact your mentor or parent reviews with you.",
        p: "Three weeks into your money plan, savings deposits are complete but the wants line is overspent twice. What does the review ask first?",
        so: [
          "Which specific want leaked, what triggered it, and which single adjustment next week rebalances the month without touching savings?",
          "Whether to abandon wants entirely next month to restore discipline.",
          "Whether the overspend proves budgeting does not work for you personally.",
        ],
        sf: [
          "Correct: weekly reviews fix named leaks with named adjustments — small, early, recorded corrections keep the system alive.",
          "Punishing swings kill systems; targeted adjustments sustain them.",
          "The plan already protected savings — evidence it works; now repair the leaking line.",
        ],
        tk: "Assemble budget, records, saving, prices, and waiting list into one monthly system — then review it weekly without exception.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
    ],
  },
  {
    title: "Personal Healthcare & Basic First Aid: Care for Yourself Well",
    milestone: "Mentoring Course — Module 2: Personal Healthcare & First Aid",
    artifact: "Personal health card and home first-aid kit checklist (Lesson 7 portfolio)",
    promise:
      "Learn to protect your health daily — hygiene, diet, sleep, and a clean environment — manage common illness safely at home, recognise when to see a doctor, and provide calm basic first aid until professional help takes over.",
    wrongDefinition:
      "Ignoring hygiene and early symptoms, then relying on guesswork instead of timely professional care.",
    integration: {
      p: "Your younger brother develops a fever, stops eating, and breathes fast. Which opening move fits this module's care sequence?",
      o: [
        "Keep him rested and comfortable, note the symptoms and temperature if you can, and get him to a clinician promptly today.",
        "Give him any medicine found at home and wait several days to see whether it passes.",
        "Send him outside to play so fresh air clears the illness, and check again next week.",
        "Ignore the signs because fevers always disappear on their own.",
      ],
      e: "Correct: home care covers minor illness, but fast breathing with fever and poor feeding are escalation signs. Prompt professional assessment protects him; waiting risks a worsening condition.",
    },
    tf: [
      {
        statement: "A minor wound should be cleaned, covered, and given proper help if it is deep, dirty, or slow to heal.",
        answer: true,
        explanation: "first aid follows clean, cover, get proper help; escalating to professional care early is a skill, not a failure.",
      },
      {
        statement: "Panicking helps casualty care because it shows everyone how serious the situation is.",
        answer: false,
        explanation: "emergency response order is stay calm, call for help, do the simple safe steps, then hand over to professionals.",
      },
      {
        statement: "Rest, fluids, and watchful care at home are appropriate for many minor illnesses, but warning signs mean seeing a clinician promptly.",
        answer: true,
        explanation: "home care resolves many minor illnesses, while persistence or warning signs are the trigger to escalate to a clinician.",
      },
    ],
    lessons: [
      {
        t: "Personal Health Foundations: Hygiene, Food, Sleep, Surroundings",
        o: "By the end of this lesson you can describe the daily foundations of personal health and build a simple routine that protects them.",
        k: [
          ["Personal hygiene", "Daily cleanliness habits — handwashing, bathing, brushing teeth, keeping clothes and bedding clean — that prevent infection before it starts."],
          ["Healthy environment", "A clean, ventilated, safe living space (clean water, covered food, waste properly disposed) that reduces illness exposure around you."],
        ],
        c: "Good health is mostly maintenance, not medicine. Four foundations carry it: hygiene (wash hands with soap after the toilet, before eating, and after coughing or sneezing; bathe and brush regularly; keep nails short and clean), food (balanced meals with vegetables, proteins, fruits, and clean drinking water), sleep (enough hours nightly so the body repairs and the mind consolidates learning), and environment (a tidy, ventilated room, covered food, safe water, waste disposed away from living and eating areas). Teenagers who run these foundations rarely meet the infections that sideline classmates — diarrhoea from unwashed hands, colds spread through crowded stale air, fatigue from chronic short sleep.",
        m: "The mechanism is exposure reduction. Most common illness begins with microbes reaching the body — through hands to mouth, through shared air, through contaminated water or food. Hygiene habits interrupt those routes at the cheapest point: thirty seconds of handwashing costs less than a clinic visit, always. Sleep and food work differently: they maintain the body's defences so small exposures stay small. Neither requires money beyond soap and sense — which is why personal health is a discipline before it is an expense.",
        s: [
          "David, a Form 2 boarder, fell ill almost monthly: stomach upsets after meals, persistent coughs in dormitory season. The school nurse noted he rarely washed hands before eating and slept five hours most nights.",
          "David built a simple routine: soap washing before meals and after toilet, a covered water bottle refilled daily, lights-out discipline, and a fruit or vegetable at every meal available to him.",
          "Within a term his clinic visits dropped to zero. Nothing expensive changed — exposure routes closed and rest returned.",
        ],
        d: "Deep dive — foundations compound. Handwashing with soap removes germs more reliably than water alone; drying hands on a clean towel completes the job. In shared spaces, personal items (towel, toothbrush, cup) stay personal — sharing them shares infections. Sleep is health infrastructure for teenagers: chronic shortage weakens immunity, mood, and memory together, which is why exam-week illness and poor recall travel together. Treat sleep, food, hygiene, and surroundings as one system: a weakness in any one taxes all the others.",
        e: "Module 2 artifact, step 1: audit your current foundations honestly — handwashing moments, sleep hours, daily food and water, and your room's cleanliness and ventilation. Choose the weakest one and write the daily routine that fixes it.",
        p: "A classmate keeps falling sick after shared meals. Which foundation most directly interrupts that pattern?",
        so: [
          "Handwashing with soap before eating and after the toilet, repeated daily until it is automatic.",
          "Taking herbal tonics whenever he feels unwell, without changing any habit.",
          "Avoiding food entirely whenever others eat, to reduce exposure.",
        ],
        sf: [
          "Correct: most meal-linked illness travels hand-to-mouth; soap at that gate prevents more than any tonic treats.",
          "Tonics treat feelings while the exposure route stays open; prevention beats reaction.",
          "Skipping food damages nutrition and immunity — the opposite of protection.",
        ],
        tk: "Protect health at the foundations — clean hands, clean water and food, enough sleep, a clean space.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Common Illness at Home: Colds, Fever, and Flu Self-Care",
        o: "By the end of this lesson you can care safely for a common cold, mild fever, or flu at home — rest, fluids, comfort measures, and correct use of over-the-counter remedies.",
        k: [
          ["Over-the-counter (OTC) medicine", "Remedies sold without prescription for minor symptoms (for example pain and fever relief). They must still be used exactly as the label or an adult directs — never guessed."],
          ["Supportive home care", "Comfort measures that help the body recover — rest, adequate fluids, light food, and keeping the patient warm and rested — while monitoring symptoms."],
        ],
        c: "Most colds and mild flu-like illness resolve with supportive care: rest so the body can fight, plenty of safe fluids (water, soups, oral rehydration solution where appropriate), light food as appetite allows, and a warm, ventilated space. Fever is part of the body's defence; light clothing and lukewarm sponging can comfort, while very high or persistent fever needs professional assessment (Lesson 3). Over-the-counter medicines can ease headache, body aches, or fever when used exactly per label and age guidance — adults should confirm dosing for younger teens. Never take someone else's prescription medicine, never exceed the stated dose, and never combine products blindly, since many contain the same ingredient.",
        m: "The mechanism is support plus watchfulness. Home care buys the immune system time and energy while you monitor the trajectory: improving, stable, or worsening. Improvement within a few days confirms the home-care path; stagnation or red flags switch you to Lesson 3's escalation. This is also where household knowledge matters — know what medicines are kept at home, what each is for, and its expiry date, and keep all medicines locked away from small children. Careless medicine storage causes more harm than most home remedies prevent.",
        s: [
          "Grace, 16, woke with a blocked nose, headache, and low fever during exams week. She rested, drank warm fluids through the day, ate lightly, and her mother confirmed the correct OTC fever dose from the packet label.",
          "By the next morning the fever had settled and by day three she was back at school. Her mother noted the symptoms and days taken to recover in the family health notebook.",
          "Had the fever persisted into day three or breathing become difficult, Grace already knew the plan: clinic first, school note after — agreed before she ever fell ill.",
        ],
        d: "Deep dive — home care has boundaries every teenager should know. Antibiotics treat bacterial infections only, do nothing for viruses like the common cold, and must never be shared, saved, or self-started — misuse breeds resistance and masks real illness. Herbal and home remedies vary widely in safety; 'natural' does not mean harmless, and anything strong enough to act is strong enough to harm when misused. The professional habit is simple: read labels, ask an adult or pharmacist when unsure, record what was taken and when, and escalate on the warning signs in the next lesson. Self-care earns its name when it knows its limits.",
        e: "Module 2 artifact, step 2: with a parent or guardian, inventory the medicines kept at home — name, purpose, expiry date — and write the household rules: label directions only, no sharing prescriptions, medicines stored safely out of children's reach.",
        p: "A friend offers you his prescription antibiotics for your cold because 'they worked for him'. Best response?",
        so: [
          "Decline: colds are usually viral, antibiotics do not treat viruses, and prescription medicine must only be used by the patient it was prescribed for, as directed.",
          "Accept half the course to save money, since some antibiotic is better than none.",
          "Accept and take double doses so the cold ends faster before exams.",
        ],
        sf: [
          "Correct: wrong-patient, wrong-illness antibiotics help nothing, risk harm, and drive resistance. Supportive care fits a cold.",
          "Partial courses are among the worst uses — ineffective against viruses and harmful to future treatment.",
          "More medicine is not more cure; overdosing converts a cold into a poisoning risk.",
        ],
        tk: "Care for minor illness with rest, fluids, and label-directed remedies — and know where home care ends.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Knowing When to See a Doctor",
        o: "By the end of this lesson you can list the warning signs that require prompt professional care and describe how to reach a clinic quickly and prepared.",
        k: [
          ["Red flags", "Warning symptoms — such as difficulty breathing, high or persistent fever, severe pain, confusion, dehydration, or bleeding that will not stop — that require prompt professional care."],
          ["Health record", "Your personal file of clinic visits, diagnoses, medicines taken, allergies, and family health-cover details, carried or accessible when care is needed."],
        ],
        c: "Knowing when to go to the doctor is a core life skill. Go promptly when warning signs appear: difficulty or fast breathing, chest pain, fever that is very high or persists beyond a few days, severe headache or stiff neck, confusion or unusual sleepiness, signs of dehydration (very little urine, dry mouth, dizziness), severe or worsening pain, bloody stool or vomit, convulsions, or symptoms that improve then worsen again. Also go when a child or weaker person is involved, when you are unsure, or when home care has clearly failed. Early assessment is cheaper, safer, and faster than late rescue: clinicians treat early-stage illness with simple measures that late stages no longer allow.",
        m: "The mechanism is timely escalation. Illnesses follow trajectories; professional care inserted early bends the curve with small interventions. Delay does the opposite — dehydration deepens, infections spread, treatable conditions complicate. Preparation makes escalation fast: know your nearest clinic or hospital, your family's health-cover details (NHIF/SHA or private as applicable), any allergies and regular medicines, and the emergency contact. Arriving with a short symptom history — when it started, what you took, what changed — lets the clinician act in minutes instead of reconstructing your week.",
        s: [
          "Peter's fever lasted four days with increasing weakness and almost no urine. His sister, instead of waiting for the weekend, took him to the nearest health centre that afternoon with their mother's health-cover card.",
          "The clinician diagnosed dehydration complicating an infection, started fluids and treatment the same day, and sent Peter home stable the next morning.",
          "Peter's sister later said the turning point was not the medicine — it was refusing to let 'wait and see' outlast the warning signs.",
        ],
        d: "Deep dive — two errors waste lives and money. First, toughness theatre: enduring severe symptoms to prove strength, which converts treatable illness into emergency. Second, panic without preparation: arriving at a facility without cover details, money for initial care, or knowledge of allergies, losing the golden first hour to administration. Build the bridge before you need it: keep your health card and cover information in a known place, save the clinic and a trusted adult's numbers in your phone, and agree as a family who decides and who accompanies. Strength is seeking care early, equipped.",
        e: "Module 2 artifact, step 3: create your personal health card — clinic and hospital contacts, family health-cover details, allergies, regular medicines, and an emergency contact. Keep a copy where you and your family can find it in seconds.",
        p: "Your roommate has had fever for three days, is barely urinating, and feels dizzy when standing. Best action?",
        so: [
          "Help him reach a clinic or hospital today — persistent fever with dehydration signs requires prompt professional care.",
          "Give him more fluids and juice, then reassess in a week if nothing improves.",
          "Advise rest and paracetamol for a few more days since fevers usually break eventually.",
        ],
        sf: [
          "Correct: duration plus dehydration signs are textbook escalation triggers; early fluids and treatment prevent deterioration.",
          "Home fluids support care but cannot substitute for assessment when warning signs are present.",
          "Waiting on red flags gambles with a condition that is already declaring itself serious.",
        ],
        tk: "Red flags mean clinic today — arrive prepared with your health card, cover details, and symptom history.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "First Aid Essentials: Cleaning and Covering Wounds",
        o: "By the end of this lesson you can clean a minor wound safely, apply a bandage correctly, and recognise wounds that need a clinic instead.",
        k: [
          ["First aid", "The immediate help given to an injured or suddenly ill person until professional care is available — simple, safe steps that prevent harm from growing."],
          ["Bandage", "A clean covering that protects a wound from dirt and further injury while it begins to heal; it must be clean, snug, and not so tight it cuts circulation."],
        ],
        c: "Minor cuts and grazes are everyday events — kitchen knives, falls, sports. The goal of first aid is to stop dirt entering and bleeding continuing: wash your hands first, then clean the wound gently with clean running water (and mild soap around, not scrubbed into, the wound), remove visible dirt, and pat — do not rub — dry with a clean cloth. If bleeding continues, press with a clean cloth for several minutes without peeking. Cover with a clean bandage or plaster: snug enough to stay, loose enough that fingers beyond it stay warm and normal-coloured. Change the dressing daily and whenever wet or dirty, and watch for increasing pain, redness, swelling, warmth, or pus — signs the wound needs a clinic.",
        m: "The mechanism is contamination control. Dirt carries microbes; an open wound is an open gate. Cleaning closes the gate's traffic, covering keeps new traffic out while the body repairs tissue underneath. Technique matters at each step: hands first (otherwise you seed the wound), gentle cleaning (scrubbing damages healing tissue), pressure for bleeding (release too early and clotting restarts), and a check on circulation after bandaging (tight wraps quietly become tourniquets). Tetanus risk from dirty puncture wounds is another reason deep or dirty wounds belong at a clinic promptly.",
        s: [
          "Samuel slipped while fetching water and grazed his forearm on gravel. His sister washed her hands, rinsed the graze under clean running water, pressed a clean cloth while it bled lightly, then covered it with a proper bandage.",
          "She checked his fingers stayed warm and mobile, changed the dressing next morning, and watched the redness fade over two days.",
          "No clinic was needed — because the first five minutes were clean, calm, and correct. Samuel's only souvenir is a story and a small scar.",
        ],
        d: "Deep dive — wound judgement separates home care from clinic care. Treat at home: shallow cuts and grazes that stop bleeding quickly and clean easily. Go to a clinic for: wounds that will not stop bleeding, gaping wounds, deep punctures, bites (human or animal), burns larger than your palm, dirt you cannot remove, or any wound in a person whose tetanus vaccination is unknown or incomplete. Never apply soil, ash, herbs, toothpaste, or other home substances to wounds — folklore dressings cause infections that clean water prevents. First aid is disciplined simplicity, not improvisation.",
        e: "Module 2 artifact, step 4: assemble the wound-care items for your home kit — clean bandages and gauze, antiseptic wipes or solution, soap, clean cloths, adhesive plasters, and gloves — and check expiry dates with a parent or guardian.",
        p: "Your friend cuts his hand on a rusty nail. After cleaning, which sign means the home dressing is not enough?",
        so: [
          "Increasing pain, spreading redness, swelling, or pus as days pass — the wound needs a clinic assessment.",
          "A light scar forming after a week of clean healing.",
          "The bandage getting wet once and being changed promptly.",
        ],
        sf: [
          "Correct: worsening pain, redness, swelling, or pus signal infection; dirty punctures also carry tetanus risk needing prompt care.",
          "A fading scar is normal healing, not a warning.",
          "Changing a wet dressing promptly is exactly right — the warning is deterioration despite care.",
        ],
        tk: "Clean hands, clean water, firm pressure, clean cover — then watch closely and escalate on warning signs.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Everyday Emergencies: Burns, Sprains, and Staying Calm",
        o: "By the end of this lesson you can respond calmly and safely to common minor emergencies — cooling burns, resting sprains, and calling for help effectively.",
        k: [
          ["Emergency response", "The ordered first actions in a sudden injury or illness: stay calm, make the scene safe, call for help, give simple first aid, and hand over to professionals."],
          ["Sprain", "An injury to the ligaments around a joint, usually from twisting, causing pain and swelling — managed initially by rest, support, and cold application."],
        ],
        c: "Emergencies reward the calm and punish improvisation. Your first actions are always the same: make sure you are safe (switch off the heat source, move away from traffic), call or send for help loudly and specifically, then give simple first aid. For burns: cool the area under clean running water for at least ten minutes, remove jewellery near the burn before swelling, cover loosely with a clean cloth, and never apply butter, oil, ice directly, or toothpaste. For sprains: stop using the joint, rest it, support it with a gentle bandage, and apply a cold pack (wrapped in cloth) — then seek care if pain or swelling is severe or movement impossible. For any serious incident — unconsciousness, severe bleeding, stopped breathing — call emergency help immediately and follow the dispatcher's instructions; first aid supports, it never replaces, professional response.",
        m: "The mechanism is sequence under stress. Panic makes people either freeze or grab the nearest folklore remedy. A memorised order — safety, call, simple steps, hand over — converts shock into procedure. Cooling burns promptly limits depth of damage; delay or grease deepens it. Resting and supporting a sprain early limits swelling. And a clear emergency call (where you are, what happened, how many people are hurt, your callback number) brings the right help faster than a frightened shout for 'help' with no details.",
        s: [
          "Mercy knocked a sufuria of hot water while cooking; it splashed her forearm. She turned off the gas, ran cool water over the burn for fifteen minutes, and covered it with a clean cloth.",
          "Her brother called their aunt, a nurse, describing the size and location, and took Mercy to the clinic the same evening when blistering appeared.",
          "Cooling first — before creams, before transport — limited the burn's depth, and the clear call meant the clinic was ready when they arrived.",
        ],
        d: "Deep dive — know the boundaries of home first aid. Burns covering a child's whole hand, the face, or joints need same-day clinic care. A sprain where the limb looks deformed, cannot bear weight, or is numb needs urgent assessment for possible fracture. Choking, unconsciousness, seizures, and severe allergic reactions are emergency events: call for professional help immediately rather than experimenting. Every teenager should know the emergency numbers used locally and have them saved — and should rehearse the call script once, calmly, before it is ever needed for real.",
        e: "Module 2 artifact, step 5: write your household emergency card — local emergency and clinic numbers, your address for responders, nearest hospital, and the first-aid kit's location. Practise one clear emergency call aloud with a family member.",
        p: "A classmate scalds his arm with hot tea. Which first action is correct?",
        so: [
          "Cool the burn under clean running water for at least ten minutes, then cover loosely with a clean cloth and seek care if blistering or large.",
          "Apply cooking oil or butter immediately to seal the burn.",
          "Press ice cubes directly onto the skin until the pain stops.",
        ],
        sf: [
          "Correct: prompt cooling limits burn depth; oil and direct ice both worsen tissue damage.",
          "Grease traps heat and contaminates the wound — a classic folklore error.",
          "Direct ice damages skin further; cool running water is the safe standard.",
        ],
        tk: "Stay calm, make it safe, call clearly, cool and cover simply — then hand over to professionals.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Healthy Daily Habits That Prevent Illness",
        o: "By the end of this lesson you can design a daily routine — food, movement, rest, and hygiene — that measurably lowers your illness risk.",
        k: [
          ["Preventive habit", "A repeated daily choice (handwashing, balanced meals, sleep discipline, movement) that stops illness before treatment is ever needed."],
          ["Balanced diet", "Meals combining energy foods, body-building foods (protein), and protective foods (vegetables and fruits), with clean water through the day."],
        ],
        c: "Prevention is the quiet half of healthcare. A balanced diet — energy foods (ugali, rice, potatoes), body-building foods (beans, eggs, milk, fish, meat where available), protective foods (vegetables and fruits), plus safe water — gives the body materials to resist and repair. Daily movement — walking to school, sports, chores, play — maintains strength, circulation, and mood. Sleep of roughly eight to ten hours for teenagers restores immunity and learning. Hygiene routines close infection routes. None of this is glamorous; all of it compounds. Teenagers who run these habits report fewer sick days, steadier energy, and better concentration than equally able peers who rely on treatment.",
        m: "The mechanism is cumulative small protection. Each habit shaves risk: washed hands remove a route, balanced food supplies repair materials, sleep restores defences, movement keeps systems trained. Skipping one occasionally costs little; skipping all four daily taxes the body until illness collects the debt. Design beats intention here: keep soap at the washing point, fruit visible at home, sports kit packed, and a phone alarm guarding lights-out. Habits installed in the environment run themselves on tired days when willpower is weakest.",
        s: [
          "Kamau, 15, was sick every month and struggled to concentrate after lunch. A one-week log showed skipped breakfast, soda instead of water, five hours' sleep, and no movement beyond walking to the gate.",
          "He rebuilt mornings: breakfast before school, water bottle filled daily, football twice a week, and lights-out at 9:30 even on homework-heavy days.",
          "Within a term his clinic visits stopped and his afternoon lessons stopped being a battle. The 'treatment' was a routine he could run free of charge.",
        ],
        d: "Deep dive — prevention also includes protecting the mind and senses: manageable screen and study breaks for eyes, candle or lamp safety where light is limited, and talking early when low mood persists rather than enduring silently. Body weight, either direction, is managed by the same habits plus professional guidance when needed — avoid crash diets and unregulated supplements marketed to teenagers. Where family resources are tight, prevention is even more valuable: the cheapest illness is the one that never happens, and every habit in this lesson is free or nearly so.",
        e: "Module 2 artifact, step 6: design your personal prevention routine for one week — breakfast, water intake, movement slots, hygiene moments, and lights-out time — and tick it off daily in your notebook.",
        p: "Which daily pattern best builds the preventive base this module teaches?",
        so: [
          "Balanced meals with water, handwashing at key moments, daily movement, and enough sleep — repeated as routine.",
          "Skipping meals to save money, sleeping late over homework, and relying on tonics for energy.",
          "Resting completely and avoiding all activity whenever energy feels low.",
        ],
        sf: [
          "Correct: prevention is a bundle of small daily habits that compound into resilience.",
          "This pattern dismantles the foundations — illness and poor concentration are predictable results.",
          "Total inactivity worsens fitness and mood; balanced routine, not avoidance, protects health.",
        ],
        tk: "Run the free system daily — food, water, movement, sleep, hygiene — and illness visits rarely.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "My Health Plan: Card, Kit, and Emergency Readiness",
        o: "By the end of this lesson you can assemble your personal health card, home first-aid kit, and emergency contacts into a readiness plan your family can use.",
        k: [
          ["First-aid kit", "A stocked, organised box of wound-care, burn-care, and basic supplies kept in a known place, checked for completeness and expiry dates."],
          ["Emergency readiness", "The household state where contacts, clinic details, health cards, and kit locations are known to everyone before any emergency occurs."],
        ],
        c: "Calm competence is prepared in advance. Your health plan has three parts. First, the personal health card: clinic and hospital contacts, family health-cover details, allergies, regular medicines, blood group if known, and an emergency contact — copied where family can find it instantly. Second, the home first-aid kit: bandages and gauze, adhesive plasters, antiseptic, soap, clean cloths, gloves, a small torch, this module's emergency card, and any family-agreed basics, all in one labelled box away from children's reach, with expiry dates checked twice a year. Third, household readiness: everyone knows the kit's location, the emergency numbers, and who calls, who accompanies, and who stays with younger children.",
        m: "The mechanism is removing search from stress. In a real emergency, minutes spent hunting for bandages, cover cards, or a phone number are minutes of bleeding, fever, or pain. Preparedness converts the first chaotic minutes into execution: kit opened, card read, call made with details ready. A twice-a-year kit check (term holidays work well) replaces used items and discards expired ones, so the kit you trust is the kit that exists. Readiness also teaches younger siblings — the household standard rises because you modelled it.",
        s: [
          "Faith's younger brother cut his leg at dusk. His mother reached for the kit she and Faith had stocked that term — gauze, antiseptic, bandage in hand within a minute — while Faith read the health card aloud for the clinic trip.",
          "The wound was cleaned, covered, and assessed the same evening; the card answered the clinician's questions about allergies and cover immediately.",
          "Faith's reflection: the emergency was moderate, but their response was fast because the preparation had happened on an ordinary afternoon weeks earlier.",
        ],
        d: "Deep dive — readiness extends beyond the kit. Save emergency contacts in your phone with clear names ('Clinic — Mum Cover'), keep a small cash float or mobile-money balance for urgent transport, and agree as a family how the patient reaches care at night. Practise the wound-cleaning sequence and the emergency call once with a parent or guardian so muscle memory exists before adrenaline. Review the plan each holiday: new medicines, changed clinics, grown siblings who can now help. Preparedness is a habit of maintenance, like the budget and records of Module 1 — systems quietly carrying you when moments turn loud.",
        e: "Module 2 portfolio, final: compile your health plan — personal health card, stocked first-aid kit with expiry check, emergency card with numbers and address, and your one-week prevention routine log. Walk your family through where everything lives.",
        p: "An emergency occurs at night and nobody can find bandages, cover details, or the clinic number. Which lesson's system prevents this?",
        so: [
          "Emergency readiness: one known kit location, a health card kept findable, and saved contacts rehearsed before they are needed.",
          "Buying stronger medicines so emergencies become rarer and preparation matters less.",
          "Relying on memory, since the family will certainly remember details under stress.",
        ],
        sf: [
          "Correct: readiness removes search from stress — location, card, and numbers known in advance convert panic into procedure.",
          "Medicines without organisation still leave the family hunting at midnight; systems, not stockpiles, save minutes.",
          "Stress destroys recall precisely when details matter; written, located, rehearsed beats remembered.",
        ],
        tk: "Prepare on a calm day what you will need on a hard night — card, kit, contacts, and roles, all known to the household.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
    ],
  },
  {
    title: "Social Skills & Manners: Relationships That Work",
    milestone: "Mentoring Course — Module 3: Social Skills & Manners",
    artifact: "Social confidence and friendship plan (Lesson 7 portfolio)",
    promise:
      "Build the social competence every setting rewards: courteous manners, hobbies that connect you with like-minded people, friendships you develop and maintain, and relationships you create, value, and repair.",
    wrongDefinition:
      "Waiting to be approached, speaking without regard for others, and letting relationships drift unattended.",
    integration: {
      p: "A new student stands alone at break every day for a week. Which opening move best applies this module?",
      o: [
        "Greet him warmly, share a conversation, and invite him to a club or game where shared interest can start a friendship.",
        "Ignore him until he finds people at his own level, since friendship should happen naturally.",
        "Talk about him with others until someone braver makes the first move.",
        "Offer money or snacks so he feels obliged to join your group.",
      ],
      e: "Correct: social skill moves first — courtesy opens the door, shared activity builds the connection, and inclusion costs little while meaning much to the person included.",
    },
    tf: [
      {
        statement: "Hobbies and clubs help friendships form because shared interests give strangers companions to meet regularly.",
        answer: true,
        explanation: "pursuing hobbies converts strangers into companions through repeated, enjoyable contact.",
      },
      {
        statement: "Friendships are maintained mainly by big speeches rather than small promises kept.",
        answer: false,
        explanation: "friendship is tested and maintained by small promises kept, gratitude expressed, and wrongs repaired.",
      },
      {
        statement: "Courtesy and respect should be shown across differences of age, faith, and background.",
        answer: true,
        explanation: "respect that crosses differences is character; courtesy limited to people like us is not yet respect.",
      },
    ],
    lessons: [
      {
        t: "Manners Open Doors: Respect in Every Social Setting",
        o: "By the end of this lesson you can explain how everyday manners create trust and comfort, and practise the basic courtesies of greeting, gratitude, and consideration.",
        k: [
          ["Manners", "Considerate, respectful behaviour in company — greetings, please and thank-you, patience, and regard for others' feelings, time, and space."],
          ["Social setting", "Any place people gather — home, school, church or mosque, transport, celebrations — each with norms of respectful conduct."],
        ],
        c: "Nobody wants to be singled out for clumsy manners, and nobody should have to be. Manners are simply consideration made visible: greeting people when you arrive, saying please and thank you, listening without interrupting, making room for others, and keeping your voice and behaviour appropriate to the place. They signal respect before words do. In Kenyan homes, schools, and places of worship, greetings to elders, offering seats, and speaking politely are not decoration — they are the doorway through which trust, help, and opportunity walk. A teenager known for good manners is welcomed; one known for rudeness must work twice as hard to be heard at all.",
        m: "The mechanism is signalling. People judge quickly and remember vividly: the student who greets teachers, thanks the cook, and yields a seat earns goodwill that later supports requests, recommendations, and forgiveness for mistakes. Manners also regulate you — pausing to greet properly slows the rush that produces careless speech. The skills are small and trainable: arrive, greet by name or respectfully, listen fully, thank specifically, and leave places and people better than you found them.",
        s: [
          "Njeri joined a new school in Form 2. On day one she greeted her class teacher politely, thanked the matron who showed her the dormitory, and offered her seat to a younger student on the bus.",
          "Within a week, teachers knew her name with warmth; within a term, she was trusted with class responsibilities that required recommendation.",
          "Njeri's grades were ordinary-good. Her manners made adults invest in her — a currency she later spent on help, chances, and second chances.",
        ],
        d: "Deep dive — manners are cultural competence, not weakness. Norms vary: greeting elders first at home, removing shoes where required, dressing modestly for worship, queuing instead of pushing. The skill is reading the setting and matching its respect-code while staying yourself. Two traps: performative politeness (sweet to faces, sharp behind backs — people detect it), and fearful silence (manners without a voice). True courtesy pairs respect with honesty: you can disagree politely, decline graciously, and correct errors kindly. Manners govern how, never whether, you speak truth.",
        e: "Module 3 artifact, step 1: choose three courtesy habits to run for one week — greeting elders and teachers by respect, thanking specifically, and yielding space or seat to others — and tick them off daily in your notebook.",
        p: "A new teacher enters and the class keeps chatting loudly. Which response shows manners at work?",
        so: [
          "Settle quickly, greet the teacher respectfully, and give full attention — consideration for teacher and classmates alike.",
          "Join the noise briefly so you are not seen as the teacher's favourite.",
          "Leave the room quietly, since manners do not require your participation.",
        ],
        sf: [
          "Correct: manners are visible respect in the setting — greeting, attention, and consideration for everyone present.",
          "Belonging purchased by joining disorder costs more trust than it earns in popularity.",
          "Absence avoids the moment but builds nothing; courtesy is an active, small discipline.",
        ],
        tk: "Manners are respect made visible — greet, thank, listen, yield, and leave people glad you came.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Hobbies and Interests: Meeting Like-Minded People",
        o: "By the end of this lesson you can choose and pursue a hobby or activity that connects you with like-minded people and builds real social confidence.",
        k: [
          ["Hobby", "A regular activity pursued for interest and enjoyment — sport, music, debate, art, coding, gardening, scouting — that also gathers a community around it."],
          ["Like-minded people", "People who share your interest, making conversation easy and friendship likely because the activity does the introducing."],
        ],
        c: "Friendship rarely starts with auditions; it starts with shared doing. Hobbies and recreational interests put you repeatedly beside like-minded people — teammates, choir members, debaters, gamers, gardeners — where conversation has a natural subject and character shows through action. Pursuing activities also develops you: discipline from training, resilience from losing, joy from progress itself. The social skill is choosing deliberately: pick one activity you genuinely enjoy (not merely where friends already are), attend consistently, learn names, contribute help, and let familiarity ripen into friendship. Consistency matters more than talent — regulars become known, and known becomes trusted.",
        m: "The mechanism is repeated low-pressure contact. Psychologists call familiar faces easier to approach — each shared practice or rehearsal lowers the cost of the next hello. Activities also give friendship content beyond small talk: a shared match, project, or performance supplies stories, jokes, and loyalty that empty hanging-out cannot. For shy teenagers especially, 'side-by-side' interaction (doing the activity together) is far easier than 'face-to-face' performance — the hobby carries the conversation while courage grows.",
        s: [
          "Otieno, quiet in class, joined the school gardening club because he liked plants, not people. He attended every Saturday, learned names, and began trading seedlings and tips with two Form 4 members.",
          "By term's end those plant conversations had become study partnerships and weekend football — friendships he had not planned but had planted.",
          "His grades rose too: the club regulars shared revision notes. The hobby was the bridge; consistency was the walking.",
        ],
        d: "Deep dive — choose hobbies with three filters: genuine interest (you will persist past the awkward first weeks), healthy community (adults or peers whose norms you respect — clubs also model behaviour), and balance (one or two commitments, not a timetable with no rest). Digital hobbies count when they gather real community — coding clubs, gaming teams with manners — not solitary scrolling disguised as interest. If your school lacks the club you want, founding or joining outside groups (church choir, community sports, library programmes) builds the very initiative this module values.",
        e: "Module 3 artifact, step 2: select one hobby or recreational activity to pursue for the next month, note when and where it meets, and attend the first two sessions this week. Write down names of three people you meet.",
        p: "You want new friends but feel too shy to approach anyone. Which route does this lesson recommend?",
        so: [
          "Join a recurring activity you enjoy and build familiarity side-by-side — showing up consistently until conversation is natural.",
          "Wait for a confident friend to introduce you everywhere and rely on their social energy.",
          "Practise impressive speeches at home until you feel ready to approach people directly.",
        ],
        sf: [
          "Correct: shared activity lowers the cost of contact; consistency turns strangers into familiar faces and then friends.",
          "Borrowed introductions help once; your own repeated presence builds durable connection.",
          "Rehearsal alone rarely transfers — courage grows from graded real contact, which activities provide gently.",
        ],
        tk: "Pick an activity you love, show up consistently, and let shared doing introduce you to your people.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Developing and Maintaining Friendships",
        o: "By the end of this lesson you can describe how friendships are built and kept — through trust, presence, honesty, and repair — and practise each step.",
        k: [
          ["Friendship", "A voluntary relationship of mutual care, trust, and shared enjoyment, built through consistent presence and kept alive by honesty and repair."],
          ["Trust", "Confidence, earned over time, that a friend will keep confidences, keep promises, and act with your good in mind."],
        ],
        c: "Friendships are developed the way gardens are grown: planted through shared activity, watered by presence and kindness, weeded by honesty. Develop them by showing up (attending, remembering, including), listening fully, sharing fairly, and keeping small promises reliably. Maintain them by checking in before problems grow, celebrating friends' wins without envy, telling hard truths kindly, and repairing friction quickly instead of letting silence do the damage. Healthy friendships also have boundaries: no friend should pressure you into wrongdoing, and real friends respect a no. Keeping confidences is foundational — a single betrayed secret can end years of trust in an afternoon.",
        m: "The mechanism is predictability. People relax around those whose behaviour they can forecast: you said you would come, and you came; you heard a secret, and it stayed secret. Each kept promise is a deposit; each betrayal a withdrawal. Maintenance is mostly unglamorous — replying, remembering birthdays and exams, asking after family, showing up in boring weeks as well as exciting ones. Friendships rarely die from one dramatic fight; they die from long neglect. Small regular deposits keep the account solvent.",
        s: [
          "Mercy and Faith met in the drama club. Their friendship survived three years because both practised deposits: Faith kept Mercy's confidence during a family crisis; Mercy showed up the week Faith's grandmother died, with food and presence, not speeches.",
          "When they quarrelled over a rehearsal slight, Mercy apologised the same evening instead of waiting for pride to soften.",
          "People around them noticed: when either girl needed help moving, revising, or grieving, a crowd appeared. Trust had been compounding.",
        ],
        d: "Deep dive — choose friends by character signals, not only chemistry: Do they keep their word? Mock others cruelly? Pressure you toward trouble? Repair when they wrong you? You become partly the company you keep, so keep company deliberately. Also practise healthy independence inside friendship: friends share much but not everything — separate identities, other friendships, and honest disagreement strengthen rather than threaten a bond. When a friendship turns controlling, dishonest, or unsafe, distance is not betrayal; it is self-respect, done calmly and without cruelty.",
        e: "Module 3 artifact, step 3: map your current friendships honestly — who keeps promises, who you neglect, who pressures you — and choose two deposits to make this week: a kept promise and a timely check-in.",
        p: "Your best friend confides something sensitive, and gossiping peers press you for details. Best response?",
        so: [
          "Keep the confidence completely — trust is maintained by exactly this reliability when it costs you socially.",
          "Share a vague version that reveals nothing important, to stay comfortable with the group.",
          "Tell them since you judge the secret harmless enough and curiosity deserves feeding.",
        ],
        sf: [
          "Correct: confidences kept under pressure are the deposits friendships run on; one leak can bankrupt years.",
          "Vague versions still betray the trust and usually grow in retelling.",
          "Your judgement is not the owner's permission — secrets belong to the teller, full stop.",
        ],
        tk: "Build friendship with presence and promise-keeping; maintain it with honesty, celebration, and quick repair.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Conversation, Introductions, and Everyday Courtesy",
        o: "By the end of this lesson you can start conversations, introduce people graciously, listen actively, and observe basic table and visiting courtesy.",
        k: [
          ["Active listening", "Listening with full attention — eye contact, no interrupting, clarifying questions, and remembering details — so the speaker feels genuinely heard."],
          ["Introduction", "The gracious act of connecting two people by name and a word of context, making strangers' first minute comfortable for both."],
        ],
        c: "Conversation is where manners become connection. Start simply: greet, smile, ask an open question ('How did the match go?' beats 'did you watch it?'), listen actively, and build on what is said. Introductions are a gift you control: name both people, add one linking fact ('This is Amina, she crochets the school scarves'), then step back and let them talk. Everyday courtesy rounds it out: at table, wait for elders to begin where custom requires, chew quietly, pass items hand-to-hand, thank the cook; when visiting, knock and wait, remove shoes where required, compliment the home, and leave promptly and gratefully. These small competencies make you easy company everywhere.",
        m: "The mechanism is attention as generosity. Most people experience being half-heard daily — interrupted, phone-glanced, answered before finishing. Active listening is therefore rare and noticeable: it tells the speaker they matter, and it gathers the information real friendship and influence require. Gracious introducing works the same way: you spend a little social capital to make two others comfortable, and both remember you as the person who connects rooms. Courtesy at table and in homes removes friction adults notice instantly and judge character by.",
        s: [
          "At a family gathering, David noticed his cousin's new friend standing alone. He introduced her to two classmates with a linking detail about her football, then joined their talk about the weekend league.",
          "Later, at the meal, he waited for elders to start, passed dishes courteously, and thanked his aunt specifically for the pilau.",
          "His aunt's verdict at home: 'That boy carries himself well.' The introduction bought a stranger an evening of belonging — and David a reputation.",
        ],
        d: "Deep dive — conversation skill includes exit grace: when talk must end, close warmly ('I must greet my mother — let's continue at break') rather than vanishing or monopolising. Read signals: a person checking the time or turning away is asking for release. Topics need care too — avoid mocking bodies, faiths, families, or misfortunes; teasing that wounds is not humour. And remember names: repeat a new name in the first minute ('Good to meet you, Sharon') and store it by association; few things flatter like being remembered.",
        e: "Module 3 artifact, step 4: practise this week — introduce two people who have not met, ask three open questions in real conversations, and observe table courtesy at one meal. Note what you did and one improvement.",
        p: "Two classmates have never met though they share your hobby club. Best move?",
        so: [
          "Introduce them by name with a linking detail about their shared interest, then let their conversation flow.",
          "Leave them to discover each other eventually, since introductions feel forced.",
          "Describe each to the other privately first, so nobody has to speak unexpectedly.",
        ],
        sf: [
          "Correct: gracious introducing spends a moment to create comfort and connection for both people.",
          "Waiting leaves a stranger standing alone — the exact awkwardness introductions exist to prevent.",
          "Private briefings spread gossip risks and skip the warmth of a face-to-face welcome.",
        ],
        tk: "Conversation runs on attention: greet, ask openly, listen fully, introduce graciously, and close warmly.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Creating and Nurturing Personal Relationships",
        o: "By the end of this lesson you can explain how close relationships are created and nurtured — family, gratitude, support in difficulty, and shared values.",
        k: [
          ["Personal relationship", "A lasting bond with family, friends, or community members, created through shared life and nurtured by care, gratitude, and reliability."],
          ["Nurturing", "The ongoing acts — appreciation, support, presence, forgiveness — that keep a relationship growing instead of merely existing."],
        ],
        c: "Valuing relationships is a skill only practice teaches. Create them by joining shared life — family duties done willingly, group activities joined fully, neighbours greeted kindly. Nurture them deliberately: express gratitude specifically ('Thank you for the lift on Tuesday, it saved my morning'), support people in their hard seasons with presence and practical help, remember what matters to them, and forgive faults without keeping score. Family relationships deserve special honour: parents, siblings, and elders are your first community, and small daily courtesies — helping without being asked, speaking gently under stress, visiting and calling — compound into bonds that carry you through every later transition, including life away at school or college.",
        m: "The mechanism is expressed value. People rarely doubt they are loved when love is shown in their language: the father values reliability, the mother values narration of her day, the friend values being called first. Nurturing means learning each person's language and speaking it regularly, not annually. In difficulty, relationships are tested by presence: sitting in the hospital corridor, contributing the small amount, doing the unglamorous chore. Such deposits made in hard seasons are remembered for years; relationships nurtured only in easy seasons rarely survive the first storm.",
        s: [
          "When Wanjiku left for boarding school, she created a routine: a Saturday call to her grandmother, helping her mother plan the week's shopping every holiday, and thank-you notes after every visit from home.",
          "When her father fell ill in her second term, the family's network — strengthened by years of her small nurturing acts — carried everything: uncles organised transport, neighbours checked in daily.",
          "Wanjiku later said she did not 'find' support in crisis; she discovered a family she had been practising with all along.",
        ],
        d: "Deep dive — nurturing includes honest boundaries and repair. Relationships grow through candour delivered kindly, not through silent resentment. When you wrong someone close, repair promptly (Module 5 develops the apology craft). When expectations differ — curfews, chores, ambitions — negotiate respectfully rather than obeying sullenly or rebelling loudly. Cultivate intergenerational ties deliberately: elders hold stories, skills, and blessing that no peer group supplies. A teenager who invests in family bonds early builds the support structure adulthood will repeatedly lean on.",
        e: "Module 3 artifact, step 5: choose three people in your close circle and perform one specific nurturing act for each this week — gratitude expressed, practical help offered, or time given fully — and note their response.",
        p: "Your grandmother rarely asks for help but seems lonely on visits. Which act best nurtures the relationship?",
        so: [
          "Visit with time to listen to her stories, help with a concrete task, and repeat it regularly rather than once grandly.",
          "Send money once and consider the duty discharged for the year.",
          "Wait for her to ask, since offering uninvited might embarrass her.",
        ],
        sf: [
          "Correct: nurturing is recurring presence in the person's own language — time, listening, and useful help.",
          "One-off transfers cannot substitute for relationship; elders value being sought, not settled.",
          "Waiting protects your comfort, not her dignity — respectful offering honours both.",
        ],
        tk: "Relationships are created by joining life fully and nurtured by expressed gratitude, practical support, and regular presence.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Respect Across Differences: Age, Faith, and Background",
        o: "By the end of this lesson you can interact respectfully across differences of age, faith, culture, and background — disagreeing without contempt.",
        k: [
          ["Respect across differences", "Treating people of different ages, faiths, cultures, abilities, and backgrounds with dignity — listening to understand even where you disagree."],
          ["Prejudice", "Judging a person or group by stereotype rather than by their actual character and actions — a barrier to honest relationships."],
        ],
        c: "Kenya compresses many communities into single classrooms and neighbourhoods: different faiths, languages, counties, and customs. Respect across differences means greeting elders in their due manner, observing the practices of others' worship without mockery, pronouncing names correctly, and refusing to reduce a person to a tribe, faith, or background. It does not require agreeing with every belief or custom — you may hold your own convictions firmly while treating their holders with dignity. Disagreement targets ideas; contempt targets people. The first builds societies; the second poisons them.",
        m: "The mechanism is curiosity replacing assumption. Instead of 'those people always…', ask and observe: how do they greet, fast, celebrate, mourn? Understanding the logic inside a practice — even when you do not share it — converts suspicion into knowledge. Practically: learn correct greetings in classmates' languages, never imitate accents mockingly, include rather than segregate at meals and games, and correct tribal or faith jokes in your circle calmly. Respect practised daily becomes character, and character is what diverse communities can trust.",
        s: [
          "In Brian's mixed dormitory, teasing about fasting and prayer times had become casual sport. Brian, whose deskmate fasted, learned the pattern respectfully, asked genuine questions, and quietly ate his snacks away from the fasting boys during Ramadan afternoons.",
          "He also declined to laugh at the jokes, saying once — without preaching — 'he is my friend; leave his faith out of it.' The jokes thinned within weeks.",
          "Brian gained something larger than dormitory peace: a deskmate who shared notes, food at iftar invitations, and trust that crossed every line.",
        ],
        d: "Deep dive — respect across differences is also self-protection and national strength. Stereotypes survive on distance; direct friendship is their solvent. Where customs genuinely conflict with your safety or values (unsafe rituals, coercive practices), you can decline participation respectfully while refusing contempt — 'my family does not do this, but I respect your right to yours' models exactly the dignity this lesson teaches. Elders deserve particular honour across every community: greet them first, assist them visibly, and learn the proverbs they carry. A young person respectful across difference is welcomed in every room Kenya opens.",
        e: "Module 3 artifact, step 6: this week, learn one respectful practice from a community different from your own (a greeting, a custom, a word in another language) and use it correctly with a person from that community.",
        p: "Friends start mocking a classmate's accent and county of origin. Best response?",
        so: [
          "Stay out of the mockery, change the subject warmly, and include the classmate in conversation on equal terms.",
          "Join lightly with one small joke so you do not look defensive in front of the group.",
          "Deliver a long lecture on national unity until the room goes silent.",
        ],
        sf: [
          "Correct: calm non-participation plus genuine inclusion starves prejudice without grandstanding.",
          "Small participation is still participation — the classmate hears the laughter, not your intentions.",
          "Yesterday's lesson in manner: effectiveness beats volume; model respect and correct briefly.",
        ],
        tk: "Honour every person's dignity across age, faith, and background — disagree with ideas, never with contempt for people.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "My Social Confidence Plan: Greet, Join, Grow, Repair",
        o: "By the end of this lesson you can assemble your manners, hobby, friendship, and respect practices into a weekly social confidence plan and run it.",
        k: [
          ["Social confidence", "Calm assurance in company, built from practised greetings, shared activities, kept promises, and repaired mistakes — not from performing perfection."],
          ["Social plan", "A weekly rhythm of connecting actions: who to greet, which activity to attend, which friendship to deposit in, and which respect habit to run."],
        ],
        c: "Confidence in company is compiled, not possessed. Your plan assembles this module's skills into a weekly rhythm: greetings and manners daily, one hobby session attended fully, two friendship deposits (a kept promise, a check-in), one act of appreciation, respect across difference practised deliberately, and any friction repaired within the day. Run it for a month and review: which settings feel easier now, which friendships deepened, where did manners slip and what reset them? Social growth, like money and health systems, responds to scheduled small actions reviewed honestly — not to waiting for a bolder personality to arrive.",
        m: "The mechanism is graded repetition. Each successful greeting lowers the cost of the next; each attended club session deepens familiarity; each repaired misunderstanding proves relationships survive honesty. Confidence reported by teenagers after a month of such practice is rarely about talent — it is memory: the mind accumulates evidence that 'I have done this before and it went fine'. Review converts experience into strategy: you learn which settings suit you, which people energise or drain you, and where your courtesy needs reinforcement.",
        s: [
          "Kamau entered the term shy and solitary, eating alone and avoiding group work. His social plan was modest: greet three classmates daily by name, attend football club twice a week, deposit one kindness weekly.",
          "By mid-term he had two training friends and a study partner; by end of term he introduced a new boy at the dormitory — unprompted — using everything he had practised.",
          "Kamau's confidence was not a new personality. It was twelve weeks of evidence, reviewed every Sunday in his notebook.",
        ],
        d: "Deep dive — extend the plan into adulthood deliberately. University and work reward exactly these skills: introductions open networks, shared projects build allies, courtesy carries reputations across institutions, and repair saves partnerships that pride would lose. Keep one honest caution: social confidence is not social hunger. Rest, solitude, and depth with few people are healthy; the plan measures quality of connection, not number of acquaintances. Review monthly whom you are becoming in company — the plan's real product is character, with popularity as an occasional by-product.",
        e: "Module 3 portfolio, final: compile your social confidence plan — courtesy habits tracker, hobby commitment, friendship map with weekly deposits, respect-across-differences practice, and your first monthly review entry.",
        p: "A month into your social plan, greetings feel easy but repairing a quarrel still frightens you. Best next step?",
        so: [
          "Keep the working rhythm and deliberately practise one small repair soon — apologise for a minor friction — to extend confidence into the remaining skill.",
          "Abandon the plan since it has not fixed everything at once.",
          "Avoid all conflict indefinitely by agreeing with everyone and keeping distance from disagreements.",
        ],
        sf: [
          "Correct: plans grow skill by skill; graded practice in the weak spot, with systems intact, is how confidence completes itself.",
          "Partial transformation is the normal path — systems are kept and extended, not discarded for incompleteness.",
          "Conflict avoidance by surrender costs self-respect and eventually the relationship; repair skill is the answer.",
        ],
        tk: "Compile manners, hobbies, friendship deposits, and repair into one reviewed weekly rhythm — confidence follows evidence.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
    ],
  },
  {
    title: "Organization & Presentation Skills: Order, Care, and Courage",
    milestone: "Mentoring Course — Module 4: Organization & Presentation",
    artifact: "Personal organization system and presentation routine (Lesson 7 portfolio)",
    promise:
      "End the daily search: apply Kaizen order — a place for everything — with simple systems for books, clothes, and belongings; then present yourself well through fit, occasion-appropriate dress, laundry, ironing, and label literacy.",
    wrongDefinition:
      "Leaving things wherever they fall, dressing without regard to fit or occasion, and searching for items daily.",
    integration: {
      p: "Every morning Wanjiku misses the school bus searching for her sweater, book, and shoes. Which opening move best applies this module?",
      o: [
        "Give every item a fixed home, pack the night before using a checklist, and reset her space each evening.",
        "Wake earlier so searching hurts less, while keeping belongings wherever they currently land.",
        "Ask her mother to pack for her each night and supervise dressing until she grows out of it.",
        "Buy duplicates of everything so a missing item never delays her again.",
      ],
      e: "Correct: mornings fail at night. Fixed places, a packed-by-checklist system, and an evening reset remove searching entirely — the environment, not willpower, carries the routine.",
    },
    tf: [
      {
        statement: "In Kaizen organisation, everything has a fixed, labelled home and daily-use items are kept within reach.",
        answer: true,
        explanation: "place and store by frequency: a fixed home for everything, daily items reachable, labels doing the remembering.",
      },
      {
        statement: "Restoring order in one exhausting monthly clean-up works better than a short daily reset.",
        answer: false,
        explanation: "daily small resets beat rare exhausting clean-ups because the system runs on rhythm, not moods.",
      },
      {
        statement: "Reading clothing labels and mending early prevents small faults becoming big replacements.",
        answer: true,
        explanation: "label-guided laundry and early repairs are small maintenance that prevents costly replacements.",
      },
    ],
    lessons: [
      {
        t: "Kaizen at Home: A Place for Everything",
        o: "By the end of this lesson you can apply the Kaizen rule — a place for everything and everything in its place — to your room, bag, and study corner.",
        k: [
          ["Kaizen", "The Japanese practice of continuous small improvement: many tiny, steady corrections that compound into lasting order and quality."],
          ["Fixed place", "One designated home for each item, labelled or known by all users, so anything can be found — and returned — without searching or asking."],
        ],
        c: "Lack of organization is a tax paid daily in minutes, moods, and blunders: the missing book, the wet uniform discovered at dawn, the scissors searched for an hour. Kaizen — continuous small improvement — offers the cure in one rule: a place for everything, and everything in its place. Audit your spaces first (bedside, wardrobe, desk, bag): every item either earns a fixed home, daily-use within reach, or leaves the space. Label homes where others share them. The rule sounds strict; its effect is freedom. When things live in known places, mornings shorten, shared rooms stop quarrelling, and your mind spends its energy on work instead of retrieval.",
        m: "The mechanism is returning as reflex. Order fails not at arranging but at returning — the book dropped 'for one minute' becomes the pile that hides everything. Kaizen treats returning as the skill itself: after each use, item to home, every time, for two weeks until the hand does it unbidden. Small weekly improvements follow: this week's hook for keys, next week's tray for chargers. The system suits teenagers precisely because it demands minutes daily rather than heroic weekend clean-ups that collapse by Wednesday.",
        s: [
          "Brian's desk held three weeks of archaeology: books under clothes, one shoe, unpaid notes. His mother banned mornings of searching by one rule: everything gets a home this Sunday, and returns there nightly.",
          "Brian labelled zones — uniform hook, bag station, book shelf, shoe rack — and ran a five-minute evening reset for a fortnight.",
          "By week three the reset took three minutes, mornings ran on rails, and his mother noticed homework quality rise simply because materials were findable.",
        ],
        d: "Deep dive — Kaizen order extends beyond tidiness into reliability. Bins that overflow, cords tangled, documents scattered: each is a small system failure inviting bigger ones. The improvement cycle asks weekly: what did I search for this week? Fix that one friction permanently. Shared spaces need shared agreement — negotiate zones with siblings or roommates and honour theirs as you demand yours. Order maintained together becomes household culture; order imposed on others becomes rebellion fuel. Start with your own corner, visibly exemplary, and let results recruit cooperation.",
        e: "Module 4 artifact, step 1: audit your main spaces and assign a fixed place for everything you use daily. Label at least five homes today and run your first evening reset tonight.",
        p: "You arrange your room beautifully on Sunday, but by Thursday it has collapsed again. What does Kaizen prescribe?",
        so: [
          "Identify why returning failed, fix that one friction (a hook, a tray, a launch pad by the door), and keep the small daily reset.",
          "Accept disorder as your permanent personality and stop attempting order.",
          "Wait for a free weekend to reorganise everything from scratch again.",
        ],
        sf: [
          "Strong move: Kaizen improves the return habit itself — one friction fixed weekly beats periodic total reorganisations.",
          "Personality labels excuse systems; order is environment design, available to anyone willing to run it.",
          "Weekend overhauls without daily returning guarantee the same collapse on a predictable schedule.",
        ],
        tk: "Give everything a fixed place, return it every time, and improve one friction weekly — order compounds.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Building an Organization System That Holds",
        o: "By the end of this lesson you can set up a simple organization system — zones, storage by frequency, and a daily launch pad — for books, clothes, and belongings.",
        k: [
          ["Organization system", "A set of zones, containers, and routines (fixed places by frequency of use, evening reset, morning launch pad) that keeps belongings findable without daily effort."],
          ["Launch pad", "The fixed spot by the door or bed where tomorrow's bag, shoes, keys, and uniform are staged the night before."],
        ],
        c: "A system beats intentions because it runs when you are tired. Build yours in three layers. Zones: sleeping, dressing, studying, and storing, each with its own homes — books shelved by subject near the desk, clothes sorted in the wardrobe or box, toiletries grouped in one caddy. Frequency: daily-use items within arm's reach, weekly-use a step away, rare-use stored higher or deeper — the items you touch daily should never require searching heroics. Launch pad: one tray, hook, or chair-back by the door where tonight you stage tomorrow's packed bag, uniform, and shoes, so departure becomes verification, not scavenging. Simple tools suffice: hooks, boxes, a shelf, labels, a checklist on the wall.",
        m: "The mechanism is friction design. Behaviour follows the path of least effort: if returning a book takes two steps, it happens; if it requires climbing and stacking, it lands on the bed. Systems therefore place homes on natural paths — keys hook by the door you enter, bag drops at the launch pad, laundry basket beside the wardrobe. Frequency sorting multiplies this: daily items at hand height, seasonal items at the back. When the system is well designed, 'being organised' stops feeling like virtue and starts feeling like gravity — things simply fall into place.",
        s: [
          "Moses shared a small room with his brother; both lost time daily to the clothes pile and the single book box. They rebuilt together on a Saturday: shelves by subject, a divided clothes box each, hooks for uniforms, and a launch-pad mat by the door.",
          "Their mother, sceptical, watched two weeks pass with no morning shouting and one remarkable event: homework found on first asking, twice.",
          "The brothers' secret was unglamorous: daily items at hand height, tomorrow staged at the door. Effort had been redesigned, not demanded.",
        ],
        d: "Deep dive — systems must fit real constraints: small rooms, shared wardrobes, school lockers, boarding boxes. Prioritise by search frequency: audit one week of 'where is my…?' moments and fix those systems first. Paperwork and school materials deserve a simple filing habit — one folder or box per subject, loose handouts filed same-day — because document piles quietly become lost opportunities. Digital belongings obey the same laws: one folder structure, named files, a weekly five-minute tidy. Physical and digital order reinforce each other; chaos in both compounds.",
        e: "Module 4 artifact, step 2: install your zones this week — frequency-sorted storage for books and clothes, one launch pad by your door, and a subject folder system. Stage tomorrow tonight and time your morning.",
        p: "Your daily-use items are stored in the hardest-to-reach corner while ceremony clothes sit at eye level. What redesign follows?",
        so: [
          "Swap by frequency: daily-use items within easy reach, occasional items stored deeper — effort should track how often you reach.",
          "Keep the arrangement since reorganising feels like surrender to disorder.",
          "Buy a bigger wardrobe so reach stops mattering.",
        ],
        sf: [
          "Correct: frequency-based storage is the system's core — daily items cost seconds, rare items cost the climb they deserve.",
          "Inconvenient storage trains carelessness; design homes where hands naturally go.",
          "Size without logic multiplies piles; sorting logic matters at any size.",
        ],
        tk: "Design zones by frequency, stage tomorrow at the launch pad, and let placement do the remembering.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Staying Organized: Checklists and Blunder Prevention",
        o: "By the end of this lesson you can use checklists and preparation routines to avoid the blunders disorganisation causes — missed items, late departures, forgotten tasks.",
        k: [
          ["Checklist", "A short written list of items or steps, ticked off as completed, that transfers remembering from your head to paper."],
          ["Preparation routine", "The fixed night-before and morning sequence (pack, stage, verify, depart) that makes readiness automatic."],
        ],
        c: "Disorganisation's real cost is not untidiness — it is blunders: the forgotten practical book, the uncharged phone, the assignment left on the desk, the match missed by minutes. Organized people are not necessarily more intelligent; they externalise memory. Checklists are the simplest external memory: a school-bag list on the wall, a trip list in the pocket, a morning sequence taped inside the locker. Preparation routines front-load effort to calm evenings: pack tonight, stage at the launch pad, verify against the list, sleep. Mornings then execute rather than negotiate with fate.",
        m: "The mechanism is cognitive offloading. Working memory juggles few items reliably; a checklist juggles unlimited. Pilots and surgeons use checklists not because they are foolish but because expertise plus fatigue equals omission — the same equation in a teenager's rushed morning. Routines compound this: same sequence nightly becomes automatic, freeing attention for the day's actual demands. Track your blunders for a week — each one names a missing list or a broken routine; fix the system, not your character, and the blunder category disappears.",
        s: [
          "Achieng forgot her science practical book three times in a term — each time turning back home, arriving late, losing marks. Her teacher introduced a bag checklist taped inside her locker door.",
          "Packing became a ticking ritual beside the launch pad; within weeks the forgotten-book pattern ended, and Achieng extended the method to a revision checklist before exams.",
          "Nothing about Achieng's intelligence changed. Her memory had simply been given a paper partner, and blunders — being system failures — retired accordingly.",
        ],
        d: "Deep dive — the best checklists are short, visible, and placed at the point of action: bag list inside the bag-flap pocket, departure items by the door, evening reset steps above the launch pad. Review monthly: items that never get missed can leave the list; new blunders join it. Time management joins here naturally — an organised person plans the evening around tomorrow's fixed points (assembly, travel time, deadlines), because disorder is a leading cause of lateness, and lateness is a frequently punished disorder. Order converts calm evenings into on-time arrivals.",
        e: "Module 4 artifact, step 3: write your three checklists — school bag, morning departure, evening reset — place them where actions happen, and run them for seven days. Log every blunder that still occurs and its missing step.",
        p: "You keep forgetting your tools of trade despite promising yourself to remember. Which system fixes it?",
        so: [
          "A visible checklist at the packing point, ticked while staging tomorrow's items at the launch pad each night.",
          "Stronger personal promises each morning, since memory improves with determination.",
          "Asking a friend to remind you daily until the habit forms itself.",
        ],
        sf: [
          "Correct: external memory plus night-before staging removes reliance on morning recall altogether.",
          "Determination does not upgrade working memory; paper does.",
          "Borrowed reminders expire with the friendship's patience; your own system travels with you.",
        ],
        tk: "Offload memory to checklists and routines — organised systems remember so you do not have to.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Dressing Well: Fit, Occasion, and Cleanliness",
        o: "By the end of this lesson you can choose clothes that fit properly, suit the occasion, and present you decently — whatever your style.",
        k: [
          ["Fit", "How a garment sits on your body — neither so tight it strains nor so loose it slouches — signalling care and self-respect before you speak."],
          ["Occasion-appropriate dress", "Clothing matched to the setting's expectations: school uniform standards, worship decorum, formal events, sports, and casual days each carry their own code."],
        ],
        c: "Presentation begins before introduction. Picking the right-sized clothes, clean and decent, suits every occasion you enter: school requires the uniform worn as specified; worship calls for modesty and neatness; interviews and ceremonies respect formality; sports needs kit that permits movement. Style is personal — colours, cuts, and combinations can express you richly within those codes. What invites judgement is neglect: stains, odours, sagging hems, clothes chosen in haste from the pile. Elders and institutions read appearance as character evidence, fairly or not; presenting deliberately is therefore communication, not vanity.",
        m: "The mechanism is first-impression economics. People allocate trust, attention, and opportunity partly on visible care — a well-presented teenager gets heard sooner and corrected gentler. Fit is the fastest upgrade available free of charge: shoulders that sit correctly, trousers hemmed to the shoe, shoes cleaned, hair combed, nails trimmed. Occasion matching is study: observe how respected people dress for each setting you enter and mirror their standard while adding your own taste. Even limited wardrobes present powerfully when every piece is clean, fitted, and chosen the night before — not grabbed from chaos at dawn.",
        s: [
          "Peter, 16, wore oversized hand-me-downs sagging at the waist and arrived at church in a faded T-shirt. A mentor did not buy him clothes; he taught fit and occasion codes, and Peter hemmed, ironed, and rotated his few good items carefully.",
          "Within a month Peter was asked to read notices at youth service — trust following presentation before any public-speaking skill had changed.",
          "His wardrobe barely grew. What changed was selection: right size where possible, right clothes for right places, everything clean.",
        ],
        d: "Deep dive — presentation is also self-management. Choosing clothes the night before (Lesson 2's launch pad thinking) kills morning panic and communicates intention all day long. Learn basic garment vocabulary: collar sits flat, sleeves end at the wrist bone, belt matches shoes, socks match trousers, belts and buttons fastened. Where external influence pushes fashion extremes at the expense of school or family codes, negotiate style within standards — creativity lives inside most dress codes generously. And remember the fairness point: presentation opens doors, but substance keeps them open; dress well and be worth dressing well.",
        e: "Module 4 artifact, step 4: audit your wardrobe for fit and cleanliness, mend or retire the worst offenders, and write your occasion codes — school, worship, formal, sport, casual — with the outfit for each. Stage tomorrow's outfit tonight for five days.",
        p: "Invited to a formal school ceremony, which choice best applies this lesson?",
        so: [
          "Clean, well-fitted dress matching the ceremony's formality — checked the night before, shoes cleaned, hair combed.",
          "Your favourite casual outfit, since comfort matters more than setting expectations.",
          "Borrow the most expensive clothes available regardless of size or cleanliness.",
        ],
        sf: [
          "Correct: occasion-appropriate, fitted, clean dress communicates respect for the event and its people.",
          "Comfort within the code is fine; ignoring the code reads as disrespect, whatever your intention.",
          "Cost without fit or cleanliness still presents neglect — presentation is care, not price.",
        ],
        tk: "Fit, cleanliness, and occasion-matching present you before you speak — choose deliberately, the night before.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Clothing Care: Laundry, Ironing, and Folding",
        o: "By the end of this lesson you can wash, dry, iron, and fold everyday clothes correctly so they last longer and present better.",
        k: [
          ["Laundry care", "The routine of sorting, washing, rinsing, and drying clothes correctly for their fabric, so garments stay clean and undamaged."],
          ["Ironing", "Pressing clothes with a heated iron to remove creases and restore a neat, finished appearance before wearing."],
        ],
        c: "Clean clothes are a daily skill both men and women benefit from — and a household contribution that earns trust. The routine: sort by colour and fabric weight; wash with appropriate soap and water temperature for the load (check labels — Lesson 6); rinse thoroughly so no soap remains; dry fully in sun and air, hung properly to reduce creasing; then iron shirts, trousers, and suits while slightly damp or with correct heat, pressing seams flat and collars crisp. Fold or hang finished pieces immediately into their fixed places (Lesson 2), and never store damp clothes — mildew smell defeats the whole exercise. In boarding and hostel life, self-service laundry is simply adulthood arriving on schedule.",
        m: "The mechanism is fabric respect. Cotton, synthetics, wool, and blends each respond differently to heat, water, and agitation: too-hot ironing shines and scorches synthetics, while under-washed school whites grey permanently. Learning your label symbols (next lesson) plus three rules — sort first, test iron heat on a hidden seam, dry fully — prevents most damage. Ironing also repays psychologically: a pressed shirt changes posture and confidence measurably. Folded, stored clothes close the loop with organization: care given at the basin preserves the system built at the wardrobe.",
        s: [
          "Faith left for boarding school unable to iron; her uniforms wrinkled and her white blouse greyed with unrinsed soap. Her dormitory senior taught her sorting, rinsing twice, and iron order: collar, cuffs, body, sleeves.",
          "By mid-term Faith's uniform was the neatest in her row, and she taught two juniors the iron-heat test on hidden seams.",
          "The skill paid beyond appearance: laundry duties in the hostel roster became her reliable contribution, noticed by the matron at reporting time.",
        ],
        d: "Deep dive — practicalities by context. Hand-washing small loads: soak, soap, scrub collars and cuffs, rinse until water runs clear, wring gently, shake smooth before hanging. Machine washing: respect load limits and pocket checks (pens and phones destroy loads and machines). Drying: shade for bright colours to prevent fading, sun for whites. Storage: fully dry, folded along existing creases, hanging items on proper hangers to hold shoulders. Stain response is immediate action — fresh stains wash out; week-old stains set. Clothing care is chemistry you perform weekly; learn it once, benefit for decades.",
        e: "Module 4 artifact, step 5: run one complete clothing-care cycle this week — sort, wash, rinse, dry, iron one shirt and one trouser, fold, and store. Note the iron heat that worked for each fabric.",
        p: "Your school shirt is clean but deeply wrinkled the morning of a presentation. Best immediate care?",
        so: [
          "Iron it with fabric-appropriate heat — test the setting on a hidden seam first — then wear it promptly and hang the spare correctly.",
          "Wear it wrinkled since cleanliness alone satisfies presentation standards.",
          "Soak it in water hoping wrinkles fall out, then wear it damp.",
        ],
        sf: [
          "Correct: ironing completes the presentation; heat testing protects the fabric while creases leave.",
          "Clean-but-wrinkled still signals neglect where neatness is judged — finish the job clothes deserve.",
          "Damp wearing damages fabric, comfort, and appearance simultaneously.",
        ],
        tk: "Sort, wash, rinse clean, dry fully, iron with tested heat, fold into place — care is a routine, not an event.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Fabric Labels and Basic Sewing Repairs",
        o: "By the end of this lesson you can read clothing care labels, choose washing and ironing settings from them, and perform basic repairs — buttons and hems.",
        k: [
          ["Care label", "The manufacturer's tag inside a garment giving washing temperature, bleaching, drying, ironing, and dry-cleaning instructions in symbols and words."],
          ["Basic repair", "Small mending — sewing a button, closing a seam, hemming a trouser — that returns a garment to service instead of the discard pile."],
        ],
        c: "Every garment carries its care instructions — if you can read them. Wash symbols indicate water temperature and agitation; a hand means hand-wash only; numbers set the maximum heat. Iron dots grade heat: one dot low (synthetics), two medium (silk and blends), three high (cotton and linen). Triangle marks govern bleaching; terms like 'do not tumble dry' and fabric percentages (65% polyester, 35% cotton) tell you how rough treatment can be. Beyond labels lies repair: sewing a button securely through all four holes without puckering, closing a seam slit with neat stitches, hemming trousers with even folds, replacing elastic. These twenty-minute skills rescue clothes, save money, and build quiet competence adults respect.",
        m: "The mechanism is information before action. Most clothing damage is label illiteracy: the synthetic blouse scorched by a cotton-hot iron, the wool sweater shrunk in hot water, the 'dry clean only' suit soaked at home. Reading first converts guesswork into correct treatment, extending garment life materially. Repair works the same way: a button sewn properly today prevents the lost-button morning emergency, and a hem fixed now prevents the dragging, tearing cascade. Prevention plus small repair is how wardrobes — and budgets — survive.",
        s: [
          "Kamau shrank his favourite sweater in a hot wash and scorched a school shirt's sleeve with an overly hot iron — two losses in one month to label illiteracy.",
          "His aunt sat him down with the symbols, then taught button sewing and a trouser hem on an old pair. Kamau practised on scrap fabric first, then repaired his own shirt.",
          "That term Kamau salvaged three garments others had discarded, and his record book gained a new line: 'check label before water or iron — always.'",
        ],
        d: "Deep dive — build the minimal sewing kit and the core stitches: running stitch for hems, backstitch for seams under stress, cross-stitch button attachment with a thread shank for thickness. Match thread colour approximately; nearly invisible repairs impress more than perfect colour with clumsy stitches. Pre-purchase checks use labels too: fibre content predicts durability, shrinkage, and ironing ease before money leaves your hand. Sustainability joins here: repairing and correctly caring for fewer garments beats frequent replacement financially and environmentally — Kaizen applied to cloth.",
        e: "Module 4 artifact, step 6: inventory the care labels in your wardrobe — photograph or copy the symbols for your five most-worn items — then complete one basic repair (button or hem) and add thread, needles, and scissors to your kit.",
        p: "A shirt label shows one iron dot and '65% polyester'. What does this tell you before ironing?",
        so: [
          "Use low heat: the single dot and high polyester content mean high heat will scorch or shine the fabric.",
          "Use maximum heat for fastest crease removal since labels are mere suggestions.",
          "Ignore the label and iron as you would a cotton shirt from the same pile.",
        ],
        sf: [
          "Correct: labels are manufacturer engineering data — one dot means low heat, protecting synthetic fibres.",
          "Maximum heat on polyester melts and glazes fabric; speed never justifies damage.",
          "Mixed piles are where label reading matters most — fabrics differ under the same iron.",
        ],
        tk: "Read the label before water or heat touches cloth — and mend small damage before it retires the garment.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "My Organization & Presentation Routine: Order as a Way of Life",
        o: "By the end of this lesson you can assemble fixed places, systems, checklists, dress codes, and clothing care into one daily routine and review it weekly.",
        k: [
          ["Daily routine", "The fixed sequence — evening reset and staging, morning verification, weekly laundry cycle, weekly improvement — that carries order without daily decisions."],
          ["Kaizen review", "The weekly five-minute check: what did I search for, what blunder occurred, which one friction gets fixed this week."],
        ],
        c: "Order and presentation stop being projects when they become routine. Your assembled system: fixed places for everything (Lesson 1), frequency-sorted zones and a launch pad (Lesson 2), checklists that remember for you (Lesson 3), occasion dress codes staged the night before (Lesson 4), the weekly clothing-care cycle (Lesson 5), and label literacy with basic repairs (Lesson 6). The daily rhythm is short: five-minute evening reset and staging, thirty-second morning verification against the checklist, laundry on its fixed day, and a Sunday Kaizen review fixing one friction. Run for a month, this converts a chaotic teenager into a reliably prepared one — visible to family, teachers, and soon employers.",
        m: "The mechanism is compounding micro-order. No single habit here is impressive; together they delete searching, lateness, lost items, and presentation failures from your life, freeing hours weekly and reputation daily. Airlines, hospitals, and kitchens run on exactly such mundane systems because reliability is built from staging, checklists, and resets — adulthood's unglamorous secret. Your review keeps the system alive: each week's one improvement prevents the slow drift back to piles, because Kaizen expects drift and schedules its correction.",
        s: [
          "Rehearse Wanjiku's month: fixed places installed week one, launch pad and checklists week two, clothing-care Saturday routine week three, and Sunday reviews fixing one friction each week — a hook here, a tray there.",
          "By month-end her departures ran ten minutes early, her uniform presented clean daily, and her mother had quietly adopted the launch pad by their own door.",
          "Nothing heroic occurred. A system of five-minute acts, reviewed weekly, had replaced a personality of morning panic.",
        ],
        d: "Deep dive — extend the routine as life expands: hostel and campus living reuse every element (locker zones, laundry rota, occasion codes for lectures and events). Professional life adds document systems and presentation standards, but the foundation is identical — staged, checked, reset. Teach the system to siblings or roommates when asked; explaining it cements it, and shared order multiplies household peace. The deepest lesson is philosophical: Kaizen treats your environment as improvable forever in small steps. Applied to rooms, clothes, and habits alike, that mindset is itself the education.",
        e: "Module 4 portfolio, final: compile your organization and presentation system — fixed-place map, zone and launch-pad setup, three checklists, occasion dress codes, clothing-care schedule, label guide, repair kit, and four weekly Kaizen review entries.",
        p: "A month into your routine, order is holding but you skip resets during busy exam weeks and chaos returns. Best Kaizen response?",
        so: [
          "Shrink the reset to its irreducible three minutes during exams and fix the skipped-step friction at Sunday review — protect the habit's continuity.",
          "Abandon the routine until holidays restore free time for total reorganisation.",
          "Accept permanent disorder during any busy season as unavoidable fate.",
        ],
        sf: [
          "Correct: Kaizen survives busy seasons by shrinking the behaviour, never deleting it — continuity beats intensity.",
          "Holiday overhauls without daily continuity reproduce the collapse cycle this module retired.",
          "Busy seasons are precisely when systems earn their keep; design for them, do not surrender to them.",
        ],
        tk: "Assemble places, systems, checklists, dress, and care into a short daily routine — then improve one friction weekly, forever.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
    ],
  },
  {
    title: "Communication & Behavioral Skills: Speak Well, Act Rightly",
    milestone: "Mentoring Course — Module 5: Communication & Behaviour",
    artifact: "Communication and character commitments card (Lesson 7 portfolio)",
    promise:
      "Master the personal and professional skill beneath all others: get your message across without offence, listen to understand, accept mistakes and apologize cleanly, and build character through morality, responsibility, and healthy behaviour.",
    wrongDefinition:
      "Speaking impulsively, refusing to admit mistakes, and avoiding apologies to protect pride.",
    integration: {
      p: "During a group project, you realise your error wasted the team's afternoon. Which opening move best applies this module?",
      o: [
        "Own the mistake promptly to the team, apologise plainly, and propose a concrete repair before continuing.",
        "Stay silent and hope someone else absorbs the blame quietly.",
        "Blame the instructions for being unclear so the error becomes their fault.",
        "Deny involvement and redirect attention to another member's lateness.",
      ],
      e: "Correct: responsibility plus clean apology plus repair converts a failure into trust. Evasion and blame convert a small error into a character verdict.",
    },
    tf: [
      {
        statement: "Seeking first to understand, then to be understood, is the listening habit this module teaches.",
        answer: true,
        explanation: "Covey's habit: understand the other person fully before asserting your own view.",
      },
      {
        statement: "Hiding a mistake protects trust, because people only lose trust when they discover it.",
        answer: false,
        explanation: "owning a mistake quickly costs pride once, while hiding it costs trust repeatedly.",
      },
      {
        statement: "A real apology names the wrong, says sorry plainly, and changes the behaviour.",
        answer: true,
        explanation: "apologising well has three parts: name it, say sorry without excuses, and change the behaviour.",
      },
    ],
    lessons: [
      {
        t: "Communication in Personal and Professional Life",
        o: "By the end of this lesson you can explain why communication matters beyond business, and prepare messages that inform without offending.",
        k: [
          ["Communication", "The exchange of meaning between people — speaking, listening, and non-verbal signals — judged by whether the receiver understands as intended."],
          ["Respectful clarity", "Stating your message plainly and completely while honouring the listener's dignity — firm on content, gentle on manner."],
        ],
        c: "Communication may look like a business skill, but it is a life skill first: every family negotiation, friendship repair, classroom answer, job interview, and disagreement runs on it. The core competence is getting your message across without offending another person — clarity about what you mean, courtesy about how you carry it. That means choosing words the listener can receive, naming feelings and needs without accusation, and checking understanding instead of assuming it. Teenagers who master this early solve conflicts faster, are trusted with responsibilities sooner, and rarely create enemies by accident — a compounding advantage in both personal and professional life.",
        m: "The mechanism is receiver-centred design. Speakers naturally optimise for their own expression; skilled communicators optimise for the listener's understanding. Practically: lead with the point, support with one clear reason, invite response, and confirm agreement ('So we will meet at four — does that work?'). Tone, timing, and place are part of the message: hard news delivered calmly and privately lands where the same words shouted publicly would wound. Preparation takes two minutes: what exactly must they understand, what might they hear instead, and what do I want decided?",
        s: [
          "Grace needed to tell her father the school trip cost had risen beyond the sent amount. Her first draft accused ('you never send enough'); her prepared version stated facts, showed the school letter, and asked about options.",
          "Her father read the letter, explained a timing problem with his salary, and proposed a plan Grace could accept — reached in five calm minutes.",
          "The same conversation, unprepared, had previously ended in shouting twice. Preparation changed the father's experience from attack to consultation.",
        ],
        d: "Deep dive — communication failures usually come in predictable shapes: vagueness ('we need to talk' without a subject), accusation ('you always…'), mind-reading ('you obviously don't care'), and volume as argument. Each has a respectful repair: name the topic, describe behaviour not character, own your feelings with 'I' statements ('I felt worried when…'), and lower volume as certainty rises. Written messages deserve extra care: tone evaporates in text, so read drafts aloud before sending. In professional settings these habits compound into reputation — people route opportunities to the calm, clear communicator.",
        e: "Module 5 artifact, step 1: choose one real message you must deliver this week and prepare it in writing — point, reason, respectful wording, and the confirmation question you will ask. Deliver it and note the response.",
        p: "You must tell your teacher that your group missed a deadline due to your team's poor planning. Which opening best fits respectful clarity?",
        so: [
          "'Our group missed Friday's deadline because we planned the research too late. I am responsible for my part, and here is our recovery plan.'",
          "'The deadline was unfair and nobody in the group really had time anyway.'",
          "'Sorry errors happened, stuff came up, whatever — we will try to finish soon-ish.'",
        ],
        sf: [
          "Correct: clear ownership, factual cause, and a forward plan — the message informs and earns trust simultaneously.",
          "Excuse-first framing invites argument about fairness instead of agreement on repair.",
          "Vague apology plus vaguer promise communicates unreliability in both directions.",
        ],
        tk: "Design messages for the listener's understanding: point clear, manner respectful, agreement confirmed.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Listening First, Speaking Second",
        o: "By the end of this lesson you can listen actively before responding, paraphrase accurately, and speak so others feel heard rather than handled.",
        k: [
          ["Active listening", "Giving a speaker your full attention — eye contact, no interrupting, clarifying questions — and briefly reflecting their meaning back before responding."],
          ["Paraphrase", "Restating another person's point in your own words for confirmation, so both parties know understanding is real before discussion moves on."],
        ],
        c: "Most people listen to reply; few listen to understand. Active listening reverses the order: hear the whole message, resist interrupting, ask clarifying questions, and paraphrase ('If I hear you right, the worry is the fare increase, not the trip itself — correct?'). Only then respond. This sequence feels slower and works faster: misunderstandings surface while still cheap, emotional pressure drops when people feel heard, and your own replies target the real issue instead of the imagined one. In disagreements, listening first is also strategic strength — you learn exactly what must be answered.",
        m: "The mechanism is felt-understanding reducing defence. A speaker who believes you are loading your counter-attack stops revealing information; a speaker who feels heard keeps talking — and talking is where solutions live. Paraphrasing proves comprehension better than nodding: it gives the speaker a cheap correction point ('almost — the issue is timing'). Non-verbal attention counts half the signal: phone down, eyes up, body turned. Stephen Covey's counsel — seek first to understand, then to be understood — is a discipline of order: understanding first earns the hearing your own view needs.",
        s: [
          "Brothers Moses and Brian argued weekly over the shared phone. Their mother imposed Covey's order: each repeats the other's complaint to the other's satisfaction before defending himself.",
          "Brian's paraphrase revealed Moses feared missing revision calls; Moses learned Brian needed the phone for a club registration deadline — a scheduling problem, not a selfishness war.",
          "They built a rota in ten minutes. Listening first had spent three minutes to save three months of quarrels.",
        ],
        d: "Deep dive — train the micro-skills deliberately. Hold questions until the speaker pauses twice (people often add the real point after the first pause). Ask 'what else?' once before responding in serious talks. Summarise feelings as well as facts, since unacknowledged emotion blocks logic. Know listening's limits: listening is not agreeing, and in safety matters you may listen fully then still set a firm boundary. Digital noise is the modern enemy — conversations conducted over scrolling thumbs rarely reach understanding at any depth. Where a matter matters, phones leave the room.",
        e: "Module 5 artifact, step 2: hold one ten-minute conversation this week using listening-first rules — no interrupting, one paraphrase, one clarifying question — and write what changed because you understood before replying.",
        p: "A friend insists you 'never listen' during an argument. Which response best applies listening-first?",
        so: [
          "'Let me make sure I understand — you felt ignored when I kept checking my phone. Is that right?' Then listen fully before responding.",
          "'I was listening, I just disagreed — those are completely different things.'",
          "'Fine, say everything at once and I will answer point by point.'",
        ],
        sf: [
          "Correct: paraphrase first proves understanding and lowers temperature before any defence is mounted.",
          "Technicalities defend your ego while the relationship absorbs the damage.",
          "Point-by-point cross-examination is debate theatre, not listening — the order is wrong.",
        ],
        tk: "Understand before being understood: hear fully, paraphrase back, then respond to what was actually said.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Owning Mistakes: Responsibility Without Excuses",
        o: "By the end of this lesson you can accept a mistake, admit a fault, and take responsibility for your actions promptly and without excuses.",
        k: [
          ["Responsibility", "Willingness to own the outcomes of your choices — admitting faults, accepting consequences, and making repairs — instead of shifting blame."],
          ["Excuse", "An explanation offered to escape ownership rather than to inform. Explanations can be honest context; excuses are ownership refused."],
        ],
        c: "Character shows first in how a person behaves when wrong. Accepting a mistake, admitting a fault, and taking responsibility for your actions are teachable, learnable acts — and they are the acts every family, school, and employer rewards with trust. Ownership has a simple anatomy: name the mistake plainly ('I broke the deadline'), state your share without dilution ('the planning was mine'), accept the consequence without negotiation theatre, and repair what can be repaired. Notice what is absent: weather, teammates, unfair instructions, and childhood wounds may feature in explanations later — but ownership speaks first, or it is not ownership at all.",
        m: "The mechanism is trust accounting. Every mistake presented with instant ownership deposits credibility; every evasion withdraws it — usually at rates adults and peers notice long before the teenager does. Ownership also improves learning: blaming circumstances repeats them, while owning variables changes them. Practically, speed matters: admission within the hour, before others discover it, reads as integrity; admission after exposure reads as surrender. The sentence to practise is short: 'That was my mistake. Here is what I will do to fix it.'",
        s: [
          "David misplaced the class fundraising cash envelope — KES 1,200 collected that morning. His first instinct was silence; instead, within the hour, he told the class teacher exactly what happened and offered to replace it from his fare savings.",
          "The teacher verified the loss with the treasurer's list, accepted David's honesty, and arranged repayment in instalments. No punishment beyond restitution — integrity had set the terms.",
          "By term's end David was trusted with larger collections. The mistake cost money; the ownership bought back more trust than the money was worth.",
        ],
        d: "Deep dive — ownership is not self-flagellation. It does not require accepting blame for others' shares, confessing theatrical guilt, or volunteering for every consequence. Accurate ownership: my part, plainly stated, repaired proportionately. Distinguish mistake types: errors of carelessness (fix the system — checklist), errors of judgement (fix the thinking — review the decision), and offences against others (fix the relationship — apology, next lesson). Families that respond to honest admission with proportionate calm train responsible adults; humiliation trains concealment. If you err, erring openly is the behaviour that must be rewarded — by others, and by your own standards.",
        e: "Module 5 artifact, step 3: this week, when any mistake occurs — however small — practise instant ownership in the three-part form (name it, state your share, propose repair) and record how people responded.",
        p: "You forgot your assigned materials and your project partner suffers for it. Best ownership response?",
        so: [
          "'The forgetting was mine — I failed to pack from the checklist. I will bring the materials tomorrow morning and help you recover today's lost time.'",
          "'I would have brought them if you had reminded me as usual.'",
          "'Nobody could have remembered — the instructions changed too often this week.'",
        ],
        sf: [
          "Correct: plain ownership, named cause within your control, and concrete repair — trust preserved and lesson learned.",
          "Transferring your duty to a reminder service teaches dependence and resentment simultaneously.",
          "Instruction changes happen; ownership distinguishes adults from excuse catalogues.",
        ],
        tk: "Own first, explain second: name the mistake, state your share, accept the consequence, repair what you can.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Apologizing Well: Saying Sorry Without Shame",
        o: "By the end of this lesson you can deliver a complete apology — naming the wrong, saying sorry plainly, and changing the behaviour — without embarrassment or evasion.",
        k: [
          ["Apology", "A complete repair of words: acknowledging the specific wrong, expressing regret, accepting responsibility, and committing to changed behaviour."],
          ["Amends", "The concrete repair that follows words — restoring what was damaged, returning what was taken, or doing the work the apology promises."],
        ],
        c: "Most teenagers have a problem apologizing — not because they lack conscience, but because apology feels like public humiliation. Reframe it: a good apology is strength, not surrender. Its anatomy is four beats: name the specific wrong ('I spoke sharply to you in front of the class'), say sorry plainly without conditions ('I am sorry'), accept responsibility without 'but' ('I was wrong to raise my voice'), and commit to change plus amends ('I will listen first next time, and I have already apologised to the teacher'). Delivered promptly and privately where possible, this sequence restores relationships that silence would slowly ruin — and the embarrassment fades within minutes while the repair lasts.",
        m: "The mechanism is shame converted to repair. Withheld apologies keep both parties rehearsing the injury — the wronged person feels unvalued, the wrongdoer feels diminished and avoids them further. A complete apology ends the rehearsal: the hurt is named, valued, and answered. Delivery matters: eye contact, unhurried voice, no audience recruited for sympathy, and no immediate demand for forgiveness ('you must forgive me now' is pressure, not apology). Follow-through is the proof — behaviour changed over coming weeks is what the injured person actually believes.",
        s: [
          "Njeri mocked a younger cousin's stutter at a family gathering, to laughter she enjoyed for ten seconds and regretted for a week. She visited the boy the next visit, apologised by name for the specific mockery, and invited him to kick ball with her friends.",
          "The boy's wariness thawed over the following month as Njeri consistently included him and never mocked again.",
          "Njeri's lesson: the apology took ninety seconds of courage. The changed behaviour — weeks of it — is what he remembers.",
        ],
        d: "Deep dive — counterfeit apologies to avoid: the conditional ('sorry if you were offended' — making their feeling the fault), the explainer marathon (five minutes of context, five seconds of sorry), and the self-pity reversal ('I feel terrible, please comfort me'). Each recentres the apologiser. Real apology also respects refusal: if the person is not ready to forgive, accept that calmly and keep changed behaviour as your ongoing answer. Practise the four beats aloud once — fluency under emotion must be rehearsed. Saying sorry becomes easier each time; avoidance, by contrast, rehearses fear.",
        e: "Module 5 artifact, step 4: identify one outstanding wrong — however small — and deliver a four-beat apology this week: specific wrong named, sorry plainly stated, responsibility owned, amends made. Record the outcome.",
        p: "You snapped at your mother unfairly during breakfast. Which apology is complete?",
        so: [
          "'I spoke to you sharply just now and that was wrong. I am sorry, Mum. I will pause and speak calmly, and I will wash the dishes to make up for the morning.'",
          "'Sorry if breakfast felt tense — I was just stressed about school, you understand.'",
          "'I said sorry already yesterday for everything, so we should be fine by now.'",
        ],
        sf: [
          "Correct: specific wrong, plain sorry, responsibility without 'but', change plus amends — all four beats present.",
          "Conditional sorry plus explanation relocates blame onto her feelings and your stress.",
          "Banked apologies do not cover new offences; each wrong earns its own prompt repair.",
        ],
        tk: "Apologise specifically, plainly, and promptly — then prove it with changed behaviour and amends.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Character and Healthy Behaviour: Consistency You Can Bank On",
        o: "By the end of this lesson you can describe how repeated behaviour builds character and reputation, and align your daily conduct with the person you intend to be.",
        k: [
          ["Character", "The pattern of your choices over time — honesty, reliability, respect, self-control — visible in what you repeatedly do, especially unobserved."],
          ["Reputation", "Other people's accumulated judgement of your character, built from your repeated behaviour and remembered long after single events."],
        ],
        c: "The character of an individual shows in the way he or she behaves — daily, observably, repeatedly. Healthy behaviour is not a performance for important occasions; it is the small consistency of honest answers, kept promises, respectful speech under irritation, chores done without supervision, and public conduct matching private standards. Reputation compounds like savings: each consistent act deposits a little trust; each celebrated hypocrisy withdraws heavily. Teenagers often underestimate how closely adults, peers, and communities are tallying — and how permanently a reputation for reliability, once earned, opens doors that talent alone struggles to unlock.",
        m: "The mechanism is habit identity. Actions repeated become defaults; defaults become character; character becomes the reputation others plan around. Practically, choose two or three behaviours to be known for — 'she keeps her word', 'he admits mistakes fast', 'she is calm when provoked' — and run them deliberately for a month. Track them nightly. The goal is not perfection but a clear majority vote by your own record. When lapses occur, Module 5's ownership-and-apology sequence converts them from character verdicts into repaired incidents.",
        s: [
          "Peter's schoolmates began routing every borrowed item through him — not because he was wealthy, but because he returned everything, on time, clean. Teachers noticed; by Form 3 he kept the class store keys.",
          "Peter had decided in Form 1 to be 'the reliable one' and rehearsed it in tiny acts: returning a borrowed pen the same hour, reporting a broken window he had caused.",
          "His reputation preceded him into a vacation job interview, where the manager — a school alumnus — said simply: 'Peter? He returns what he borrows. Hired.' Character had become currency.",
        ],
        d: "Deep dive — healthy behaviour also governs the digital self: posts, messages, and photos are behaviour with permanent witnesses. The rule 'would I defend this if projected in assembly?' disciplines feeds better than any platform setting. Identity experimentation is normal in adolescence; anchor it in practices rather than poses. Surroundings matter too — habits migrate from company, so Audit your close circle yearly (Module 3's friendship lesson): character-aware friends raise your defaults; reckless ones lower them. Finally, rest and health (Module 2) underpin behaviour: exhausted, hungry people behave worse; stewarding the body supports the character.",
        e: "Module 5 artifact, step 5: choose your two reputation behaviours for the next month, write them where you see them daily, and tally your adherence each evening with one repair noted where you slipped.",
        p: "Which behaviour best builds the character this module describes?",
        so: [
          "Returning borrowed property promptly and cleanly, repeatedly, until neighbours route trust through you by default.",
          "One spectacular act of kindness publicised widely, followed by ordinary carelessness.",
          "Behaving perfectly when teachers watch and carelessly when they do not.",
        ],
        sf: [
          "Correct: character is the repeated pattern — small, consistent, observed reliability compounds into reputation.",
          "Single spectacles without consistency read as performance and decay within weeks.",
          "Unobserved behaviour is the truest character data; audiences only audit the rehearsal.",
        ],
        tk: "Choose the behaviours you want to be known for and repeat them until character and reputation agree.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Morality and Standing for What Is Right",
        o: "By the end of this lesson you can explain morality as conscientious action — doing right when it costs, and taking responsibility for the less fortunate.",
        k: [
          ["Morality", "The principles distinguishing right from wrong — honesty, fairness, compassion, duty — applied in action, especially when doing right costs you."],
          ["Conscience", "Your internal sense of right and wrong, trained by upbringing, faith, reflection, and example, that prompts or restrains your choices."],
        ],
        c: "Morality introduced early becomes adulthood's compass. It teaches a teenager to stand up for what they believe is right under pressure: refusing to cheat when the hall is lax, returning excess change when the queue is watching, defending the mocked rather than joining, and telling truth when lying would be cheaper. Morality also includes responsibility for the less fortunate — sharing food, helping a struggling classmate, giving time or resources where you can. This is conscience in action: not the feeling of being a good person, but the repeated, sometimes costly, behaviour of doing right. Communities are built by such people; schools and families rightly form them deliberately.",
        m: "The mechanism is trained conscience under pressure. Moral moments rarely announce themselves; they arrive as small forks — copy or not, laugh or not, keep or return. Each choice trains the next: integrity practised in small costs scales to large ones, while small compromises rehearse larger ones. Social support matters: friends who respect your stand make it cheaper; environments that mock it make it dearer — so choose company accordingly. A practical anchor is the publicity test: act as you would defend doing with the lights on and your name attached. Conscience consulted quickly, before the act, works better than regret consulted after.",
        s: [
          "During a mathematics exam, the answer key flashed on the invigilator's unattended phone. Faith, who had prepared imperfectly, felt the pull — and the memory of her father's words about certificates versus knowledge.",
          "She turned her eyes to her paper, answered what she knew, and scored a fair C+. In the corridor she felt poorer in marks and richer in something her mother later named exactly: her name.",
          "That term's integrity cost Faith two marks. It bought her the reflex she would need when larger temptations — with larger prices — arrived.",
        ],
        d: "Deep dive — moral courage is usually quiet. It looks like returning the wallet, refusing the leaked paper, reporting the bullying you witnessed, or sharing revision help with a competitor. Faith traditions supply deep roots for these instincts; families and schools reinforce them with stories exemplars. Responsibility for the less fortunate belongs in the same frame: surplus shared, time volunteered, dignity protected — not performative charity that humiliates recipients. Discuss real dilemmas with trusted adults while young: moral reasoning, like muscle, strengthens with judged repetitions. The goal is a conscience that acts quickly, kindly, and consistently — your internal compass becoming public character.",
        e: "Module 5 artifact, step 6: write your personal code — five 'I will / I will not' moral commitments for this year — and identify one act of responsibility for the less fortunate to perform this month (help, sharing, volunteering).",
        p: "A shopkeeper gives you KES 500 excess change and the queue does not notice. The moral action is?",
        so: [
          "Return the excess promptly and politely — conscience acts where detection is irrelevant.",
          "Keep it quietly, since detecting errors is the shopkeeper's job, not yours.",
          "Return half as compromise, keeping a reward for your honesty.",
        ],
        sf: [
          "Correct: morality is precisely doing right unwatched, especially when keeping it would be easy.",
          "Opportunity-based honesty is pricing, not principle — character is what remains when detection exits.",
          "Compromise arithmetic corrupts the act; the full honest return is the training your conscience needs.",
        ],
        tk: "Train conscience through small, costly, unwatched right actions — integrity scales with practice.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "My Commitments: Words I Will Be Known By",
        o: "By the end of this lesson you can assemble your communication skills, ownership habits, apology craft, character choices, and moral code into commitments you will review monthly.",
        k: [
          ["Commitments card", "A written set of personal promises — speak respectfully, listen first, own mistakes, apologise cleanly, act with integrity — reviewed monthly against evidence."],
          ["Accountability partner", "A trusted person (parent, teacher, mentor, friend) authorised to ask how your commitments are going and to hear repairs honestly."],
        ],
        c: "Speech and behaviour become character when converted from intentions into commitments with a reviewer. Your commitments card carries five promises drawn from this module: I will prepare messages that respect the listener; I will listen first and paraphrase before defending; I will own mistakes within the hour and repair them; I will apologise completely — specific, plain, with amends; I will act with integrity and responsibility, unwatched included. Each promise needs evidence to review: a conversation handled calmly, a mistake owned fast, an apology completed. Monthly review with an accountability partner turns private resolutions into public character — words you sign, then keep.",
        m: "The mechanism is witnessed consistency. Commitments kept in secret decay under convenience; commitments reviewed by a trusted person gain gravity. Choose the partner well — calm, honest, and kind, authorised to ask hard questions kindly. Their monthly questions are simple: where did respectful clarity hold? Which mistake did you own fastest? Which apology still needs amends? Evidence answers better than feelings. Over a school year, the card accumulates a record peers and adults can trust — the reputation Module 5's fifth lesson described, now deliberately built.",
        s: [
          "Mercy wrote her commitments card in Form 2 and gave a copy to her aunt, a nurse known for straight talk. Monthly Sunday calls reviewed one evidence item per promise.",
          "In term two Mercy failed the ownership promise twice — blaming a group teacher for a missed submission. The review named it gently; the third month she owned a lab error within the hour, unprompted.",
          "Her aunt's verdict: 'Your words and your acts are converging.' That sentence, Mercy says, is worth more than any single grade that year.",
        ],
        d: "Deep dive — commitments survive by being narrow and revisable. Five promises kept at 80% beat fifteen kept at 20%. Review seasonally: retire promises that have become automatic (celebrate — they are now habits), add the next layer (difficult conversations, moral courage under peer pressure). Share the card's existence with close friends; it licences them to hold you to it and invites them to write their own. In adulthood this card becomes professional reputation management — the same promises, larger rooms. Character, assembled early and reviewed honestly, is the portfolio that outlasts certificates.",
        e: "Module 5 portfolio, final: compile your commitments card — five promises with evidence prompts, your accountability partner's name and review rhythm, and your first monthly review entry signed by both of you.",
        p: "Two months into your commitments, listening-first is automatic but ownership still slips under embarrassment. Best review action?",
        so: [
          "Keep the automatic promise celebrated, narrow the next month's focus to ownership repairs, and rehearse the three-part sentence with your partner.",
          "Rewrite the entire card with easier promises you already keep.",
          "Abandon the card since one promise's imperfection discredits the system.",
        ],
        sf: [
          "Correct: retire mastered habits into character, focus review effort on the live edge — commitments grow by layers.",
          "Easier promises flatter but do not form; the card exists for the hard, live ones.",
          "Systems are judged by trajectory: four promises strengthening and one improving is success in motion.",
        ],
        tk: "Sign five promises, witness them monthly, and let evidence — not intentions — build your character.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
    ],
  },
  {
    title: "Coping with Emotions: Feel Fully, Act Wisely",
    milestone: "Mentoring Course — Module 6: Coping with Emotions",
    artifact: "Personal emotional coping toolkit (Lesson 7 portfolio)",
    promise:
      "Learn the adult skill teenagers most need: accepting every emotion without being ruled by it, thinking before reacting, avoiding impulsive decisions, handling loneliness and stress, and building healthy ways to cope — movement, reflection, music, prayer, and honest talk.",
    wrongDefinition:
      "Suppressing every feeling until it bursts out, or acting on every impulse without pausing to think.",
    integration: {
      p: "After a disappointing result, your friend wants to confront the teacher angrily at break. Which opening move best applies this module?",
      o: [
        "Help him name the feeling, take a cooling pause, and choose a calm route — talk later, request a review — instead of acting on the surge.",
        "Stand beside him so the confrontation carries weight and ends quickly.",
        "Tell him to bury the feeling entirely and never think about the result again.",
        "Advise him to send an angry message now while his courage is high.",
      ],
      e: "Correct: name, pause, choose, act. The feeling is legitimate information; the impulsive confrontation spends it badly. A cooled, chosen response protects both the relationship and the grade appeal.",
    },
    tf: [
      {
        statement: "Emotions are neither bad nor good; they are signals, while actions are choices.",
        answer: true,
        explanation: "no emotion is bad or good; emotions carry information, and the response is chosen in the pause.",
      },
      {
        statement: "Waiting to feel less lonely before reaching out is the healthiest first step out of loneliness.",
        answer: false,
        explanation: "loneliness eases through connection routines started small, not by waiting to feel better first.",
      },
      {
        statement: "Pausing between feeling and acting turns a reaction into a chosen response.",
        answer: true,
        explanation: "name the emotion, pause, then choose a healthy response; the pause is where self-management lives.",
      },
    ],
    lessons: [
      {
        t: "No Bad Emotions: Accepting What You Feel",
        o: "By the end of this lesson you can name your emotions accurately, accept them without judgement, and stop dwelling on any single feeling.",
        k: [
          ["Emotion", "A feeling state — happy, sad, angry, afraid, jealous, guilty, excited — that carries information about what matters to you right now."],
          ["Emotional acceptance", "Allowing a feeling to exist and be felt without fighting it, shaming yourself for it, or obeying it automatically."],
        ],
        c: "Teenagers tend to see everything in black and white: good feelings to chase, bad feelings to hide. Coping begins with a truer map — no emotion is bad or good. Happiness, sadness, fear, anger, jealousy, guilt, even embarrassment are signals, not verdicts: anger often marks a boundary crossed, fear marks a risk worth assessing, guilt marks a value you may have violated, sadness marks a loss to grieve. The problem is never feeling these; it is dwelling — living inside one emotion until it colours every judgement — or suppressing until it leaks sideways as irritability, tears, or explosions. Acceptance means feeling fully, naming honestly, and letting the emotion inform rather than command.",
        m: "The mechanism is naming to taming. Research on emotional literacy finds that precisely labelling a feeling ('I am disappointed and a little ashamed' rather than 'I feel bad') reduces its grip — the brain shifts from alarm to description. Practically: pause, scan body and thoughts, choose the accurate word, and say it to yourself or a journal without arguing with it. 'I am angry because I worked hard and still failed' is more useful than 'I am fine' or 'everything is ruined' — it preserves truth and proportion together, escaping the black-and-white trap.",
        s: [
          "After posting poor mock results, Achieng told her roommate she was 'fine' while crying nightly and snapping at friends. Nothing improved until she named the mixture honestly in her journal: shame about the rank, fear of her father's reaction, anger at herself.",
          "Naming each feeling separated problems she could act on (tell father early, with a plan) from ones to simply endure (the rank, already posted).",
          "Within a week the nightly crying stopped — not because feelings vanished, but because each received its name, its place, and its proper response.",
        ],
        d: "Deep dive — acceptance is not approval of behaviour. You may fully accept anger while refusing to shout; fully accept jealousy while refusing to sabotage. Facts keep emotions honest: check the feeling's story against evidence ('everyone hates me' rarely survives the logbook). Spiritual and cultural framings help many teenagers here — prayer, reflection, and counsel normalise the full emotional range rather than pathologising ordinary feelings. Adults still learning this — everyone, frankly — benefit when the young people around them model naming over hiding. Empathy starts at home: the teenager naming feelings aloud gives the whole household permission to cope better.",
        e: "Module 6 artifact, step 1: keep an emotion log for seven days — moment, feeling named precisely, what triggered it, intensity 1–10. No fixing yet; observation and naming only, twice daily minimum.",
        p: "A classmate says jealousy about your award means he is a bad person. Best correction from this lesson?",
        so: [
          "Jealousy is a normal signal, not a character verdict — name it, learn what it points to, and choose what you do with it.",
          "Agree he should feel ashamed until the jealousy completely disappears.",
          "Tell him to suppress all jealous feelings so they never trouble him again.",
        ],
        sf: [
          "Correct: emotions are information, not identity. Naming and choosing responses is maturity; shame and suppression both backfire.",
          "Shame about feelings adds pain without adding guidance — acceptance works better.",
          "Suppressed feelings leak sideways; examined feelings can be acted on wisely.",
        ],
        tk: "Name feelings precisely and accept them as signals — feeling fully is not the same as obeying blindly.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Self-Management: Think and Act, Do Not Just React",
        o: "By the end of this lesson you can insert a deliberate pause between feeling and action, and choose responses instead of reacting automatically.",
        k: [
          ["Self-management", "Control over your responses — setting the pace at which you react to situations, people, and pressures rather than being driven by the moment."],
          ["Reaction vs response", "A reaction is automatic and instant; a response is chosen after a pause. Same feeling, different behaviour, different consequences."],
        ],
        c: "Self-management is the pause that makes adulthood possible. Something happens — an insult, a bad grade, a provocation in the queue — and the body surges: heat, tightened jaw, words loading. Reaction fires immediately and often regrets itself; thoughtful action seldom does. The technique is almost embarrassingly simple: insert a gap. Breathe slowly twice, unclench hands, take three steps back, sip water, count silently to ten. Twenty seconds of physiology buys back the thinking brain. Then choose: reply calmly, withdraw with dignity, ask a clarifying question, or act later. You are not suppressing the feeling — you are governing its expression, which is what self-management means.",
        m: "The mechanism is physiological timing. Stress chemistry peaks within seconds and fades within minutes; decisions made at the peak inherit its distortions — narrowed attention, hostile interpretation, imagined audiences. The pause lets the peak pass so judgement returns. Practise it in low stakes first: the annoying queue, the sibling's tease, the dropped plate. Each successful pause proves the surge is survivable and strengthens the habit loop. Over weeks, the pause becomes character: people describe you as 'measured', and doors that slam on reactive teenagers stay open to you.",
        s: [
          "Brian's desk-mate knocked his project into ink during revision. Brian's hand rose — then his trained pause: breath, unclench, count. 'You will redo that page with me at break,' he said, steady. They did.",
          "The same Brian, a term earlier, would have swung and spent a week in disciplinary processes, losing revision days he could not spare.",
          "Nothing about the provocation changed. Brian had simply installed twenty seconds between feeling and behaviour — and the consequences followed the pause, not the surge.",
        ],
        d: "Deep dive — self-management is trainable infrastructure, not temperament. Sleep, food, and exercise govern baseline reactivity (Module 2's foundations return): exhausted teenagers react at half the provocation. Environment helps: arriving early rather than rushed, keeping distance in known flashpoint settings, pre-deciding exit lines ('I need a minute') all reduce collisions. When you do react badly — everyone does — the Module 5 sequence applies: own it, apologise, repair. Self-management progress is measured by recovery speed: from days of rumination to same-hour repair. The pause grows with practice exactly like a muscle.",
        e: "Module 6 artifact, step 2: this week, deliberately practise the pause in three real provocations — however small. Log trigger, pause action used, and response chosen versus the reaction you first felt.",
        p: "Someone mocks your shoes loudly in the corridor and your fists tighten. Best immediate move?",
        so: [
          "Pause: breathe, unclench, count inwardly — then respond calmly or walk away with dignity intact.",
          "Answer at matching volume so the corridor knows you are not soft.",
          "Shove him once, lightly, to restore respect before witnesses.",
        ],
        sf: [
          "Correct: the pause converts a surge into a choice; measured responses protect reputation and future.",
          "Volume contests escalate into discipline cases where the mocker becomes the victim in adult eyes.",
          "Physical answers convert mockery — which adults punish mildly — into assault, which they punish severely.",
        ],
        tk: "Insert twenty seconds between feeling and behaviour — think and act; never let the surge drive.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Avoiding Impulsive Decisions and Their Consequences",
        o: "By the end of this lesson you can recognise impulse triggers and apply a cooling-off process before decisions with serious consequences.",
        k: [
          ["Impulsive decision", "A choice made in the heat of emotion or pressure without weighing consequences — often fast, loud, and regretted."],
          ["Cooling-off period", "A deliberate delay (hours to days, set by the decision's stakes) during which facts are gathered and feelings settle before choosing."],
        ],
        c: "Impulses promise relief now and invoice later — the angry message sent, the bridge burned, the risky dare accepted, the impulsive purchase, the hasty resignation from a team or club. The consequences can be severe and mostly negative precisely because impulse borrows energy from emotion instead of information. The defence is a stakes-scaled cooling-off rule: small choices, minutes; medium choices, a sleep; large choices — confrontations, quitting, spending big, accusations — at least a day plus one trusted person's view. During the wait: write the decision and its reasons, list what happens in each future branch, and notice whether the urge survives intact when calm.",
        m: "The mechanism is emotion decay plus information gain. Urgency is the impulse's sales department; delay bankrupts it. Most strong urges genuinely expire within a day, and the survivors are usually legitimate needs wearing calmer clothes — addressable by plan rather than explosion. Practically: never send the message written in anger tonight; draft it, sleep, edit ruthlessly, send the edited version or delete it. Never quit, accuse, or buy big at peak feeling. Keep a short list of your personal hot buttons (mockery? being ignored? Romantic rejection?) — foreknowledge lets you route those moments through mandatory delays.",
        s: [
          "After being dropped from the starting team, Otieno drafted a furious resignation message to the coach and a scorched-earth post for the class group.",
          "His cooling-off rule for large decisions required one night and his sister's read. Morning Otieno deleted both drafts, requested a meeting about his training role, and earned a development plan instead.",
          "A season later he started regularly. The impulse would have cost him the team; the delay converted rejection into negotiation.",
        ],
        d: "Deep dive — impulse has accomplices worth auditing: hunger, exhaustion, late-night hours, alcohol or drug exposure in any setting, crowds daring each other, and phones that make every urge instantly sendable. Design rules accordingly: no important messages after 10 p.m.; draft-and-sleep for anything accusatory; purchases above your Module 1 threshold wait 48 hours. Teach the pattern to friends — 'talk me out of my impulses' partnerships save more teenagers than lectures. And afterwards, whatever was decided in haste, Module 5's repair sequence remains available: own, apologise, amend. Cooling off prevents most; repair rescues the rest.",
        e: "Module 6 artifact, step 3: list your three personal impulse triggers and write your cooling-off rule for each (delay length, person to consult, draft-don't-send). Apply it once this week to a real urge and log the outcome.",
        p: "After a painful breakup message exchange, you draft a devastating reply at midnight. Best next step?",
        so: [
          "Save the draft unsent, sleep on it, and decide in the morning — possibly deleting it entirely.",
          "Send it now while your feelings are most accurately expressed.",
          "Show it to several friends for likes before sending, to gauge impact.",
        ],
        sf: [
          "Correct: drafted-in-anger messages are for the draft folder of morning wisdom; delay reveals what actually needs saying.",
          "Peak-feeling writing maximises damage and minimises accuracy — regret is the reliable harvest.",
          "Audience-testing cruelty only recruits co-authors; the pause protects you from yourself.",
        ],
        tk: "Scale the delay to the stakes — sleep on large decisions, consult one calm person, and let survivable urges expire.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Coping with Loneliness and Being Away from Home",
        o: "By the end of this lesson you can build a connection routine for homesickness and loneliness — people, places, and rhythms that carry you through change.",
        k: [
          ["Homesickness", "The normal ache for home, family, and familiar life during transitions such as boarding school or first term away — a sign of attachment, not weakness."],
          ["Connection routine", "Scheduled contacts and anchors (calls, letters, clubs, prayer, visits planning) that keep belonging alive while you build a second home."],
        ],
        c: "Going away — boarding school, university in a new town — tears teenagers from the people and places that structured their days. Loneliness in that season is normal and almost universal: evenings ache, familiar jokes disappear, and home sounds impossibly warm through a phone. Coping is active, not passive waiting. Build a connection routine: scheduled calls or letters home so contact is predictable, one or two local anchors (a club, fellowship, sports team, familiar corner), daily rhythms that structure evenings, and a countdown-and-visit plan with real dates. Loneliness handled this way usually peaks in the first weeks and then reorganises — you are building a second belonging, not replacing the first.",
        m: "The mechanism is scheduled belonging. Loneliness feeds on unstructured time and unpredictability: the empty Sunday afternoon, the unanswered phone. Routine starves it: Tuesday football, Thursday fellowship, Saturday call home, Sunday letter writing. Equally, small local investments compound — learning names in the dormitory, joining one study group, greeting the cook. The feeling also carries information: it marks bonds worth keeping (maintain them consciously) and a new life worth entering (enter it gradually). Most teenagers discover the ache becomes memory rather than weather once both homes are tended.",
        s: [
          "Kamau cried through his first boarding term's Sundays and considered asking to transfer home. His elder sister, an alumna, built his routine: Wednesday choir, Saturday two-hour study group in the library, Sunday letter to their grandmother, call home every second Saturday.",
          "By mid-term Kamau had a choir family, a study circle, and a grandmother awaiting letters. The Sundays still existed — but they had furniture now.",
          "He stayed, and later became the senior who built routines for homesick juniors. The coping system, once learned, became his gift to the next boy crying on Sunday.",
        ],
        d: "Deep dive — distinguish loneliness from isolation traps: total withdrawal into phone feeds deepens the ache while simulating company. Digital contact with home is medicine in measured doses — scheduled rich calls beat constant shallow checking. Seek help early if low mood persists for weeks with appetite, sleep, and study collapsing: tell a teacher, parent, faith leader, or counsellor. Needing support is strength — the same escalation wisdom as physical health. And practising empathy completes the lesson: the homesick junior in the next bed needs exactly the routine you built. Coping shared is coping halved.",
        e: "Module 6 artifact, step 4: build your connection routine for transitions — scheduled family contact, one local anchor group, an evening rhythm, and a named person to tell when loneliness spikes. Write it and run it for two weeks.",
        p: "First month away, evenings feel unbearable and you scroll home photos nightly. Best coping move?",
        so: [
          "Install a routine: scheduled call home, one group activity, and a fixed evening plan — belonging by schedule, not by ache.",
          "Withdraw further and wait for the feeling to pass on its own schedule.",
          "Demand immediate transfer home at the first wave of homesickness.",
        ],
        sf: [
          "Correct: structured connection starves loneliness while the new home becomes familiar — both needs honoured together.",
          "Waiting passively leaves unstructured evenings feeding the ache indefinitely.",
          "First-wave homesickness improves predictably with routine; irreversible moves deserve settled judgement (Lesson 3's cooling-off).",
        ],
        tk: "Tend both homes by schedule — predictability of contact turns loneliness from weather into passing season.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Managing Stress Before It Manages You",
        o: "By the end of this lesson you can spot your stress signs early and apply a small, daily stress-management routine across school, home, and relationships.",
        k: [
          ["Stress", "The body's response to demands exceeding perceived resources — pressure from exams, family expectations, relationships, and change arriving together."],
          ["Stress sign", "Your personal early warnings — irritability, tension headaches, poor sleep, procrastination, appetite change — that tell you to act early and kindly."],
        ],
        c: "As an adult, stress arrives from work, home, money, and relationships — often simultaneously. Teenagers meet its advance guard now: exam seasons, family tension, friendship fractures, financial worry. Coping is a skill of early response, not heroic endurance. Know your signs: the headache pattern, the snapped reply, the scrolling escape, the 2 a.m. rumination. Then run small daily reducers: movement, sleep protection, breaking tasks into next-steps (Module 4 systems), talking problems into daylight (Module 5), and scheduled rest that is actually rest. Stress managed in small daily doses rarely assembles into crisis; stress endured silently compounds interest like unmanaged debt.",
        m: "The mechanism is load-shedding plus recovery. Stress is arithmetic: demands minus resources and recovery. Change any term early and the sum improves — split the revision mountain into today's page (demand down), ask for help (resources up), guard sleep (recovery up). Chronic overload also narrows perception into catastrophising: everything feels urgent and total. Small completed steps restore proportion because evidence replaces imagination. The routine is unglamorous: movement daily, sleep defended, work chunked, feelings named (Lesson 1), one trusted person told before the load doubles. Practised through exam seasons now, it becomes the operating system stress will meet for decades.",
        s: [
          "Grace faced mocks, a home disagreement, and a friendship rift in one fortnight. Her signs announced themselves: 3 a.m. waking, headache by noon, tears over nothing.",
          "She applied the routine instead of enduring: thirty-minute walks, revision split into timed pages, one honest talk with her mother about the home tension, sleep by ten.",
          "The fortnight did not become easy — but it became survivable, and her mock results reflected preparation rather than panic. Early small responses had kept load below crisis.",
        ],
        d: "Deep dive — stress has external sources you can negotiate and internal habits you can train. Externally: talk workloads with teachers when genuinely impossible, clarify family expectations kindly, and decline optional commitments during peak seasons. Internally: replace catastrophic self-talk ('I will fail everything') with factual next-steps ('pages 40–55 tonight'). Watch avoidance traps — endless scrolling, all-nighters, skipping meals — which feel like coping and function as accelerants. If stress persists with hopelessness, appetite and sleep collapse over weeks, seek a trusted adult or counsellor promptly: that is escalation wisdom from Module 2 applied to the mind. Managing stress is strength administered early.",
        e: "Module 6 artifact, step 5: map your stress system — your five earliest signs, your current reducers (working and harmful), and your daily routine of movement, sleep, chunked work, and one confidant. Run it through the next busy week and log signs daily.",
        p: "Exam week arrives with poor sleep, headaches, and rising panic about the revision mountain. Best first response?",
        so: [
          "Shed load immediately: split revision into tonight's pages, protect sleep, walk daily, and tell one trusted person how it feels.",
          "Pull an all-nighter to finish everything, since sleep can be repaid later.",
          "Scroll entertainment until panic fades, then face the mountain at midnight.",
        ],
        sf: [
          "Correct: early load-shedding on all three terms — demand, resources, recovery — keeps stress below crisis.",
          "Sleep debt multiplies anxiety and destroys recall; the all-nighter taxes tomorrow to fake-pay today.",
          "Avoidance feels like rest while the mountain grows; small steps restore proportion fastest.",
        ],
        tk: "Spot signs early, shed load on all fronts, and protect sleep — stress answered small never grows large.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Healthy Ways to Handle Feelings: Move, Reflect, Talk, Pray",
        o: "By the end of this lesson you can select healthy coping responses — physical activity, meditation or prayer, music, writing, and talking — matched to the feeling at hand.",
        k: [
          ["Coping strategy", "A deliberate action that reduces a feeling's intensity or solves its cause healthily — movement, prayer or meditation, music, writing, talking it through."],
          ["Spiritual coping", "Drawing on faith practices — prayer, scripture or reflection, fellowship, gratitude — for comfort, meaning, and steadiness in change and difficulty."],
        ],
        c: "Feelings need handling routes, and teenagers deserve a menu wider than suppression or explosion. Physical activity burns off stress chemistry — a run, walk, dance, sport, or even vigorous chores metabolise arousal that talking cannot reach. Meditation and prayer settle the mind: slow breathing, scripture or reflective reading, gratitude lists, or honest prayer redirect rumination toward steadiness. Music regulates mood with surprising reliability — calming pieces for agitation, energising ones for flatness. Writing externalises the storm onto paper where it can be examined. And talking — to a friend, elder, teacher, or counsellor — converts private ache into shared problem-solving. Match the route to the feeling: high arousal needs movement first; heavy sorrow often needs talk and time; anxious looping needs writing and prayer.",
        m: "The mechanism is regulation, not avoidance. Healthy coping lowers intensity enough for thinking to return, then Problem-solving skills (Module 7) address causes. Unhealthy routes — aggression, reckless risk, substance escape, endless scrolling, starving or bingeing — either amplify feelings or mortgage tomorrow. Build the menu before storms: playlist ready, walking route known, journal by the bed, two people whittled as first calls, faith practice anchored daily. Spirituality deserves explicit honour here: for many Kenyan teenagers, prayer and fellowship are primary coping infrastructure through illness, loss, and transition — integrate them deliberately rather than treating them as decoration.",
        s: [
          "After her grandmother's death, Wanjiku cycled the menu by feeling: walks for restless grief, evening prayers with family for sorrow, music while cooking for her mother, journaling letters she never sent.",
          "Some days talking with her aunt carried her; other days silence and psalms did. No single route sufficed — the repertoire did.",
          "Her teacher later noted Wanjiku's steadiness through the term. Grief had been handled in rotations, preventing any one day's feeling from becoming the month's weather.",
        ],
        d: "Deep dive — coping repertoires are personal and cultural; build yours from what genuinely restores you, then keep it honest. Signs a route has turned unhealthy: needing more of it for the same relief, hiding it, or it damaging health, studies, or relationships. Combine routes: movement then talk, prayer then writing, music then sleep. Teach the menu to younger siblings explicitly — teenagers who cope visibly license whole households to cope better. And remember Module 2's escalation rule for minds as bodies: persistent hopelessness, withdrawal, or collapse in functioning over weeks means tell a trusted adult promptly. Coping skills amplify support; they never replace it when needed.",
        e: "Module 6 artifact, step 6: build your coping menu — two movement options, two reflective practices (prayer/meditation/writing), a music playlist by mood, and two first-call people — and use at least three routes this week, logging which feelings each served.",
        p: "Anxious rumination circles at midnight before results day. Which first route best fits?",
        so: [
          "Slow breathing and prayer or reflection to settle arousal, plus writing the worries out — then protected sleep.",
          "More coffee and scrolling until exhaustion forces unconsciousness.",
          "Waking a friend to rehearse catastrophic scenarios until both are calm.",
        ],
        sf: [
          "Correct: settle the body, externalise the loop onto paper, then recover sleep — regulation before problem-solving.",
          "Stimulants and feeds amplify the very arousal you need lowered.",
          "Co-rumination rehearses fear without resolution; calm first, courage second.",
        ],
        tk: "Keep a matched menu — move high arousal, talk heavy sorrow, write looping thoughts, pray for steadiness — and rotate deliberately.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "My Coping Toolkit: Calm Prepares Courage",
        o: "By the end of this lesson you can assemble emotion naming, the pause, cooling-off rules, connection routines, stress reducers, and coping routes into one personal toolkit.",
        k: [
          ["Coping toolkit", "Your assembled, written system — emotion log, pause drill, cooling-off rules, connection routine, stress routine, coping menu, and support contacts — ready before storms arrive."],
          ["Support circle", "The two or three trusted people you will actually call: family elder, teacher, faith leader, counsellor, or close friend authorised to steady you."],
        ],
        c: "Toolkits are built in calm weather for stormy days. Yours now assembles six modules into one page-spread: the emotion log that names feelings precisely (Lesson 1), the twenty-second pause drill (Lesson 2), cooling-off rules scaled to stakes with your triggers listed (Lesson 3), the connection routine for loneliness (Lesson 4), the daily stress routine with your earliest signs (Lesson 5), and the coping menu matched to feelings (Lesson 6) — crowned by your support circle: names, numbers, and permission to call. Keep it where storms find it: front of your journal, photographed in your phone. A toolkit reviewed termly stays alive; one written and forgotten becomes decoration.",
        m: "The mechanism is pre-decision under load. In emotional weather, the brain's expensive functions — reflection, weighing, remembering options — degrade first, which is exactly when teenagers reach for impulses. A written toolkit moves decisions to calm hours: the pause is drilled, the delay pre-agreed, the people pre-named, the routes pre-chosen. Execution then costs little: name it, pause, cool off, call the circle, rotate the menu. Adults who cope steadily are rarely less emotional than you; they simply built their responses in advance. This module's craft is building yours while the sky is clear.",
        s: [
          "Otieno's toolkit lived inside his journal cover: pause drill, hot-button list with cooling-off rules, sister's number as first call, walking route, playlist, and his pastor's number for prayer.",
          "When his scholarship application was rejected, he ran the page in order — named grief and shame, paused, waited the pre-agreed day, called his sister, walked, prayed, then reapplied with a browser's help in the review cycle.",
          "The rejection still hurt. But none of it became a scene, a resignation, or a lost term. The toolkit had held the shape he had built for it in advance.",
        ],
        d: "Deep dive — maintain the toolkit like Module 4's organisation system: termly review, one friction fixed. Update triggers as life changes (new school brings new hot buttons), retire routes that stopped working, add ones learned from peers and elders. Share the concept, not necessarily the pages: modelling calm systems teaches siblings and friends more than lectures. Empathise where possible with teenagers still learning to manage emotions — including the version of you from last term. And keep the escalation clause sacred: toolkits amplify support; persistent collapse in sleep, appetite, study, or hope means real help promptly. Courage is asking early, equipped.",
        e: "Module 6 portfolio, final: compile your coping toolkit — seven-day emotion log with patterns, pause drill, cooling-off rules and triggers, connection routine, stress signs and daily routine, coping menu, and support circle with numbers. Walk one trusted person through it.",
        p: "A sudden disappointment floods you before an important decision tonight. What does your toolkit order first?",
        so: [
          "Name the feeling, run the pause, apply the pre-agreed cooling-off — then call your support circle before deciding anything large.",
          "Decide quickly while motivation is high so the feeling does not waste.",
          "Suppress everything, smile, and let accumulated pressure decide later.",
        ],
        sf: [
          "Correct: pre-made calm decisions protect stormy ones — naming and pausing restore the judgement the moment needs.",
          "Peak-feeling decisions inherit distortion; high motivation is not high clarity.",
          "Suppression banks pressure with interest; the toolkit spends it safely and immediately.",
        ],
        tk: "Build responses in calm weather — name, pause, cool off, connect, cope — so storms find a prepared teenager.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
    ],
  },
  {
    title: "Problem-Solving Skills: Face It, Solve It, Learn from It",
    milestone: "Mentoring Course — Module 7: Problem-Solving Skills",
    artifact: "Worked problem-solving portfolio: define, decide, act, review (Lesson 7 portfolio)",
    promise:
      "Become the adult who handles problems instead of fleeing them: define the real problem, generate options, weigh consequences, decide, act — and review the result, until solving becomes your default response to difficulty.",
    wrongDefinition:
      "Running away from problems, rushing to the first option, or expecting someone else to solve them.",
    integration: {
      p: "Your study group budget falls short before a planned revision retreat. Which opening move best applies this module?",
      o: [
        "Define the exact gap in one sentence, list several funding and scope options, weigh them, choose one together, and review the outcome.",
        "Cancel everything immediately and blame the treasurer for poor planning.",
        "Borrow the shortfall personally without telling the group how it will be repaid.",
        "Wait until the retreat date arrives and hope money appears somehow.",
      ],
      e: "Correct: define, list, weigh, decide, review. The shortage is a defined problem with priced options — solvable by method rather than panic, blame, or avoidance.",
    },
    tf: [
      {
        statement: "Listing options before judging any of them improves the chances of a wise decision.",
        answer: true,
        explanation: "generating options first multiplies choices before weighing cost, result, and risk.",
      },
      {
        statement: "A decision is complete when it has an owner, an action, and a review date.",
        answer: true,
        explanation: "deciding and acting means committing to who does what, by when, and when it will be reviewed.",
      },
      {
        statement: "Once you act on a chosen solution, reviewing the result is optional.",
        answer: false,
        explanation: "solving is a loop: test against reality, review the result, and adjust what did not work.",
      },
    ],
    lessons: [
      {
        t: "Facing Problems Like an Adult",
        o: "By the end of this lesson you can explain why facing problems beats fleeing them, and take a first concrete step on a problem you have been avoiding.",
        k: [
          ["Problem-solving", "The disciplined sequence — define, generate options, weigh, decide, act, review — that converts difficulty into a handled outcome."],
          ["Avoidance", "Fleeing, denying, or indefinitely postponing a problem, which lets it grow while the relief stays temporary."],
        ],
        c: "You cannot expect to run to someone for help with every problem forever — adulthood means handling difficulty yourself, like a mature adult. The first maturity is facing: problems examined early shrink; problems avoided grow in the dark, collecting interest in anxiety, cost, and consequence. Facing does not mean solving everything instantly or alone — it means looking directly: write the problem down, take one small concrete step, and ask for guidance with specifics rather than surrendering the whole matter. Parents and mentors help most when teenagers bring worked thinking, not just problems.",
        m: "The mechanism is exposure plus agency. Avoidance teaches the brain the problem is unbearable, so each delay raises dread and shrinks courage. Facing reverses it: the first small step — a phone call, a draft, a question asked — proves the problem is handleable and creates momentum. Guidance works the same way: when a teen asks 'here is my problem, here are my two options, what am I missing?' adults coach effectively; when they dump 'fix this for me', dependence deepens. Facing first, consulting second, is the adult sequence this module builds lesson by lesson.",
        s: [
          "Kamau avoided a broken school laptop promise for three weeks — it belonged to his uncle, was needed by his sister for revision, and Kamau feared the conversation. The dread grew until the screen issue became a family crisis.",
          "His mother taught the facing rule: write it in two lines, choose the first step (tell uncle tonight, with the repair estimate), then go together.",
          "The conversation lasted ten minutes, ended with a shared repair plan, and Kamau's dread — vastly larger than the problem — evaporated on contact with reality.",
        ],
        d: "Deep dive — avoidance wears disguises: perfectionism ('I will start when conditions are perfect'), busywork, joking deflection, and delegating upward. Name your disguises honestly; each has postponed your facing before. Courage here is not fearlessness — it is acting with fear present, in small steps. Support matters: tell one trusted person your facing plan and date; witnessed intentions convert better. Problems involving safety, health, or others' rights get adult help immediately, not solitary heroics — facing includes escalating wisely (Module 2's principle, generalised).",
        e: "Module 7 artifact, step 1: list the problems you have been avoiding (at least three), pick the smallest, and take its first concrete step today. Record what the dread predicted versus what actually happened.",
        p: "A fee balance letter has sat unopened in your bag for a week. Best adult first step?",
        so: [
          "Open it today, write the exact amount and deadline, and take the first step — inform a parent and ask how to handle it together.",
          "Keep avoiding it; letters cannot charge interest on fear alone.",
          "Throw it away and hope the school forgets the balance.",
        ],
        sf: [
          "Correct: facing converts dread into data — amount, deadline, plan — while avoidance lets consequences compound silently.",
          "Unopened problems grow: penalties, exclusions, and lost options accrue while you feel nothing — which is the trap.",
          "Destroyed letters do not destroy debts; they destroy your chance to respond in time.",
        ],
        tk: "Face problems early and in writing — small first steps shrink dread and invite real help.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Naming the Real Problem",
        o: "By the end of this lesson you can define a problem in one precise sentence using the gap question: is my situation different from how I want it to be?",
        k: [
          ["Problem definition", "One precise sentence stating the gap between the current situation and the desired situation, narrow enough to act on."],
          ["Root cause", "The underlying reason a problem persists, beneath its surface symptoms — found by asking 'why?' until behaviour can change it."],
        ],
        c: "The first step in problem-solving is identifying the problem — finding exactly what is bothering you and why it is a problem. Ask the narrowing question: 'Is my current situation different from how I want it to be?' Then finish it concretely: 'I am failing mathematics mocks (current) while I want a B for my target course (desired); the gap is topic mastery in algebra and trigonometry.' Vague problems ('everything is hard', 'school is bad') resist solutions; defined problems invite them. Symptoms also mislead: 'I hate school' may define down to 'I cannot follow biology because I missed the January unit' — a solvable specific hiding inside a foggy complaint.",
        m: "The mechanism is narrowing until action appears. Each 'why' strips a layer: Why the bad grade? Topics missed. Why missed? Absent during flu. Why does that still hurt? No catch-up plan made. Root causes are usually behaviours and missing systems within your influence — which is good news, because influenced causes can be changed. Helpful discipline: write the definition, then ask 'whose action could close this gap, and is any of it mine?' Problems defined with an owner and a gap become projects; problems left as moods become weather.",
        s: [
          "Grace complained 'I am just bad at languages' all term. Her teacher applied the gap question: current — weak French oral marks; desired — pass comfortably; gap drivers — never practising aloud, vocabulary from January unlearned.",
          "The defined problem became: 'Forty minutes of daily speaking practice and January vocabulary revision will close my oral gap by term's end.' Same student, solvable sentence.",
          "Two months later Grace's oral marks matched her written ones. Nothing about her talent changed — the problem had finally been named at actionable size.",
        ],
        d: "Deep dive — definition discipline protects against two errors: solving the wrong problem brilliantly (fixing study hours when the issue is an undiagnosed vision problem) and accepting inherited definitions ('teachers are unfair' as full analysis). Verify with evidence: records, marks, dates, quotes of what was actually said. Invite a second pair of eyes — a parent, teacher, or friend often hears the precise gap you feel but cannot phrase. When someone brings you a problem, resist solving instantly (next lesson): ask 'what do you think is really bothering you here?' — their definition, sharpened, is where your best coaching begins.",
        e: "Module 7 artifact, step 2: for your main current problem, write the one-sentence definition using the gap question, then list three 'why' layers to reach a cause within your influence.",
        p: "Which statement is a properly defined problem?",
        so: [
          "'I want a B in Physics but score C+ on algebra-based questions because I skipped the January unit and have no catch-up plan.'",
          "'School is just too hard and life is unfair this term.'",
          "'Physics teachers are the problem in this school.'",
        ],
        sf: [
          "Correct: current, desired, gap, and an influenceable cause — all in one actionable sentence.",
          "Foggy complaints name weather, not problems; nothing in them can be acted on.",
          "Blame-definitions abandon your agency and usually miss the fixable layers beneath.",
        ],
        tk: "Define the gap in one sentence and dig to a cause within your influence — precision creates solvability.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Generating Options Before Judging Them",
        o: "By the end of this lesson you can generate a list of possible solutions to a defined problem — including asking what you think before accepting others' answers.",
        k: [
          ["Option generation", "Brainstorming every plausible solution without judging any yet — quantity first, evaluation later."],
          ["Coaching question", "When advising others, asking 'what do you think you should do?' and working through options together instead of solving for them."],
        ],
        c: "Once a problem is pinpointed, the next step is a list of possible solutions — before any judging. Quantity matters because first ideas are rarely the best; they are merely the most familiar._rules of generation: write everything without censoring, include the unconventional (partial, staged, borrowed, traded solutions), borrow other people's experiences, and aim for at least five options before evaluating. When a teenager brings you a problem, resist jumping in to resolve it for them. Ask what they think they should do and help them work through possible options — this breaks the habit of dependence and trains their solving muscle, which is the actual point.",
        m: "The mechanism is deferring judgement. Evaluation during generation kills unusual options early — the very ones that break deadlocks. Listing externally also calms the mind: a dozen written options feel like abundance compared to the two the anxious brain offers. Group generation adds range — friends, siblings, and mentors see different constraints and resources. The habit to install: never choose between two options generated in panic; generate to five in writing first. Choice quality is capped by option quality, and option quality is a discipline, not inspiration.",
        s: [
          "Njeri's group needed KES 6,000 for a field-trip top-up by Friday. Her first idea — cancel — felt inevitable until their teacher enforced list-first: she wrote five options (parent contributions staggered, a bake sale, borrowing from the class welfare box with repayment plan, reducing scope, teacher discretionary fund enquiry).",
          "Weighing (next lesson) favoured staggered contributions plus a small bake sale — a combination no panic-brain had offered.",
          "The trip happened, funded without debt or cancellation. Five written options had contained what two panicked ones could not: a workable mix.",
        ],
        d: "Deep dive — generation techniques that reliably widen lists: What would I advise a friend? What did someone in a similar case do? What is the partial version? The reverse version (what guarantees failure — then invert)? What if money/time/people were doubled, or halved? Constraint creativity matters too: sometimes the option is renegotiating the goal (smaller trip, later date) rather than heroically funding the original. Keep lists dated and kept — old option lists become tomorrow's templates, because problems rhyme across a school career.",
        e: "Module 7 artifact, step 3: for your defined problem, write at least five options without judging any. Rewrite the laziest option into a concrete version and add one option you have never considered.",
        p: "A younger cousin asks you to 'just tell me what to do' about a timetable clash. Best coaching response?",
        so: [
          "'What do you think you should do?' — then list options together and weigh them before deciding.",
          "'Drop the conflicting club immediately; that is always the answer to clashes.'",
          "'Do exactly what I did last year and it will sort itself out.'",
        ],
        sf: [
          "Correct: the coaching question builds their solver. Options worked through together teach method, not dependence.",
          "Instant verdicts solve one clash while training helplessness for the next hundred.",
          "Your history is data for their list, not a template to obey — contexts differ.",
        ],
        tk: "List at least five options before judging any — and coach others with questions, not takeovers.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Weighing Options: Which Gives the Desired Result?",
        o: "By the end of this lesson you can analyse each option against the desired result, cost, risk, and feasibility — and shortlist realistically.",
        k: [
          ["Option analysis", "Testing each listed solution against criteria — likely result, cost, time, risk, and fit with values — to find which achieves the desired outcome."],
          ["Trade-off", "What an option gains and what it sacrifices; every real choice buys something with something else."],
        ],
        c: "Once options are shortlisted by generation, analyse each to know which gives you the desired result, or something close to it. Score simply: Does it close the defined gap? What does it cost in money, time, and relationships? What could go wrong, and can that be repaired? Is it legal and consistent with your values (Module 5's code)? Can you actually execute it this week with resources you have? Most options die on execution: brilliant plans requiring absent money or permission are wishes, not options. The survivors — usually two or three — carry honest trade-offs you can now choose among with open eyes.",
        m: "The mechanism is criteria before preference. Decide your weighing criteria from the problem definition (gap closed? affordable? timely? sustainable?) and test every option against the same list — this prevents the favourite option from quietly changing the rules. A simple table in the notebook suffices: options down the side, criteria across the top, evidence notes inside. Sensitivity thinking sharpens it: if the top option fails, which runner-up activates? Analysis that includes fallbacks (Module 1's contingency wisdom) converts decisions from gambles into managed risks.",
        s: [
          "Returning to Njeri's trip: contributions staggered failed the fairness test (some families strained); borrowing failed the trust test; scope reduction failed the learning goal. Bake sale plus staggered small contributions passed all criteria combined.",
          "The table made the politics of the choice visible: nobody had to argue opinions, only evidence against agreed criteria.",
          "Analysis had turned five wishes into one executable plan with a fallback — the difference between deciding and hoping.",
        ],
        d: "Deep dive — weighing includes other people honestly. Options affecting family money, friends' time, or teachers' goodwill need their perspectives priced in, not discovered after commitment. Reversibility deserves weight: reversible choices can be bolder; irreversible ones (money sent, words published, relationships burned) deserve longer analysis and cooler heads (Module 6). Beware the analysis trap of endless weighing — criteria and a deadline for deciding belong to the method (next lesson). Analysis serves decision; decision delayed indefinitely is avoidance wearing a lab coat.",
        e: "Module 7 artifact, step 4: build your weighing table for your problem — options against gap-closure, cost, time, risk, feasibility, and values — score from evidence, and shortlist two finalists with one fallback.",
        p: "Two options remain: requesting a school bursary review (slow, uncertain) or a two-weekend car-wash fundraiser (certain, tiring). Weighing asks first?",
        so: [
          "Which criteria matter most for the defined gap — certainty and deadline above all — and test both options against the same criteria honestly.",
          "Which option your friends find more impressive to announce.",
          "Which option you already prefer, then gather reasons to defend it.",
        ],
        sf: [
          "Correct: criteria from the definition, applied evenly — that is analysis; preference-first is advocacy, not weighing.",
          "Impressiveness is not a criterion unless reputation is the defined gap.",
          "Reasons collected after choosing are rationalisation — the table must precede the verdict.",
        ],
        tk: "Test every option against the same criteria — result, cost, risk, feasibility, values — and shortlist with a fallback.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Deciding Well: Choosing and Committing",
        o: "By the end of this lesson you can use your decision-making skills to pick the best-fitting option, commit to it with an owner, action, and date.",
        k: [
          ["Decision", "The committed choice of one option with an owner (you), a first action, and a date — the point where analysis becomes movement."],
          ["Decision criteria", "The pre-agreed tests from analysis — gap closure, cost, risk, feasibility, values — against which finalists were compared."],
        ],
        c: "Analysis shortlists; decision-making chooses. Once options are weighed, your skills must pick the one you think is best — best fit for the defined gap, your resources, and your values, not necessarily perfect. Commit completely: chosen option, first action today, owner named (usually you), review date set. Half-decisions — 'I'll kind of try the fundraiser maybe' — leak the energy that execution needs and leave everyone able to blame the plan when it falters. A clean decision also licences focus: the runner-up is parked as fallback, freeing attention for the chosen path's obstacles, which is where results are actually decided.",
        m: "The mechanism is commitment converting thought to traction. Decided people gather resources, recruit help, and notice opportunities aligned with the choice; undecided people gather regrets elegantly formatted as options. Selecting also uses the whole person: data from the weighing table, values from your Module 5 code, and judgement from experience. When two finalists tie on criteria, secondary tests decide — reversibility (choose the more reversible), regret asymmetry (which failure could you live with and learn from?), and momentum (which starts today?). Deciding is a skill of closure; practice it on small choices to be ready for large ones.",
        s: [
          "Brian's phone was failing before exams; options were repair (KES 4,500, three days) or replacement on credit (immediate, expensive). Criteria: revision access, cost, risk. Repair won on cost and sufficiency; Brian committed, booked the repair that afternoon, and borrowed his father's spare phone meanwhile.",
          "The decision's power was not its brilliance — repair shops are ordinary — but its completeness within the hour. No week of dithering drained his revision.",
          "Brian's reflection: the problem was never really the phone; it was the unmade decision sitting on top of the phone.",
        ],
        d: "Deep dive — decision hygiene under emotion borrows Module 6's cooling-off for large stakes, while small reversible choices should be made fast to build the deciding muscle. Record decisions and reasons in your notebook: a decision log teaches pattern recognition about your own judgement (where you overestimate costs, underestimate time). Share significant decisions with affected people before execution, not after presentation of facts accomplished — commitment includes consultation where others bear costs. And honour decisions once made: relitigating daily is avoidance in sophisticated dress. Review dates, not moods, reopen decisions.",
        e: "Module 7 artifact, step 5: decide your current problem now — chosen option, first action with date and time, resources needed, and review date. Tell one affected person today.",
        p: "Two finalists tie on your criteria table. Which tie-breaker best applies this lesson?",
        so: [
          "Prefer the more reversible option and the one you can start today — momentum with an exit beats perfection postponed.",
          "Keep both options alive indefinitely so no path is ever closed.",
          "Ask the loudest friend to choose for you and accept their verdict.",
        ],
        sf: [
          "Correct: ties are broken by reversibility and startability — decisions exist to create movement you can review.",
          "Perpetual option-keeping is avoidance; parked fallbacks are different from parallel dithering.",
          "Outsourced decisions outsource accountability too — judgement is the muscle being trained.",
        ],
        tk: "Choose the best fit, commit with owner-action-date, park the fallback — decisions create the momentum results need.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "Acting on the Choice — and Checking the Result",
        o: "By the end of this lesson you can apply your chosen solution, monitor whether it works, and adjust intelligently based on the result.",
        k: [
          ["Implementation", "Carrying out the chosen option in concrete steps with dates, adapting to friction without abandoning the decision at first difficulty."],
          ["Review", "The scheduled check comparing actual result with the desired outcome, leading to continue, adjust, or switch to the fallback."],
        ],
        c: "Then apply the chosen solution and check if you are right. Implementation is where solved problems separate from discussed ones: first action done today, subsequent steps dated, obstacles met with adjustments rather than surrender. Review closes the loop on the pre-set date: Did the gap close? By how much? What did reality teach that estimates missed? Three verdicts are available — continue (working), adjust (working partially; fix the friction), or switch (fallback activates, decision log updated honestly). None is failure; unreviewed implementation is the only true failure, because it repeats blindly.",
        m: "The mechanism is feedback at the planned date. Estimates err; reality corrects — but only reviewers collect the correction. Berthing the review into the decision (date set at choosing time) guarantees the lesson is harvested while memory is fresh. During implementation, track leading signs (Module 1 budgeting wisdom generalised): deposits made, sessions held, responses received — small signals predicting the outcome early enough to adjust cheaply. Adjustments honour the decision best when they preserve its core while fixing execution; switching wholesale belongs to reviews where the core itself was wrong.",
        s: [
          "David chose the phone-repair path variant for his own case — a bicycle for his paper-delivery rounds: repair chain and brakes (KES 1,800) rather than replace. Implementation: booked Tuesday, collected Thursday.",
          "Review the following Monday: brakes still squealed under load; the shop adjusted free under its workmanship promise. Gap redefined from 'no bicycle' to 'reliable bicycle' — closed.",
          "David noted the lesson in his decision log: most 'failed' solutions are unfinished implementations awaiting one adjustment at review.",
        ],
        d: "Deep dive — acting includes recruiting the help the plan assumes: asking the librarian, borrowing the tool, confirming the permission. Implementation friction is information, not verdict — each obstacle refines your estimates for the next problem. Close loops publicly where others invested: report outcomes to contributors and helpers; nothing builds solving reputation like reviewed results shared honestly. Over years, a kept decision log becomes your personal casebook — patterns of people, costs, and timelines that make each new problem faster to define, weigh, and settle than the last.",
        e: "Module 7 artifact, step 6: execute your first two implementation steps this week and record leading indicators daily. Book the review date in your calendar with its three verdict questions written out.",
        p: "Your chosen plan is half-working at review: the gap narrowed but costs ran 30% over estimate. Best verdict?",
        so: [
          "Adjust: keep the working core, fix the cost leak with a specific change, and set the next review date.",
          "Persist unchanged on principle, since switching or adjusting admits error.",
          "Abandon everything immediately and restart from a blank page.",
        ],
        sf: [
          "Correct: partial success plus cost overrun is the classic 'adjust' verdict — preserve what worked, repair what leaked.",
          "Stubbornness protects pride at the expense of the outcome the decision exists to serve.",
          "Blank-page restarts waste the working half; reviews harvest progress into the next attempt.",
        ],
        tk: "Implement in dated steps, track leading signs, and review on schedule — continue, adjust, or switch on evidence.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
      {
        t: "My Problem-Solving Portfolio: A Method for Life",
        o: "By the end of this lesson you can run one real problem through the full sequence — face, define, list, weigh, decide, act, review — and present it as your portfolio.",
        k: [
          ["Problem-solving portfolio", "One complete worked problem — definition, options, weighing table, decision, implementation log, and review verdict — kept as your reusable template."],
          ["Solving default", "The trained reflex to meet difficulty with the sequence rather than avoidance, panic, or dependence — adulthood's core operating habit."],
        ],
        c: "Skills consolidate only when run whole on real material. Your portfolio takes one genuine problem — studies, money, family, health, a broken tool, a strained friendship — and runs the full sequence with evidence at each station: faced and written (Lesson 1), defined in one gap sentence (Lesson 2), five options generated (Lesson 3), weighed on criteria with a fallback (Lesson 4), decided with owner-action-date (Lesson 5), implemented with leading indicators (Lesson 6), and reviewed with a verdict. Present it to a parent, teacher, or mentor for challenge: where was the definition vague, which option was straw-manned, what did review teach? Their questions graduate the portfolio from exercise to capability.",
        m: "The mechanism is transfer through completion. Solved-every-part problems teach the brain the sequence as one gesture — future difficulties trigger definition instead of dread. The portfolio also becomes a template library: the next problem borrows structure, criteria language, and hard-won calibration ('my estimates run 30% low on costs'). Adults are not people without problems; they are people with a default. This module's seven lessons installed yours: face it, name it, list it, weigh it, choose, act, review — then face the next one sooner and calmer.",
        s: [
          "Take Mercy, whose portfolio problem was her failing mathematics trajectory: faced after three avoided report reviews, defined as a January-units gap, five catch-up options weighed, decision — forty minutes daily past-paper work with Sunday tests — implemented six weeks, reviewed: C+ to B- with the method now habit.",
          "Presenting to her teacher produced one refinement — timed conditions from week three — folded into the next cycle.",
          "Mercy's closing reflection in the portfolio: 'The mathematics improved. The bigger result is that problems stopped being weather and became work — numbered steps I know how to take.'",
        ],
        d: "Deep dive — carry the sequence into every domain adulthood will present: money shortages (Modules 1's tools inside the weighing), health scares (escalate early while defining honestly), relationship fractures (repair sequences from Modules 3 and 5), disordered environments (Module 4's Kaizen applied to causes). Keep the decision log running termly; patterns in your own judgement — optimistic timelines, underestimated people-friction — are gold. Mentor others with the coaching question ('what do you think you should do?') and watch their portfolios begin. A problem-solving default, compounded across domains, is quietly the most valuable asset this entire course builds.",
        e: "Module 7 portfolio, final: compile your complete worked problem — definition with why-layers, option list, weighing table with fallback, decision record, implementation log with indicators, review verdict, and one refinement for the next cycle. Present it to a trusted adult and record their challenge questions.",
        p: "Your portfolio review shows the decision worked but implementation took twice the estimated time. What does the graduate solver record?",
        so: [
          "The calibration lesson — my time estimates run low by half on multi-step tasks — logged for future weighing tables, with the outcome celebrated honestly.",
          "Only the successful outcome, omitting the estimate error as irrelevant detail.",
          "That problems are unpredictable, so method was pointless after all.",
        ],
        sf: [
          "Correct: portfolios exist to harvest calibration — result plus estimation error becomes judgement for the next problem.",
          "Unrecorded errors repeat; reviewed errors compound into wisdom.",
          "Method failed nowhere — it located, bounded, and solved the problem; unpredictability is what method manages.",
        ],
        tk: "Run one real problem end-to-end and keep the evidence — method mastered on one case transfers to every domain.",
        r: "Have you learnt something? Explain briefly how you will apply what you have learnt in your life.",
      },
    ],
  },
];

function buildPreUniLesson(
  seed: PreUniLessonSeed,
  moduleIndex: number,
  lessonIndex: number,
  milestone: string
): PreUniCourseLesson {
  const simulation: PreUniLessonSimulation = {
    prompt: seed.p,
    options: [...seed.so],
    feedback: [...seed.sf],
  };
  return {
    id: `pre-uni-m${moduleIndex + 1}-lesson-${lessonIndex + 1}`,
    title: seed.t,
    summary: `${seed.c.split(". ")[0]}.`,
    outcome: seed.o,
    durationMinutes: 30,
    objectives: [
      seed.o,
      `Explain the key terms '${seed.k[0][0]}' and '${seed.k[1][0]}' accurately enough to use them in a mentor or family conversation.`,
      "Complete the practice experiment in this lesson and record the evidence for your next mentor review.",
    ],
    sections: [
      {
        heading: "Key Terms",
        body: `${seed.k[0][0]}: ${seed.k[0][1]}\n\n${seed.k[1][0]}: ${seed.k[1][1]}`,
        callout: `If you cannot explain '${seed.k[0][0]}' to a classmate in your own words, reread this section before moving on.`,
      },
      { heading: "Core Concept", body: seed.c, callout: seed.tk },
      { heading: "How It Works in Practice", body: seed.m },
      {
        heading: "Worked Example",
        body: `Context: ${seed.s[0]}\n\nMove: ${seed.s[1]}\n\nResult: ${seed.s[2]}`,
      },
      { heading: "Deep Dive", body: seed.d },
      { heading: "Practice Experiment", body: seed.e },
      {
        heading: "Scenario Application",
        body: `${seed.p}\n\nDecide first, then check the feedback:\n1. ${seed.so[0]}\n2. ${seed.so[1]}\n3. ${seed.so[2]}\n\nFeedback:\n1. ${seed.sf[0]}\n2. ${seed.sf[1]}\n3. ${seed.sf[2]}`,
      },
      {
        heading: "Illustration",
        body: `Picture this lesson through its image: the illustration for '${seed.t}' is built around the concept '${seed.k[0][0]}' — its motif shows the module's working pattern, the key term is named in the banner, and the three framework steps shown at the base are the route to apply it. Use the image as a memory anchor before you start the practice experiment.`,
      },
      { heading: "Key Takeaway", body: seed.tk },
      { heading: "Reflection Prompt", body: seed.r },
    ],
    example: { context: seed.s[0], move: seed.s[1], result: seed.s[2] },
    simulation,
    responseTasks: [
      {
        id: "apply",
        prompt: `Applying '${seed.t}': write the specific action you will take in the next seven days, including when, where, and what evidence you will produce.`,
        placeholder: "Write one observable action, including when or where you will do it…",
        required: true,
      },
      {
        id: "evidence",
        prompt: "Define the evidence you will review after the practice experiment, and the question you will ask yourself — or your mentor — at the review.",
        placeholder: "Describe the result you will look for and how you will review it…",
        required: true,
      },
      {
        id: "reflection",
        prompt: `${seed.r} Write 50–100 words.`,
        placeholder: "Write your reflection (50–100 words)…",
        required: true,
      },
    ],
    deepDive: seed.d,
    reflectionPrompt: seed.r,
    keyTakeaway: seed.tk,
    illustration: {
      label: `Signal ${String(moduleIndex + 1).padStart(2, "0")}.${lessonIndex + 1}`,
      caption: `${milestone} · ${seed.t}`,
      accent: ["gold", "teal", "plum"][lessonIndex % 3],
      explanatory: `Picture this lesson through its image: the illustration for '${seed.t}' shows '${seed.k[0][0]}' in action, with the framework steps at the base as the route to follow. Connect the concept to one observable action and a dated review.`,
      applicational: `In an ordinary school week, apply '${seed.t}' by naming the decision in front of you, checking it against your evidence, and recording the next action before your next mentor conversation.`,
      experiential: `Recall a recent moment when '${seed.t}' felt personal — a result, a family discussion, or a deadline. Notice what you assumed, what the evidence actually showed, and which small move would have changed the conversation.`,
      visualUrl: `/piq-explainer-preuni-m${moduleIndex + 1}-l${lessonIndex + 1}.svg`,
      visualAlt: `Illustration for '${seed.t}': ${seed.k[0][0]} in practice, with the lesson framework steps below.`,
      experientialQuestion: seed.p,
      experientialOptions: [...seed.so],
      experientialFeedback: [...seed.sf],
      experientialReflectionPrompt: seed.r,
    },
    quote: LESSON_QUOTES[moduleIndex * 7 + lessonIndex],
    framework: (() => {
      const framework = MODULE_FRAMEWORKS[moduleIndex % MODULE_FRAMEWORKS.length];
      const term = seed.k[0][0];
      return {
        title: framework.title,
        source: framework.source,
        summary: `Apply this framework through '${term}': ${seed.tk}`,
        steps: framework.steps.map(step => step.replaceAll("{term}", term)),
      };
    })(),
    chart: (() => {
      const spec = MODULE_CHARTS[moduleIndex % MODULE_CHARTS.length];
      return {
        title: spec.title,
        kind: spec.kind,
        unit: spec.unit,
        labels: [...spec.labels],
        values: spec.values.map((value, index) =>
          spec.kind === "line"
            ? value
            : Math.max(1, Math.round(value * (0.9 + ((lessonIndex + index) % 3) * 0.08)))
        ),
        caption: `${spec.caption} Focus in this lesson: ${seed.k[0][0]}.`,
      };
    })(),
    exercise: (() => {
      const term = seed.k[0][0];
      const items = MODULE_EXERCISES[
        moduleIndex % MODULE_EXERCISES.length
      ].items.map(item => item.replaceAll("{term}", term));
      const kind = (["sequence", "cloze", "match", "judge"] as const)[
        (moduleIndex * 7 + lessonIndex) % 4
      ];
      if (kind === "cloze") {
        let blankedSentence = seed.tk;
        let blanked = false;
        for (const [candidate] of seed.k) {
          const at = blankedSentence.toLowerCase().indexOf(candidate.toLowerCase());
          if (at >= 0) {
            blankedSentence =
              blankedSentence.slice(0, at) +
              "______" +
              blankedSentence.slice(at + candidate.length);
            blanked = true;
            break;
          }
        }
        if (!blanked) {
          blankedSentence = `The key idea of this lesson is ______ — ${seed.k[0][1]}`;
        }
        const pool = Array.from(
          new Set([
            ...seed.k.map(([candidate]) => candidate),
            "guessing",
            "memorising",
            "avoiding the evidence",
          ])
        ).filter(candidate => candidate !== term);
        const options = [term, ...pool.slice(0, 3)];
        const rotation = lessonIndex % options.length;
        return {
          kind,
          prompt: `Complete the key idea from '${seed.t}': choose the term that belongs in the blank.`,
          items,
          blankedSentence,
          options: [...options.slice(rotation), ...options.slice(0, rotation)],
          answer: term,
          explanation: seed.k[0][1],
        };
      }
      if (kind === "match") {
        return {
          kind,
          prompt: `Match each key term from '${seed.t}' with its meaning.`,
          items,
          pairs: seed.k.slice(0, 3).map(([candidate, definition]) => ({
            term: candidate,
            definition,
          })),
          explanation: seed.tk,
        };
      }
      if (kind === "judge") {
        const statementTrue = (moduleIndex + lessonIndex) % 2 === 0;
        let statement = seed.tk;
        if (!statementTrue) {
          const swapFor = seed.k[1]?.[0] ?? "a guess";
          const at = statement.toLowerCase().indexOf(term.toLowerCase());
          statement =
            at >= 0
              ? statement.slice(0, at) + swapFor + statement.slice(at + term.length)
              : `In '${seed.t}', ${term} is mainly about memorising terms without applying them.`;
        }
        return {
          kind,
          prompt: `True or false? Judge this statement from '${seed.t}'.`,
          items,
          statement,
          statementTrue,
          explanation: seed.k[0][1],
        };
      }
      return {
        kind,
        prompt: `Put these steps for '${term}' in the order you would follow them.`,
        items,
      };
    })(),
    milestone,
  };
}

function insertAt<T>(items: T[], text: T, position: number): T[] {
  const next = [...items];
  next.splice(position, 0, text);
  return next;
}

function buildPreUniQuizQuestions(
  moduleSeed: PreUniModuleSeed,
  moduleIndex: number,
  lessons: PreUniCourseLesson[]
): PreUniQuizQuestion[] {
  const questions: PreUniQuizQuestion[] = [];
  const genericWrong = "Memorise the terminology and repeat it later, without checking any document or consequence.";

  lessons.forEach((lesson, lessonIndex) => {
    const seed = moduleSeed.lessons[lessonIndex];
    const position = (moduleIndex + lessonIndex) % 4;
    const baseOptions = [seed.so[0], seed.so[1], seed.so[2], genericWrong];
    const baseExplanations = [
      seed.sf[0],
      seed.sf[1],
      seed.sf[2],
      "Not quite: application requires a visible action checked against evidence, not recitation.",
    ];
    const correct = baseOptions[0];
    const correctFeedback = baseExplanations[0];
    const correctExplanation = /^correct:/i.test(correctFeedback)
      ? correctFeedback
      : /^strong move:/i.test(correctFeedback)
        ? `Correct: ${correctFeedback.replace(/^strong move:\s*/i, "")}`
        : `Correct: ${correctFeedback}`;
    const distractors = baseOptions.slice(1);
    const distractorExplanations = baseExplanations.slice(1);
    const withoutCorrect = insertAt(distractors, correct, position);
    const explanations = insertAt(distractorExplanations, correctExplanation, position);
    questions.push({
      id: `pre-uni-module-${moduleIndex + 1}-q${lessonIndex + 1}`,
      prompt: seed.p,
      options: withoutCorrect,
      correctOption: position,
      format: "mcq",
      sourceLessonId: lesson.id,
      sourceLessonTitle: lesson.title,
      explanation: correctExplanation,
      optionExplanations: explanations,
    });
  });

  // Three True/False statements per module: the learner evaluates a
  // declarative statement for factual accuracy (options True/False).
  moduleSeed.tf.forEach((item, tfIndex) => {
    const lesson = lessons[Math.min(tfIndex, lessons.length - 1)];
    const correctOption = item.answer ? 0 : 1;
    questions.push({
      id: `pre-uni-module-${moduleIndex + 1}-q${lessons.length + tfIndex + 1}`,
      prompt: item.statement,
      options: ["True", "False"],
      correctOption,
      format: "trueFalse",
      sourceLessonId: lesson.id,
      sourceLessonTitle: lesson.title,
      explanation: `Correct: ${item.explanation}`,
      optionExplanations: [
        item.answer
          ? `Correct: ${item.explanation}`
          : `Not quite: ${item.explanation}`,
        item.answer
          ? `Not quite: ${item.explanation}`
          : `Correct: ${item.explanation}`,
      ],
    });
  });

  return questions;
}

function buildPreUniModules(): PreUniCourseModule[] {
  return PRE_UNI_CURRICULUM.map((moduleSeed, moduleIndex) => {
    const lessons = moduleSeed.lessons.map((seed, lessonIndex) =>
      enrichCourseLesson(
        buildPreUniLesson(seed, moduleIndex, lessonIndex, moduleSeed.milestone)
      )
    );
    return {
      id: `module-${moduleIndex + 1}`,
      title: moduleSeed.title,
      promise: moduleSeed.promise,
      milestone: moduleSeed.milestone,
      lessons,
      quiz: buildPreUniQuizQuestions(moduleSeed, moduleIndex, lessons),
    };
  });
}

export const preUniversityMentorshipCourse: PreUniCourseDefinition = {
  slug: "pre-university-mentorship",
  title: "Mentoring Course: Essential Life Skills",
  strapline: "Money, health, manners, order, communication, emotions, and problem-solving — the capabilities adulthood demands.",
  description:
    "A seven-module mentoring course in the essential life skills every Kenyan teenager needs: budgeting and saving money wisely; personal healthcare and basic first aid; social skills and manners; organization and personal presentation; communication and behavioural skills; coping with emotions; and problem-solving. Each module pairs practical concepts with worked Kenyan examples, a guided practice, and a portfolio artifact the learner builds across seven lessons.",
  audience: "Kenyan teenagers — secondary school students and young people preparing for independent life, including freshers transitioning to university.",
  duration: "7 modules · 49 lessons · 7 applied quizzes · 1,470 guided minutes",
  outcomes: [
    "Run a one-month money plan: budget, records, savings account, price judgement, and impulse control.",
    "Protect your health daily, care for common illness safely at home, know when to see a doctor, and give basic first aid.",
    "Present courteous manners, pursue hobbies, build and maintain friendships, and nurture relationships across differences.",
    "Stay organized with Kaizen systems and present yourself well — fit, occasion dress, laundry, ironing, labels, and repairs.",
    "Communicate without offence, listen first, own mistakes, apologise cleanly, and live by a moral code you can defend.",
    "Name and accept emotions, pause before reacting, avoid impulsive decisions, handle loneliness and stress, and cope healthily.",
    "Solve real problems end-to-end: face it, define it, list options, weigh them, decide, act, and review the result.",
  ],
  priceKes: 3999,
  stageAmountsKes: [1333, 1333, 1333],
  modules: buildPreUniModules(),
  category: "Communication & Career",
  skillLevel: "Foundation",
  coverImage: "/course-covers/pre-university-mentorship.jpg",
};

export function getPreUniCourse() {
  return preUniversityMentorshipCourse;
}
