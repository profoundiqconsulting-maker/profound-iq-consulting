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
};
export type PreUniQuizQuestion = {
  id: string;
  prompt: string;
  options: string[];
  correctOption: number;
  sourceLessonId: string;
  sourceLessonTitle: string;
  explanation: string;
  optionExplanations: string[];
};
export type PreUniCourseModule = {
  id: string;
  title: string;
  promise: string;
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

const explanatoryVisuals = [
  { url: "/piq-explainer-journey_6b36511b.svg", alt: "A rising pathway connecting insight to purposeful action." },
  { url: "/piq-explainer-feedback-loop_8245cc4d.svg", alt: "A circular feedback loop connecting observation, interpretation, action, and learning." },
  { url: "/piq-explainer-decision-matrix_22a2f148.svg", alt: "A decision matrix with a marker moving toward a high-value quadrant." },
  { url: "/piq-explainer-iceberg_dcd03685.svg", alt: "An iceberg showing visible behaviour above deeper assumptions and systems." },
  { url: "/piq-explainer-bridge_916cd9ec.svg", alt: "A bridge connecting theory to everyday practice." },
] as const;

const preUniModuleThemes = [
  "University Life & Academic Success",
  "Leadership & Personal Influence",
  "Interpersonal Skills & Relationship Building",
  "Personal Wellbeing & Mental Health",
  "Communication & Professional Presence",
  "Career Exploration & Employability",
  "Entrepreneurship & Innovation Mindset",
] as const;

const preUniLessonBlueprints: Record<number, string[]> = {
  1: [
    "Orientation: What University Really Expects",
    "Academic Culture: Lectures, Tutorials & Independent Study",
    "Time Management for University Workloads",
    "Note-Taking Systems That Actually Work",
    "Critical Reading & Academic Writing Foundations",
    "Research Skills: Finding & Evaluating Sources",
    "Exam Preparation & Assessment Strategies",
  ],
  2: [
    "Self-Leadership: Defining Your Values & Direction",
    "Leading Without Authority: Influence in Peer Groups",
    "Decision-Making Under Uncertainty",
    "Building Trust & Credibility as a Student",
    "Resilience: Bouncing Back from Academic Setbacks",
    "Ethical Leadership & Academic Integrity",
    "Legacy Thinking: Your University Footprint",
  ],
  3: [
    "Building Authentic Connections in a New Environment",
    "Active Listening & Empathetic Communication",
    "Conflict Resolution & Navigating Difficult Conversations",
    "Collaboration in Diverse Teams & Group Projects",
    "Networking: Professors, Peers & Alumni",
    "Setting Boundaries & Managing Expectations",
    "Inclusive Leadership & Cultural Intelligence",
  ],
  4: [
    "Understanding Mental Health in University Context",
    "Stress Management & Emotional Regulation Techniques",
    "Building Healthy Routines: Sleep, Nutrition, Movement",
    "Recognising Burnout & Early Warning Signs",
    "Accessing Support Services & Building a Safety Net",
    "Financial Wellbeing: Budgeting as a Student",
    "Digital Wellbeing & Healthy Technology Boundaries",
  ],
  5: [
    "Academic Communication: Essays, Reports & Presentations",
    "Professional Email & Digital Etiquette",
    "Public Speaking & Presentation Confidence",
    "Negotiation & Advocacy for Yourself",
    "Feedback: Giving, Receiving & Acting on It",
    "Personal Branding: LinkedIn, Portfolios & Digital Footprint",
    "Interview Skills & Professional Conversations",
  ],
  6: [
    "Career Mapping: Values, Strengths & Market Reality",
    "Exploring Pathways: Corporate, Research, Social Impact, Creative",
    "Building Evidence: Projects, Internships & Portfolio",
    "Networking Strategically: Informational Interviews & Mentors",
    "CV Writing & Application Mastery",
    "Interview Preparation: Competency & Case Formats",
    "Lifelong Employability: Adapting to a Changing World",
  ],
  7: [
    "Entrepreneurial Mindset: Problem-Finding & Opportunity Recognition",
    "Design Thinking for Student Innovators",
    "Lean Validation: Testing Ideas with Minimal Resources",
    "Building a Minimum Viable Product (MVP) as a Student",
    "Funding Basics: Grants, Competitions & Bootstrapping",
    "Team Formation & Co-Founder Dynamics",
    "From Campus Project to Sustainable Venture",
  ],
};

function buildPreUniLesson(
  moduleIndex: number,
  lessonIndex: number,
  lessonTitle: string,
  theme: string
): PreUniCourseLesson {
  const moduleId = moduleIndex + 1;
  const lessonId = `pre-uni-m${moduleId}-lesson-${lessonIndex + 1}`;
  const visualAsset = explanatoryVisuals[(moduleIndex * 7 + lessonIndex) % explanatoryVisuals.length];

  const practiceActions = [
    "clarify the intended outcome and choose one observable next step",
    "name the pattern, design a small experiment, and set a review point",
    "make the decision visible, invite relevant perspective, and confirm one next move",
    "pause before reacting, separate facts from assumptions, and choose a response that serves the purpose",
    "identify the constraint, choose the smallest useful action, and protect time to review it",
  ];
  const practice = practiceActions[lessonIndex % practiceActions.length];

  const dailyContexts = [
    "planning your semester workload before deadlines pile up",
    "responding to a challenging group project dynamic",
    "choosing between competing priorities with limited time",
    "giving feedback to a peer without damaging the relationship",
    "making a career decision with incomplete information",
    "recovering from a disappointing grade or rejection",
    "turning an idea into a testable experiment this week",
  ];
  const dailyContext = dailyContexts[lessonIndex % dailyContexts.length];

  return {
    id: lessonId,
    title: lessonTitle,
    summary: `${lessonTitle} equips you with a practical framework for navigating ${theme.toLowerCase()} with confidence, capability, and intentionality. Through structured reflection, worked examples, and deliberate practice, you will transform abstract concepts into observable behaviours that serve you in university and beyond.`,
    outcome: `By the end of this lesson, you can explain, practise, and review one essential aspect of ${theme.toLowerCase()} for university success, and articulate the evidence that shows your practice is working.`,
    durationMinutes: 30,
    objectives: [
      `Explain the core idea of ${lessonTitle.toLowerCase()} and how it connects to ${theme.toLowerCase()} in a university context.`,
      `Apply the concept to a real university situation such as ${dailyContext}, and to an everyday decision outside academics.`,
      "Practise one observable behaviour, examine the result with specific evidence, and define a next experiment with a review point.",
    ],
    sections: [
      {
        heading: "Build the Mental Model",
        body: `${lessonTitle} is a practical way of seeing and responding, not a definition to memorise. In university life, it helps you interpret ${theme.toLowerCase()} with more precision: first identify the situation, then separate facts from assumptions, choose a response that fits the purpose, and review what happened. The concept becomes useful when it changes what you notice, what you say, or what you do next. Most students approach university challenges with habits formed in secondary school—reactive, dependent on external structure, focused on compliance. ${lessonTitle} invites you to shift from passive recipient to active architect of your university experience.`,
        callout: "Read slowly, pause at the examples, and connect each idea to one real moment from your week. The mental model is not built by reading alone; it is built by deliberate application.",
      },
      {
        heading: "Understand the Mechanism",
        body: `Most students move through ${theme.toLowerCase()} using familiar defaults. A trigger creates a first interpretation; that interpretation shapes emotion and attention; attention influences behaviour; and behaviour produces consequences that can reinforce the original pattern. ${lessonTitle} creates a deliberate pause in that chain. Ask: What is actually happening? What matters here? What response would serve my intended outcome? What evidence would show the response helped? This four-question sequence—Observe, Clarify, Choose, Review—turns reactive cycles into learning loops. The pause is not hesitation; it is the space where agency lives.`,
      },
      {
        heading: "Apply It in University Life",
        body: `Imagine that you are ${dailyContext}. A reactive approach might follow the loudest demand, send the first emotional reply, or abandon the plan when conditions change. A more skilful approach is to ${practice}: name the outcome, identify the constraint, choose the smallest useful move, and set a time to review it. The same pattern transfers between lectures, group work, personal finances, health routines, and career decisions because each setting rewards clear observation and intentional action. University is the ideal laboratory for this practice—low stakes, high variety, immediate feedback.`,
        callout: "Application test: if the idea cannot improve an ordinary Tuesday, it has not yet become a usable capability. Test it in the mundane before you need it in the critical.",
      },
      {
        heading: "Study the Worked Example",
        body: `A first-year student notices that assignments are piling up but progress feels unclear. They write the intended outcome for each course at the top of their planner, break each into one concrete next action, and schedule a 20-minute Sunday review. At home, the same learner uses the method to plan a shared household chore: agree on the outcome, check available time, choose the simplest approach, and confirm what happens if the plan shifts. In both cases, ${theme.toLowerCase()} moves from an abstract aspiration to a visible practice with a consequence that can be reviewed. The student does not wait for motivation; they build a system that makes the next step obvious.`,
      },
      {
        heading: "Practise Through a Small Experiment",
        body: `Choose one live situation from the last seven days. Write the trigger, your usual response, the result it creates, and the alternative response you want to test. Keep the experiment small enough to complete before the next academic cycle. For example, replace a vague intention with one sentence you will use, one calendar block you will protect, one question you will ask, or one decision rule you will follow. Afterward, record what changed, what surprised you, and what you would adjust rather than judging the attempt as simply good or bad. The experiment is not about perfection; it is about making your reasoning visible so it can be improved.`,
      },
      {
        heading: "Real-World Application",
        body: `In practice, ${lessonTitle.toLowerCase()} shows up when you are ${dailyContext}. Consider a student who notices decisions staying unclear despite full schedules. They write the intended outcome at the top of their plan, ask what constraint matters most, and close by recording the owner and review date. The same pattern applies to planning a society event: agree the outcome, check available time, choose the simplest route, and confirm the contingency if conditions change. In both settings, ${theme.toLowerCase()} shifts from an abstract idea to a visible practice with a consequence that can be reviewed in the next cycle.`,
        callout: "If the idea cannot improve an ordinary Tuesday, it has not yet become a usable capability.",
      },
      {
        heading: "Deep Dive",
        body: `Deep-dive practice: connect ${lessonTitle.toLowerCase()} to ${dailyContext}. First describe the current pattern without judging it. Then identify the smallest decision you can make, the support or constraint that may affect it, and the moment you will review the result. Strong application is not about producing a perfect answer; it is about making your reasoning visible, testing it responsibly, and improving the next attempt with evidence. Consider the difference between a student who says "I need to study more" and one who says "I will review lecture notes for 25 minutes after each class, using the Cornell method, and check recall on Fridays." The second student has a practice; the first has a wish.`,
      },
      {
        heading: "Worked Example",
        body: `Context: A student is experiencing friction around ${theme.toLowerCase()} while balancing coursework, personal responsibilities, and limited attention.\n\nMove: They pause before reacting, make the pattern explicit, and use ${lessonTitle.toLowerCase()} to ${practice}. They choose one low-risk experiment and tell a relevant person what they are testing.\n\nResult: The situation becomes easier to discuss, the next action is visible, and the student has evidence to use in the next review rather than relying on a vague intention. The power is not in the single experiment; it is in the habit of running experiments and learning from each one.`,
      },
      {
        heading: "Key Takeaway",
        body: `A useful ${lessonTitle.toLowerCase()} practice turns ${theme.toLowerCase()} into one observable decision, behaviour, or review point that improves an ordinary university situation. The measure is not how much you know; it is how visibly your behaviour changes in situations that matter.`,
      },
      {
        heading: "Reflection Prompt",
        body: `Where could you practise ${lessonTitle.toLowerCase()} this week—in your lectures, society work, relationships, finances, health, or household routines—and what specific evidence would tell you that the practice is working? Write a concrete plan: the situation, the action, the review time, and the evidence you will look for.`,
      },
    ],
    example: {
      context: `A student is experiencing friction around ${theme.toLowerCase()} while balancing coursework, personal responsibilities, and limited attention. They notice they are reacting to the loudest demand rather than the most important one.`,
      move: `They pause before reacting, make the pattern explicit, and use ${lessonTitle.toLowerCase()} to ${practice}. They choose one low-risk experiment—writing intended outcomes at the top of their daily plan—and tell a relevant person what they are testing.`,
      result: "The situation becomes easier to discuss, the next action is visible, and the student has evidence to use in the next review rather than relying on a vague intention. Over two weeks, they notice fewer missed deadlines and less mental clutter.",
    },
    simulation: {
      prompt: [
        `You are facing a live decision where ${theme.toLowerCase()} is under pressure. What is your best first move?`,
        `A working pattern around ${theme.toLowerCase()} is slowing your progress. Which intervention creates learning without overcorrecting?`,
        `You have one conversation to make ${lessonTitle.toLowerCase()} visible. What should you do?`,
      ][lessonIndex % 3],
      options: [
        [
          "Clarify the outcome, constraint, and next observable action.",
          "Wait until every stakeholder agrees on the full solution.",
          "Add more activity so the issue feels addressed.",
        ],
        [
          "Name the pattern, choose a low-risk experiment, and agree how to review it.",
          "Redesign the entire process before testing one assumption.",
          "Ignore the pattern until the next formal review.",
        ],
        [
          "Describe the evidence, invite the relevant perspective, and confirm one next move.",
          "Give a long explanation without asking for a response.",
          "Avoid the difficult point and hope the context improves.",
        ],
      ][lessonIndex % 3],
      feedback: [
        [
          "Strong move: clarity creates a testable next step.",
          "Consensus can help, but waiting for completeness often increases drift.",
          "Activity without a review point does not create learning.",
        ],
        [
          "Strong move: a small experiment creates evidence without pretending certainty.",
          "Large redesigns can hide which assumption was actually tested.",
          "Avoidance preserves the pattern rather than helping you learn.",
        ],
        [
          "Strong move: evidence and a confirmed next move turn insight into action.",
          "Explanation without exchange does not create alignment.",
          "Avoidance leaves the underlying pattern unexamined.",
        ],
      ][lessonIndex % 3],
    },
    responseTasks: [
      {
        id: "notice",
        prompt: `Name one real university situation where ${lessonTitle.toLowerCase()} matters for you. What happened, and what did you notice?`,
        placeholder: "Describe the situation and the signal you noticed…",
        required: true,
      },
      {
        id: "apply",
        prompt: `Write the specific action you will take to apply ${lessonTitle.toLowerCase()} within the next seven days.`,
        placeholder: "Write one observable action, including when or where you will do it…",
        required: true,
      },
      {
        id: "evidence",
        prompt: "Define the evidence you will review and the question you will ask yourself after the experiment.",
        placeholder: "Describe the result you will look for and how you will review it…",
        required: true,
      },
      {
        id: "experience-choice",
        prompt: "Choose the response that best honours the experiential story and creates a useful next move.",
        placeholder: "Select the response that best fits the story…",
        required: true,
      },
      {
        id: "experience-reflection",
        prompt: "Write what the experiential story brings to mind and how you will carry its lesson into one real university situation.",
        placeholder: "Describe the moment, feeling, or insight you want to carry forward…",
        required: true,
      },
    ],
    deepDive: `Deep-dive practice: connect ${lessonTitle.toLowerCase()} to ${dailyContext}. First describe the current pattern without judging it. Then identify the smallest decision you can make, the support or constraint that may affect it, and the moment you will review the result. Strong application is not about producing a perfect answer; it is about making your reasoning visible, testing it responsibly, and improving the next attempt with evidence.`,
    reflectionPrompt: `Where could you practise ${lessonTitle.toLowerCase()} this week—in your lectures, society work, relationships, finances, health, or household routines—and what specific evidence would tell you that the practice is working?`,
    keyTakeaway: `A useful ${lessonTitle.toLowerCase()} practice turns ${theme.toLowerCase()} into one observable decision, behaviour, or review point that improves an ordinary university situation.`,
    illustration: {
      label: `Signal ${String(moduleId).padStart(2, "0")}.${lessonIndex + 1}`,
      caption: `From ${theme} to an observable university and everyday move.`,
      accent: ["gold", "teal", "plum"][lessonIndex % 3],
      explanatory: `Think of ${lessonTitle.toLowerCase()} as a route map: the situation is the starting point, ${practice} is the next turn, and the review point tells you whether the route is taking you toward the intended outcome.`,
      applicational: `In an ordinary week, use this lens when you are ${dailyContext}. Pause long enough to name the outcome, the constraint, and one small move you can observe before the day ends.`,
      experiential: `Recall a moment when ${theme.toLowerCase()} carried real weight for you. Notice the tone of the room, the pressure in your body, and the first story your mind told. Now imagine choosing ${practice} with enough calm to leave the situation clearer than you found it.`,
      visualUrl: visualAsset.url,
      visualAlt: visualAsset.alt,
      experientialQuestion: `The story asks you to pause inside the pressure of ${theme.toLowerCase()}. Which response best turns that felt insight into a responsible next move?`,
      experientialOptions: [
        `Name what you noticed, choose one small action, and return later to review what changed.`,
        `Wait until the situation feels completely comfortable before deciding what it means.`,
        `Keep the feeling private and move on without testing a different response.`,
      ],
      experientialFeedback: [
        `That response respects the experience and converts it into observable learning.`,
        `Comfort may come later; waiting can leave the original pattern unchanged.`,
        `Private insight becomes useful when it informs a responsible action or conversation.`,
      ],
      experientialReflectionPrompt: `What detail from this story—its atmosphere, pressure, or moment of possibility—connects with your own university life, and what will you do differently because of it?`,
    },
  };
}

function buildPreUniQuizQuestions(
  moduleIndex: number,
  theme: string,
  lessons: PreUniCourseLesson[]
): PreUniQuizQuestion[] {
  const moduleId = `module-${moduleIndex + 1}`;
  return Array.from({ length: 15 }, (_, index) => {
    const lesson = lessons[index % lessons.length];
    const prompts = [
      `After studying ${lesson.title}, what is the most useful first move when applying ${theme}?`,
      `Which evidence would best show that the ${lesson.title.toLowerCase()} practice is working?`,
      `A peer is under pressure around ${theme}. Which response reflects ${lesson.title.toLowerCase()}?`,
      `Which choice best transfers the ${lesson.title.toLowerCase()} lesson into a live university context?`,
    ];
    const answerSets = [
      [
        `Name the intended outcome, choose one observable move, and set a review point.`,
        "Collect more information until the decision feels completely risk-free.",
        "Add more meetings without changing the underlying working pattern.",
        "Leave the current approach untouched so no one has to adapt.",
      ],
      [
        "A broad sense that you are busy and committed.",
        `A visible change connected to ${lesson.title.toLowerCase()} that can be reviewed in the next week.`,
        "A polished document that no one uses to make a decision.",
        "A promise to revisit the issue when the pressure has passed.",
      ],
      [
        "Offer a generic motivational message and move on quickly.",
        "Take ownership of the entire situation so others do not need to contribute.",
        `Make the ${lesson.title.toLowerCase()} pattern explicit, then agree on a small next experiment.`,
        "Delay the conversation until every possible objection has been resolved.",
      ],
      [
        "Memorise the terminology and repeat it in a presentation.",
        "Wait for a formal programme before applying the lesson.",
        "Copy another student's solution without checking the local context.",
        `Apply ${lesson.title.toLowerCase()} to one live decision, behaviour, or review conversation and inspect the result.`,
      ],
    ];
    const correctPosition = (index * 3 + moduleId.length) % 4;
    const base = answerSets[index % answerSets.length];
    const explanationSets = [
      [
        `Correct: this response identifies the intended outcome, makes the next move observable, and creates a review point.`,
        `Not quite: more information can help, but waiting for complete certainty delays a useful decision and test.`,
        `Not quite: additional meetings do not change the underlying pattern unless they produce a clear decision or behaviour.`,
        `Not quite: leaving the pattern untouched provides no evidence that the situation is improving.`,
      ],
      [
        `Not quite: activity and goodwill are useful context, but they do not show whether the target behaviour changed.`,
        `Correct: visible evidence connected to the lesson can be reviewed and improved in the next work cycle.`,
        `Not quite: a polished document matters only if it changes a decision, behaviour, or result.`,
        `Not quite: postponing review removes the feedback needed to learn.`,
      ],
      [
        `Not quite: encouragement without a specific practice does not address the working pattern.`,
        `Not quite: taking over removes ownership and limits learning for the people involved.`,
        `Correct: naming the pattern and agreeing a small experiment turns the lesson into shared action.`,
        `Not quite: delaying until every objection is resolved can prevent a timely, constructive conversation.`,
      ],
      [
        `Not quite: terminology supports understanding, but application requires a visible change in context.`,
        `Not quite: waiting for a formal programme postpones practice that could begin safely now.`,
        `Not quite: another person's solution may not fit the local constraints or intended outcome.`,
        `Correct: transferring the lesson to a live decision or review conversation creates evidence of learning.`,
      ],
    ];
    const options = [...base];
    const explanations = [...explanationSets[index % explanationSets.length]];
    const [correctAnswer] = options.splice(index % 4, 1);
    const [correctExplanation] = explanations.splice(index % 4, 1);
    options.splice(correctPosition, 0, correctAnswer);
    explanations.splice(correctPosition, 0, correctExplanation);
    return {
      id: `pre-uni-${moduleId}-q${index + 1}`,
      prompt: prompts[index % prompts.length],
      options,
      correctOption: correctPosition,
      sourceLessonId: lesson.id,
      sourceLessonTitle: lesson.title,
      explanation: `This question revisits the lesson "${lesson.title}" by connecting ${theme} to an observable action and a review point.`,
      optionExplanations: explanations,
    };
  });
}

function buildPreUniModules(): PreUniCourseModule[] {
  return preUniModuleThemes.map((theme, moduleIndex) => {
    const lessonTitles = preUniLessonBlueprints[moduleIndex + 1] || [];
    const lessons = lessonTitles.map((lessonTitle, lessonIndex) =>
      buildPreUniLesson(moduleIndex, lessonIndex, lessonTitle, theme)
    );
    return {
      id: `module-${moduleIndex + 1}`,
      title: `${moduleIndex + 1}. ${theme}`,
      promise: `Build a repeatable university success practice for ${theme.toLowerCase()}, moving from informed reflection to visible application.`,
      lessons,
      quiz: buildPreUniQuizQuestions(moduleIndex, theme, lessons),
    };
  });
}

export const preUniversityMentorshipCourse: PreUniCourseDefinition = {
  slug: "pre-university-mentorship",
  title: "Pre-University Mentorship Certificate",
  strapline: "Prepare for university with confidence, character, and capability.",
  description:
    "A comprehensive transition course for senior students and freshers covering university life, leadership, interpersonal skills, personal and mental health, communication, careers, and entrepreneurship. Supports character formation, assertiveness, and holistic excellence in education, life, and career.",
  audience: "Senior secondary school students transitioning to university, and first-year university students (freshers).",
  duration: "7 modules · 49 lessons · 7 applied quizzes · 1,470 guided minutes",
  outcomes: [
    "Navigate university academic and social life with confidence.",
    "Practise leadership, assertiveness, and interpersonal effectiveness.",
    "Manage personal wellbeing, mental health, and finances.",
    "Communicate clearly in academic and professional settings.",
    "Explore career pathways and build employability evidence.",
    "Develop an entrepreneurial mindset and innovation capability.",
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