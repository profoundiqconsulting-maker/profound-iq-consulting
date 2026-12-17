/* Profound IQ — Professional Certificate in Digital Learning & Instructional Design.
 *
 * Enhanced from OpenLearn "Take Your Teaching Online" (The Open University,
 * CC BY-NC-SA 4.0). Maps the course's eight weekly themes onto ten executive
 * modules with 70 lessons, each carrying full section copy, exercises,
 * simulations, response tasks, deep dives, reflection prompts, key takeaways,
 * and module quizzes.
 *
 * Applied in buildModules() only when the course slug matches.
 */
import type {
  CourseModule,
  CourseQuizQuestion,
  LessonExercise,
  LessonExerciseKind,
  LessonSimulation,
} from "./courseCatalog";

export const DIGITAL_LEARNING_SLUG =
  "professional-certificate-digital-learning-instructional-design";

export const OPENLEARN_ATTRIBUTION =
  "Concepts adapted from OpenLearn, Take Your Teaching Online, The Open University (CC BY-NC-SA 4.0).";

type RawQuizQuestion = {
  prompt: string;
  options: string[];
  correctOption: number;
  explanation: string;
  optionExplanations: string[];
  sourceLessonIndex: number;
};

type ModuleEnhancement = {
  headings?: string[];
  lessonTitles?: string[];
  sections: string[];
  objectives: string[];
  examples: { context: string; move: string; result: string }[];
  simulations: LessonSimulation[];
  responseTasks: { prompt: string; placeholder: string }[];
  deepDive: string;
  reflectionPrompt: string;
  keyTakeaway: string;
  exerciseBank: Record<LessonExerciseKind, LessonExercise>;
  quiz: RawQuizQuestion[];
};

const KINDS: LessonExerciseKind[] = [
  "flashcards",
  "fillBlank",
  "sequence",
  "categorize",
  "match",
  "evidenceHunt",
  "spotError",
  "compareContrast",
  "judge",
  "cloze",
];

function fill(text: string, title: string): string {
  return text.split("{title}").join(title);
}

/* ======================================================================== */
/* Module 1 — Introduction to Online Teaching                               */
/* ------------------------------------------------------------------------ */

const MODULE_1: ModuleEnhancement = {
  headings: [
    "Teach from Screen, Make It Shine",
    "Space and Place, Set the Pace",
    "Goals in Sight, Teach Alright",
    "Time and Plan, Reach Your Plan",
    "Notes in Order, Teach in Order",
    "Learner Role, Reach the Goal",
    "Care and Share, Be Aware",
    "Deep Dive In, Let It Begin",
    "Example Clear, Quench the Fear",
    "Key Takeaway True, For You",
    "Reflect and Grow, Let It Show",
  ],
  lessonTitles: [
    "What is online teaching?",
    "The online teacher role",
    "How online differs from face-to-face",
    "Online teaching and your context",
    "Building your online teaching identity",
    "Your first steps online",
    "Starting your development plan",
  ],
  sections: [
    `Online teaching is not simply face-to-face teaching moved to a screen. This lesson, **{title}**, introduces what changes when you teach in a digital environment — from the way you communicate to how you design presence, structure, and feedback. You will explore the shift from being the person at the front of the room to the designer of a learning environment learners navigate without you.

Start by designing your online presence as deliberately as you would a physical classroom. Think about what learners see, hear, and feel when they first enter your course space. A well-designed entry point sets the tone for everything that follows.` ,    `The online teacher wears many hats: designer, facilitator, coach, and technical support. This lesson, **{title}**, helps you understand the different roles you will play online and how they differ from traditional classroom teaching.

Your online teaching space — physical and digital — shapes how you show up for learners. Arrange your workspace so you can focus on teaching, not hunting for files or battling poor lighting. A calm, organised environment helps you teach with confidence.` ,    `Online teaching offers flexibility, wider reach, and new ways to engage learners, but it also brings challenges around isolation, access, and self-discipline. This lesson, **{title}**, helps you weigh the benefits and limitations so you can make informed design choices.

Clear learning outcomes give both you and your learners a destination. When every activity connects to a defined outcome, teaching becomes purposeful rather than reactive. Write outcomes that are specific, observable, and learner-facing.` ,    `Your context shapes how you teach online — your subject, your learners, your institution, and your technology access. This lesson, **{title}**, guides you in analysing your context so your online teaching fits your situation.

Online teaching can easily consume your whole day if you let it. Block dedicated teaching windows on your calendar and protect them like any other commitment. A sustainable schedule keeps you present for learners without burning out.` ,    `Your online teaching identity is how you present yourself to learners in a digital space. This lesson, **{title}**, helps you articulate what kind of online educator you want to be and how to build trust and presence without physical proximity.

Organised teaching materials make online delivery smoother for everyone. Create a consistent folder structure, name files clearly, and keep your resources where you can find them quickly. Good organisation reduces friction for you and your learners.` ,    `Starting to teach online can feel overwhelming. This lesson, **{title}**, breaks the process into manageable first steps — from setting up your space to welcoming your first learners.

Online learners take on more responsibility for their own progress than face-to-face learners do. Help them understand what is expected, when it is due, and how they can succeed. Clear expectations empower learners to manage their own learning journey.` ,    `A personal development plan helps you grow as an online educator. This lesson, **{title}**, introduces the plan you will use throughout this course to reflect, set goals, and track your progress.

Small, regular acts of care build trust and belonging in an online course. A welcome message, a check-in, or a shout-out can make a learner feel seen and supported. Care is not extra work — it is the foundation of learner persistence.` ,  ],
  objectives: [
    "Describe how online teaching differs from face-to-face teaching and what shifts when you move to a digital environment.",
    "Explain the different roles an online teacher plays and how they affect your practice.",
    "Begin to articulate your own online teaching identity and development goals.",
  ],
  examples: [
    {
      context: "A teacher moves a 90-minute face-to-face seminar straight to a video call with no breaks.",
      move: "She redesigns it as three 25-minute segments, each with a short activity, and posts a summary document in the LMS.",
      result: "Learner energy stays high and post-session questions drop by half.",
    },
    {
      context: "A new online teacher logs in at random times to answer learner questions.",
      move: "He blocks two 30-minute teaching windows each day and tells learners when to expect replies.",
      result: "Learners stop emailing at all hours and the teacher reclaims evenings and weekends.",
    },
  ],
  simulations: [
    {
      prompt: "You are asked to convert a six-week face-to-face course to fully online in two weeks. What do you prioritise first?",
      options: [
        "Recording every existing lecture video before anything else.",
        "Writing clear learning outcomes and mapping one activity per outcome.",
        "Uploading all slide decks and readings to the LMS as-is.",
      ],
      feedback: [
        "Consequence: you spend hours recording content that may not match what learners actually need to demonstrate.",
        "Consequence: every subsequent decision — content, activities, assessment — follows from what learners must be able to do.",
        "Consequence: learners drown in unstructured materials with no clear path through the course.",
      ],
      followUps: [
        {
          prompt: "A learner says they cannot attend your live sessions due to shift work. What do you offer?",
          options: [
            "Tell them to watch recordings and catch up on their own.",
            "Provide a recorded summary plus a flexible discussion task they can complete asynchronously.",
            "Insist they attend live or risk failing the course.",
          ],
          feedback: [
            "Consequence: the learner disengages because the course assumes one way of participating.",
            "Consequence: you keep the same learning outcome while offering a pathway that fits the learner's life.",
            "Consequence: you prioritize your convenience over the learner's ability to succeed.",
          ],
        },
        null,
        null,
      ],
    },
    {
      prompt: "A learner submits an assignment two days late with no explanation. What is your first response?",
      options: [
        "Apply the late penalty automatically and move on.",
        "Send a brief, supportive message asking if anything is blocking them and restate the submission route.",
        "Ignore the submission since it is past the deadline.",
      ],
      feedback: [
        "Consequence: the learner feels punished without being heard and may disengage entirely.",
        "Consequence: you separate the deadline issue from the learner's wellbeing and keep the door open.",
        "Consequence: you lose the chance to understand and support a struggling learner.",
      ],
      followUps: [
        {
          prompt: "The learner replies that they have been caring for a sick family member and missed the deadline.",
          options: [
            "Apply the full penalty because the rules apply to everyone equally.",
            "Offer a revised deadline and connect them with any available support services.",
            "Tell them personal circumstances do not excuse late work.",
          ],
          feedback: [
            "Consequence: you prioritize policy over the learner's situation and risk losing them from the course.",
            "Consequence: you combine compassion with clear expectations, giving the learner a realistic path forward.",
            "Consequence: you damage trust and signal that care has no place in your course.",
          ],
        },
        null,
        null,
      ],
    },
  ],
  responseTasks: [
    { prompt: "Write one sentence describing how you want learners to feel when they enter your online course.", placeholder: "I want learners to feel…" },
    { prompt: "List three items you need in your online teaching space (physical or digital) to teach calmly and focused.", placeholder: "1. … 2. … 3. …" },
    { prompt: "Draft one learning outcome for your course: what will learners know or be able to do by the end?", placeholder: "By the end of this course, learners can…" },
    { prompt: "Block two teaching windows in your weekly calendar. Write the days, times, and what happens in each.", placeholder: "Window 1: … Window 2: …" },
    { prompt: "Name one care practice you will use each week (e.g., a check-in message, a shout-out, flexible office hours).", placeholder: "My weekly care practice is…" },
  ],
  deepDive: "Deep-dive practice: audit one face-to-face session you currently teach. List each activity, then decide which ones translate directly online, which need redesigning, and which should be replaced. Draft one online replacement activity for the hardest-to-translate piece. Source concepts adapted from OpenLearn, Take Your Teaching Online (The Open University), Week 1.",
  reflectionPrompt: "What is one assumption you hold about online teaching that this module has challenged, and how will you act on that insight?",
  keyTakeaway: "A useful {title} practice: design for the online environment deliberately — space, outcomes, schedule, notes, learner expectations, and care — instead of moving face-to-face habits straight to a screen.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall the foundations of online teaching before you flip each card.",
      items: [],
      pairs: [
        { term: "Online teaching identity", definition: "How you show up as a designer, facilitator, and coach in a digital learning environment." },
        { term: "Learning outcome", definition: "A specific, observable statement of what learners will know or be able to do." },
        { term: "Sustainable schedule", definition: "A weekly rhythm of teaching time, learner contact, and planning that protects your wellbeing." },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea: online teaching begins with ______.",
      items: [],
      blankedSentence: "Online teaching begins with clear learning outcomes that guide every activity and assessment.",
      answer: "clear learning outcomes",
      hint: "Outcomes shape what learners do, how you assess, and what feedback you give.",
      explanation: "Outcomes are the compass — they determine content, activities, and assessment.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put the steps for converting a face-to-face session to online in order.",
      items: [
        "Write or review the learning outcome for the session",
        "Decide which activities translate directly and which need redesigning",
        "Choose online tools that match each activity",
        "Draft instructions and deadlines learners can follow independently",
        "Plan how you will check understanding and give feedback",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each task as teaching setup or ongoing teaching practice.",
      items: [],
      buckets: ["Setup", "Ongoing practice"],
      pairs: [
        { term: "Arranging lighting, camera, and sound for video", definition: "Setup" },
        { term: "Blocking weekly teaching windows on your calendar", definition: "Ongoing practice" },
        { term: "Creating a folder structure for course materials", definition: "Setup" },
        { term: "Sending a weekly check-in message to learners", definition: "Ongoing practice" },
        { term: "Writing learning outcomes for your course", definition: "Setup" },
        { term: "Responding to learner questions within your stated window", definition: "Ongoing practice" },
      ],
      explanation: "Setup happens once; ongoing practice repeats every week of the course.",
    },
    match: {
      kind: "match",
      prompt: "Match each online teaching responsibility to what it protects.",
      items: [],
      pairs: [
        { term: "Clear learning outcomes", definition: "Learner direction and focus" },
        { term: "Sustainable teaching schedule", definition: "Teacher wellbeing and energy" },
        { term: "Organized teaching notes", definition: "Consistency across sessions" },
        { term: "Care and check-ins", definition: "Learner belonging and retention" },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement: "Online teaching is not just face-to-face teaching moved to a screen.",
      items: [
        "Online teaching is not just face-to-face teaching moved to a screen.",
        "Your teaching environment shapes how you show up online.",
        "Clear outcomes are the compass of good online teaching.",
        "Teaching online is human work.",
      ],
      answer: "Online teaching is not just face-to-face teaching moved to a screen.",
      explanation: "This sentence directly states the claim about the distinct nature of online teaching.",
    },
    spotError: {
      kind: "spotError",
      prompt: "One sentence misuses an online teaching term. Tap the sentence containing the error.",
      items: [],
      sentences: [
        "A learning outcome tells learners what they will know or be able to do.",
        "Online teaching identity means pretending to be the same person you are face-to-face.",
        "A sustainable schedule includes blocked teaching time and protected planning slots.",
        "Care and check-ins help learners feel seen and supported.",
      ],
      answer: "Online teaching identity means pretending to be the same person you are face-to-face.",
      hint: "Online teaching identity is about adapting your role, not pretending nothing changed.",
      explanation: "Online teaching requires a deliberate shift in role — from person at the front of the room to designer of a digital environment.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt: "Compare face-to-face teaching with online teaching.",
      items: [],
      compareLeftTitle: "Face-to-face teaching",
      compareRightTitle: "Online teaching",
      compareLeft: [
        "Physical presence in a shared room",
        "Immediate non-verbal cues from learners",
        "Fixed time and place",
      ],
      compareRight: [
        "Designed digital environment learners navigate alone",
        "Written and asynchronous signals of understanding",
        "Flexible timing with clear deadlines",
      ],
      statement: "Both modes require clear outcomes, care, and intentional design.",
      statementTrue: true,
      explanation: "The principles of good teaching apply in both modes; the delivery changes, not the purpose.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about online teaching.",
      items: [],
      statement: "Online learners need less structure than face-to-face learners because they are more independent.",
      statementTrue: false,
      explanation: "Online learners often need more explicit structure, deadlines, and signposting because they manage their own time.",
    },
    cloze: {
      kind: "cloze",
      prompt: "Complete the key idea: choose the term that belongs in the blank.",
      items: [],
      blankedSentence: "______ is a specific, observable statement of what learners will know or be able to do by the end of a course.",
      options: ["Learning outcome", "Teaching schedule", "Care practice", "Setup checklist"],
      answer: "Learning outcome",
      explanation: "A learning outcome defines the destination for every activity and assessment.",
    },
  },
  quiz: [
    {
      prompt: "What is the main difference between online and face-to-face teaching?",
      options: [
        "Online teaching uses video instead of a classroom.",
        "Online teaching requires designing a digital environment learners navigate without the teacher present.",
        "Online teaching means recording every lecture.",
        "Online teaching has no fixed schedule at all.",
      ],
      correctOption: 1,
      explanation: "Online teaching shifts the teacher from being physically present to designing an environment learners navigate independently.",
      optionExplanations: [
        "Not quite — video is one tool, not the defining difference.",
        "Correct — the core shift is from physical presence to designed digital environment.",
        "Not quite — recording is optional, not the essence of online teaching.",
        "Not quite — online courses still need deadlines and structure.",
      ],
      sourceLessonIndex: 0,
    },
    {
      prompt: "Why set up a dedicated online teaching space?",
      options: [
        "To impress learners with professional lighting.",
        "To reduce friction so you can concentrate on teaching and learners.",
        "Because the LMS requires it.",
        "To separate work from personal life completely.",
      ],
      correctOption: 1,
      explanation: "A calm, organized setup — physical and digital — reduces friction and keeps the focus on learners.",
      optionExplanations: [
        "Not quite — the purpose is not appearance but focus and efficiency.",
        "Correct — small setup choices reduce friction and protect teaching energy.",
        "Not quite — the LMS does not require a physical setup.",
        "Not quite — while boundaries matter, the main goal is teaching effectiveness.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "What makes a good learning outcome?",
      options: [
        "It sounds impressive and academic.",
        "It is specific and observable so learners know what to aim for.",
        "It lists every topic the course will cover.",
        "It is written only for the teacher, not the learners.",
      ],
      correctOption: 1,
      explanation: "Good outcomes are specific, observable, and learner-facing — they shape every activity and assessment.",
      optionExplanations: [
        "Not quite — impressiveness does not guide learner action.",
        "Correct — specific, observable outcomes give learners a clear target.",
        "Not quite — a topic list is not an outcome.",
        "Not quite — outcomes should be shared with learners.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "What is a sustainable online teaching schedule?",
      options: [
        "Being available to learners at all hours.",
        "Blocked teaching windows with predictable communication rhythms and protected planning time.",
        "Teaching only when learners message you.",
        "Recording all content in one weekend.",
      ],
      correctOption: 1,
      explanation: "Sustainability means protecting your energy with boundaries, not being always-on.",
      optionExplanations: [
        "Not quite — always-on availability leads to burnout.",
        "Correct — blocked windows and predictable rhythms balance presence with rest.",
        "Not quite — reactive teaching creates inconsistency and stress.",
        "Not quite — batch recording is one tactic, not a full schedule.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "Why do online learners need clear expectations?",
      options: [
        "Because they are less capable than face-to-face learners.",
        "Because they manage their own time and need to know how to succeed.",
        "Because the LMS cannot function without them.",
        "Because teachers cannot give feedback online.",
      ],
      correctOption: 1,
      explanation: "Online learners carry more responsibility for their own time, so explicit expectations help them succeed.",
      optionExplanations: [
        "Not quite — online learners are not less capable; they just have different responsibilities.",
        "Correct — clear expectations help self-directed learners navigate the course.",
        "Not quite — the LMS functions regardless of expectations.",
        "Not quite — feedback is possible and important online.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "What is a care practice in online teaching?",
      options: [
        "Giving every learner full marks.",
        "A regular, small action that shows learners they are seen and supported.",
        "Ignoring disengagement to avoid awkwardness.",
        "Requiring learners to attend every live session.",
      ],
      correctOption: 1,
      explanation: "Care is a consistent, human-scale action — a check-in message, a shout-out, flexible office hours.",
      optionExplanations: [
        "Not quite — care is not about grades or lowering standards.",
        "Correct — small, regular actions build trust and belonging online.",
        "Not quite — ignoring disengagement harms learner retention.",
        "Not quite — mandatory attendance is not a care practice.",
      ],
      sourceLessonIndex: 6,
    },
    {
      prompt: "True or false: Online teaching is just face-to-face teaching moved to a screen.",
      options: ["True", "False"],
      correctOption: 1,
      explanation: "Online teaching requires deliberate redesign — different communication, presence, structure, and support.",
      optionExplanations: [
        "Correct — online teaching is a distinct practice, not a screen-shifted version of face-to-face.",
        "Not quite — online teaching requires different design and facilitation skills.",
      ],
      sourceLessonIndex: 0,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 2 — Understanding Online Learners                               */
/* ------------------------------------------------------------------ */

const MODULE_2: ModuleEnhancement = {
  headings: [
    "Know the Learner, Earn the Trust",
    "Build the Circle, Share the Knowledge",
    "Badge with Care, Show the Flair",
    "Wellbeing First, Quench the Thirst",
    "Shift Your View, Something New",
    "Guide the Start, Play Your Part",
    "Tool and Task, No Mask",
    "Deep Dive In, Let It Begin",
    "Example Clear, Quench the Fear",
    "Key Insight, Just Right",
    "Look Within, Let It Begin",
  ],
  lessonTitles: [
    "Who are your online learners?",
    "Learner diversity and digital confidence",
    "Building an online learning community",
    "Online learning and learner wellbeing",
    "Teacher reflections on going online",
    "Preparing learners for online study",
    "Navigating unfamiliar tools",
  ],
  sections: [
    `Online learners are not simply face-to-face learners minus the room. This lesson, **{title}**, helps you see your learners as people with jobs, families, unreliable Wi-Fi, and varying digital confidence. You will learn to describe learner diversity and design for it from the start.

Online learners bring jobs, families, unreliable internet, and varying digital confidence to your course. Get to know their starting points so you can design inclusively from day one. Understanding your learners is the first step to earning their trust.` ,    `Learners bring different levels of digital confidence, access, and experience to your course. This lesson, **{title}**, shows how to assess your learners' starting points and design inclusive activities that work for everyone.

A learning community does not happen by accident — it is deliberately built. Start with introductions, model the tone you want, and create weekly rituals learners can count on. Community grows when learners feel seen, heard, and accountable to each other.` ,    `A learning community is not a chat forum you hope people use. It is a deliberately built space where learners feel seen, heard, and accountable to one another. This lesson, **{title}**, shows how to start small — introduce yourself first, model the tone you want, and name a weekly ritual everyone can join.

Recognition motivates learners to keep participating. Celebrate contributions publicly, acknowledge effort, and highlight good work. Care and recognition together create a culture where learners want to show up.` ,    `Online learning can be isolating. This lesson, **{title}**, covers building wellbeing into your design: predictable schedules, clear boundaries between study time and life time, and visible signposts to support. A learner who feels seen is a learner who persists.

Online learning can feel isolating without deliberate wellbeing support. Build predictable schedules, clear boundaries, and visible signposts to support services into your course design. A learner who feels seen is a learner who persists.` ,    `Teaching online changes your identity as an educator. You are no longer the person at the front of the room; you are the designer of an environment learners navigate without you. This lesson, **{title}**, helps you reflect on what that shift means for your confidence, authority, and relationships with learners.

Teaching online changes your professional identity — you are no longer the person at the front of the room. Embrace your role as designer, facilitator, and coach of a digital learning environment. This shift takes practice, but it opens new possibilities.` ,    `Assume nothing about your learners' digital confidence. This lesson, **{title}**, shows how to give learners a low-stakes practice room where they can upload, comment, and fail without consequence before graded work begins.

Learners need a low-stakes space to practise using your course tools before graded work begins. Give them a sandbox to upload, comment, and make mistakes without consequence. Early practice builds confidence for later success.` ,    `Online teaching happens at the intersection of care and competence. This lesson, **{title}**, covers checking in on learners not just academically but emotionally — a simple “How are you getting on?” can surface barriers you would never see in a gradebook.

Choose tools that match the task, not the other way around. Avoid asking learners to master complex technology just to complete a simple activity. Match the tool to the learning outcome, and both teaching and learning become easier.` ,  ],
  objectives: [
    "Describe the diverse contexts and needs of online learners and explain how those affect course design.",
    "Design an online learning community with rituals, roles, and recognition that sustain engagement.",
    "Apply compassion and care principles to learner communications and support decisions.",
  ],
  examples: [
    {
      context: "A teacher notices two learners have not posted in a week.",
      move: "She sends each a short, personal message asking if anything is blocking them, not demanding work.",
      result: "One reveals a family illness; the other was stuck on a login issue. Both feel seen and return.",
    },
    {
      context: "A course launches with no welcome message.",
      move: "The facilitator adds a video introduction and asks each learner to introduce themselves with one non-work fact.",
      result: "Week-one participation doubles because learners feel they are joining a group, not a repository.",
    },
  ],
  simulations: [
    {
      prompt: "A learner messages you privately saying they feel lost and overwhelmed in the course. What do you do first?",
      options: [
        "Send them the full syllabus and tell them to catch up.",
        "Acknowledge their feeling, ask one specific question about where they are stuck, and offer a 10-minute call.",
        "Tell them everyone else is managing fine.",
      ],
      feedback: [
        "Consequence: the learner feels seen and supported, and you uncover a specific blocker you can actually fix.",
        "Consequence: you have given them homework when they already feel overwhelmed.",
        "Consequence: they disengage because their emotion was dismissed.",
      ],
      followUps: [
        {
          prompt: "They reply that they are struggling with the technology, not the content. What do you offer?",
          options: [
            "A screen-share call to walk through the platform together.",
            "A link to the help documentation.",
            "Tell them to ask another learner.",
          ],
          feedback: [
            "Consequence: direct support builds trust and solves the root problem quickly.",
            "Consequence: documentation is useful but not enough when someone is already frustrated.",
            "Consequence: offloading to peers abdicates your responsibility as facilitator.",
          ],
        },
        null,
        null,
      ],
    },
    {
      prompt: "A learner posts an angry message in the course forum criticizing the course design. What do you do?",
      options: [
        "Delete the post and ban the learner from the forum.",
        "Reply publicly and calmly, acknowledging their frustration and inviting them to discuss privately.",
        "Ignore the post and hope other learners don't notice.",
      ],
      feedback: [
        "Consequence: you silence feedback and damage trust; other learners may self-censor.",
        "Consequence: you model respectful engagement and show the learner their voice matters.",
        "Consequence: the issue festers and other learners may share the same frustration silently.",
      ],
      followUps: [
        {
          prompt: "The learner replies privately, saying they feel the course assumes everyone has fast internet.",
          options: [
            "Tell them to find a better connection.",
            "Offer asynchronous alternatives and ask what specific barriers they face.",
            "Say the course is designed for the majority and they should adapt.",
          ],
          feedback: [
            "Consequence: you dismiss a real access barrier and risk losing the learner.",
            "Consequence: you investigate the issue and make the course more inclusive for everyone.",
            "Consequence: you prioritize convenience over equity and damage trust.",
          ],
        },
        null,
        null,
      ],
    },
  ],
  responseTasks: [
    { prompt: "Draft a three-sentence welcome message to a new cohort: what it is, why it helped you, and how others might use it.", placeholder: "Sentence 1… Sentence 2… Sentence 3…" },
    { prompt: "Identify one online community relevant to your teaching. Write one sentence about why it is relevant and one sentence about how you will participate.", placeholder: "Community: … Relevance: … Participation: …" },
    { prompt: "Quote the exact sentence in one of your professional profiles or posts that clearly states what you do or offer.", placeholder: "Quote the sentence…" },
    { prompt: "Plan one microblog post (under 280 characters) sharing a teaching insight. Write it here.", placeholder: "Post text (under 280 characters)…" },
    { prompt: "Reflect: what is one professional relationship you could strengthen through online engagement?", placeholder: "Relationship: … How: …" },
  ],
  deepDive: "Deep-dive practice: map your learner cohort. List every learner (or learner type) you expect, note one constraint each faces (time, connectivity, care responsibilities, confidence), and write one concrete accommodation you will build into your course design. Source concepts adapted from OpenLearn, Take Your Teaching Online (The Open University), Week 2.",
  reflectionPrompt: "What is one assumption you hold about online learners before this module that you now see differently?",
  keyTakeaway: "A useful {title} practice: design for the learner you have, not the learner you wish you had.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall the three pillars of online learner support before you flip each card.",
      items: [],
      pairs: [
        { term: "Predictability", definition: "Clear schedules, deadlines, and communication rhythms learners can rely on." },
        { term: "Presence", definition: "The teacher is visible, responsive, and human — not an anonymous content uploader." },
        { term: "Participation", definition: "Learners have regular, low-stakes ways to contribute and be seen by peers." },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea: online learners are not just face-to-face learners minus the room.",
      items: [],
      blankedSentence: "Online learners bring ______ that face-to-face learners may not.",
      answer: "different constraints and contexts",
      hint: "Think about work, family, connectivity, and confidence levels.",
      explanation: "Online learners juggle home, work, and study in shared spaces, often with unpredictable access.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put the steps for joining a new online community in order.",
      items: [
        "Observe the community norms for a week",
        "Introduce yourself briefly",
        "Comment on one existing post",
        "Share one resource",
        "Ask one question",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each action into community-building or self-promotion.",
      items: [],
      buckets: ["Builds community", "Self-promotion"],
      pairs: [
        { term: "Commenting helpfully on others' posts", definition: "Builds community" },
        { term: "Only posting links to your own content", definition: "Self-promotion" },
        { term: "Answering a colleague's question", definition: "Builds community" },
        { term: "Tagging people in promotional posts without context", definition: "Self-promotion" },
        { term: "Asking a genuine question", definition: "Builds community" },
        { term: "Cross-posting the same promotional message everywhere", definition: "Self-promotion" },
      ],
      explanation: "Community is built through reciprocity and genuine interest, not self-broadcast.",
    },
    match: {
      kind: "match",
      prompt: "Match each platform type to its best professional use.",
      items: [],
      pairs: [
        { term: "Discussion forum", definition: "Longer, threaded conversation and archived knowledge" },
        { term: "Synchronous session", definition: "Real-time dialogue and immediate clarification" },
        { term: "Announcement", definition: "One-way information to all learners at once" },
        { term: "Private message", definition: "Personal support and individual check-ins" },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement: "One of the most effective ways to build confidence and ability in teaching online is to connect and talk with others.",
      items: [
        "One of the most effective ways to build confidence and ability in teaching and supporting learners online is to connect and talk with others.",
        "This may involve forming a network of peers who are at a similar stage and can share experiences, test ideas and offer moral support.",
        "It may involve connecting to people who have already achieved the same objective and can provide useful advice.",
      ],
      answer: "One of the most effective ways to build confidence and ability in teaching and supporting learners online is to connect and talk with others.",
      explanation: "This sentence directly states the claim about building confidence and ability through connection.",
    },
    spotError: {
      kind: "spotError",
      prompt: "One sentence misuses an online networking term. Tap the sentence containing the error.",
      items: [],
      sentences: [
        "A discussion forum supports asynchronous conversation.",
        "A community of practice is a one-time webinar.",
        "Online networks can reduce professional isolation.",
        "Synchronous sessions allow real-time dialogue.",
      ],
      answer: "A community of practice is a one-time webinar.",
      hint: "A community of practice is ongoing, not a one-time event.",
      explanation: "Communities of practice involve ongoing interaction around a shared concern or passion.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt: "Compare asynchronous discussion with synchronous sessions.",
      items: [],
      compareLeftTitle: "Asynchronous discussion",
      compareRightTitle: "Synchronous sessions",
      compareLeft: [
        "Learners join when they can",
        "Time to think before replying",
        "Written, searchable record",
      ],
      compareRight: [
        "Everyone present at once",
        "Immediate feedback possible",
        "Fixed schedule",
      ],
      statement: "Both asynchronous discussion and synchronous sessions have a place in online courses.",
      statementTrue: true,
      explanation: "Asynchronous suits reflection; synchronous suits immediacy and rapport.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about online learners.",
      items: [],
      statement: "Online learners are more independent and need less teacher presence than face-to-face learners.",
      statementTrue: false,
      explanation: "Online learners often need more explicit teacher presence and signposting because they manage their own time.",
    },
    cloze: {
      kind: "cloze",
      prompt: "Complete the key idea: choose the term that belongs in the blank.",
      items: [],
      blankedSentence: "______ assessment checks understanding during learning to improve it.",
      options: ["Formative", "Summative", "Diagnostic", "Norm-referenced"],
      answer: "Formative",
      explanation: "Formative assessment is for learning, during the course.",
    },
  },
  quiz: [
    {
      prompt: "What is the primary purpose of formative assessment?",
      options: [
        "To certify achievement at the end of a course",
        "To check understanding during learning and feed forward into improvement",
        "To assign final grades",
        "To rank learners against each other",
      ],
      correctOption: 1,
      explanation: "Formative assessment is assessment for learning, happening during the course.",
      optionExplanations: [
        "Not quite — that describes summative assessment.",
        "Correct — formative assessment supports improvement during learning.",
        "Not quite — grading is summative.",
        "Not quite — ranking is not the purpose of formative assessment.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "Microblogging in a professional context is best used for:",
      options: [
        "Posting long essays",
        "Short updates, resource sharing, and quick conversations",
        "Selling products",
        "Venting frustrations",
      ],
      correctOption: 1,
      explanation: "Microblogging suits short, frequent updates and resource sharing.",
      optionExplanations: [
        "Not quite — long essays belong on blogs, not microblogs.",
        "Correct — microblogging excels at short, frequent updates.",
        "Not quite — selling is not the primary professional purpose.",
        "Not quite — venting damages professional reputation.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "A community of practice is:",
      options: [
        "A one-time webinar",
        "A group of people who share a concern or passion and learn together over time",
        "A mailing list",
        "A social media profile",
      ],
      correctOption: 1,
      explanation: "Communities of practice involve ongoing interaction around a shared concern or passion.",
      optionExplanations: [
        "Not quite — webinars are one-time events.",
        "Correct — communities involve ongoing interaction around a shared concern or passion.",
        "Not quite — mailing lists are one-way, not communities.",
        "Not quite — profiles are individual, not communal.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt: "True or false: Sharing resources online only benefits the recipient, not the sharer.",
      options: ["True", "False"],
      correctOption: 1,
      explanation: "Sharing also benefits the sharer through feedback, visibility, and reciprocal exchange.",
      optionExplanations: [
        "Correct — sharing generates feedback, visibility, and reciprocity.",
        "Not quite — sharing benefits both giver and receiver.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "True or false: Communities of practice are one-time events.",
      options: ["True", "False"],
      correctOption: 1,
      explanation: "Communities of practice involve ongoing interaction around a shared concern or passion.",
      optionExplanations: [
        "Correct — communities involve ongoing interaction around a shared concern or passion.",
        "Not quite — communities are ongoing, not one-time.",
      ],
      sourceLessonIndex: 4,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 3 — Designing Online Learning                                   */
/* ------------------------------------------------------------------ */

const MODULE_3: ModuleEnhancement = {
  headings: [
    "Live or Later, Teach Greater",
    "Breakout Room, Chase the Gloom",
    "Forum and Thread, Words Well Said",
    "Ask and Act, No Fallback",
    "Check In Often, Soften",
    "Sandbox Safe, Find Your Place",
    "Meet with Aim, Fan the Flame",
    "Deep Dive Right, Take Flight",
    "Demo in View, Something New",
    "Takeaway Bright, Just Right",
    "Step Back, Get on Track",
  ],
  lessonTitles: [
    "Synchronous versus asynchronous teaching",
    "Collaboration in live sessions",
    "Asynchronous teaching opportunities",
    "Interacting with learners online",
    "Motivation and support for learners",
    "Developing learner skills and confidence",
    "Choosing when to meet live",
  ],
  sections: [
    `In a face-to-face room, almost all teaching is synchronous — everyone is present at the same time. Online, that default breaks. This lesson, **{title}**, helps you choose deliberately between live (synchronous) and flexible-time (asynchronous) teaching. Synchronous is good for immediacy, rapport, and spontaneous questions, while asynchronous is better for reflection, accessibility, and learners in different time zones.

Decide deliberately when to meet live and when to let learners engage flexibly. Live sessions suit immediacy and rapport; asynchronous time suits reflection and accessibility. Match the mode to the learning outcome, not to habit.` ,    `Synchronous sessions live or die by engagement. A webinar where the teacher talks for 45 minutes is a recording with worse sound. This lesson, **{title}**, shows how to use breakout rooms, polls, chat, and shared documents so learners do something every few minutes.

Live sessions fail when they become one-way lectures with worse sound. Use breakout rooms, polls, chat, and shared documents so learners do something every few minutes. Interaction keeps energy high and learning active.` ,    `Asynchronous teaching is not "less teaching." It is teaching that happens over time — discussion forums, recorded explanations, annotated resources. It gives learners time to think, re-read, and respond in their own words. It also levels access for those in different time zones or with caring responsibilities.

Asynchronous teaching gives learners time to think, re-read, and respond in their own words. Discussion forums, recorded explanations, and annotated resources create flexible learning pathways. Level access for learners in different time zones and with caring responsibilities.` ,    `Interaction online does not happen by accident. You must design for it: ask a question at the start of a video, require a one-sentence reflection before unlocking the next page, or pair learners for a short peer review. Interaction that is required, relevant, and quick to complete happens.

Interaction online does not happen by accident — you must design for it. Ask questions at the start of videos, require reflections before unlocking content, and pair learners for peer review. Required, relevant, and quick interactions get done.` ,    `Learners drop out when they feel invisible and unsupported. Send a message when someone has not logged in for a week. Celebrate contributions publicly. Offer office hours at varied times. Motivation online is fragile — protect it with consistency, kindness, and clear progress markers.

Learners disengage when they feel invisible and unsupported. Message learners who have not logged in, celebrate contributions publicly, and offer office hours at varied times. Consistency, kindness, and clear progress markers protect motivation.` ,    `Confidence online comes from practice, not perfection. Give learners a low-stakes sandbox to try the tools before the assessed work begins. Celebrate first attempts, not just polished outcomes.

Confidence online comes from practice, not perfection. Give learners a low-stakes sandbox to try tools before assessed work begins. Celebrate first attempts, not just polished outcomes.` ,    `Not every topic needs a live meeting. Use synchronous sessions for dialogue, debate, and complex problem-solving. Use asynchronous time for content delivery, individual reflection, and written feedback.

Not every topic needs a live meeting. Use synchronous time for dialogue, debate, and complex problem-solving; use asynchronous time for content delivery and reflection. Reclaim live time for what only live time can do.` ,  ],
  objectives: [
    "Decide when synchronous versus asynchronous delivery best serves a learning outcome.",
    "Design live online sessions with interaction built in every few minutes.",
    "Use asynchronous tools for reflection, accessibility, and flexible pacing.",
  ],
  examples: [
    {
      context: "A teacher runs a 60-minute lecture on Zoom with no breaks.",
      move: "She redesigns it as 10-minute input, 5-minute breakout discussion, repeated three times.",
      result: "Learner energy and question volume rise sharply; post-session survey scores improve.",
    },
    {
      context: "A forum has 200 posts but no replies between learners.",
      move: "The facilitator assigns reply partners and models a first reply.",
      result: "Threads become conversations within two weeks.",
    },
  ],
  simulations: [
    {
      prompt: "You have 30 minutes of live time with learners. What do you prioritise?",
      options: [
        "Delivering all the content you planned to cover",
        "A short input followed by a structured live discussion or task",
        "Reading through slides while learners watch silently",
      ],
      feedback: [
        "Consequence: learners retain little and disengage; live time is wasted on one-way transmission.",
        "Consequence: learners practise, ask questions, and build understanding with you present.",
        "Consequence: learners multitask and forget most of what they saw.",
      ],
      followUps: [
        {
          prompt: "The live discussion goes off-topic. What do you do?",
          options: [
            "Let it run — it might be valuable",
            "Gently reframe: “That's interesting; how does it connect to today's outcome?”",
            "End the session early",
          ],
          feedback: [
            "Consequence: you lose the learning objective and waste live time.",
            "Consequence: you honour the learner's curiosity while steering back to purpose.",
            "Consequence: you abandon the learners who needed the session.",
          ],
        },
        null,
        null,
      ],
    },
  ],
  responseTasks: [
    { prompt: "Draft a three-sentence plan for a 20-minute live session: one sentence for input, one for interaction, one for next steps.", placeholder: "Sentence 1… Sentence 2… Sentence 3…" },
    { prompt: "Choose one topic you usually teach live. Rewrite it as a 3-minute screencast showing one task, followed by a practice task for learners.", placeholder: "Screencast topic: … Learner task: …" },
    { prompt: "Quote the exact sentence in one of your session plans that tells learners what to do before the live session.", placeholder: "Quote the sentence…" },
    { prompt: "Identify one learner group whose access might be limited by live-only sessions (e.g., different time zone, caregiving). Name one asynchronous alternative.", placeholder: "Learner group: … Alternative: …" },
    { prompt: "Reflect: what is one synchronous habit of yours that could become asynchronous without losing quality?", placeholder: "My habit is… I would change it to…" },
  ],
  deepDive: "Deep-dive practice: audit one week of your course. List every live session and every asynchronous task. Ask: which live sessions are primarily information delivery? Move that content asynchronous and use the reclaimed live time for dialogue. Source concepts adapted from OpenLearn, Take Your Teaching Online (The Open University), Week 3.",
  reflectionPrompt: "What is one live session you currently run that could become asynchronous without losing quality?",
  keyTakeaway: "A useful {title} practice: use live time for dialogue and application; use asynchronous time for content delivery and reflection.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall the difference between synchronous and asynchronous teaching before you flip each card.",
      items: [],
      pairs: [
        { term: "Synchronous", definition: "Everyone participates at the same time — live, immediate, scheduled." },
        { term: "Asynchronous", definition: "Learners participate at different times — flexible, reflective, recorded." },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea: use live time for ______ and asynchronous time for reflection.",
      items: [],
      blankedSentence: "Use live time for dialogue and asynchronous time for reflection.",
      answer: "dialogue",
      hint: "Live time is best when people can speak to each other in real time.",
      explanation: "Live time is best when people can speak to each other in real time.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put the steps for converting a live lecture into a blended session in order.",
      items: [
        "Identify the core content that can be recorded",
        "Record and release it with a short reflection task",
        "Use live time for discussion and application",
        "Collect questions from the asynchronous task to shape the live session",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each activity as synchronous or asynchronous.",
      items: [],
      buckets: ["Synchronous", "Asynchronous"],
      pairs: [
        { term: "Debating a controversial ethical case", definition: "Synchronous" },
        { term: "Reading a research paper at your own pace", definition: "Asynchronous" },
        { term: "Giving feedback on a draft essay", definition: "Asynchronous" },
        { term: "Role-playing a difficult conversation", definition: "Synchronous" },
        { term: "Watching a recorded demonstration", definition: "Asynchronous" },
        { term: "Brainstorming solutions in small groups", definition: "Synchronous" },
      ],
      explanation: "Use live time for interaction that benefits from immediacy; use asynchronous time for individual pacing.",
    },
    match: {
      kind: "match",
      prompt: "Match each tool to its best synchronous or asynchronous use.",
      items: [],
      pairs: [
        { term: "Video conference", definition: "Live discussion, body language, immediate Q&A" },
        { term: "Discussion forum", definition: "Reflective written conversation over time" },
        { term: "Recorded video", definition: "Content delivery learners can pause and rewatch" },
        { term: "Live chat", definition: "Quick questions and back-and-forth during a session" },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement: "Asynchronous teaching gives learners time to think and re-read.",
      items: [
        "Synchronous teaching is good for immediacy and rapport.",
        "It gives learners time to think, re-read, and respond in their own words.",
        "It also levels access for those in different time zones.",
      ],
      answer: "It gives learners time to think, re-read, and respond in their own words.",
      explanation: "This sentence directly states the thinking-time benefit of asynchronous teaching.",
    },
    spotError: {
      kind: "spotError",
      prompt: "One sentence misuses a teaching term. Tap the sentence containing the error.",
      items: [],
      sentences: [
        "Synchronous teaching happens when everyone is present at the same time.",
        "Asynchronous teaching means everyone must be online at the same time.",
        "Blended learning combines online and face-to-face elements.",
        "Flipped classrooms move content delivery before class and practice during class.",
      ],
      answer: "Asynchronous teaching means everyone must be online at the same time.",
      hint: "Asynchronous means the opposite of everyone being online at once.",
      explanation: "Asynchronous literally means not at the same time; requiring simultaneous attendance is synchronous.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt: "Compare live teaching with asynchronous teaching.",
      items: [],
      compareLeftTitle: "Live (synchronous)",
      compareRightTitle: "Flexible-time (asynchronous)",
      compareLeft: [
        "Everyone present at once",
        "Immediate feedback possible",
        "Fixed schedule",
      ],
      compareRight: [
        "Learners join when they can",
        "Time to think before replying",
        "Accessible across time zones",
      ],
      statement: "The best online courses blend both live and asynchronous elements.",
      statementTrue: true,
      explanation: "Blending lets you use each mode for what it does best.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about online teaching.",
      items: [],
      statement: "Multiple-choice questions can measure deep understanding as easily as essays.",
      statementTrue: false,
      explanation: "Multiple-choice questions are easy to score but limited in what they reveal about deep understanding.",
    },
    cloze: {
      kind: "cloze",
      prompt: "Complete the key idea: choose the term that belongs in the blank.",
      items: [],
      blankedSentence: "Live sessions work best when learners ______ rather than just watch.",
      options: ["participate", "sleep", "mute", "leave"],
      answer: "participate",
      explanation: "Live value comes from interaction, questions, and shared problem-solving — not passive watching.",
    },
  },
  quiz: [
    {
      prompt: "Synchronous online teaching is best used for:",
      options: [
        "Delivering long lectures without interaction",
        "Real-time dialogue, debate, and clarification",
        "Assigning reading for next week",
        "Recording content for later reuse",
      ],
      correctOption: 1,
      explanation: "Live time is valuable when learners and teacher interact in real time.",
      optionExplanations: [
        "Not quite — long lectures without interaction waste live time.",
        "Correct — live interaction is the unique strength of synchronous sessions.",
        "Not quite — reading can be done asynchronously.",
        "Not quite — recording is asynchronous production, not live teaching.",
      ],
      sourceLessonIndex: 0,
    },
    {
      prompt: "Asynchronous teaching is especially helpful for learners who:",
      options: [
        "Want to be told exactly what to think",
        "Need flexibility due to time zones, caregiving, or work",
        "Prefer never to interact with peers",
        "Want instant answers to every question",
      ],
      correctOption: 1,
      explanation: "Flexible-time access supports learners whose lives do not fit a fixed timetable.",
      optionExplanations: [
        "Not quite — asynchronous learning still requires active thinking.",
        "Correct — flexible-time access supports learners whose lives do not fit a fixed timetable.",
        "Not quite — peer interaction remains important online.",
        "Not quite — asynchronous means answers may not be instant.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "Blended learning combines:",
      options: [
        "Only online content",
        "Only face-to-face teaching",
        "Online and face-to-face elements",
        "Only recorded videos",
      ],
      correctOption: 2,
      explanation: "Blended learning intentionally combines online and live teaching.",
      optionExplanations: [
        "Not quite — that is fully online, not blended.",
        "Correct — blended means mixing modes.",
        "Not quite — that is fully face-to-face.",
        "Not quite — that is one format only.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "Which is the best use of a live session?",
      options: [
        "Reading slides aloud while learners watch silently",
        "A structured discussion where learners apply concepts",
        "Sending a long email during the session",
        "Watching a recorded video together without pausing",
      ],
      correctOption: 1,
      explanation: "Live sessions are valuable when learners do something together, not just watch.",
      optionExplanations: [
        "Not quite — passive watching wastes live time.",
        "Correct — structured application is what live time is for.",
        "Not quite — email is asynchronous and individual.",
        "Not quite — watching together without interaction adds no live value.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "True or false: Asynchronous teaching means learners are never expected to be online at the same time.",
      options: ["True", "False"],
      correctOption: 0,
      explanation: "Asynchronous means participation is not time-bound; learners engage when they can.",
      optionExplanations: [
        "Correct — asynchronous removes the requirement to be online simultaneously.",
        "Not quite — asynchronous removes the same-time requirement.",
      ],
      sourceLessonIndex: 6,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 4 — Technologies for Teaching Online                            */
/* ------------------------------------------------------------------ */

const MODULE_4: ModuleEnhancement = {
  headings: [
    "Pick the Tool, Reach the Goal",
    "Slide by Slide, Turn the Tide",
    "Record the Screen, Keep It Lean",
    "Phone and Light, Just Right",
    "Image Clear, Learning Near",
    "Poll and Quiz, No Disguise",
    "Author with Care, Teach with Flair",
    "Deep Dive In, Let It Begin",
    "Example Clear, Quench the Fear",
    "Key Takeaway True, For You",
    "Reflect and Grow, Let It Show",
  ],
  lessonTitles: [
    "Technologies for content creation",
    "Repurposing slide presentations",
    "Screencasting for teaching",
    "Low-tech video recording",
    "Image manipulation for learning",
    "Small interactive tools with big impact",
    "E-learning development tools",
  ],
  sections: [
    `Content creation technologies — slide presentations, screencasting, video, images, interactive tools, and authoring — exist to serve learning outcomes, not the other way around. This lesson, **{title}**, surveys the main tool categories and helps you match each tool to the job it does best.

Content creation technologies exist to serve learning outcomes, not the other way around. Survey the main tool categories — slides, screencasting, video, images, interactive tools, authoring — and match each to the job it does best. The outcome determines the tool, never the novelty.` ,    `Slide presentations dominate online teaching, yet most decks transfer poorly from the lecture hall to the screen. This lesson, **{title}**, shows how to transform bullet-point-heavy slides into focused visuals: one idea per slide, minimal text, relevant images, and a clear narrative arc.

Most slide decks transfer poorly from the lecture hall to the screen because there is no speaker to explain them. Transform bullet-point-heavy decks into focused visuals: one idea per slide, minimal text, relevant images, and a standalone narrative arc.` ,    `Screencasting records your screen and voice as you demonstrate a process, navigate software, or explain a diagram. This lesson, **{title}**, covers when screencasting is the right choice — software walkthroughs, chart reading, procedure demonstrations — and how to keep recordings under five minutes.

Screencasting works best for software walkthroughs, chart reading, and procedure demonstrations — not full lectures. Keep recordings under five minutes so learners can pause, rewatch, and stay engaged. Show one task, then let learners practise it.` ,    `You do not need expensive equipment to produce acceptable instructional video. This lesson, **{title}**, covers low-tech video recording with a phone camera, natural light, and a quiet room — landscape orientation, steady camera, clear speech.

You do not need expensive equipment to create acceptable instructional video. A phone camera, natural light, and a quiet room can be enough — shoot in landscape, keep the camera steady, and speak clearly. Good fundamentals matter more than gear cost.` ,    `Images support learning when they illustrate a concept, not when they decorate a page. This lesson, **{title}**, teaches you to choose images that add meaning, write alt text for accessibility, keep file sizes small, and ensure colour contrast is sufficient.

Images support learning when they illustrate a concept, not when they decorate a page. Choose images that add meaning, write descriptive alt text, keep file sizes small, and ensure sufficient colour contrast. Meaningful images with alt text support all learners.` ,    `Small interactive tools — polls, quizzes, drag-and-drop activities, flashcards — can have outsized impact when used sparingly. This lesson, **{title}**, shows how to break up content with one interaction per 5–10 minutes.

Small interactive tools — polls, quizzes, drag-and-drop, flashcards — can have outsized impact when used sparingly. Break up content with one interaction every 5–10 minutes to keep learners engaged without overwhelming them. Interaction sustains attention.` ,    `E-learning authoring tools combine content, interactivity, and assessment in one package, but they carry a steep learning curve. This lesson, **{title}**, helps you decide when an authoring tool is worth the investment.

Authoring tools combine content, interactivity, and assessment, but they carry a steep learning curve. Decide when an authoring tool is worth the investment — complex scenarios and tracked completion justify it; simple content does not.` ,  ],
  objectives: [
    "Select content creation tools based on learning outcomes rather than novelty.",
    "Create accessible, focused learning content using appropriate tools.",
    "Apply small interactive tools to check understanding and maintain engagement.",
  ],
  examples: [
    {
      context: "A teacher records a 20-minute lecture video with no interaction.",
      move: "She records three 5-minute videos, each followed by a one-question check.",
      result: "Learners complete more videos and score higher on the check questions.",
    },
    {
      context: "A slide deck has 50 text-heavy slides.",
      move: "She converts it to 10 image-led slides with one idea per slide and a voice-over.",
      result: "Learner engagement and retention improve.",
    },
  ],
  simulations: [
    {
      prompt: "You need to teach learners how to use a software tool. Which format is best?",
      options: [
        "A 20-minute recorded video with no interaction",
        "A 3-minute screencast showing one task, followed by a practice task for learners",
        "A slide deck with screenshots only",
      ],
      feedback: [
        "Consequence: learners can watch passively without practising.",
        "Consequence: learners see the task and then immediately practise it, building skill.",
        "Consequence: screenshots alone do not show the sequence of actions.",
      ],
      followUps: [
        {
          prompt: "Learners say the screencast moves too fast. What do you do?",
          options: [
            "Tell them to watch it again",
            "Break the screencast into shorter segments with clear labels",
            "Tell them to ask a colleague",
          ],
          feedback: [
            "Consequence: repetition without support does not help.",
            "Consequence: shorter segments allow learners to pause, practise, and return.",
            "Consequence: you shift the burden to peers instead of fixing the material.",
          ],
        },
        null,
        null,
      ],
    },
  ],
  responseTasks: [
    { prompt: "Draft a three-sentence plan for converting one existing slide deck into a learner-friendly online resource.", placeholder: "Sentence 1… Sentence 2… Sentence 3…" },
    { prompt: "Record a 2-minute screencast demonstrating one task. Describe what you will show and what learners will do immediately after watching.", placeholder: "Screencast topic: … Learner task: …" },
    { prompt: "Quote the exact sentence in one of your course materials that tells learners what to do after watching a video or reading a slide deck.", placeholder: "Quote the sentence…" },
    { prompt: "Identify one content item that is text-heavy and text-only. Describe one visual or interactive addition you could make.", placeholder: "Item: … Addition: …" },
    { prompt: "Reflect: what is one piece of content you could repurpose into a new format without creating it from scratch?", placeholder: "Content: … New format: …" },
  ],
  deepDive: "Deep-dive practice: audit one piece of content you use regularly. Ask: does it serve one clear outcome? Is it accessible (captions, alt text, readable contrast)? Could it be shorter? Redesign one asset using the principle of one idea per screen. Source concepts adapted from OpenLearn, Take Your Teaching Online (The Open University), Week 4.",
  reflectionPrompt: "What is one piece of content you could repurpose into a new format without creating it from scratch?",
  keyTakeaway: "A useful {title} practice: match the tool to the learning outcome, keep content short and focused, and add one interaction per 5–10 minutes.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall the content creation tool categories before you flip each card.",
      items: [],
      pairs: [
        { term: "Screencast", definition: "A recording of your screen and voice demonstrating a process." },
        { term: "Authoring tool", definition: "Software that combines content, interactivity, and assessment in one package." },
        { term: "Alt text", definition: "Text describing an image for screen readers and accessibility." },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea: choose technology for ______, not for novelty.",
      items: [],
      blankedSentence: "Choose technology for ______, not for novelty.",
      answer: "learning outcomes",
      hint: "The sentence is about purpose-driven tool selection.",
      explanation: "Technology should serve learning outcomes, not the other way around.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put the steps for creating a screencast in order.",
      items: [
        "Identify one task to demonstrate",
        "Record the screen and voice in one take",
        "Edit only to remove long pauses or mistakes",
        "Add a caption or transcript",
        "Publish with a clear practice task for learners",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each tool into its primary purpose.",
      items: [],
      buckets: ["Content creation", "Interaction", "Assessment", "Accessibility"],
      pairs: [
        { term: "Screencast software", definition: "Content creation" },
        { term: "Quiz tool", definition: "Assessment" },
        { term: "Captioning tool", definition: "Accessibility" },
        { term: "Polling tool", definition: "Interaction" },
        { term: "Slide authoring software", definition: "Content creation" },
        { term: "Discussion forum", definition: "Interaction" },
      ],
      explanation: "Knowing the category helps you choose the right tool for the task.",
    },
    match: {
      kind: "match",
      prompt: "Match each content type to the best tool type.",
      items: [],
      pairs: [
        { term: "Slide presentation", definition: "Authoring tool or presentation software" },
        { term: "Software demonstration", definition: "Screencast software" },
        { term: "Knowledge check", definition: "Quiz or polling tool" },
        { term: "Image with description", definition: "Image editor plus alt text" },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement: "Choose technology for learning outcomes, not for novelty.",
      items: [
        "Choose technology for learning outcomes, not for novelty.",
        "Ask: what will learners do with this tool? How will it help them achieve the outcome?",
        "If you cannot answer, do not use it.",
      ],
      answer: "Choose technology for learning outcomes, not for novelty.",
      explanation: "This sentence is the direct statement of the principle.",
    },
    spotError: {
      kind: "spotError",
      prompt: "One sentence misuses an educational technology term. Tap the sentence containing the error.",
      items: [],
      sentences: [
        "A screencast records your screen and voice as you demonstrate something.",
        "An authoring tool combines content, interactivity, and assessment in one package.",
        "Alt text is only needed for decorative images.",
        "A discussion forum enables learner interaction over time.",
      ],
      answer: "Alt text is only needed for decorative images.",
      hint: "Alt text is needed for informative images, not decorative ones.",
      explanation: "Alt text describes informative images for screen readers; decorative images can have null alt text.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt: "Compare content creation tools with collaboration tools.",
      items: [],
      compareLeftTitle: "Content creation tools",
      compareRightTitle: "Collaboration tools",
      compareLeft: [
        "Produce content (video, slides, audio)",
        "One-way or structured output",
        "Teacher-controlled",
      ],
      compareRight: [
        "Enable interaction between learners",
        "Two-way or many-way exchange",
        "Learner-driven",
      ],
      statement: "Both content creation and collaboration tools have a place in online teaching.",
      statementTrue: true,
      explanation: "Content delivers information; collaboration builds understanding through interaction.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about educational technology.",
      items: [],
      statement: "The more features a tool has, the better it is for online teaching.",
      statementTrue: false,
      explanation: "Feature-rich tools are often harder to learn and use; simplicity usually serves learning better.",
    },
    cloze: {
      kind: "cloze",
      prompt: "Complete the key idea: choose the term that belongs in the blank.",
      items: [],
      blankedSentence: "Choose technology for ______, not for novelty.",
      options: ["learning outcomes", "entertainment", "features", "cost"],
      answer: "learning outcomes",
      explanation: "Technology should be selected based on what it helps learners achieve, not on how impressive it looks.",
    },
  },
  quiz: [
    {
      prompt: "What should guide your choice of content creation tool?",
      options: [
        "The tool with the most features and newest interface",
        "The learning outcome you want learners to achieve",
        "The tool all your colleagues are using",
        "The most expensive tool available",
      ],
      correctOption: 1,
      explanation: "Tool choice should be driven by the learning outcome, not features, popularity, or price.",
      optionExplanations: [
        "Not quite — more features do not mean better learning fit.",
        "Correct — the outcome determines which tool serves the task.",
        "Not quite — what works for others may not suit your context.",
        "Not quite — cost is not a pedagogical criterion.",
      ],
      sourceLessonIndex: 0,
    },
    {
      prompt: "Why do bullet-point-heavy slides often fail in online teaching?",
      options: [
        "They use too many colours.",
        "They rely on a live presenter to explain unclear points.",
        "They are too short for online learners.",
        "They contain images that distract learners.",
      ],
      correctOption: 1,
      explanation: "Slides designed for a live speaker lack the standalone clarity online learners need.",
      optionExplanations: [
        "Not quite — colours support clarity when used well.",
        "Correct — online learners cannot ask the presenter to explain a bullet point.",
        "Not quite — length is not the core issue.",
        "Not quite — relevant images help rather than distract.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "When is screencasting the best choice for online teaching?",
      options: [
        "For recording a 60-minute lecture with no breaks",
        "For demonstrating a software process or navigating a system",
        "For replacing all text-based content",
        "For live discussion with learners",
      ],
      correctOption: 1,
      explanation: "Screencasting works best for showing software walkthroughs, procedures, and diagram explanations.",
      optionExplanations: [
        "Not quite — long lectures should be chunked, not recorded whole.",
        "Correct — screencasts are ideal for process demonstrations.",
        "Not quite — text content often works better as text.",
        "Not quite — screencasts are one-way recordings, not discussions.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "What is the key principle for recording low-tech instructional video?",
      options: [
        "Use expensive professional lighting and cameras",
        "Record in landscape with a steady camera and clear audio",
        "Record everything in one take without editing",
        "Use only natural light with no audio",
      ],
      correctOption: 1,
      explanation: "Acceptable instructional video needs landscape orientation, steady camera, and clear audio — not expensive gear.",
      optionExplanations: [
        "Not quite — good results are possible with modest equipment.",
        "Correct — these fundamentals matter more than gear cost.",
        "Not quite — editing removes mistakes and long pauses.",
        "Not quite — clear audio is essential for learning.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "When choosing images for online learning content, what matters most?",
      options: [
        "Using as many decorative stock photos as possible",
        "Selecting images that illustrate a concept and adding alt text",
        "Using only images with bright colours",
        "Using images instead of all text",
      ],
      correctOption: 1,
      explanation: "Images should add meaning and include descriptive alt text for accessibility.",
      optionExplanations: [
        "Not quite — decorative images add clutter, not meaning.",
        "Correct — meaningful images with alt text support all learners.",
        "Not quite — colour alone does not make an image useful.",
        "Not quite — images complement text, they do not replace it.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt: "How often should you add an interactive element in online content?",
      options: [
        "Once at the end of the entire course",
        "About once every 5–10 minutes of content",
        "Only when learners request interaction",
        "Never — interaction distracts from content",
      ],
      correctOption: 1,
      explanation: "One interaction per 5–10 minutes keeps learners engaged without overwhelming them.",
      optionExplanations: [
        "Not quite — waiting until the end misses engagement opportunities.",
        "Correct — regular micro-interactions sustain attention.",
        "Not quite — interaction should be planned, not reactive.",
        "Not quite — well-designed interaction supports learning.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "When is an e-learning authoring tool worth the investment?",
      options: [
        "For every piece of content, no matter how simple",
        "When you need branching scenarios, tracked completion, or sophisticated interactivity",
        "Only when it is the newest tool on the market",
        "Never — simpler tools are always better",
      ],
      correctOption: 1,
      explanation: "Authoring tools justify their cost and learning curve when you need complex interactivity or tracking.",
      optionExplanations: [
        "Not quite — simple content does not need an authoring tool.",
        "Correct — complex scenarios and tracking make authoring tools worthwhile.",
        "Not quite — newness does not equal suitability.",
        "Not quite — simpler tools are better for simple needs, not all needs.",
      ],
      sourceLessonIndex: 6,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 5 — Content Repurposing and Adaptation                          */
/* ------------------------------------------------------------------ */

const MODULE_5: ModuleEnhancement = {
  headings: [
    "Match the Tool, Teach the Rule",
    "One Idea Per, Make It Clear",
    "Demo the Task, No Mask",
    "Landscape View, Something New",
    "Alt Text True, View for You",
    "Interaction Brief, Bring Relief",
    "Branch with Care, Go Anywhere",
    "Deep Dive Near, Lessons Clear",
    "Worked Example Bright, Learning Light",
    "Key Insight, Just Right",
    "Look Within, Let It Begin",
  ],
  lessonTitles: [
    "Repurposing content for online delivery",
    "Adapting slide decks for online",
    "Chunking lectures into micro-lectures",
    "Converting handouts to digital",
    "Moving discussions online",
    "Redesigning assessment for online",
    "Evaluating repurposed content",
  ],
  sections: [
    `Repurposing means taking content that already exists and reshaping it for online delivery, not starting from scratch. This lesson, **{title}**, shows how to audit your existing materials — slide decks, handouts, recordings — and decide what translates directly, what needs redesigning, and what should be replaced.

Repurposing means taking content that already exists and reshaping it for online delivery — not starting from scratch. Audit your existing materials — slide decks, handouts, recordings — and decide what translates directly, what needs redesigning, and what should be replaced.` ,    `A slide deck that works in a live presentation often fails online because there is no speaker to explain it. This lesson, **{title}**, shows how to transform bullet-point-heavy decks into focused online visuals: one idea per slide, minimal text, relevant images, and a narrative arc that stands on its own.

Slide decks that work in a live presentation often fail online because there is no speaker to explain them. Transform bullet-point-heavy decks into focused online visuals: one idea per slide, minimal text, relevant images, and a standalone narrative arc.` ,    `A 50-minute lecture does not become online content simply by recording it. This lesson, **{title}**, covers chunking long presentations into micro-lectures of 5–10 minutes, each followed by a short reflection or activity so learners process rather than passively watch.

A 50-minute lecture does not become online content simply by recording it. Chunk long presentations into micro-lectures of 5–10 minutes, each followed by a short reflection or activity so learners process rather than passively watch.` ,    `Print handouts and worksheets need more than a PDF upload to work online. This lesson, **{title}**, shows how to convert paper-based materials into accessible web pages, fillable forms, and structured documents with clear headings, alt text, and mobile-friendly layouts.

Print handouts and worksheets need more than a PDF upload to work online. Convert paper-based materials into accessible web pages, fillable forms, and structured documents with clear headings, alt text, and mobile-friendly layouts.` ,    `In-person discussions and group activities do not translate directly to a video call. This lesson, **{title}**, covers redesigning face-to-face activities for online delivery — discussion forums, breakout rooms, shared documents, and peer review.

In-person discussions and group activities do not translate directly to a video call. Redesign face-to-face activities for online delivery using discussion forums, breakout rooms, shared documents, and peer review.` ,    `Face-to-face assessments — essays, exams, presentations — need rethinking for online contexts. This lesson, **{title}**, shows how to redesign assessment for the digital environment: reflective tasks, staged drafts, authentic projects, and proctored alternatives.

Scenarios can assess judgement, not just recall. Use scenario-based assessment to evaluate whether learners can apply knowledge in context — diagnosing problems, handling difficult conversations, or prioritising tasks.` ,    `Repurposed content must earn its place. This lesson, **{title}**, teaches you to evaluate whether adapted materials still meet the learning outcome, engage learners, and work technically — then iterate based on learner feedback.

Repurposed content must earn its place — evaluate whether adapted materials still meet the learning outcome, engage learners, and work technically. Iterate based on learner feedback to keep content relevant and effective.` ,  ],
  objectives: [
    "Audit existing teaching materials and decide what translates directly to online, what needs redesigning, and what should be replaced.",
    "Adapt slide decks, lectures, handouts, discussions, and assessments for online delivery without losing their learning value.",
    "Evaluate repurposed content to ensure it meets learning outcomes, engages learners, and works technically.",
  ],
  examples: [
    {
      context: "A teacher converts a 50-minute face-to-face lecture into online content by simply recording it.",
      move: "She chunks it into three 10-minute micro-lectures, each followed by a short reflection activity.",
      result: "Learners stay engaged and process the content rather than passively watching.",
    },
    {
      context: "A print handout is uploaded as a PDF with no accessibility considerations.",
      move: "She converts it into an accessible web page with clear headings, alt text on images, and a mobile-friendly layout.",
      result: "Learners on phones and screen readers can access the content equally.",
    },
  ],
  simulations: [
    {
      prompt: "A face-to-face group discussion activity needs to move online. What do you do?",
      options: [
        "Schedule a live video call at the same time as the original class.",
        "Set up an asynchronous discussion forum with clear prompts and a response deadline.",
        "Cancel the activity and replace it with a reading.",
      ],
      feedback: [
        "Consequence: learners in different time zones or with caregiving responsibilities cannot attend.",
        "Consequence: learners can participate when they can, reflect before responding, and the conversation is archived for later reference.",
        "Consequence: learners lose a valuable opportunity to learn from each other.",
      ],
      followUps: [
        {
          prompt: "Learners say the forum feels quiet and no one is responding.",
          options: [
            "Assign reply partners and model a first reply yourself.",
            "Leave it — learners will engage when they are ready.",
            "Convert it to a live session instead.",
          ],
          feedback: [
            "Consequence: structured pairing and modeling give learners confidence and show what a good reply looks like.",
            "Consequence: without structure, the forum stays quiet and learners feel isolated.",
            "Consequence: you lose the asynchronous flexibility that some learners need.",
          ],
        },
        null,
        null,
      ],
    },
  ],
  responseTasks: [
    { prompt: "Audit one piece of your existing teaching content. What is it, and does it translate directly to online, need redesigning, or need replacing?", placeholder: "Content: … Decision: …" },
    { prompt: "Draft one micro-lecture topic from a longer lecture. What is the 5–10 minute segment, and what reflection activity follows it?", placeholder: "Topic: … Activity: …" },
    { prompt: "Quote one sentence from a print handout that needs to become accessible web content. How will you rewrite it?", placeholder: "Original: … Rewritten: …" },
    { prompt: "Plan one online discussion forum: what is the prompt, who must respond, and by when?", placeholder: "Prompt: … Who responds: … Deadline: …" },
    { prompt: "Reflect: what is one assessment you currently run face-to-face that needs rethinking for online?", placeholder: "Assessment: … New approach: …" },
  ],
  deepDive: "Deep-dive practice: take one piece of content you currently use face-to-face. Map it to an online equivalent, then pilot it with one learner and gather feedback on whether it still meets the learning outcome. Source concepts adapted from OpenLearn, Take Your Teaching Online (The Open University), Week 5.",
  reflectionPrompt: "What is one piece of content you could repurpose into a new format without creating it from scratch?",
  keyTakeaway: "A useful {title} practice: repurposing is not copying — it means reshaping content so it works in the online environment while keeping the learning outcome intact.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall the principles of content repurposing before you flip each card.",
      items: [],
      pairs: [
        { term: "Repurposing", definition: "Reshaping existing content for online delivery, not starting from scratch." },
        { term: "Micro-lecture", definition: "A short 5–10 minute video segment focused on one concept." },
        { term: "Accessible web content", definition: "Content with clear headings, alt text, and mobile-friendly layout." },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea: repurposing means ______.",
      items: [],
      blankedSentence: "Repurposing means reshaping existing content for online delivery, not starting from scratch.",
      answer: "reshaping existing content for online delivery",
      hint: "The answer appears in the first section heading.",
      explanation: "Repurposing adapts what already exists rather than creating new content from zero.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put the steps for converting a face-to-face lecture to online in order.",
      items: [
        "Chunk the lecture into 5–10 minute segments",
        "Add a reflection or activity after each segment",
        "Record or write each segment",
        "Publish with clear instructions and deadlines",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each content type as translate directly, needs redesigning, or replace.",
      items: [],
      buckets: ["Translate directly", "Needs redesigning", "Replace"],
      pairs: [
        { term: "A well-structured reading with clear headings", definition: "Translate directly" },
        { term: "A 60-minute lecture recording", definition: "Needs redesigning" },
        { term: "An in-person role-play with no online equivalent", definition: "Replace" },
        { term: "A handout with images and text", definition: "Translate directly" },
        { term: "A whiteboard brainstorm with no documentation", definition: "Replace" },
        { term: "A slide deck with bullet points", definition: "Needs redesigning" },
      ],
      explanation: "Not all content survives the move online unchanged — some needs adaptation, some needs replacing.",
    },
    match: {
      kind: "match",
      prompt: "Match each face-to-face activity to its online equivalent.",
      items: [],
      pairs: [
        { term: "Face-to-face discussion", definition: "Online discussion forum" },
        { term: "Whiteboard brainstorm", definition: "Shared digital document" },
        { term: "In-person presentation", definition: "Recorded micro-lecture" },
        { term: "Paper handout", definition: "Accessible web page or PDF with alt text" },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement: "Repurposed content must earn its place.",
      items: [
        "Repurposed content must earn its place.",
        "Not all content survives the move online unchanged.",
        "A 50-minute lecture does not become online content simply by recording it.",
      ],
      answer: "Repurposed content must earn its place.",
      explanation: "This sentence directly states that adapted content must justify its inclusion.",
    },
    spotError: {
      kind: "spotError",
      prompt: "One sentence misuses a repurposing term. Tap the sentence containing the error.",
      items: [],
      sentences: [
        "Repurposing means reshaping existing content for online delivery.",
        "Uploading a PDF is the same as making content accessible online.",
        "Micro-lectures work best when they are 5–10 minutes long.",
        "Not all content translates directly from face-to-face to online.",
      ],
      answer: "Uploading a PDF is the same as making content accessible online.",
      hint: "Accessibility requires more than file format — it needs headings, alt text, and mobile-friendly layout.",
      explanation: "Simply uploading a PDF does not make it accessible — proper structure and markup are required.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt: "Compare face-to-face content with repurposed online content.",
      items: [],
      compareLeftTitle: "Face-to-face content",
      compareRightTitle: "Repurposed online content",
      compareLeft: [
        "Physical presence in a shared room",
        "Real-time interaction",
        "Fixed time and place",
      ],
      compareRight: [
        "Designed digital environment learners navigate alone",
        "Written and asynchronous signals of understanding",
        "Flexible timing with clear deadlines",
      ],
      statement: "Repurposing means more than uploading — it means redesigning for the online environment.",
      statementTrue: true,
      explanation: "Content that works in a room often fails online without deliberate adaptation.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about repurposing content.",
      items: [],
      statement: "A 50-minute lecture becomes effective online content simply by recording it.",
      statementTrue: false,
      explanation: "Long lectures need chunking into micro-lectures with reflection activities to work online.",
    },
    cloze: {
      kind: "cloze",
      prompt: "Complete the key idea: choose the term that belongs in the blank.",
      items: [],
      blankedSentence: "Repurposing means ______ existing content for online delivery, not starting from scratch.",
      options: ["reshaping", "deleting", "duplicating", "ignoring"],
      answer: "reshaping",
      explanation: "Repurposing adapts what exists rather than creating from zero or throwing it away.",
    },
  },
  quiz: [
    {
      prompt: "What is content repurposing?",
      options: [
        "Creating all new content from scratch for online delivery.",
        "Reshaping existing content so it works in the online environment.",
        "Uploading all face-to-face materials as-is to the LMS.",
        "Deleting face-to-face content and starting over.",
      ],
      correctOption: 1,
      explanation: "Repurposing adapts what already exists rather than creating from zero or uploading unchanged.",
      optionExplanations: [
        "Not quite — repurposing builds on existing content, not creates everything new.",
        "Correct — repurposing adapts existing materials for the online environment.",
        "Not quite — uploading unchanged materials often fails online.",
        "Not quite — repurposing preserves and adapts, it does not discard.",
      ],
      sourceLessonIndex: 0,
    },
    {
      prompt: "Why does a slide deck that works face-to-face often fail online?",
      options: [
        "It has too many images.",
        "It relies on a presenter to explain bullet points that are unclear on their own.",
        "It is too short for online learners.",
        "It uses fonts that are too large.",
      ],
      correctOption: 1,
      explanation: "Slide decks designed for a live presenter often lack the standalone clarity online learners need.",
      optionExplanations: [
        "Not quite — images help, they do not hurt.",
        "Correct — slides made for a speaker need redesigning for self-paced online learners.",
        "Not quite — length is not the core issue.",
        "Not quite — font size is not the core issue.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "Plagiarism detection tools should be used:",
      options: [
        "As the only method of ensuring academic integrity",
        "As a teaching opportunity alongside citation instruction",
        "To catch as many students as possible",
        "Never, because they are unreliable",
      ],
      correctOption: 1,
      explanation: "Detection tools work best when combined with teaching citation and paraphrase skills.",
      optionExplanations: [
        "Not quite — detection alone does not teach integrity.",
        "Correct — detection works best when combined with teaching citation and paraphrase skills.",
        "Not quite — the goal is learning, not catching students.",
        "Not quite — tools have a legitimate place when used appropriately.",
      ],
      sourceLessonIndex: 6,
    },
    {
      prompt: "True or false: The best educational technology is always the newest and most feature-rich.",
      options: ["True", "False"],
      correctOption: 1,
      explanation: "Simple, familiar tools often serve learning better than complex new ones.",
      optionExplanations: [
        "Correct — simplicity and familiarity often beat feature count.",
        "Not quite — complexity can create barriers to learning.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt: "Which question should you ask before choosing an educational technology?",
      options: [
        "How many features does it have?",
        "What will learners do with this tool, and how will it help them achieve the outcome?",
        "Is it free?",
        "Is it the newest version?",
      ],
      correctOption: 1,
      explanation: "Technology choice should be driven by learner activity and outcome, not features or cost.",
      optionExplanations: [
        "Not quite — features do not guarantee learning value.",
        "Correct — this question connects tool use to learning outcomes.",
        "Not quite — cost is a practical consideration but not the primary pedagogical choice.",
        "Not quite — newness does not equal suitability.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt: "True or false: Plagiarism detection tools can replace teaching citation and paraphrase skills.",
      options: ["True", "False"],
      correctOption: 1,
      explanation: "Detection finds problems; teaching prevents them.",
      optionExplanations: [
        "Correct — detection identifies issues but does not teach integrity.",
        "Not quite — teaching citation and paraphrase is essential alongside detection.",
      ],
      sourceLessonIndex: 6,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 6 — Video and Image Production                                */
/* ------------------------------------------------------------------ */

const MODULE_6: ModuleEnhancement = {
  headings: [
    "Tool for Task, Not the Ask",
    "Visual Lead, Plant the Seed",
    "Short and Sweet, Can't Be Beat",
    "Steady Hand, Understand",
    "Contrast Bright, Learning Light",
    "One in Ten, Do It Again",
    "Steep the Curve, Learn to Serve",
    "Deep Dive Right, Take Flight",
    "Demo in View, Something New",
    "Takeaway Bright, Just Right",
    "Step Back, Get on Track",
  ],
  lessonTitles: [
    "Recording instructional video",
    "Scripting video for the ear",
    "Editing instructional video",
    "Choosing and preparing images",
    "Compressing media files",
    "Hosting video content",
    "Accessibility of media",
  ],
  sections: [
    `You do not need expensive equipment to create acceptable instructional video — a phone camera, natural light, and a quiet room can be enough. This lesson, **{title}**, covers recording fundamentals: landscape orientation, steady camera, clear audio, and speaking directly to the lens.

You do not need expensive equipment to create acceptable instructional video. A phone camera, natural light, and a quiet room can be enough — record in landscape, keep the camera steady, and speak clearly. Good fundamentals matter more than gear cost.` ,    `Video works best when it is scripted for the ear, not written for the eye. This lesson, **{title}**, shows how to write conversational scripts, use signposting ("first," "next," "in summary"), and keep segments short so learners can pause and rewatch without losing the thread.

Video works best when scripted for the ear, not written for the eye. Write conversational scripts, use signposting like “first,” “next,” “in summary,” and keep segments short so learners can pause and rewatch without losing the thread.` ,    `Recording is only half the job. This lesson, **{title}**, covers editing essentials — cutting long pauses, removing mistakes, adding captions, and keeping file sizes small — so your video loads quickly on slow connections and works on mobile devices.

Recording is only half the job — editing is the other half. Cut long pauses, remove mistakes, add captions, and keep file sizes small so your video loads quickly on slow connections and works on mobile devices.` ,    `Images teach when they illustrate a concept, not when they fill space. This lesson, **{title}**, shows how to choose images that add meaning, avoid decorative stock photos, write descriptive alt text, and ensure colour contrast meets accessibility standards.

Images teach when they illustrate a concept, not when they fill space. Choose images that add meaning, avoid decorative stock photos, write descriptive alt text, and ensure colour contrast meets accessibility standards.` ,    `Large media files frustrate learners on slow connections. This lesson, **{title}**, covers compression techniques for video and image files, choosing the right format (MP4, WebP, JPEG), and balancing quality with load time.

Large media files frustrate learners on slow connections. Use compression techniques for video and image files, choose the right format (MP4, WebP, JPEG), and balance quality with load time so every learner can access your content.` ,    `Where you host your video matters. This lesson, **{title}**, compares options — LMS video, YouTube unlisted, Vimeo, or institutional streaming — and shows how to add captions, transcripts, and playback controls.

Where you host your video matters — compare LMS video, YouTube unlisted, Vimeo, or institutional streaming. Add captions, transcripts, and playback controls so your content is accessible and usable for all learners.` ,    `Video and images are only as good as their accessibility. This lesson, **{title}**, covers captions, transcripts, audio description, alt text, and testing your media with a screen reader so learners with visual or hearing impairments are not excluded.

Video and images are only as good as their accessibility. Provide captions, transcripts, audio description, alt text, and test your media with a screen reader so learners with visual or hearing impairments are not excluded.` ,  ],
  objectives: [
    "Record clear, focused instructional video using accessible techniques.",
    "Prepare images that illustrate concepts and meet accessibility standards.",
    "Compress and host media so it loads quickly for all learners.",
  ],
  examples: [
    {
      context: "A teacher records a 20-minute lecture video with no interaction.",
      move: "She records three 5-minute videos, each followed by a one-question check.",
      result: "Learners complete more videos and score higher on the check questions.",
    },
    {
      context: "A course page has large unoptimised images and video.",
      move: "She compresses the media, adds alt text and captions, and publishes with playback controls.",
      result: "Learners on mobile and slow connections can access the content.",
    },
  ],
  simulations: [
    {
      prompt: "You need to produce a short instructional video for a mobile-first audience. What do you prioritise?",
      options: [
        "Recording in 4K with professional lighting",
        "Shooting in landscape, keeping it under five minutes, and adding captions",
        "Using only stock footage with no narration",
        "Recording a live session and uploading the raw file",
      ],
      feedback: [
        "Convention: high resolution does not help learners on small screens or slow connections.",
        "Convention: landscape framing, short length, and captions make video accessible and mobile-friendly.",
        "Convention: stock footage without narration does not teach a specific concept.",
        "Convention: raw live recordings are often too long and lack focus.",
      ],
      followUps: [
        {
          prompt: "Learners say the video buffers on their phones. What do you do?",
          options: [
            "Tell them to find a faster connection",
            "Compress the video and offer a lower-resolution alternative",
            "Delete the video and use text instead",
            "Ask learners to download it overnight",
          ],
          feedback: [
            "Convention: you shift the problem to learners instead of fixing the media.",
            "Convention: compression and alternatives make content usable on slow connections.",
            "Convention: removing media removes a valuable learning format.",
            "Convention: overnight downloads are impractical for just-in-time learning.",
          ],
        },
        null,
        null,
      ],
    },
  ],
  responseTasks: [
    { prompt: "Draft a 5-minute micro-lecture topic and write one signposted sentence for each section.", placeholder: "Topic: … Section 1: … Section 2: … Section 3: …" },
    { prompt: "Select one image from your course and write descriptive alt text for it.", placeholder: "Image: … Alt text: …" },
    { prompt: "Identify one video in your course that is over 10 minutes. Where would you split it?", placeholder: "Video: … Split points: …" },
    { prompt: "Plan captions or a transcript for one video. What tools will you use?", placeholder: "Video: … Caption tool: …" },
    { prompt: "Reflect: what is one media file you could compress without losing quality?", placeholder: "File: … Compression approach: …" },
  ],
  deepDive: "Deep-dive practice: produce one 2–3 minute instructional video. Script it for the ear, record in landscape, edit out pauses, add captions, compress for web, and test playback on a mobile device. Source concepts adapted from OpenLearn, Take Your Teaching Online (The Open University), Week 4.",
  reflectionPrompt: "What is one media production habit you will change to make your content more accessible?",
  keyTakeaway: "A useful {title} practice: keep video short and scripted for the ear, choose images that illustrate not decorate, and compress media so every learner can access it.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall video and image production essentials before you flip each card.",
      items: [],
      pairs: [
        { term: "Micro-lecture", definition: "A short 5–10 minute video segment focused on one concept." },
        { term: "Alt text", definition: "Text describing an image for screen readers and accessibility." },
        { term: "Compression", definition: "Reducing media file size while keeping acceptable quality." },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea: keep instructional video segments under ______.",
      items: [],
      blankedSentence: "Keep instructional video segments under five minutes each.",
      answer: "five minutes",
      hint: "The answer appears in the editing section.",
      explanation: "Short segments help learners stay engaged and rewatch easily.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put the steps for producing a short instructional video in order.",
      items: [
        "Write a conversational script for the ear",
        "Record video and audio in landscape orientation",
        "Edit out long pauses and mistakes",
        "Add captions and a transcript",
        "Compress the file for fast loading",
        "Publish with playback controls",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each task into video production or image production.",
      items: [],
      buckets: ["Video production", "Image production"],
      pairs: [
        { term: "Scripting for the ear", definition: "Video production" },
        { term: "Writing alt text", definition: "Image production" },
        { term: "Cutting long pauses", definition: "Video production" },
        { term: "Choosing meaningful images", definition: "Image production" },
        { term: "Adding captions", definition: "Video production" },
        { term: "Checking colour contrast", definition: "Image production" },
      ],
      explanation: "Video and image production share accessibility goals but use different techniques.",
    },
    match: {
      kind: "match",
      prompt: "Match each media task to the right approach.",
      items: [],
      pairs: [
        { term: "Explaining a software process", definition: "Screencast" },
        { term: "Illustrating a concept", definition: "Meaningful image" },
        { term: "Making video load on slow connections", definition: "Compression" },
        { term: "Helping screen reader users", definition: "Alt text and captions" },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement: "Keep instructional video segments under five minutes each.",
      items: [
        "Keep instructional video segments under five minutes each.",
        "Short segments help learners pause and rewatch without losing the thread.",
        "Long videos frustrate learners on slow connections.",
      ],
      answer: "Keep instructional video segments under five minutes each.",
      explanation: "This sentence directly states the short-segment principle.",
    },
    spotError: {
      kind: "spotError",
      prompt: "One sentence misuses a media production term. Tap the sentence containing the error.",
      items: [],
      sentences: [
        "Alt text describes an image for screen reader users.",
        "Decorative images need the most detailed alt text.",
        "Captions help learners with hearing impairments access video.",
        "Compression reduces file size for faster loading.",
      ],
      answer: "Decorative images need the most detailed alt text.",
      hint: "Decorative images can have null alt text; informative images need descriptive alt text.",
      explanation: "Alt text should describe informative images; decorative images do not need detailed descriptions.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt: "Compare video production with image production.",
      items: [],
      compareLeftTitle: "Video production",
      compareRightTitle: "Image production",
      compareLeft: [
        "Time-based media with motion and audio",
        "Scripting, recording, editing, captions",
        "File size and hosting matter greatly",
      ],
      compareRight: [
        "Static visuals that illustrate concepts",
        "Selection, alt text, contrast, compression",
        "Meaning and accessibility matter most",
      ],
      statement: "Both video and image production serve learning when they illustrate rather than decorate.",
      statementTrue: true,
      explanation: "Whether moving or still, media should add meaning to the learning experience.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about media production.",
      items: [],
      statement: "A 60-minute lecture recording makes effective online video content.",
      statementTrue: false,
      explanation: "Long lectures should be chunked into 5–10 minute micro-lectures with reflection activities.",
    },
    cloze: {
      kind: "cloze",
      prompt: "Complete the key idea: choose the term that belongs in the blank.",
      items: [],
      blankedSentence: "______ describes an image for screen readers and accessibility.",
      options: ["Alt text", "Caption", "Transcript", "Compression"],
      answer: "Alt text",
      explanation: "Alt text provides a text alternative for informative images.",
    },
  },
  quiz: [
    {
      prompt: "What is the ideal length for an instructional video segment?",
      options: [
        "60 minutes with no breaks",
        "5–10 minutes focused on one concept",
        "As long as the content requires",
        "Only as long as the learner can stay awake",
      ],
      correctOption: 1,
      explanation: "Micro-lectures of 5–10 minutes help learners stay engaged and rewatch easily.",
      optionExplanations: [
        "Not quite — that is a full lecture, not a micro-lecture.",
        "Correct — short, focused segments work best online.",
        "Not quite — length should serve attention spans, not content volume.",
        "Not quite — learner attention is the constraint, not wakefulness.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "Why script video for the ear rather than the eye?",
      options: [
        "Written scripts look more professional on camera",
        "Conversational scripts are easier to follow when listened to",
        "Ear scripts take less time to write",
        "Eye scripts are only for reading, not speaking",
      ],
      correctOption: 1,
      explanation: "Conversational, signposted scripts help learners follow along when listening.",
      optionExplanations: [
        "Not quite — professionalism comes from clarity, not written style.",
        "Correct — ear-focused scripts use signposting and short sentences.",
        "Not quite — writing time is not the primary concern.",
        "Not quite — scripts are meant to be spoken, not read silently.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "What should you do after recording a video before publishing?",
      options: [
        "Publish immediately with no changes",
        "Edit out long pauses, add captions, and compress the file",
        "Delete the first take and start over",
        "Add background music to every section",
      ],
      correctOption: 1,
      explanation: "Editing, captions, and compression make video usable and accessible.",
      optionExplanations: [
        "Not quite — raw recordings usually need editing.",
        "Correct — these steps improve quality and accessibility.",
        "Not quite — the first take can be usable after editing.",
        "Not quite — music can distract from the content.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "When choosing images for learning content, what matters most?",
      options: [
        "Using only bright, colourful stock photos",
        "Selecting images that illustrate a concept with descriptive alt text",
        "Replacing all text with images",
        "Using the largest images available for quality",
      ],
      correctOption: 1,
      explanation: "Images should add meaning and include alt text for accessibility.",
      optionExplanations: [
        "Not quite — decorative images add clutter, not meaning.",
        "Correct — meaningful images with alt text support all learners.",
        "Not quite — images complement text, they do not replace it.",
        "Not quite — large files slow down loading.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "Why compress media files for online delivery?",
      options: [
        "To make files look more professional",
        "To reduce load time on slow connections and mobile devices",
        "To remove all metadata from files",
        "To convert files to a single format",
      ],
      correctOption: 1,
      explanation: "Compression balances quality with load time for learners on slower connections.",
      optionExplanations: [
        "Not quite — compression affects file size, not appearance directly.",
        "Correct — smaller files load faster on mobile and slow connections.",
        "Not quite — metadata removal is not the purpose of compression.",
        "Not quite — format choice matters, but compression is about size.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt: "What is the main consideration when hosting instructional video?",
      options: [
        "Using the most expensive platform available",
        "Providing captions, transcripts, and playback controls",
        "Hosting only on the institution's own servers",
        "Never using third-party video platforms",
      ],
      correctOption: 1,
      explanation: "Captions, transcripts, and playback controls make video accessible and usable.",
      optionExplanations: [
        "Not quite — cost does not determine accessibility.",
        "Correct — these features support all learners, including those with impairments.",
        "Not quite — institutional hosting is one option among several.",
        "Not quite — third-party platforms can be appropriate with proper settings.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "What makes media accessible for learners with visual or hearing impairments?",
      options: [
        "Using high-resolution images only",
        "Providing alt text, captions, transcripts, and screen reader testing",
        "Making all content text-only",
        "Giving learners extra time to view media",
      ],
      correctOption: 1,
      explanation: "Alt text, captions, transcripts, and screen reader testing remove barriers.",
      optionExplanations: [
        "Not quite — resolution does not address accessibility barriers.",
        "Correct — these practices make media usable for learners with impairments.",
        "Not quite — text-only content loses the benefit of media.",
        "Not quite — extra time does not fix inaccessible media.",
      ],
      sourceLessonIndex: 6,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 7 — Online Assessment Design                                  */
/* ------------------------------------------------------------------ */

const MODULE_7: ModuleEnhancement = {
  headings: [
    "Align the Goal, Reach the Soul",
    "Check and Grow, Let It Flow",
    "Feed Forward, Not Backward",
    "Criterion Clear, Marking Near",
    "Peer Review, Something New",
    "Cite and Paraphrase, Be Aware",
    "Barrier Free, For You and Me",
    "Deep Dive In, Let It Begin",
    "Example Clear, Quench the Fear",
    "Key Takeaway True, For You",
    "Reflect and Grow, Let It Show",
  ],
  lessonTitles: [
    "Designing assessments for online learning",
    "Formative and summative assessment",
    "Giving feedback that feeds forward",
    "Using rubrics and marking criteria",
    "Peer and self-assessment",
    "Academic integrity in online assessment",
    "Accessible assessment design",
  ],
  sections: [
    `Assessment online needs the same rigour as face-to-face assessment, but with different mechanics. This lesson, **{title}**, covers how to design assessments that work in a digital environment — from choosing the right format to writing clear instructions and setting up submission workflows.

Assessment online needs the same rigour as face-to-face assessment, but with different mechanics. Design assessments that work in a digital environment — choose the right format, write clear instructions, and set up submission workflows that learners can follow.` ,    `Formative assessment checks understanding during learning and feeds forward into improvement. Summative assessment measures achievement at the end of a unit or course. Both have a place online. Formative activities — quizzes, drafts, practice tasks — give learners low-stakes opportunities to fail safely.

Formative assessment checks understanding during learning and feeds forward into improvement. Summative assessment measures achievement at the end of a unit or course. Both have a place online — formative activities give learners low-stakes opportunities to fail safely.` ,    `Feedback only works when learners can act on it. “Feeds forward” means feedback that tells the learner what to do differently next time, not just what went wrong this time. Be specific, be timely, and link feedback to the rubric criteria.

Feedback only works when learners can act on it. “Feeds forward” means telling learners what to do differently next time, not just what went wrong this time. Be specific, be timely, and link feedback to rubric criteria.` ,    `Rubrics make marking consistent and transparent. A good rubric has clear criteria, distinct performance levels, and descriptors that describe what quality looks like at each level. Share rubrics with learners before they start so they know what to aim for.

Rubrics make marking consistent and transparent. A good rubric has clear criteria, distinct performance levels, and descriptors that describe what quality looks like at each level. Share rubrics with learners before they start so they know what to aim for.` ,    `Peer assessment builds evaluative judgment and reduces teacher workload. Self-assessment builds metacognition. Both need structure: clear criteria, modeled examples, and training on how to give constructive feedback.

Peer assessment builds evaluative judgment and reduces teacher workload; self-assessment builds metacognition. Both need structure: clear criteria, modeled examples, and training on how to give constructive feedback.` ,    `Academic integrity online requires clear expectations, appropriate assessment design, and detection as a backstop — not the front line. Design assessments that are hard to plagiarize (reflective tasks, personal contexts, staged drafts). Teach citation and paraphrase explicitly.

Academic integrity online requires clear expectations, appropriate assessment design, and detection as a backstop — not the front line. Design assessments that are hard to plagiarize, and teach citation and paraphrase explicitly.` ,    `Accessible assessment means every learner can demonstrate their learning without unnecessary barriers. Provide alternative formats, extra time where needed, clear instructions, and compatible file types.

Accessible assessment means every learner can demonstrate their learning without unnecessary barriers. Provide alternative formats, extra time where needed, clear instructions, and compatible file types so all learners can show what they know.` ,  ],
  objectives: [
    "Design online assessments that are constructively aligned with learning outcomes.",
    "Give feedback that feeds forward and helps learners improve on the next task.",
    "Apply rubrics, peer assessment, and accessibility principles to online assessment practice.",
  ],
  examples: [
    {
      context: "A teacher sets an essay due at midnight with no draft checkpoint.",
      move: "She adds a formative draft submission in week 2 with rubric-based feedback before the final essay in week 6.",
      result: "Final essays show stronger structure and fewer citation errors.",
    },
    {
      context: "Learners complain that feedback arrives too late to use.",
      move: "The teacher switches to audio feedback within 48 hours of each formative task.",
      result: "Learners report acting on feedback more often in the next assignment.",
    },
  ],
  simulations: [
    {
      prompt: "A learner submits work that closely matches an online source. The plagiarism detector flags a high similarity score. What do you do first?",
      options: [
        "Fail the assignment and report it as misconduct immediately.",
        "Review the flagged passages, check whether they are properly cited, and talk with the learner before deciding.",
        "Ignore the flag because detection tools are unreliable.",
      ],
      feedback: [
        "Consequence: you may penalize a learner who made a citation error rather than an integrity violation.",
        "Consequence: you investigate fairly, distinguish poor citation from plagiarism, and can use the moment as a teaching opportunity.",
        "Consequence: you miss real issues and undermine the value of academic integrity.",
      ],
      followUps: [
        {
          prompt: "The learner admits they copied a paragraph without citing it. What is your response?",
          options: [
            "Apply the penalty per policy and require them to resubmit with proper citation.",
            "Let it go since they admitted it.",
            "Give them a zero and refuse to discuss it further.",
          ],
          feedback: [
            "Consequence: you follow policy, teach correct citation, and give the learner a path to improve.",
            "Consequence: you send the message that integrity violations have no consequences.",
            "Consequence: you deny the learner any learning from the incident.",
          ],
        },
        null,
        null,
      ],
    },
  ],
  responseTasks: [
    { prompt: "Write one formative assessment task for your course: what it assesses, when it happens, and how learners will use the feedback.", placeholder: "Task: … Timing: … Feedback use: …" },
    { prompt: "Draft a three-level rubric criterion for one assignment: describe what excellent, satisfactory, and needs-improvement work looks like.", placeholder: "Criterion: … Levels: …" },
    { prompt: "Quote the exact sentence in your course guide that tells learners what constitutes acceptable use of sources.", placeholder: "Quote the sentence…" },
    { prompt: "Plan one peer-assessment activity: what learners assess, what criteria they use, and how you will train them.", placeholder: "Activity: … Criteria: … Training: …" },
    { prompt: "Reflect: what is one assessment barrier in your course (timing, format, instructions) and how will you remove it?", placeholder: "Barrier: … Fix: …" },
  ],
  deepDive: "Deep-dive practice: redesign one summative assessment to include a formative checkpoint. Draft the checkpoint task, the feedback turnaround time, and how learners will apply the feedback before the final submission. Source concepts adapted from OpenLearn, Take Your Teaching Online (The Open University), Week 6.",
  reflectionPrompt: "What is one assessment practice you will change to give learners more useful, actionable feedback?",
  keyTakeaway: "A useful {title} practice: align assessment with outcomes, make feedback feed forward, and design for integrity and accessibility from the start.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall the assessment design principles before you flip each card.",
      items: [],
      pairs: [
        { term: "Formative assessment", definition: "Assessment for learning, during the course, to improve understanding." },
        { term: "Summative assessment", definition: "Assessment of learning, at the end, to certify achievement." },
        { term: "Rubric", definition: "A scoring guide with criteria and performance levels." },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea: feedback should ______, not just judge.",
      items: [],
      blankedSentence: "Feedback should feed forward, telling learners what to do differently next time.",
      answer: "feed forward",
      hint: "The phrase appears in the feedback section heading.",
      explanation: "Feedback that feeds forward helps learners improve future work.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put the steps for designing an aligned assessment in order.",
      items: [
        "Write the learning outcome",
        "Choose the assessment method",
        "Draft instructions and criteria",
        "Create a rubric",
        "Plan feedback timing",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each activity as formative or summative.",
      items: [],
      buckets: ["Formative", "Summative"],
      pairs: [
        { term: "Weekly quiz with feedback", definition: "Formative" },
        { term: "Final examination", definition: "Summative" },
        { term: "Draft essay with comments", definition: "Formative" },
        { term: "Capstone project grade", definition: "Summative" },
        { term: "Practice problem set", definition: "Formative" },
        { term: "End-of-course portfolio", definition: "Summative" },
      ],
      explanation: "Formative activities support learning; summative activities certify it.",
    },
    match: {
      kind: "match",
      prompt: "Match each rubric component to its purpose.",
      items: [],
      pairs: [
        { term: "Criteria", definition: "What is being assessed" },
        { term: "Performance levels", definition: "How well it was done" },
        { term: "Descriptors", definition: "What quality looks like at each level" },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement: "Feedback should feed forward, telling learners what to do differently next time.",
      items: [
        "Feedback that feeds forward tells learners what to do differently next time.",
        "Rubrics make marking consistent and transparent.",
        "Peer assessment builds evaluative judgment.",
        "Accessibility benefits everyone.",
      ],
      answer: "Feedback that feeds forward tells learners what to do differently next time.",
      explanation: "This sentence directly states the feed-forward principle.",
    },
    spotError: {
      kind: "spotError",
      prompt: "One sentence misuses an assessment term. Tap the sentence containing the error.",
      items: [],
      sentences: [
        "Formative assessment happens during learning to improve understanding.",
        "Summative assessment certifies achievement at the end of a course.",
        "Rubrics are used to punish learners who submit late work.",
        "Peer assessment uses clear criteria to structure learner feedback.",
      ],
      answer: "Rubrics are used to punish learners who submit late work.",
      hint: "Rubrics describe quality standards, not penalties.",
      explanation: "Rubrics define criteria and performance levels; they are not punishment tools.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt: "Compare formative and summative assessment.",
      items: [],
      compareLeftTitle: "Formative",
      compareRightTitle: "Summative",
      compareLeft: [
        "During learning",
        "Low stakes",
        "Feedback for improvement",
      ],
      compareRight: [
        "End of unit or course",
        "High stakes",
        "Certifies achievement",
      ],
      statement: "Both formative and summative assessment have a place in online courses.",
      statementTrue: true,
      explanation: "Formative builds understanding; summative certifies it.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about online assessment.",
      items: [],
      statement: "Plagiarism detection tools should be the primary method of ensuring academic integrity.",
      statementTrue: false,
      explanation: "Detection is a backstop; teaching citation and designing plagiarism-resistant assessments are the front line.",
    },
    cloze: {
      kind: "cloze",
      prompt: "Complete the key idea: choose the term that belongs in the blank.",
      items: [],
      blankedSentence: "______ assessment checks understanding during learning to improve it.",
      options: ["Formative", "Summative", "Diagnostic", "Norm-referenced"],
      answer: "Formative",
      explanation: "Formative assessment is for learning, during the course.",
    },
  },
  quiz: [
    {
      prompt: "What is the primary purpose of formative assessment?",
      options: [
        "To certify achievement at the end of a course",
        "To check understanding during learning and feed forward into improvement",
        "To assign final grades",
        "To rank learners against each other",
      ],
      correctOption: 1,
      explanation: "Formative assessment is assessment for learning, happening during the course.",
      optionExplanations: [
        "Not quite — that describes summative assessment.",
        "Correct — formative assessment supports improvement during learning.",
        "Not quite — grading is summative.",
        "Not quite — ranking is not the purpose of formative assessment.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "Feedback that feeds forward:",
      options: [
        "Tells learners what they did wrong",
        "Tells learners what to do differently next time",
        "Is only given at the end of the course",
        "Replaces the need for a rubric",
      ],
      correctOption: 1,
      explanation: "Feed-forward feedback focuses on future improvement, not just past errors.",
      optionExplanations: [
        "Not quite — identifying errors is only part of useful feedback.",
        "Correct — feed-forward feedback guides future action.",
        "Not quite — timely feedback throughout the course is more useful.",
        "Not quite — rubrics and feedback work together.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "Which is a key benefit of using rubrics in online assessment?",
      options: [
        "They make marking faster but less consistent",
        "They make criteria transparent and marking consistent",
        "They replace the need for feedback",
        "They are only useful for essay grading",
      ],
      correctOption: 1,
      explanation: "Rubrics make standards explicit and marking consistent across markers and submissions.",
      optionExplanations: [
        "Not quite — rubrics improve consistency, not reduce it.",
        "Correct — rubrics make criteria explicit and marking consistent.",
        "Not quite — feedback and rubrics complement each other.",
        "Not quite — rubrics apply to many assessment types.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "Peer assessment works best when:",
      options: [
        "Learners grade each other without criteria",
        "Clear criteria and training are provided",
        "It replaces all teacher marking",
        "It is anonymous with no accountability",
      ],
      correctOption: 1,
      explanation: "Peer assessment needs structure: clear criteria, modeled examples, and training.",
      optionExplanations: [
        "Not quite — without criteria, peer assessment is unreliable.",
        "Correct — structure makes peer assessment fair and useful.",
        "Not quite — teacher oversight remains important.",
        "Not quite — accountability improves quality.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt: "Plagiarism detection should be used:",
      options: [
        "As the only method of ensuring academic integrity",
        "As a teaching opportunity alongside citation instruction",
        "To catch as many students as possible",
        "Never, because it is unreliable",
      ],
      correctOption: 1,
      explanation: "Detection tools work best when combined with teaching citation and paraphrase skills.",
      optionExplanations: [
        "Not quite — detection alone does not teach integrity.",
        "Correct — detection supports teaching, not replaces it.",
        "Not quite — the goal is learning, not catching students.",
        "Not quite — tools have a legitimate place when used appropriately.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "Accessible assessment design means:",
      options: [
        "Only accommodating disclosed disabilities",
        "Removing unnecessary barriers so every learner can demonstrate learning",
        "Making all assessments multiple choice",
        "Giving everyone extra time",
      ],
      correctOption: 1,
      explanation: "Accessibility benefits all learners and means designing barrier-free assessment from the start.",
      optionExplanations: [
        "Not quite — accessibility is proactive, not just reactive.",
        "Correct — barrier-free design helps everyone.",
        "Not quite — format should match the outcome, not be uniform.",
        "Not quite — extra time is one accommodation, not the whole solution.",
      ],
      sourceLessonIndex: 6,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 8 — Authoring and Interactive Tools                           */
/* ------------------------------------------------------------------ */

const MODULE_8: ModuleEnhancement = {
  headings: [
    "Outcome First, Quench the Thirst",
    "Narrative Arc, Light the Dark",
    "Task in View, Something New",
    "Pause and Edit, Earn the Credit",
    "Size Small, Reach All",
    "Feedback Fast, Make It Last",
    "Track the Path, Do the Math",
    "Deep Dive Near, Lessons Clear",
    "Worked Example Bright, Learning Light",
    "Key Insight, Just Right",
    "Look Within, Let It Begin",
  ],
  lessonTitles: [
    "Authoring tools landscape",
    "When to use authoring tools",
    "Authoring tool investment",
    "Interactive elements in authoring",
    "Branching scenarios",
    "Tracking learner progress",
    "Choosing an authoring tool",
  ],
  sections: [
    `Authoring tools combine content, interactivity, and assessment into a single package, but they are not always the right choice. This lesson, **{title}**, surveys the authoring landscape — from simple presentation-based tools to complex scenario builders — and helps you match the tool to your needs.

Authoring tools combine content, interactivity, and assessment into a single package, but they are not always the right choice. Survey the authoring landscape and match the tool to your needs — from simple presentation-based tools to complex scenario builders.` ,    `Authoring tools shine when you need branching scenarios, tracked completion, or sophisticated interactivity. This lesson, **{title}**, shows when to invest in an authoring tool — complex decision-point learning, compliance tracking, or polished self-paced modules — and when simpler tools will do.

Authoring tools shine when you need branching scenarios, tracked completion, or sophisticated interactivity. Invest in an authoring tool for complex decision-point learning, compliance tracking, or polished self-paced modules — and use simpler tools for everything else.` ,    `Authoring tools have a steep learning curve and often cost more than simpler alternatives. This lesson, **{title}**, helps you weigh the investment: development time, licensing, LMS integration, and the skills your team needs before committing.

Authoring tools have a steep learning curve and often cost more than simpler alternatives. Weigh the investment — development time, licensing, LMS integration, and team skills — before committing to an authoring tool.` ,    `Interactive elements — drag-and-drop, click-to-reveal, hotspots, sliders — turn passive content into active learning. This lesson, **{title}**, shows how to design interactions that check understanding, provide immediate feedback, and keep learners engaged without overwhelming them.

Interactive elements — drag-and-drop, click-to-reveal, hotspots, sliders — turn passive content into active learning. Design interactions that check understanding, provide immediate feedback, and keep learners engaged without overwhelming them.` ,    `Branching scenarios let learners make choices and see consequences in a safe environment. This lesson, **{title}**, covers writing realistic scenarios, designing meaningful decision points, and showing — not telling — what happens when learners choose well or poorly.

Branching scenarios let learners make choices and see consequences in a safe environment. Write realistic scenarios, design meaningful decision points, and show — do not tell — what happens when learners choose well or poorly.` ,    `Authoring tools can track completion, scores, and time spent — data that standalone videos cannot provide. This lesson, **{title}**, covers xAPI, SCORM, and LMS integration so you can monitor learner progress and intervene when someone falls behind.

Authoring tools can track completion, scores, and time spent — data standalone videos cannot provide. Use xAPI, SCORM, and LMS integration to monitor learner progress and intervene when someone falls behind.` ,    `Choosing an authoring tool means balancing cost, features, ease of use, and output quality. This lesson, **{title}**, provides a decision framework: what you need to build, who will build it, your budget, and how learners will access it.

Choosing an authoring tool means balancing cost, features, ease of use, and output quality. Define what you need to build, who will build it, your budget, and how learners will access it before making a decision.` ,  ],
  objectives: [
    "Decide when an authoring tool is the right investment for your course.",
    "Design branching scenarios and interactive elements that check understanding.",
    "Use SCORM/xAPI tracking to monitor learner progress and completion.",
  ],
  examples: [
    {
      context: "A teacher builds a simple quiz in an expensive authoring tool.",
      move: "She uses a built-in LMS quiz instead, saving the authoring tool for a branching compliance scenario.",
      result: "Development time drops and learners still get tracked, interactive assessment.",
    },
    {
      context: "A compliance course needs learners to make decisions and see consequences.",
      move: "She builds a branching scenario in an authoring tool with SCORM tracking.",
      result: "Managers can see which learners completed the scenario and where they struggled.",
    },
  ],
  simulations: [
    {
      prompt: "You need a tracked compliance module with branching decisions. What is the best approach?",
      options: [
        "Build everything in an expensive authoring tool, even the simple parts",
        "Use an authoring tool for the branching scenario and simpler tools for static content",
        "Use only static PDFs with no interactivity",
        "Require live sessions for every compliance topic",
      ],
      feedback: [
        "Consequence: you overspend and overbuild for content that does not need it.",
        "Consequence: you match the tool to the need — authoring for complexity, simpler tools for static content.",
        "Consequence: learners have no way to practise decisions or demonstrate understanding.",
        "Consequence: live sessions cannot scale and do not provide tracked completion data.",
      ],
      followUps: [
        {
          prompt: "The authoring tool output will not import into your LMS. What do you do?",
          options: [
            "Abandon the authoring tool and use static content",
            "Check the export format (SCORM, xAPI) and re-export with compatible settings",
            "Force the LMS to accept the file anyway",
            "Rebuild everything from scratch in another tool",
          ],
          feedback: [
            "Consequence: you lose the interactivity and tracking you need.",
            "Consequence: you solve the integration problem and keep the rich content.",
            "Consequence: broken files do not help learners.",
            "Consequence: starting over wastes time and budget.",
          ],
        },
        null,
        null,
      ],
    },
  ],
  responseTasks: [
    { prompt: "Describe one learning need in your course that justifies an authoring tool investment.", placeholder: "Need: … Justification: …" },
    { prompt: "Sketch one branching scenario: a decision point, two choices, and the consequence of each.", placeholder: "Scenario: … Choice A: … Consequence A: … Choice B: … Consequence B: …" },
    { prompt: "Identify one piece of learner data you want to track (completion, score, time).", placeholder: "Data: … How you will use it: …" },
    { prompt: "List three criteria for choosing an authoring tool for your context.", placeholder: "1. … 2. … 3. …" },
    { prompt: "Reflect: what is one piece of content that does NOT need an authoring tool?", placeholder: "Content: … Simpler approach: …" },
  ],
  deepDive: "Deep-dive practice: design one branching scenario in an authoring tool or prototype it in a simpler tool. Include at least three decision points, realistic consequences, and a way to track completion. Test it with one colleague and refine based on their feedback. Source concepts adapted from OpenLearn, Take Your Teaching Online (The Open University), Week 4.",
  reflectionPrompt: "What is one factor that would tip you toward or away from buying an authoring tool?",
  keyTakeaway: "A useful {title} practice: match the authoring tool to the complexity of the need, build branching scenarios for judgement practice, and track completion so you can support learners who fall behind.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall authoring tool essentials before you flip each card.",
      items: [],
      pairs: [
        { term: "Authoring tool", definition: "Software that combines content, interactivity, and assessment in one package." },
        { term: "SCORM", definition: "A standard for packaging e-learning content for LMS delivery and tracking." },
        { term: "Branching scenario", definition: "An interactive scenario where learner choices lead to different consequences." },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea: use an authoring tool when you need ______.",
      items: [],
      blankedSentence: "Use an authoring tool when you need branching scenarios, tracked completion, or sophisticated interactivity.",
      answer: "branching scenarios, tracked completion, or sophisticated interactivity",
      hint: "The answer appears in the second section.",
      explanation: "Authoring tools justify their cost when you need complex interactivity or tracking.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put the steps for choosing an authoring tool in order.",
      items: [
        "Define what you need to build and who will build it",
        "Assess your budget, timeline, and team skills",
        "Compare authoring tools against your criteria",
        "Check LMS integration and export formats (SCORM, xAPI)",
        "Pilot with a small group before full rollout",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each feature into authoring tool or simpler tool.",
      items: [],
      buckets: ["Authoring tool", "Simpler tool"],
      pairs: [
        { term: "Branching scenarios with tracked completion", definition: "Authoring tool" },
        { term: "A simple quiz with automatic grading", definition: "Simpler tool" },
        { term: "SCORM-compliant package for LMS import", definition: "Authoring tool" },
        { term: "A recorded video with captions", definition: "Simpler tool" },
        { term: "Drag-and-drop interactive activities", definition: "Authoring tool" },
        { term: "A slide deck with speaker notes", definition: "Simpler tool" },
      ],
      explanation: "Authoring tools excel at complex interactivity and tracking; simpler tools serve straightforward needs.",
    },
    match: {
      kind: "match",
      prompt: "Match each authoring tool capability to its purpose.",
      items: [],
      pairs: [
        { term: "Branching scenarios", definition: "Learners make choices and see consequences" },
        { term: "SCORM/xAPI tracking", definition: "Monitor completion, scores, and time spent" },
        { term: "Click-to-reveal interactions", definition: "Check understanding with immediate feedback" },
        { term: "LMS integration", definition: "Publish content directly to the learning platform" },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement: "Authoring tools shine when you need branching scenarios, tracked completion, or sophisticated interactivity.",
      items: [
        "Authoring tools shine when you need branching scenarios, tracked completion, or sophisticated interactivity.",
        "Authoring tools have a steep learning curve and often cost more than simpler alternatives.",
        "Simple content does not need an authoring tool.",
        "Tracking lets you intervene when learners fall behind.",
      ],
      answer: "Authoring tools shine when you need branching scenarios, tracked completion, or sophisticated interactivity.",
      explanation: "This sentence directly states when authoring tools are the right choice.",
    },
    spotError: {
      kind: "spotError",
      prompt: "One sentence misuses an authoring tool term. Tap the sentence containing the error.",
      items: [],
      sentences: [
        "SCORM is a standard for packaging e-learning content for LMS delivery.",
        "Branching scenarios let learners make choices and see consequences.",
        "An authoring tool is only useful for recording videos.",
        "xAPI can track learner activity beyond the LMS.",
      ],
      answer: "An authoring tool is only useful for recording videos.",
      hint: "Authoring tools combine content, interactivity, and assessment — not just video recording.",
      explanation: "Authoring tools are for complex interactivity and tracking, not just video recording.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt: "Compare authoring tools with simpler content tools.",
      items: [],
      compareLeftTitle: "Authoring tools",
      compareRightTitle: "Simpler tools",
      compareLeft: [
        "Branching scenarios, interactivity, tracking",
        "Steeper learning curve and higher cost",
        "SCORM/xAPI output for LMS integration",
      ],
      compareRight: [
        "Straightforward content and quizzes",
        "Faster to learn and use",
        "LMS-native or simple export",
      ],
      statement: "Both authoring tools and simpler tools have a place depending on the need.",
      statementTrue: true,
      explanation: "Match the tool to the complexity — not every need requires an authoring tool.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about authoring tools.",
      items: [],
      statement: "Every piece of online course content should be built in an authoring tool.",
      statementTrue: false,
      explanation: "Simple content like readings and videos does not need an authoring tool; use one when complexity justifies it.",
    },
    cloze: {
      kind: "cloze",
      prompt: "Complete the key idea: choose the term that belongs in the blank.",
      items: [],
      blankedSentence: "______ is a standard for tracking e-learning content in an LMS.",
      options: ["SCORM", "JPEG", "MP4", "HTML"],
      answer: "SCORM",
      explanation: "SCORM packages e-learning content for LMS delivery and tracks completion and scores.",
    },
  },
  quiz: [
    {
      prompt: "When is an authoring tool worth the investment?",
      options: [
        "For every piece of content, no matter how simple",
        "When you need branching scenarios, tracked completion, or sophisticated interactivity",
        "Only when it is the newest tool on the market",
        "Never — simpler tools are always better",
      ],
      correctOption: 1,
      explanation: "Authoring tools justify their cost and learning curve when you need complex interactivity or tracking.",
      optionExplanations: [
        "Not quite — simple content does not need an authoring tool.",
        "Correct — complex scenarios and tracking make authoring tools worthwhile.",
        "Not quite — newness does not equal suitability.",
        "Not quite — simpler tools are better for simple needs, not all needs.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "What is the main benefit of a branching scenario in an authoring tool?",
      options: [
        "It presents content linearly with no choices",
        "Learners make decisions and see realistic consequences",
        "It replaces all other assessment types",
        "It requires no planning or design",
      ],
      correctOption: 1,
      explanation: "Branching scenarios let learners practise judgement in a safe environment.",
      optionExplanations: [
        "Not quite — branching is about choices, not linear presentation.",
        "Correct — choices and consequences are the heart of branching scenarios.",
        "Not quite — branching complements other assessment, it does not replace it.",
        "Not quite — branching scenarios require careful design.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt: "What does SCORM tracking provide that a standalone video cannot?",
      options: [
        "Higher video resolution",
        "Completion, scores, and time spent data",
        "Automatic captioning",
        "Faster upload speeds",
      ],
      correctOption: 1,
      explanation: "SCORM/xAPI tracking gives you learner progress data that standalone media cannot.",
      optionExplanations: [
        "Not quite — tracking is about data, not video quality.",
        "Correct — SCORM tracks completion, scores, and time in the LMS.",
        "Not quite — captioning is separate from tracking.",
        "Not quite — upload speed is not a tracking feature.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "Which interactive element checks understanding with immediate feedback?",
      options: [
        "A long video with no pauses",
        "A click-to-reveal or drag-and-drop interaction",
        "A static PDF document",
        "A live lecture recording",
      ],
      correctOption: 1,
      explanation: "Interactive elements like click-to-reveal and drag-and-drop check understanding actively.",
      optionExplanations: [
        "Not quite — passive video does not check understanding.",
        "Correct — these interactions engage learners and give immediate feedback.",
        "Not quite — static PDFs are not interactive.",
        "Not quite — live recordings are one-way, not interactive.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "What should you check before choosing an authoring tool?",
      options: [
        "Only the tool's price",
        "LMS integration, export format, and your team's skills",
        "Only the number of features",
        "Only whether your colleagues use it",
      ],
      correctOption: 1,
      explanation: "Integration, export formats, and team skills determine whether the tool will work in your context.",
      optionExplanations: [
        "Not quite — price is only one consideration.",
        "Correct — these practical factors determine successful adoption.",
        "Not quite — feature count does not guarantee fit.",
        "Not quite — colleague usage does not mean it suits your needs.",
      ],
      sourceLessonIndex: 6,
    },
    {
      prompt: "True or false: Authoring tools are always better than simpler tools for online content.",
      options: ["True", "False"],
      correctOption: 1,
      explanation: "Simpler tools are often faster and cheaper for straightforward content.",
      optionExplanations: [
        "Correct — match the tool to the complexity of the need.",
        "Not quite — authoring tools are for complex needs, not everything.",
      ],
      sourceLessonIndex: 2,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 9 — Scenario-Based Learning Design                            */
/* ------------------------------------------------------------------ */

const MODULE_9: ModuleEnhancement = {
  headings: [
    "Outcome Not Novelty, Teach with Clarity",
    "Minimal Text, Bring Context",
    "One Task at a Time, Make It Chime",
    "Authentic Tone, Not Alone",
    "Illustrate Not Decorate, Educate",
    "Interaction Brief, Bring Relief",
    "Branching Scene, On the Screen",
    "Deep Dive Right, Take Flight",
    "Demo in View, Something New",
    "Takeaway Bright, Just Right",
    "Step Back, Get on Track",
  ],
  lessonTitles: [
    "Introduction to scenario-based learning",
    "Writing believable scenarios",
    "Designing decision points",
    "Designing consequences",
    "Mapping branch trees",
    "Scenario-based assessment",
    "Piloting and refining scenarios",
  ],
  sections: [
    `Scenario-based learning puts learners in realistic situations where they must make decisions and face consequences. This lesson, **{title}**, introduces the approach — learn by doing, fail safely, and reflect — and shows when scenarios outperform traditional content delivery.

Scenario-based learning puts learners in realistic situations where they must make decisions and face consequences. Learn by doing, fail safely, and reflect — scenarios outperform traditional content delivery when judgement matters more than recall.` ,    `A good scenario needs context, a choice, and a consequence. This lesson, **{title}**, teaches you to write believable workplace situations, present learners with meaningful decisions, and show the outcome of each choice rather than lecturing about it.

A good scenario needs context, a choice, and a consequence. Write believable workplace situations, present learners with meaningful decisions, and show the outcome of each choice rather than lecturing about it.` ,    `Decision points are where learning happens. This lesson, **{title}**, covers designing choices that are genuinely difficult — not obviously right or wrong — so learners weigh trade-offs and practice judgement they will use on the job.

Decision points are where learning happens. Design choices that are genuinely difficult — not obviously right or wrong — so learners weigh trade-offs and practise judgement they will use on the job.` ,    `Consequences teach more than explanations. This lesson, **{title}**, shows how to design consequence branches that play out realistically — a client walks away, a project misses deadline, a patient improves — so learners connect their choices to results.

Consequences teach more than explanations. Design consequence branches that play out realistically — a client walks away, a project misses deadline, a patient improves — so learners connect their choices to results.` ,    `Branching scenarios create multiple pathways through content based on learner decisions. This lesson, **{title}**, covers mapping the branch tree, keeping it manageable, and ensuring every path leads to meaningful learning, not dead ends.

Branching scenarios create multiple pathways through content based on learner decisions. Map the branch tree, keep it manageable, and ensure every path leads to meaningful learning, not dead ends.` ,    `Scenarios can assess judgement, not just recall. This lesson, **{title}**, shows how to use scenario-based assessment to evaluate whether learners can apply knowledge in context — diagnosing problems, handling difficult conversations, or prioritising tasks.

Scenarios can assess judgement, not just recall. Use scenario-based assessment to evaluate whether learners can apply knowledge in context — diagnosing problems, handling difficult conversations, or prioritising tasks.` ,    `Even the best scenario fails if learners find it unrealistic or confusing. This lesson, **{title}**, covers piloting scenarios with real learners, gathering feedback on authenticity and difficulty, and refining until the scenario teaches what it was designed to teach.

Even the best scenario fails if learners find it unrealistic or confusing. Pilot scenarios with real learners, gather feedback on authenticity and difficulty, and refine until the scenario teaches what it was designed to teach.` ,  ],
  objectives: [
    "Design realistic scenarios where learners make decisions and face consequences.",
    "Create decision points and branches that practise job-relevant judgement.",
    "Pilot and refine scenarios so they teach what they were designed to teach.",
  ],
  examples: [
    {
      context: "A scenario has one obviously right choice and one obviously wrong choice.",
      move: "She rewrites the decision point so both options have real trade-offs.",
      result: "Learners weigh consequences instead of guessing the obvious answer.",
    },
    {
      context: "A scenario branch ends with no outcome or feedback.",
      move: "She adds a consequence screen showing what happens next and why.",
      result: "Learners connect their choices to results and learn from mistakes.",
    },
  ],
  simulations: [
    {
      prompt: "A learner chooses the wrong path in a branching scenario. What should happen next?",
      options: [
        "Tell them they failed and restart the scenario",
        "Show a realistic consequence and let them try a different choice",
        "Skip to the correct answer without explanation",
        "End the scenario and move to the next topic",
      ],
      feedback: [
        "Consequence: the learner feels punished and disengages.",
        "Consequence: consequences teach more than explanations, and retrying builds judgement.",
        "Consequence: the learner does not understand why their choice was wrong.",
        "Consequence: the learning opportunity is lost entirely.",
      ],
      followUps: [
        {
          prompt: "Learners say the scenario feels unrealistic. What do you do?",
          options: [
            "Keep it as is — scenarios are not meant to be real",
            "Rewrite with more authentic workplace details and language",
            "Add more choices to make it more complex",
            "Remove the scenario and use a quiz instead",
          ],
          feedback: [
            "Consequence: learners disengage because they cannot relate to the situation.",
            "Consequence: authentic details and language make the scenario believable and relevant.",
            "Consequence: more choices do not fix unrealistic content.",
            "Consequence: you lose the judgement practice that scenarios provide.",
          ],
        },
        null,
        null,
      ],
    },
  ],
  responseTasks: [
    { prompt: "Write one workplace scenario: the situation, the choice, and the consequence.", placeholder: "Situation: … Choice: … Consequence: …" },
    { prompt: "Design one decision point with two options, each with a real trade-off.", placeholder: "Decision: … Option A: … Trade-off A: … Option B: … Trade-off B: …" },
    { prompt: "Map one branch tree with at least three decision points and an end state for each path.", placeholder: "Start: … Branch 1: … End state 1: … Branch 2: … End state 2: …" },
    { prompt: "Plan how you will pilot one scenario with real learners. Who, when, and what feedback will you gather?", placeholder: "Learners: … When: … Feedback: …" },
    { prompt: "Reflect: what is one judgement call your learners face that a scenario could practise?", placeholder: "Judgement call: … Scenario idea: …" },
  ],
  deepDive: "Deep-dive practice: design one complete branching scenario with at least three decision points, realistic consequences for each choice, and a way to assess whether learners applied the right judgement. Pilot it with one colleague and refine based on their feedback. Source concepts adapted from OpenLearn, Take Your Teaching Online (The Open University), Week 4.",
  reflectionPrompt: "What is one workplace situation your learners need to practise handling?",
  keyTakeaway: "A useful {title} practice: put learners in realistic situations where choices have consequences, and refine scenarios until they feel authentic and teach what they were designed to teach.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall scenario-based learning essentials before you flip each card.",
      items: [],
      pairs: [
        { term: "Scenario-based learning", definition: "Learning by making decisions in realistic situations and facing consequences." },
        { term: "Decision point", definition: "A moment in a scenario where the learner must choose between options." },
        { term: "Branch tree", definition: "The map of all possible paths through a branching scenario." },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea: scenarios teach through ______.",
      items: [],
      blankedSentence: "Scenarios teach through choices and consequences, not explanations.",
      answer: "choices and consequences",
      hint: "The answer appears in the first section.",
      explanation: "Learners understand by seeing what happens when they choose, not by being told.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put the steps for designing a scenario in order.",
      items: [
        "Identify a real workplace situation to practise",
        "Write the scenario context and choice",
        "Design decision points with meaningful trade-offs",
        "Map consequence branches for each choice",
        "Pilot with learners and refine",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each element into scenario part or branch tree part.",
      items: [],
      buckets: ["Scenario part", "Branch tree part"],
      pairs: [
        { term: "Workplace situation and characters", definition: "Scenario part" },
        { term: "Decision point with choices", definition: "Scenario part" },
        { term: "Consequence of a choice", definition: "Scenario part" },
        { term: "All possible paths through the scenario", definition: "Branch tree part" },
        { term: "End state for each path", definition: "Branch tree part" },
        { term: "Authentic dialogue and details", definition: "Scenario part" },
      ],
      explanation: "The scenario tells the story; the branch tree maps every path through it.",
    },
    match: {
      kind: "match",
      prompt: "Match each scenario element to its purpose.",
      items: [],
      pairs: [
        { term: "Decision point", definition: "Where learners practise judgement" },
        { term: "Consequence", definition: "Shows the result of a choice" },
        { term: "Branch", definition: "A path through the scenario based on choices" },
        { term: "Piloting", definition: "Testing the scenario with real learners" },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement: "Scenarios teach through choices and consequences, not explanations.",
      items: [
        "Scenarios teach through choices and consequences, not explanations.",
        "A good scenario needs context, a choice, and a consequence.",
        "Consequences teach more than explanations.",
        "Even the best scenario fails if learners find it unrealistic.",
      ],
      answer: "Scenarios teach through choices and consequences, not explanations.",
      explanation: "This sentence directly states the core principle of scenario-based learning.",
    },
    spotError: {
      kind: "spotError",
      prompt: "One sentence misuses a scenario design term. Tap the sentence containing the error.",
      items: [],
      sentences: [
        "A decision point is where learners choose between options.",
        "Consequences show what happens after a learner makes a choice.",
        "A branch tree should have dead ends where learners get stuck.",
        "Piloting checks whether a scenario feels authentic to real learners.",
      ],
      answer: "A branch tree should have dead ends where learners get stuck.",
      hint: "Every path in a branch tree should lead to meaningful learning, not dead ends.",
      explanation: "Dead ends frustrate learners; every path should lead to meaningful learning.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt: "Compare scenario-based learning with traditional content delivery.",
      items: [],
      compareLeftTitle: "Scenario-based learning",
      compareRightTitle: "Traditional content delivery",
      compareLeft: [
        "Learners make decisions and face consequences",
        "Learn by doing in realistic situations",
        "Judgement practice with feedback",
      ],
      compareRight: [
        "Content is presented and learners absorb it",
        "Learn by reading or listening",
        "Knowledge recall through quizzes",
      ],
      statement: "Both approaches have a place; scenarios excel at judgement practice.",
      statementTrue: true,
      explanation: "Content delivery builds knowledge; scenarios build judgement and application.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about scenario design.",
      items: [],
      statement: "A good scenario has one obviously correct choice that all learners should pick.",
      statementTrue: false,
      explanation: "Good decision points have real trade-offs; obviously correct choices do not practise judgement.",
    },
    cloze: {
      kind: "cloze",
      prompt: "Complete the key idea: choose the term that belongs in the blank.",
      items: [],
      blankedSentence: "A ______ is the map of all possible paths through a branching scenario.",
      options: ["Branch tree", "Decision point", "Consequence", "Scenario"],
      answer: "Branch tree",
      explanation: "The branch tree maps every path through the scenario based on learner choices.",
    },
  },
  quiz: [
    {
      prompt: "What is scenario-based learning?",
      options: [
        "Reading content and answering recall questions",
        "Making decisions in realistic situations and facing consequences",
        "Watching videos without interaction",
        "Listening to a lecture and taking notes",
      ],
      correctOption: 1,
      explanation: "Scenario-based learning puts learners in realistic situations where they must decide and see what happens.",
      optionExplanations: [
        "Not quite — that is traditional content delivery, not scenario-based learning.",
        "Correct — learners practise judgement through choices and consequences.",
        "Not quite — passive video watching is not scenario-based learning.",
        "Not quite — lectures do not involve decision-making.",
      ],
      sourceLessonIndex: 0,
    },
    {
      prompt: "What makes a decision point effective in a scenario?",
      options: [
        "One choice is obviously right and the others are obviously wrong",
        "Each choice has real trade-offs and consequences",
        "There is only one possible choice",
        "The correct choice is always the first one",
      ],
      correctOption: 1,
      explanation: "Effective decision points present genuine trade-offs that practise judgement.",
      optionExplanations: [
        "Not quite — obvious choices do not practise judgement.",
        "Correct — real trade-offs force learners to weigh consequences.",
        "Not quite — one choice is not a decision point.",
        "Not quite — predictable correct choices do not teach judgement.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "Why do consequences matter more than explanations in scenarios?",
      options: [
        "Consequences are easier to write than explanations",
        "Learners understand by seeing results, not being told",
        "Consequences take less time to read",
        "Explanations are not needed in scenarios",
      ],
      correctOption: 1,
      explanation: "Showing the result of a choice teaches more than explaining what to do.",
      optionExplanations: [
        "Not quite — ease of writing is not the pedagogical reason.",
        "Correct — learners connect choices to outcomes through consequences.",
        "Not quite — reading time is not the primary concern.",
        "Not quite — explanations support but do not replace consequence-based learning.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "What should every path in a branch tree lead to?",
      options: [
        "A dead end where learners stop",
        "Meaningful learning, even if it shows a poor outcome",
        "The same ending regardless of choices",
        "A quiz question",
      ],
      correctOption: 1,
      explanation: "Every branch should teach something — even poor choices should show consequences.",
      optionExplanations: [
        "Not quite — dead ends frustrate learners and waste the scenario.",
        "Correct — every path should lead to meaningful learning.",
        "Not quite — the same ending removes the point of making choices.",
        "Not quite — a quiz is not a scenario outcome.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt: "What is scenario-based assessment best for evaluating?",
      options: [
        "Whether learners can recall facts",
        "Whether learners can apply knowledge in context",
        "How fast learners can read",
        "Whether learners liked the scenario",
      ],
      correctOption: 1,
      explanation: "Scenario assessment evaluates application and judgement, not just recall.",
      optionExplanations: [
        "Not quite — recall is tested by traditional quizzes.",
        "Correct — scenarios assess whether learners can apply knowledge in context.",
        "Not quite — reading speed is not a learning outcome.",
        "Not quite — learner satisfaction is not assessment.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "What is the purpose of piloting a scenario?",
      options: [
        "To prove the scenario is perfect",
        "To gather feedback on authenticity and difficulty and refine it",
        "To replace the scenario with a quiz",
        "To make the scenario longer",
      ],
      correctOption: 1,
      explanation: "Piloting tests whether the scenario feels real and teaches what it should.",
      optionExplanations: [
        "Not quite — piloting finds issues, it does not prove perfection.",
        "Correct — feedback on authenticity and difficulty guides refinement.",
        "Not quite — piloting improves the scenario, it does not replace it.",
        "Not quite — length is not the goal of piloting.",
      ],
      sourceLessonIndex: 6,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 10 — Professional Practice and Growth                         */
/* ------------------------------------------------------------------ */

const MODULE_10: ModuleEnhancement = {
  headings: [
    "Identity Clear, Conquer Fear",
    "Network Wide, Be Your Guide",
    "Reflect and Iterate, Elevate",
    "Gather Insight, Make It Right",
    "Access for All, Never Fall",
    "Boundary Set, No Regret",
    "Start Small, Conquer All",
    "Dive Deeper, Keep It Sweeter",
    "Work It Out, Without a Doubt",
    "Main Insight, Just Right",
    "Think it Through, Something New",
  ],
  lessonTitles: [
    "Developing your online teaching identity",
    "Growing a professional learning network",
    "Continuing professional development online",
    "Evaluating your online teaching practice",
    "Embedding accessibility and inclusion",
    "Sustainable workloads in online teaching",
    "Planning your next steps",
  ],
  sections: [
    `Teaching online changes your professional identity. You are no longer the person at the front of the room; you are a designer, facilitator, and coach in a digital environment. This lesson, **{title}**, helps you articulate what kind of online educator you want to be.

Teaching online changes your professional identity — you are a designer, facilitator, and coach in a digital environment. Articulate what kind of online educator you want to be, and let that identity shape your practice.` ,    `A professional learning network is your safety net and idea source. Connect with peers who teach online, join communities of practice, and share what works. Online networks make it easy to find people at your stage or further along the path.

A professional learning network is your safety net and idea source. Connect with peers who teach online, join communities of practice, and share what works. Online networks reduce isolation and accelerate learning.` ,    `Continuing professional development (CPD) is not a one-off course. It is an ongoing habit: reflecting on your teaching, trying new approaches, gathering learner feedback, and iterating.

Continuing professional development is not a one-off course — it is an ongoing habit of reflection, trying new approaches, gathering learner feedback, and iterating. Make CPD a regular part of your professional rhythm.` ,    `Evaluation closes the loop. Gather learner feedback, review engagement data, and reflect on what worked and what did not. Use evaluation to improve your next iteration, not to prove you were perfect.

Evaluation closes the loop. Gather learner feedback, review engagement data, and reflect on what worked and what did not. Use evaluation to improve your next iteration, not to prove you were perfect.` ,    `Accessibility and inclusion are ongoing commitments, not checklist items. Design for variability from the start: captions, transcripts, readable contrast, mobile-friendly content, and flexible deadlines.

Accessibility and inclusion are ongoing commitments, not checklist items. Design for variability from the start: captions, transcripts, readable contrast, mobile-friendly content, and flexible deadlines benefit every learner.` ,    `Online teaching can blur the boundary between work and life. Set clear boundaries, batch communication, reuse well-designed materials, and protect time for reflection. Sustainable practice keeps you in the classroom longer.

Online teaching can blur the boundary between work and life. Set clear boundaries, batch communication, reuse well-designed materials, and protect time for reflection. Sustainable practice keeps you teaching longer.` ,    `Your next steps depend on your context. Whether you are moving a single course online, building a program, or leading institutional change, start small, gather evidence, and iterate.

Your next steps depend on your context — whether you are moving a single course online, building a program, or leading institutional change. Start small, gather evidence, and iterate. Progress comes from consistent, small steps.` ,  ],
  objectives: [
    "Articulate your identity as an online educator and how it shapes your practice.",
    "Build and maintain a professional learning network for ongoing support.",
    "Plan continuing professional development and evaluate your online teaching regularly.",
  ],
  examples: [
    {
      context: "A teacher feels isolated teaching online for the first time.",
      move: "She joins an online community of practice and shares one resource each week.",
      result: "She gains ideas, feedback, and a sense of belonging within a month.",
    },
    {
      context: "A course receives mixed learner feedback.",
      move: "The teacher reviews the feedback, identifies two changes, and implements them in the next cohort.",
      result: "Learner satisfaction and completion improve in the next run.",
    },
  ],
  simulations: [
    {
      prompt: "You are asked to lead online teaching development at your institution, but you have never taught online yourself. What do you do?",
      options: [
        "Tell them you are not qualified and decline.",
        "Accept, but first teach one online course yourself and join a community of practice.",
        "Accept and create policies without practical experience.",
      ],
      feedback: [
        "Consequence: the institution misses a leader and you miss a growth opportunity.",
        "Consequence: you lead from experience, with credibility and empathy.",
        "Consequence: policies lack grounding in real online teaching challenges.",
      ],
      followUps: [
        {
          prompt: "A senior colleague says online teaching is just face-to-face teaching on a screen. How do you respond?",
          options: [
            "Agree to keep the peace.",
            "Explain that online teaching requires different design, communication, and support skills.",
            "Challenge them publicly in a meeting.",
          ],
          feedback: [
            "Consequence: a misconception goes uncorrected.",
            "Consequence: you model informed advocacy with evidence and respect.",
            "Consequence: you damage a working relationship.",
          ],
        },
        null,
        null,
      ],
    },
  ],
  responseTasks: [
    { prompt: "Write one sentence describing the kind of online educator you want to be.", placeholder: "I want to be…" },
    { prompt: "Identify one community of practice or professional network to join. Write how you will participate.", placeholder: "Community: … Participation: …" },
    { prompt: "List three CPD activities you will do in the next six months.", placeholder: "1. … 2. … 3. …" },
    { prompt: "Draft one evaluation question to ask learners at the end of your course.", placeholder: "Question: …" },
    { prompt: "Reflect: what is one boundary you will set to keep your online teaching sustainable?", placeholder: "Boundary: …" },
  ],
  deepDive: "Deep-dive practice: create your personal online teaching development plan. Include one identity statement, two network connections, three CPD activities, one evaluation method, and one sustainability boundary. Source concepts adapted from OpenLearn, Take Your Teaching Online (The Open University), Week 8.",
  reflectionPrompt: "What is one concrete step you will take in the next month to develop your online teaching practice?",
  keyTakeaway: "A useful {title} practice: teach from experience, grow through connection, and evaluate to improve.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall the professional practice principles before you flip each card.",
      items: [],
      pairs: [
        { term: "CPD", definition: "Continuing professional development — ongoing learning to improve practice." },
        { term: "Community of practice", definition: "A group of practitioners who learn together over time around a shared concern." },
        { term: "Sustainable practice", definition: "Teaching that protects your wellbeing and workload over the long term." },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea: evaluate your teaching to ______, not to prove perfection.",
      items: [],
      blankedSentence: "Evaluation closes the loop: use it to improve your next iteration, not to prove you were perfect.",
      answer: "improve",
      hint: "The answer appears in the evaluation section.",
      explanation: "Evaluation is for improvement, not judgment.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put the steps for building a professional network online in order.",
      items: [
        "Observe the community norms",
        "Introduce yourself",
        "Share one resource",
        "Ask one question",
        "Comment helpfully on others' posts",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each action as CPD or non-CPD.",
      items: [],
      buckets: ["CPD", "Not CPD"],
      pairs: [
        { term: "Reflecting on a lesson that went poorly", definition: "CPD" },
        { term: "Watching a webinar on online assessment", definition: "CPD" },
        { term: "Answering learner emails", definition: "Not CPD" },
        { term: "Joining a community of practice", definition: "CPD" },
        { term: "Grading assignments", definition: "Not CPD" },
        { term: "Reading research on online learning", definition: "CPD" },
      ],
      explanation: "CPD is intentional learning to improve practice, not routine teaching tasks.",
    },
    match: {
      kind: "match",
      prompt: "Match each sustainability strategy to its benefit.",
      items: [],
      pairs: [
        { term: "Batch communication", definition: "Reduces interruption and context switching" },
        { term: "Set boundaries", definition: "Protects time outside teaching hours" },
        { term: "Reuse materials", definition: "Saves preparation time across cohorts" },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement: "Evaluation closes the loop: use it to improve your next iteration, not to prove you were perfect.",
      items: [
        "Evaluation closes the loop: use it to improve your next iteration, not to prove you were perfect.",
        "Set clear boundaries, batch communication, and reuse well-designed materials.",
        "Your next steps depend on your context.",
        "Accessibility benefits everyone.",
      ],
      answer: "Evaluation closes the loop: use it to improve your next iteration, not to prove you were perfect.",
      explanation: "This sentence directly states the purpose of evaluation.",
    },
    spotError: {
      kind: "spotError",
      prompt: "One sentence misuses a professional practice term. Tap the sentence containing the error.",
      items: [],
      sentences: [
        "CPD is ongoing professional learning.",
        "A community of practice is a one-time training session.",
        "Setting boundaries protects teacher wellbeing.",
        "Accessibility is an ongoing commitment.",
      ],
      answer: "A community of practice is a one-time training session.",
      hint: "A community of practice is ongoing, not one-time.",
      explanation: "Communities of practice involve ongoing interaction, not single events.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt: "Compare evaluation for improvement versus evaluation for proof.",
      items: [],
      compareLeftTitle: "Evaluation for improvement",
      compareRightTitle: "Evaluation for proof",
      compareLeft: [
        "Identifies what to change",
        "Feeds into next iteration",
        "Learner-focused",
      ],
      compareRight: [
        "Justifies existing practice",
        "Looks backward",
        "Institution-focused",
      ],
      statement: "Both approaches can coexist, but improvement-focused evaluation better serves learners.",
      statementTrue: true,
      explanation: "Improvement-focused evaluation leads to better teaching and learning.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about professional practice.",
      items: [],
      statement: "Online teaching is just face-to-face teaching delivered on a screen.",
      statementTrue: false,
      explanation: "Online teaching requires different design, communication, facilitation, and support skills.",
    },
    cloze: {
      kind: "cloze",
      prompt: "Complete the key idea: choose the term that belongs in the blank.",
      items: [],
      blankedSentence: "______ is ongoing professional learning to improve teaching practice.",
      options: ["CPD", "Summative assessment", "Plagiarism detection", "Peer review"],
      answer: "CPD",
      explanation: "CPD stands for continuing professional development.",
    },
  },
  quiz: [
    {
      prompt: "What is continuing professional development (CPD)?",
      options: [
        "A one-time certification course",
        "Ongoing learning to improve teaching practice",
        "A mandatory annual training",
        "Only for new teachers",
      ],
      correctOption: 1,
      explanation: "CPD is an ongoing habit of reflection, learning, and iteration.",
      optionExplanations: [
        "Not quite — CPD is ongoing, not one-time.",
        "Correct — CPD is continuous professional learning.",
        "Not quite — CPD is voluntary and self-directed, not just mandatory.",
        "Not quite — CPD benefits teachers at all experience levels.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "Why build a professional learning network?",
      options: [
        "To find a new job quickly",
        "For support, ideas, and shared practice with peers",
        "To promote your own courses",
        "Because your institution requires it",
      ],
      correctOption: 1,
      explanation: "Networks provide support, ideas, and shared practice — reducing isolation.",
      optionExplanations: [
        "Not quite — job seeking is not the primary purpose.",
        "Correct — networks reduce isolation and accelerate learning.",
        "Not quite — self-promotion is not the goal of a learning network.",
        "Not quite — networks are valuable regardless of requirements.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "What is the best use of learner evaluation data?",
      options: [
        "To prove you taught well",
        "To identify changes for the next iteration",
        "To rank learners",
        "To replace assessment",
      ],
      correctOption: 1,
      explanation: "Evaluation should feed forward into improved teaching, not justify past practice.",
      optionExplanations: [
        "Not quite — proof-oriented evaluation misses improvement opportunities.",
        "Correct — evaluation identifies what to change next.",
        "Not quite — learner evaluation is not for ranking learners.",
        "Not quite — evaluation and assessment serve different purposes.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "Which is a sustainable online teaching practice?",
      options: [
        "Answering learner messages at all hours",
        "Batching communication and setting boundaries",
        "Creating all new materials for every cohort",
        "Teaching without breaks or reflection time",
      ],
      correctOption: 1,
      explanation: "Sustainability means protecting your time and energy over the long term.",
      optionExplanations: [
        "Not quite — 24/7 availability leads to burnout.",
        "Correct — batching and boundaries protect wellbeing.",
        "Not quite — reusing well-designed materials saves time.",
        "Not quite — reflection and breaks are essential.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "Accessibility in online teaching is best described as:",
      options: [
        "Accommodating only disclosed disabilities",
        "Designing barrier-free content for all learners from the start",
        "Making everything available in print",
        "Giving all learners the same deadline",
      ],
      correctOption: 1,
      explanation: "Accessibility is proactive, universal design — not a reactive checklist.",
      optionExplanations: [
        "Not quite — accessibility benefits everyone, not just disclosed needs.",
        "Correct — universal design removes barriers upfront.",
        "Not quite — digital accessibility is about more than print.",
        "Not quite — flexibility, not uniformity, supports accessibility.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt: "True or false: Online teaching is just face-to-face teaching delivered on a screen.",
      options: ["True", "False"],
      correctOption: 1,
      explanation: "Online teaching requires distinct design, communication, facilitation, and support skills.",
      optionExplanations: [
        "Correct — online teaching is a distinct practice.",
        "Not quite — online teaching requires different skills and design.",
      ],
      sourceLessonIndex: 0,
    },
  ],
};

/* ======================================================================== */
/* Exports and enhancer                                                     */
/* ======================================================================== */

function cloneExercise(exercise: LessonExercise): LessonExercise {
  return JSON.parse(JSON.stringify(exercise)) as LessonExercise;
}

function cloneSimulation(simulation: LessonSimulation): LessonSimulation {
  return {
    prompt: simulation.prompt,
    options: [...simulation.options],
    feedback: [...simulation.feedback],
    followUps: simulation.followUps?.map(followUp =>
      followUp
        ? {
            prompt: followUp.prompt,
            options: [...followUp.options],
            feedback: [...followUp.feedback],
          }
        : null
    ),
  };
}

type OptionDraft = { text: string; explanation: string };

function withCorrectPrefix(text: string): string {
  return /^correct\b/i.test(text) ? text : `Correct — ${text}`;
}

function ensureUsableExplanation(
  explanation: string,
  fallback: string
): string {
  return explanation.length > 35 ? explanation : fallback;
}

function buildRawQuestion({
  prompt,
  correctText,
  correctExplanation,
  distractors,
  sourceLessonIndex,
  correctPosition,
}: {
  prompt: string;
  correctText: string;
  correctExplanation: string;
  distractors: OptionDraft[];
  sourceLessonIndex: number;
  correctPosition: number;
}): RawQuizQuestion {
  const drafts: OptionDraft[] = [...distractors];
  drafts.splice(correctPosition, 0, {
    text: correctText,
    explanation: withCorrectPrefix(correctExplanation),
  });
  return {
    prompt,
    options: drafts.map(draft => draft.text),
    correctOption: correctPosition,
    explanation: withCorrectPrefix(correctExplanation),
    optionExplanations: drafts.map(draft => draft.explanation),
    sourceLessonIndex,
  };
}

function definitionQuestion(
  pairs: { term: string; definition: string }[],
  pairIndex: number,
  promptverb: string,
  sourceLessonIndex: number,
  correctPosition: number
): RawQuizQuestion | null {
  const pair = pairs[pairIndex];
  if (!pair?.term || !pair.definition) return null;
  const distractors = pairs
    .filter((_, index) => index !== pairIndex)
    .slice(0, 3)
    .map(other => ({
      text: other.definition,
      explanation: ensureUsableExplanation(
        `Not quite — that definition belongs to “${other.term}”.`,
        `Not quite — that definition belongs to “${other.term}”, another key term in this set.`
      ),
    }));
  if (distractors.length < 3) return null;
  return buildRawQuestion({
    prompt:
      promptverb === "What does"
        ? `${promptverb} “${pair.term}” mean?`
        : `${promptverb} “${pair.term}”?`,
    correctText: pair.definition,
    correctExplanation: `“${pair.term}” means: ${pair.definition}`,
    distractors,
    sourceLessonIndex,
    correctPosition,
  });
}

function derivedQuestions(
  enhancement: ModuleEnhancement,
  moduleIndex: number
): RawQuizQuestion[] {
  const bank = enhancement.exerciseBank;
  const questions: RawQuizQuestion[] = [];
  const nextPosition = () => (moduleIndex + questions.length) % 4;
  const lessonIndex = (offset: number) => (moduleIndex + offset) % 7;

  for (const pairIndex of [0, 2]) {
    const question = definitionQuestion(
      bank.flashcards.pairs ?? [],
      pairIndex,
      "What does",
      lessonIndex(pairIndex),
      nextPosition()
    );
    if (question) questions.push(question);
  }

  const fillBlank = bank.fillBlank;
  if (fillBlank.blankedSentence && fillBlank.answer) {
    const excluded = new Set(
      [fillBlank.answer, ...(fillBlank.alternates ?? [])].map(text =>
        text.toLowerCase()
      )
    );
    const pool = [...(bank.flashcards.pairs ?? []), ...(bank.match.pairs ?? [])]
      .map(pair => pair.term)
      .filter(
        (term, index, terms) =>
          term &&
          !excluded.has(term.toLowerCase()) &&
          terms.findIndex(
            candidate => candidate.toLowerCase() === term.toLowerCase()
          ) === index
      )
      .slice(0, 3);
    if (pool.length === 3) {
      questions.push(
        buildRawQuestion({
          prompt: `Complete the key idea: ${fillBlank.blankedSentence}`,
          correctText: fillBlank.answer,
          correctExplanation:
            fillBlank.explanation ??
            `${fillBlank.answer} completes the sentence.`,
          distractors: pool.map(term => ({
            text: term,
            explanation: `Not quite — “${term}” is a related key term, but it does not complete this sentence correctly.`,
          })),
          sourceLessonIndex: lessonIndex(1),
          correctPosition: nextPosition(),
        })
      );
    }
  }

  const sequenceItems = bank.sequence.items ?? [];
  if (sequenceItems.length >= 4) {
    const askAfterFirst = sequenceItems.length >= 5;
    const current = sequenceItems[0]!;
    const correct = askAfterFirst ? sequenceItems[1]! : sequenceItems[0]!;
    const distractorTexts = askAfterFirst
      ? sequenceItems.slice(2, 5)
      : sequenceItems.slice(1, 4);
    const distractors = distractorTexts
      .filter((text, index, texts) => texts.indexOf(text) === index)
      .map(text => ({
        text,
        explanation: askAfterFirst
          ? `Not quite — “${text}” is another step in the sequence, but it is not the immediate next step.`
          : `Not quite — “${text}” is a later step in the sequence, not the opening step.`,
      }));
    if (distractors.length === 3) {
      questions.push(
        buildRawQuestion({
          prompt: askAfterFirst
            ? `In the sequence, what comes immediately after “${current}”?`
            : "Which step comes first in the sequence?",
          correctText: correct,
          correctExplanation: askAfterFirst
            ? `“${correct}” follows “${current}” in the sequence.`
            : `“${correct}” is the opening step in the sequence.`,
          distractors,
          sourceLessonIndex: lessonIndex(3),
          correctPosition: nextPosition(),
        })
      );
    }
  }

  const categorizePair = (bank.categorize.pairs ?? [])[
    moduleIndex % Math.max((bank.categorize.pairs ?? []).length, 1)
  ];
  const buckets = bank.categorize.buckets ?? [];
  if (categorizePair?.term && buckets.length === 2) {
    const correctBucket = categorizePair.definition;
    const otherBucket = buckets.find(bucket => bucket !== correctBucket);
    if (correctBucket && otherBucket) {
      questions.push(
        buildRawQuestion({
          prompt: `How should “${categorizePair.term}” be classified?`,
          correctText: correctBucket,
          correctExplanation: `“${categorizePair.term}” belongs in “${correctBucket}” in this module's classification.`,
          distractors: [
            {
              text: otherBucket,
              explanation: ensureUsableExplanation(
                `Not quite — “${categorizePair.term}” belongs in “${correctBucket}”, not “${otherBucket}”.`,
                `Not quite — “${categorizePair.term}” belongs in “${correctBucket}”, not “${otherBucket}”, based on the classification taught in this exercise.`
              ),
            },
            {
              text: "Both categories equally",
              explanation: `Not quite — “${categorizePair.term}” fits one category specifically rather than both categories equally.`,
            },
            {
              text: "Neither category",
              explanation: `Not quite — “${categorizePair.term}” is classified in the exercise, so “neither” removes usable information.`,
            },
          ],
          sourceLessonIndex: lessonIndex(4),
          correctPosition: nextPosition(),
        })
      );
    }
  }

  for (const pairIndex of [1, 3]) {
    const question = definitionQuestion(
      bank.match.pairs ?? [],
      pairIndex,
      "Which definition matches",
      lessonIndex(pairIndex + 4),
      nextPosition()
    );
    if (question) questions.push(question);
  }

  const evidence = bank.evidenceHunt;
  if (evidence.statement && evidence.answer && evidence.sentences) {
    questions.push(
      buildRawQuestion({
        prompt: `Which sentence supports this claim? ${evidence.statement}`,
        correctText: evidence.answer,
        correctExplanation:
          evidence.explanation ?? "That sentence directly supports the claim.",
        distractors: evidence.sentences
          .filter(sentence => sentence !== evidence.answer)
          .slice(0, 3)
          .map(sentence => ({
            text: sentence,
            explanation:
              "Not quite — this sentence is in the set, but it does not directly support the claim being tested.",
          })),
        sourceLessonIndex: lessonIndex(2),
        correctPosition: nextPosition(),
      })
    );
  }

  const spotError = bank.spotError;
  if (spotError.answer && spotError.sentences) {
    questions.push(
      buildRawQuestion({
        prompt:
          "Spot the error: which sentence describes the habit that causes the problem?",
        correctText: spotError.answer,
        correctExplanation:
          spotError.explanation ?? "That sentence describes the error to spot.",
        distractors: spotError.sentences
          .filter(sentence => sentence !== spotError.answer)
          .slice(0, 3)
          .map(sentence => ({
            text: sentence,
            explanation:
              "Not quite — this sentence describes a sound habit rather than the error you were asked to spot.",
          })),
        sourceLessonIndex: lessonIndex(5),
        correctPosition: nextPosition(),
      })
    );
  }

  const cloze = bank.cloze;
  if (cloze.blankedSentence && cloze.answer && cloze.options) {
    questions.push(
      buildRawQuestion({
        prompt: `Complete the key idea: ${cloze.blankedSentence}`,
        correctText: cloze.answer,
        correctExplanation:
          cloze.explanation ?? `${cloze.answer} completes the sentence correctly.`,
        distractors: cloze.options
          .filter(option => option !== cloze.answer)
          .slice(0, 3)
          .map(option => ({
            text: option,
            explanation: `Not quite — “${option}” does not complete the sentence in the way this lesson intends.`,
          })),
        sourceLessonIndex: lessonIndex(6),
        correctPosition: nextPosition(),
      })
    );
  }

  return questions;
}

export const DIGITAL_LEARNING_ENHANCEMENTS: readonly ModuleEnhancement[] = [
  MODULE_1,
  MODULE_2,
  MODULE_3,
  MODULE_4,
  MODULE_5,
  MODULE_6,
  MODULE_7,
  MODULE_8,
  MODULE_9,
  MODULE_10,
];

export function enhanceDigitalLearningModules(
  modules: CourseModule[]
): CourseModule[] {
  return modules.map((module, moduleIndex) => {
    const enhancement = DIGITAL_LEARNING_ENHANCEMENTS[moduleIndex];
    if (!enhancement) return module;

    const lessons = module.lessons.map((lesson, lessonIndex) => {
      const primaryKind =
        KINDS[(lessonIndex + moduleIndex) % KINDS.length] ?? "flashcards";
      const secondaryKind =
        KINDS[(lessonIndex + moduleIndex + 4) % KINDS.length] ?? "cloze";
      const example =
        enhancement.examples[lessonIndex % enhancement.examples.length] ??
        lesson.example;
      const simulation =
        enhancement.simulations[lessonIndex % enhancement.simulations.length] ??
        lesson.simulation;
      const taskIds = [
        "notice",
        "apply",
        "evidence",
        "experience-choice",
        "experience-reflection",
      ];

      const lessonTitle =
        enhancement.lessonTitles?.[lessonIndex] ?? lesson.title;
      return {
        ...lesson,
        title: lessonTitle,
        objectives: [...enhancement.objectives],
        sections: lesson.sections.map((section, sectionIndex) => ({
          heading: enhancement.headings?.[sectionIndex] ?? section.heading,
          body: fill(
            enhancement.sections[sectionIndex] ?? section.body,
            lessonTitle
          ),
        })),
        example: { ...example },
        simulation: cloneSimulation(simulation),
        responseTasks: enhancement.responseTasks.map((task, taskIndex) => ({
          id: taskIds[taskIndex] ?? `task-${taskIndex + 1}`,
          prompt: fill(task.prompt, lessonTitle),
          placeholder: fill(task.placeholder, lessonTitle),
          required: true,
        })),
        deepDive: fill(enhancement.deepDive, lessonTitle),
        reflectionPrompt: fill(enhancement.reflectionPrompt, lessonTitle),
        keyTakeaway: fill(enhancement.keyTakeaway, lessonTitle),
        exercise: cloneExercise(enhancement.exerciseBank[primaryKind]),
        exercises: [cloneExercise(enhancement.exerciseBank[secondaryKind])],
      };
    });

    return {
      ...module,
      lessons,
      quiz: [...enhancement.quiz, ...derivedQuestions(enhancement, moduleIndex)]
        .slice(0, 15)
        .map((question, questionIndex) => {
          const sourceLesson =
            lessons[question.sourceLessonIndex] ?? lessons[0];
          const sourceTitle = sourceLesson?.title ?? "";
          return {
            id: `${DIGITAL_LEARNING_SLUG}-${module.id}-q${questionIndex + 1}`,
            prompt: question.prompt,
            options: [...question.options],
            correctOption: question.correctOption,
            sourceLessonId: sourceLesson?.id ?? "",
            sourceLessonTitle: sourceTitle,
            explanation:
              sourceTitle && !question.explanation.includes(sourceTitle)
                ? `${question.explanation} This question is anchored in “${sourceTitle}”.`
                : question.explanation,
            optionExplanations: [...question.optionExplanations],
          };
        }),
    };
  });
}


