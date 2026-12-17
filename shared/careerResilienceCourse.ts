/* Profound IQ — Professional Certificate in Developing Career Resilience.
 *
 * Enhanced from OpenLearn "Developing Career Resilience" (The Open University,
 * CC BY-NC-SA 4.0). Maps the course's eight weekly themes onto ten executive
 * modules with 80 lessons, each carrying full section copy, exercises,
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

export const CAREER_RESILIENCE_SLUG =
  "professional-certificate-developing-career-resilience";

export const OPENLEARN_ATTRIBUTION =
  "Concepts adapted from OpenLearn, Developing Career Resilience, The Open University (CC BY-NC-SA 4.0).";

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
/* Module 1 — Understanding Career Resilience                               */
/* ------------------------------------------------------------------------ */

const MODULE_1: ModuleEnhancement = {
  headings: [
    "Resilience in Motion, Stay in Motion",
    "Career or Personal, Know the Difference",
    "Spot the Stress, Name the Source",
    "Why It Matters, Every Day",
    "Change Is Constant, Respond Well",
    "Trigger to Action, Break the Chain",
    "Growth and Resilience, Hand in Hand",
    "Week One Insight, Put to Use",
    "Deep Dive Near, Lessons Clear",
    "Worked Example Bright, Learning Light",
    "Key Insight, Just Right",
  ],
  lessonTitles: [
    "What is career resilience?",
    "Personal resilience versus career resilience",
    "Stress factors in your working life",
    "Why career resilience matters today",
    "Career resilience and change",
    "The resilience chain: trigger to behaviour",
    "Career resilience and personal development",
    "Applying career resilience this week",
  ],
  sections: [
    `Career resilience is your ability to adapt, recover, and keep moving forward when your working life meets disruption. This lesson, **{title}**, explores what resilience means in a career context — not as a fixed trait but as a set of responses you can strengthen over time.

Start by naming what career resilience means to you — not as a fixed trait you either have or lack, but as a set of responses you can strengthen over time. Think of a recent workplace disruption and how you responded. That response is your starting point, and every small improvement builds your capacity.` ,    `Personal resilience is about how you cope with life's ups and downs generally. Career resilience is specifically about how you sustain your working life through change, pressure, setbacks, and transition. This lesson, **{title}**, helps you distinguish the two and see where they overlap.

Personal resilience helps you cope with life's general ups and downs; career resilience specifically sustains your working life through change, pressure, setbacks, and transition. The two overlap and reinforce each other, but career resilience focuses on your roles, organisations, and career transitions.` ,    `Stress factors are the events and pressures that test your resilience — workload, job insecurity, difficult relationships, organisational change, or personal circumstances that spill into work. This lesson, **{title}**, guides you in identifying the stress factors most relevant to your own career.

Stress factors are the events and pressures that test your resilience — workload, job insecurity, difficult relationships, organisational change, or personal circumstances that spill into work. Identifying your specific stress factors is the first step to managing them rather than being overwhelmed by them.` ,    `Career resilience is not a nice-to-have; it is a professional necessity. Markets shift, technologies evolve, organisations restructure, and careers rarely follow straight lines. This lesson, **{title}**, explains why resilience determines whether you stall or progress when change arrives.

Career resilience is not a nice-to-have; it is a professional necessity. Markets shift, technologies evolve, organisations restructure, and careers rarely follow straight lines. Your resilience determines whether you stall or progress when change arrives — not just in a crisis, but in everyday working life.` ,    `Change is the one constant in modern careers. This lesson, **{title}**, examines how career resilience shows up when roles evolve, industries transform, or your working environment shifts beneath you.

Change is the one constant in modern careers. Roles evolve, industries transform, and working environments shift beneath you. Career resilience shows up when you respond to those shifts deliberately rather than reactively, keeping your footing even when the ground moves.` ,    `Resilience works like a chain: a trigger creates an interpretation, that interpretation shapes emotion and attention, attention drives behaviour, and behaviour produces consequences. This lesson, **{title}**, shows you how to interrupt an unhelpful chain and choose a more constructive response.

Resilience works like a chain: a trigger creates an interpretation, that interpretation shapes emotion and attention, attention drives behaviour, and behaviour produces consequences. You can interrupt an unhelpful chain at any point — starting with how you interpret the trigger — and choose a more constructive response.` ,    `Your personal development and your career resilience reinforce each other. As you grow your self-awareness, skills, and networks, you build the resources that make you more resilient at work. This lesson, **{title}**, connects the two.

Your personal development and your career resilience reinforce each other. As you grow your self-awareness, skills, and networks, you build the resources that make you more resilient at work. Investing in your development is investing in your resilience.` ,    `This week you have explored what career resilience is, how it differs from personal resilience, and why it matters. This lesson, **{title}**, helps you consolidate your learning and plan one small action you will take next week.

Consolidate what you have learned this week: what career resilience means, how it differs from personal resilience, and why it matters. Plan one small action you will take next week — something specific, observable, and achievable — to start strengthening your resilience.` ,  ],
  objectives: [
    "Explain the meaning of career resilience and how it differs from personal resilience.",
    "Identify the main stress factors affecting your own working life.",
    "Describe why career resilience is essential in a changing world of work.",
  ],
  examples: [
    {
      context: "A teacher notices that organisational restructuring is creating uncertainty about her role.",
      move: "She writes down the specific stress factors — unclear job scope, changed reporting lines, potential redundancy — and rates which are within her control.",
      result: "She moves from vague anxiety to a concrete list of actions she can take, starting with updating her CV and speaking to her line manager.",
    },
    {
      context: "A project manager misses a promotion after a restructure.",
      move: "He treats the setback as data rather than a verdict, reviews the feedback he received, and identifies two skill gaps to address.",
      result: "He secures a development plan with his employer and applies for a similar role six months later with a stronger case.",
    },
  ],
  simulations: [
    {
      prompt: "You receive unexpected news that your team is being restructured. What is your best first response?",
      options: [
        "Assume the worst and begin looking for a new job immediately.",
        "List what you know, what you do not know, and one question to ask your manager.",
        "Wait for official communication and avoid thinking about it in the meantime.",
      ],
      feedback: [
        "Consequence: acting on assumption rather than evidence increases stress and may lead to premature decisions.",
        "Consequence: separating knowns from unknowns creates clarity and gives you a constructive next step.",
        "Consequence: avoidance does not reduce uncertainty; it only delays your ability to prepare.",
      ],
      followUps: [
        {
          prompt: "Your manager confirms some roles may change but gives no timeline. What do you do?",
          options: [
            "Update your CV and network discreetly while staying engaged in your current role.",
            "Reduce your effort because you assume your role is at risk.",
            "Confront your manager repeatedly for more details.",
          ],
          feedback: [
            "Consequence: you protect yourself without disengaging, keeping options open and your reputation intact.",
            "Consequence: disengagement harms your standing and does not improve your position.",
            "Consequence: pressure without boundaries damages the relationship and does not speed up information.",
          ],
        },
        null,
        null,
      ],
    },
  ],
  responseTasks: [
    { prompt: "Name one career change or setback you have experienced. What helped you get through it?", placeholder: "The change was… What helped was…" },
    { prompt: "List three stress factors currently affecting your working life. Mark which ones you can influence.", placeholder: "1. … 2. … 3. …" },
    { prompt: "Write one sentence describing what career resilience means to you personally.", placeholder: "To me, career resilience means…" },
    { prompt: "Identify one small action you will take this week to strengthen your career resilience.", placeholder: "My action is…" },
  ],
  deepDive: "Deep-dive practice: map your career timeline from your first job to today. Mark the moments that required resilience — setbacks, changes, transitions. For each, note what you did, what you learned, and one resource you drew on. Source concepts adapted from OpenLearn, Developing Career Resilience (The Open University), Week 1.",
  reflectionPrompt: "What is one assumption you hold about career resilience that this module has challenged, and what will you do differently as a result?",
  keyTakeaway: "A useful {title} practice: treat career resilience as a developable capability, not a fixed trait — notice stress factors, interrupt unhelpful trigger chains, and choose responses that keep you moving.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall the foundations of career resilience before you flip each card.",
      items: [],
      pairs: [
        { term: "Career resilience", definition: "The ability to adapt, recover, and keep moving forward when your working life meets disruption." },
        { term: "Personal resilience", definition: "General ability to cope with life's ups and downs, not specific to work." },
        { term: "Stress factor", definition: "An event or pressure in your working life that tests your resilience." },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea: career resilience is not a ______.",
      items: [],
      blankedSentence: "Career resilience is not a fixed trait; it is a set of responses you can strengthen over time.",
      answer: "fixed trait",
      hint: "The answer appears in the first section of this lesson.",
      explanation: "Career resilience is developed through practice and reflection, not inherited.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put the steps of the resilience chain in order.",
      items: [
        "A trigger occurs",
        "You form an interpretation",
        "Emotion and attention are shaped",
        "Behaviour follows",
        "Consequences result",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each stress factor as within your control or largely outside your control.",
      items: [],
      buckets: ["Within my control", "Outside my control"],
      pairs: [
        { term: "How I respond to feedback", definition: "Within my control" },
        { term: "Organisational restructure announced by leadership", definition: "Outside my control" },
        { term: "Whether I update my CV and network", definition: "Within my control" },
        { term: "Whether a role is made redundant", definition: "Outside my control" },
        { term: "The skills I choose to develop", definition: "Within my control" },
        { term: "Economic conditions affecting my industry", definition: "Outside my control" },
      ],
      explanation: "Resilience grows when you focus energy on what you can influence and respond constructively to what you cannot.",
    },
    match: {
      kind: "match",
      prompt: "Match each resilience concept to its meaning.",
      items: [],
      pairs: [
        { term: "Trigger chain", definition: "Trigger → interpretation → emotion → behaviour → consequence" },
        { term: "Career resilience", definition: "Sustaining your working life through change, pressure, and setbacks" },
        { term: "Stress factor", definition: "An event or pressure that tests your capacity to cope" },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement: "Career resilience is a set of responses you can strengthen over time.",
      items: [
        "Career resilience is a set of responses you can strengthen over time.",
        "Resilience is something you either have or you do not.",
        "Career resilience matters only during major crises.",
        "Personal resilience and career resilience are identical.",
      ],
      answer: "Career resilience is a set of responses you can strengthen over time.",
      explanation: "This sentence directly states that resilience is developable, not fixed.",
    },
    spotError: {
      kind: "spotError",
      prompt: "One sentence misuses a career resilience concept. Tap the sentence containing the error.",
      items: [],
      sentences: [
        "Career resilience helps you adapt when your working life changes.",
        "Resilience means never experiencing stress at work.",
        "Identifying stress factors is the first step to managing them.",
        "Personal and career resilience overlap but are not the same.",
      ],
      answer: "Resilience means never experiencing stress at work.",
      hint: "Resilience is about responding to stress, not avoiding it entirely.",
      explanation: "Resilience does not eliminate stress; it strengthens your ability to cope with and recover from it.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt: "Compare personal resilience with career resilience.",
      items: [],
      compareLeftTitle: "Personal resilience",
      compareRightTitle: "Career resilience",
      compareLeft: [
        "Coping with life's general ups and downs",
        "Applies across personal and family situations",
        "Broader life context",
      ],
      compareRight: [
        "Sustaining your working life through change and setbacks",
        "Applies specifically to roles, organisations, and transitions",
        "Career and workplace context",
      ],
      statement: "Personal and career resilience reinforce each other but are not identical.",
      statementTrue: true,
      explanation: "Both draw on similar inner resources, but career resilience is focused on the working world.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about career resilience.",
      items: [],
      statement: "Career resilience is only needed during major crises like redundancy.",
      statementTrue: false,
      explanation: "Career resilience is useful every day — for workload pressure, feedback, change, and routine transitions.",
    },
    cloze: {
      kind: "cloze",
      prompt: "Complete the key idea: choose the term that belongs in the blank.",
      items: [],
      blankedSentence: "Career resilience is your ability to ______ when your working life meets disruption.",
      options: ["adapt, recover, and keep moving forward", "avoid all stress and conflict", "stay in the same role forever", "predict every change in advance"],
      answer: "adapt, recover, and keep moving forward",
      explanation: "Resilience is about adaptation and continuation, not avoidance or prediction.",
    },
  },
  quiz: [
    {
      prompt: "What is career resilience?",
      options: [
        "Never experiencing stress at work.",
        "The ability to adapt, recover, and keep moving forward when your working life meets disruption.",
        "Staying in the same role for your entire career.",
        "Avoiding any organisational change.",
      ],
      correctOption: 1,
      explanation: "Career resilience is about adaptation and continuation through disruption, not avoidance.",
      optionExplanations: [
        "Not quite — resilience does not mean never feeling stress.",
        "Correct — resilience means adapting, recovering, and continuing forward.",
        "Not quite — resilience helps you navigate change, not avoid it.",
        "Not quite — change is inevitable; resilience is your response to it.",
      ],
      sourceLessonIndex: 0,
    },
    {
      prompt: "How does career resilience differ from personal resilience?",
      options: [
        "It is identical to personal resilience.",
        "It applies specifically to your working life and career transitions.",
        "It only matters during personal crises.",
        "It is a fixed trait you cannot change.",
      ],
      correctOption: 1,
      explanation: "Career resilience is focused on the workplace, while personal resilience covers life more broadly.",
      optionExplanations: [
        "Not quite — they overlap but differ in focus and context.",
        "Correct — career resilience applies to roles, organisations, and transitions.",
        "Not quite — it matters in everyday work, not just personal crises.",
        "Not quite — resilience is developable, not fixed.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "What is a stress factor in career resilience?",
      options: [
        "A guaranteed way to fail at work.",
        "An event or pressure in your working life that tests your capacity to cope.",
        "Something only senior leaders experience.",
        "An excuse to avoid responsibility.",
      ],
      correctOption: 1,
      explanation: "Stress factors are the events and pressures that challenge your resilience at work.",
      optionExplanations: [
        "Not quite — a stress factor is a challenge, not a predetermined outcome.",
        "Correct — it is an event or pressure that tests your capacity to cope.",
        "Not quite — anyone at any level can face stress factors.",
        "Not quite — identifying stress factors is about management, not excuse-making.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "Why does career resilience matter in today's working world?",
      options: [
        "Careers now follow predictable, straight-line paths.",
        "Markets, technologies, and organisations change constantly.",
        "Resilience is only for people in high-stress jobs.",
        "Change happens rarely and can be ignored.",
      ],
      correctOption: 1,
      explanation: "Constant change makes resilience an essential professional capability, not an optional extra.",
      optionExplanations: [
        "Not quite — modern careers are rarely predictable or linear.",
        "Correct — shifting markets, technologies, and organisations require resilience.",
        "Not quite — resilience benefits everyone, not just high-stress roles.",
        "Not quite — change is frequent and should be anticipated.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "What is the resilience chain?",
      options: [
        "Trigger → interpretation → emotion → behaviour → consequence.",
        "Stress → resignation → job search → new role.",
        "Change → panic → avoidance → recovery.",
        "Feedback → defence → denial → repetition.",
      ],
      correctOption: 1,
      explanation: "The resilience chain shows how a trigger leads through interpretation and emotion to behaviour and consequence.",
      optionExplanations: [
        "Correct — this sequence describes how responses unfold from trigger to consequence.",
        "Not quite — this describes a reaction, not a chain of psychological steps.",
        "Not quite — this skips the interpretation and behaviour steps.",
        "Not quite — this is a defensive pattern, not the resilience chain.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "Which step gives you the most direct control in the resilience chain?",
      options: [
        "The trigger that occurs.",
        "Your interpretation of the trigger.",
        "The consequences that result.",
        "Other people's behaviour.",
      ],
      correctOption: 1,
      explanation: "You cannot control triggers or consequences directly, but you can choose your interpretation and behaviour.",
      optionExplanations: [
        "Not quite — triggers often happen without your control.",
        "Correct — interpretation is where you can pause and choose a response.",
        "Not quite — consequences follow from behaviour, not the other way around.",
        "Not quite — you cannot control other people directly.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "True or false: Career resilience is a fixed trait you either have or you do not.",
      options: ["True", "False"],
      correctOption: 1,
      explanation: "Career resilience is a developable capability strengthened through practice and reflection.",
      optionExplanations: [
        "Correct — resilience grows through deliberate practice.",
        "Not quite — resilience is not fixed; it can be strengthened.",
      ],
      sourceLessonIndex: 0,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 2 — Personal Resilience: Born or Made?                          */
/* ------------------------------------------------------------------ */

const MODULE_2: ModuleEnhancement = {
  headings: [
    "Spot the Resilient, Learn the Signs",
    "Nature or Nurture, Both Play Parts",
    "Learn Resilience, Build It Daily",
    "Grow Your Capacity, Step by Step",
    "Resilience Over Time, Not Overnight",
    "Case Study in Resilience, Real Proof",
    "DNA Is Not Destiny, Practice Is",
    "Week Two Insight, Take It Forward",
    "Deep Dive Near, Lessons Clear",
    "Worked Example Bright, Learning Light",
    "Key Insight, Just Right",
  ],
  lessonTitles: [
    "How do we identify resilient people?",
    "Is resilience in our DNA?",
    "Learning to be resilient",
    "Growing your own capacity for resilience",
    "Your personal resilience through time",
    "A resilience case study",
    "Nature versus nurture in resilience",
    "Applying resilience insights this week",
  ],
  sections: [
    `Resilient people are not those who never struggle. They are people who notice difficulty, respond constructively, and recover. This lesson, **{title}**, shows you the observable signs of resilience — emotional regulation, problem focus, help-seeking, and learning from setbacks — so you can recognise them in yourself and others.

Resilient people are not those who never struggle. They are people who notice difficulty, respond constructively, and recover. Look for observable signs — emotional regulation, problem focus, help-seeking, and learning from setbacks — in yourself and others. These are behaviours you can recognise and cultivate.` ,    `The question of whether resilience is genetic or learned has a practical answer: both. Some temperament is inherited, but resilience is largely built through experience, relationships, and deliberate practice. This lesson, **{title}**, separates what is fixed from what is changeable.

Some temperament is inherited, but resilience is largely built through experience, relationships, and deliberate practice. Your genes may shape your starting point, but your habits, environment, and choices shape where you end up. Focus on what you can influence.` ,    `Resilience is learned the way any capability is learned — through repeated effort, feedback, and reflection. This lesson, **{title}**, shows how exposure to manageable challenges, supportive relationships, and structured reflection build resilience over time.

Resilience is learned the way any capability is learned — through repeated effort, feedback, and reflection. Exposure to manageable challenges, supportive relationships, and structured reflection build resilience over time. Treat every challenge as practice, not a test.` ,    `You can grow your resilience capacity deliberately. This lesson, **{title}**, covers practical ways to stretch your coping range: small experiments, reframing, skill-building, and recovery routines that expand what you can handle.

You can grow your resilience capacity deliberately through small experiments, reframing, skill-building, and recovery routines. Stretch your coping range gradually. A setback that felt overwhelming at twenty may be manageable at forty — not because you are older, but because you have built resources.` ,    `Resilience changes across your lifespan. A setback that felt overwhelming at twenty may be manageable at forty, not because you are older but because you have built resources. This lesson, **{title}**, helps you map your own resilience journey.

Resilience changes across your lifespan. Map your own resilience journey — the setbacks, the recoveries, the lessons learned. Your capacity grows as you accumulate experiences, resources, and coping strategies. Track your progress so you can see how far you have come.` ,    `Real resilience is best understood through real stories. This lesson, **{title}**, presents a case study of someone who navigated a major career setback and rebuilt — showing the choices, supports, and mindset shifts that made the difference.

Real resilience is best understood through real stories. Study how someone navigated a major career setback and rebuilt — the choices, supports, and mindset shifts that made the difference. Their story is evidence that resilience is not just theory; it is practice.` ,    `Resilience is not determined by your DNA alone. Your genes may shape your starting point, but your habits, environment, and choices shape where you end up. This lesson, **{title}**, brings together nature and nurture with a practical emphasis on what you can influence.

Your genes may shape your starting point, but they do not determine your destination. Habits, environment, and choices shape your resilience outcomes. You are not stuck with the resilience you were born with — you can develop it.` ,    `This week you have explored whether resilience is innate or learned, how it grows, and what real resilience looks like. This lesson, **{title}**, helps you consolidate and plan your next resilience experiment.

Consolidate what you have explored this week: whether resilience is innate or learned, how it grows, and what real resilience looks like. Plan your next resilience experiment — one small, deliberate action you will take this week to stretch your capacity.` ,  ],
  objectives: [
    "Identify observable signs of resilience in yourself and others.",
    "Explain how resilience is both influenced by temperament and built through practice.",
    "Identify practical ways to grow your own resilience capacity.",
  ],
  examples: [
    {
      context: "A nurse receives critical feedback from a patient's family.",
      move: "She listens without becoming defensive, asks what could be done differently, and discusses it with her mentor.",
      result: "She improves her communication approach and feels more confident handling difficult conversations.",
    },
    {
      context: "An accountant loses a major client unexpectedly.",
      move: "He reviews what happened, contacts his network, and updates his services offering within two weeks.",
      result: "He secures two new clients within a month and treats the loss as a business development signal.",
    },
  ],
  simulations: [
    {
      prompt: "A colleague says resilient people are 'just born that way'. How do you respond?",
      options: [
        "Agree — some people are naturally resilient and others are not.",
        "Explain that while temperament plays a role, resilience is largely built through practice and experience.",
        "Dismiss the conversation as unimportant.",
      ],
      feedback: [
        "Consequence: the idea that resilience is fixed discourages growth and effort.",
        "Consequence: you correct a misconception with evidence and invite a more useful conversation.",
        "Consequence: you miss the chance to share a helpful perspective.",
      ],
      followUps: [
        {
          prompt: "They ask how someone can start building resilience if they feel stuck.",
          options: [
            "Suggest one small, manageable challenge they can try this week, with a plan to reflect on it.",
            "Tell them to wait until they feel more confident before trying anything.",
            "Recommend a long course of therapy as the only option.",
          ],
          feedback: [
            "Consequence: a small experiment creates evidence of capability without overwhelming them.",
            "Consequence: waiting for confidence often means waiting indefinitely.",
            "Consequence: therapy can help, but it is not the only route to building resilience.",
          ],
        },
        null,
        null,
      ],
    },
  ],
  responseTasks: [
    { prompt: "Think of someone you consider resilient. What specific behaviours do they show when things go wrong?", placeholder: "They…" },
    { prompt: "Recall a time you bounced back from a setback. What did you do differently the second time?", placeholder: "The setback was… I did…" },
    { prompt: "Identify one resilience habit you want to practise this week.", placeholder: "My habit is…" },
    { prompt: "Describe how your resilience has changed over the past five years.", placeholder: "Five years ago… Now…" },
  ],
  deepDive: "Deep-dive practice: interview one person you consider resilient — a colleague, friend, or family member. Ask them to describe a difficult work situation, how they responded, what supported them, and what they learned. Record three insights you can apply to your own career. Source concepts adapted from OpenLearn, Developing Career Resilience (The Open University), Week 2.",
  reflectionPrompt: "What is one belief you hold about your own resilience that might be holding you back, and what evidence could challenge it?",
  keyTakeaway: "A useful {title} practice: resilience is built, not inherited — notice resilient behaviours, stretch your capacity through small experiments, and track your growth over time.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall the nature and nurture of resilience before you flip each card.",
      items: [],
      pairs: [
        { term: "Resilient person", definition: "Someone who notices difficulty, responds constructively, and recovers." },
        { term: "Nature versus nurture", definition: "The balance between inherited temperament and learned resilience." },
        { term: "Resilience capacity", definition: "The range of challenges you can handle and recover from." },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea: resilience is ______.",
      items: [],
      blankedSentence: "Resilience is built through experience, relationships, and deliberate practice.",
      answer: "built through experience, relationships, and deliberate practice",
      hint: "The answer appears in the second section of this lesson.",
      explanation: "Resilience is not purely genetic; it is developed through lived experience and practice.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put the steps for growing resilience in order.",
      items: [
        "Identify a manageable challenge",
        "Try a small experiment",
        "Reflect on what happened",
        "Adjust and repeat",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each factor as inherited temperament or learned resilience skill.",
      items: [],
      buckets: ["Inherited temperament", "Learned skill"],
      pairs: [
        { term: "Emotional reactivity", definition: "Inherited temperament" },
        { term: "Reframing a setback", definition: "Learned skill" },
        { term: "Seeking support from others", definition: "Learned skill" },
        { term: "Baseline anxiety level", definition: "Inherited temperament" },
        { term: "Problem-solving under pressure", definition: "Learned skill" },
        { term: "Natural optimism", definition: "Inherited temperament" },
      ],
      explanation: "Temperament gives you a starting point, but skills determine how far you can grow.",
    },
    match: {
      kind: "match",
      prompt: "Match each resilience-building approach to what it develops.",
      items: [],
      pairs: [
        { term: "Small experiments", definition: "Evidence that you can handle challenge" },
        { term: "Reframing", definition: "A more constructive interpretation of events" },
        { term: "Recovery routines", definition: "Capacity to bounce back after effort" },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement: "Resilience is built through experience, relationships, and deliberate practice.",
      items: [
        "Resilience is built through experience, relationships, and deliberate practice.",
        "Some people are born resilient and others are not.",
        "Resilience cannot be developed after childhood.",
        "Genetics determine all of your resilience.",
      ],
      answer: "Resilience is built through experience, relationships, and deliberate practice.",
      explanation: "This sentence directly states that resilience is developable.",
    },
    spotError: {
      kind: "spotError",
      prompt: "One sentence misuses a resilience concept. Tap the sentence containing the error.",
      items: [],
      sentences: [
        "Resilient people recover from setbacks.",
        "You are born with a fixed level of resilience that never changes.",
        "Small experiments help build resilience.",
        "Supportive relationships strengthen resilience.",
      ],
      answer: "You are born with a fixed level of resilience that never changes.",
      hint: "Resilience can grow through experience and practice.",
      explanation: "Resilience is not fixed; it changes over time through deliberate effort and experience.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt: "Compare inherited temperament with learned resilience skills.",
      items: [],
      compareLeftTitle: "Inherited temperament",
      compareRightTitle: "Learned resilience skills",
      compareLeft: [
        "Baseline emotional reactivity",
        "Natural optimism or caution",
        "Starting point, not destination",
      ],
      compareRight: [
        "Reframing and problem-solving",
        "Help-seeking and recovery habits",
        "Developed through practice and experience",
      ],
      statement: "Temperament shapes your starting point, but skills determine your resilience trajectory.",
      statementTrue: true,
      explanation: "You can influence your resilience far more through learned skills than through inherited traits.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about resilience.",
      items: [],
      statement: "Resilient people never experience stress or anxiety.",
      statementTrue: false,
      explanation: "Resilient people experience stress like everyone else; they differ in how they respond and recover.",
    },
    cloze: {
      kind: "cloze",
      prompt: "Complete the key idea: choose the term that belongs in the blank.",
      items: [],
      blankedSentence: "Resilience is shaped by both ______ and ______.",
      options: ["nature and nurture", "luck and chance", "money and status", "age and seniority"],
      answer: "nature and nurture",
      explanation: "Temperament (nature) and experience/practice (nurture) both shape resilience.",
    },
  },
  quiz: [
    {
      prompt: "What is a key sign of a resilient person?",
      options: [
        "They never feel stressed or upset.",
        "They notice difficulty and respond constructively.",
        "They avoid all challenging situations.",
        "They handle everything alone without help.",
      ],
      correctOption: 1,
      explanation: "Resilient people are defined by their response to difficulty, not by its absence.",
      optionExplanations: [
        "Not quite — resilient people feel stress like everyone else.",
        "Correct — they notice and respond rather than avoid or collapse.",
        "Not quite — avoidance is not resilience.",
        "Not quite — help-seeking is part of resilience.",
      ],
      sourceLessonIndex: 0,
    },
    {
      prompt: "How are nature and nurture related to resilience?",
      options: [
        "Resilience is entirely genetic.",
        "Temperament provides a starting point, but practice builds most of your resilience.",
        "Only nurture matters; genetics play no role.",
        "Resilience cannot be changed after childhood.",
      ],
      correctOption: 1,
      explanation: "Inherited traits influence your starting point, but learned skills and experience determine your resilience trajectory.",
      optionExplanations: [
        "Not quite — genetics are only part of the picture.",
        "Correct — both matter, but practice and experience are highly influential.",
        "Not quite — temperament plays a real role in baseline reactivity.",
        "Not quite — resilience develops throughout life.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "How is resilience best learned?",
      options: [
        "By reading about it once.",
        "Through repeated effort, feedback, and reflection.",
        "By avoiding all difficult situations.",
        "By waiting for a crisis to test you.",
      ],
      correctOption: 1,
      explanation: "Resilience is built through practice, like any other capability.",
      optionExplanations: [
        "Not quite — knowledge alone does not build capability.",
        "Correct — repeated effort with reflection builds resilience.",
        "Not quite — avoidance prevents growth.",
        "Not quite — you do not need a crisis to practise resilience.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "What does growing your resilience capacity mean?",
      options: [
        "Never feeling overwhelmed again.",
        "Expanding the range of challenges you can handle and recover from.",
        "Eliminating all stressors from your life.",
        "Working longer hours without rest.",
      ],
      correctOption: 1,
      explanation: "Growing capacity means widening what you can cope with, not removing all difficulty.",
      optionExplanations: [
        "Not quite — resilience is about coping, not never struggling.",
        "Correct — you expand your coping range through practice.",
        "Not quite — stressors cannot all be eliminated.",
        "Not quite — overwork reduces resilience rather than building it.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "How does resilience change over time?",
      options: [
        "It stays exactly the same throughout life.",
        "It grows as you accumulate experiences, resources, and coping strategies.",
        "It only declines with age.",
        "It is fixed by age twenty-five.",
      ],
      correctOption: 1,
      explanation: "Resilience is dynamic — it changes as you build resources and face different challenges.",
      optionExplanations: [
        "Not quite — resilience is not static across the lifespan.",
        "Correct — experiences and resources build resilience over time.",
        "Not quite — resilience can grow at any age.",
        "Not quite — there is no fixed age limit for resilience development.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt: "True or false: Your DNA determines your resilience completely.",
      options: ["True", "False"],
      correctOption: 1,
      explanation: "Genes influence temperament, but habits, environment, and choices shape resilience outcomes.",
      optionExplanations: [
        "Correct — DNA is not destiny for resilience.",
        "Not quite — genetics influence but do not determine resilience.",
      ],
      sourceLessonIndex: 6,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 3 — Assessing Your Resilience                                   */
/* ------------------------------------------------------------------ */

const MODULE_3: ModuleEnhancement = {
  headings: [
    "Check Your Baseline, Know Your Starting Point",
    "Models That Help, Not Just Labels",
    "Quiz Your Resilience, Learn the Patterns",
    "Values First, Direction Second",
    "Feedback Is Data, Not Judgment",
    "Recruiters Look for Resilience Signals",
    "Rejection Hurts, Response Matters",
    "Week Three Insight, Take It Forward",
    "Deep Dive Near, Lessons Clear",
    "Worked Example Bright, Learning Light",
    "Key Insight, Just Right",
  ],
  lessonTitles: [
    "Reflecting on your current resilience",
    "Models of resilience",
    "Resilience quizzes",
    "Understanding your values",
    "Collecting feedback",
    "How recruiters assess your resilience",
    "Coping with rejection",
    "Applying resilience assessment this week",
  ],
  sections: [
    `You cannot strengthen what you do not measure. This lesson, **{title}**, helps you take stock of your current resilience — where you are strong, where you are vulnerable, and what patterns repeat across your career.

You cannot strengthen what you do not measure. Take stock of your current resilience — where you are strong, where you are vulnerable, and what patterns repeat across your career. Honest self-assessment is the foundation of targeted improvement.` ,    `Resilience models give you a language for describing what you observe. This lesson, **{title}**, introduces practical frameworks — protective factors, risk factors, and the resilience balance — so you can assess yourself with more precision.

Resilience models give you a language for describing what you observe — protective factors, risk factors, and the resilience balance. Use these frameworks to assess yourself with more precision and to talk about resilience with clarity.` ,    `Self-assessment quizzes are conversation starters, not verdicts. This lesson, **{title}**, shows how to use resilience questionnaires to identify patterns, not to label yourself permanently.

Self-assessment quizzes are conversation starters, not verdicts. Use resilience questionnaires to identify patterns, not to label yourself permanently. Look for themes in your responses rather than fixating on any single score.` ,    `Your values are the compass that guides resilient choices. When you know what matters — security, creativity, autonomy, service, status — you can spot which threats are truly significant and which are noise. This lesson, **{title}**, helps you clarify your core career values.

Your values are the compass that guides resilient choices. When you know what matters — security, creativity, autonomy, service, status — you can spot which threats are truly significant and which are noise. Clarify your core career values so they inform your decisions.` ,    `Feedback from others reveals blind spots you cannot see alone. This lesson, **{title}**, shows how to collect useful feedback from colleagues, managers, and mentors without becoming defensive.

Feedback from others reveals blind spots you cannot see alone. Collect useful feedback from colleagues, managers, and mentors without becoming defensive. Treat it as information about how you are experienced, not as a judgment of your worth.` ,    `Recruiters assess resilience because work is unpredictable. They look for evidence of recovery, adaptation, and learning — not perfection. This lesson, **{title}**, reveals what they listen for in interviews and CVs.

Recruiters assess resilience because work is unpredictable. They look for evidence of recovery, adaptation, and learning — not perfection. Your CV and interview stories should show how you have responded to setbacks and what you have learned from them.` ,    `Rejection is inevitable in careers — jobs, promotions, projects, ideas. This lesson, **{title}**, teaches you to separate rejection of a proposal from rejection of your worth, and to respond in ways that preserve future options.

Rejection is inevitable in careers — jobs, promotions, projects, ideas. Separate rejection of a proposal from rejection of your worth. Respond in ways that preserve future options: ask for feedback, reflect, and apply what you learn.` ,    `This week you have assessed your resilience from multiple angles — self-reflection, models, values, feedback, and market signals. This lesson, **{title}**, helps you consolidate your findings into a personal resilience profile.

Consolidate your findings into a personal resilience profile. You have assessed yourself from multiple angles — self-reflection, models, values, feedback, and market signals. Identify your top strengths and your two priority development areas.` ,  ],
  objectives: [
    "Assess your current resilience using self-reflection and models.",
    "Clarify your core career values and how they shape resilient choices.",
    "Collect and use feedback from others to identify resilience blind spots.",
  ],
  examples: [
    {
      context: "A marketing specialist applies for three roles and is rejected from all.",
      move: "She asks one recruiter for specific feedback, reviews her CV against job descriptions, and identifies that she undersells her campaign results.",
      result: "She rewrites her CV with quantified achievements and secures two interviews in the next month.",
    },
    {
      context: "A team leader receives feedback that he becomes quiet under pressure.",
      move: "He asks two trusted colleagues for examples, then practises stating his view early in meetings.",
      result: "His team reports clearer direction during busy periods, and he feels more in control.",
    },
  ],
  simulations: [
    {
      prompt: "You are rejected after a final interview for a role you wanted. What is your best first response?",
      options: [
        "Assume you are not good enough and stop applying.",
        "Ask for feedback, review the process objectively, and plan your next application.",
        "Contact the employer to argue the decision.",
      ],
      feedback: [
        "Consequence: one rejection becomes a self-fulfilling prophecy and reduces future effort.",
        "Consequence: feedback turns rejection into information, and re-application keeps momentum.",
        "Consequence: arguing damages your professional reputation and closes future doors.",
      ],
      followUps: [
        {
          prompt: "The recruiter says you were strong but another candidate had more direct experience. What do you do?",
          options: [
            "Thank them, ask to be considered for future roles, and note the experience gap to address.",
            "Assume they are being polite and ignore the feedback.",
            "Apply to the same role again immediately without changes.",
          ],
          feedback: [
            "Consequence: you preserve the relationship and identify a concrete development area.",
            "Consequence: you discard useful information and miss a chance to improve.",
            "Consequence: repeating the same approach without change is unlikely to produce a different result.",
          ],
        },
        null,
        null,
      ],
    },
  ],
  responseTasks: [
    { prompt: "Rate your resilience on a scale of 1–10 for these areas: handling setbacks, adapting to change, seeking support, staying optimistic.", placeholder: "Setbacks: … Change: … Support: … Optimism: …" },
    { prompt: "List your top three career values. Give one example of each showing up in your work.", placeholder: "1. … Example: … 2. … Example: … 3. … Example: …" },
    { prompt: "Identify one person from whom you will request feedback this week. What will you ask?", placeholder: "Person: … Question: …" },
    { prompt: "Write one rejection you have faced and one thing you learned from it.", placeholder: "Rejection: … Lesson: …" },
  ],
  deepDive: "Deep-dive practice: complete a personal resilience audit. Rate yourself on ten resilience indicators (adaptability, optimism, problem-solving, support-seeking, emotional regulation, purpose, self-efficacy, persistence, flexibility, recovery). For your two lowest scores, name one habit you will practise for 30 days. Source concepts adapted from OpenLearn, Developing Career Resilience (The Open University), Week 3.",
  reflectionPrompt: "What did your resilience assessment reveal about you that surprised you, and what will you do with that insight?",
  keyTakeaway: "A useful {title} practice: assess your resilience honestly, clarify your values, gather feedback, and treat rejection as information rather than verdict.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall resilience assessment essentials before you flip each card.",
      items: [],
      pairs: [
        { term: "Resilience audit", definition: "A structured self-assessment of your current resilience strengths and gaps." },
        { term: "Career values", definition: "The principles that matter most to you in your working life." },
        { term: "Feedback blind spot", definition: "A strength or weakness others see that you do not." },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea: treat rejection as ______.",
      items: [],
      blankedSentence: "Treat rejection as information rather than a verdict on your worth.",
      answer: "information rather than a verdict on your worth",
      hint: "The answer appears in the seventh section of this lesson.",
      explanation: "Rejection tells you about a specific situation, not your overall value as a professional.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put the steps for collecting useful feedback in order.",
      items: [
        "Choose one or two trusted people",
        "Ask a specific, open question",
        "Listen without defending or explaining",
        "Note what you hear and identify patterns",
        "Decide what action to take",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each statement as a values-based response or a fear-based response to career change.",
      items: [],
      buckets: ["Values-based", "Fear-based"],
      pairs: [
        { term: "I will take this role because it aligns with my value of creativity.", definition: "Values-based" },
        { term: "I will stay in this job because I am afraid of not finding another.", definition: "Fear-based" },
        { term: "I will decline this opportunity because it conflicts with my value of work-life balance.", definition: "Values-based" },
        { term: "I will not apply because I assume I will be rejected.", definition: "Fear-based" },
        { term: "I will negotiate for better terms because I value fair compensation.", definition: "Values-based" },
        { term: "I will avoid networking because I fear looking desperate.", definition: "Fear-based" },
      ],
      explanation: "Values-based choices move you toward what matters; fear-based choices move you away from what you dread.",
    },
    match: {
      kind: "match",
      prompt: "Match each resilience assessment source to what it reveals.",
      items: [],
      pairs: [
        { term: "Self-reflection", definition: "Your own awareness of patterns and responses" },
        { term: "Feedback from others", definition: "Blind spots and external perceptions" },
        { term: "Values clarification", definition: "What matters most and guides decisions" },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement: "Treat rejection as information rather than a verdict on your worth.",
      items: [
        "Treat rejection as information rather than a verdict on your worth.",
        "Rejection means you are unemployable.",
        "One failed interview defines your career.",
        "Never ask for feedback after rejection.",
      ],
      answer: "Treat rejection as information rather than a verdict on your worth.",
      explanation: "This sentence directly states the constructive approach to rejection.",
    },
    spotError: {
      kind: "spotError",
      prompt: "One sentence misuses a resilience assessment concept. Tap the sentence containing the error.",
      items: [],
      sentences: [
        "Resilience quizzes identify patterns, not permanent labels.",
        "Your values have no bearing on which job rejections matter most.",
        "Feedback reveals blind spots you cannot see alone.",
        "Recruiters look for evidence of recovery and adaptation.",
      ],
      answer: "Your values have no bearing on which job rejections matter most.",
      hint: "Values determine which opportunities feel like losses and which feel like near-misses.",
      explanation: "Your values shape how you interpret rejection — a values-aligned role rejection stings more than a misaligned one.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt: "Compare self-assessment with external feedback for resilience.",
      items: [],
      compareLeftTitle: "Self-assessment",
      compareRightTitle: "External feedback",
      compareLeft: [
        "Your own perception of strengths and gaps",
        "Private and immediate",
        "Can include blind spots",
      ],
      compareRight: [
        "How others experience your resilience",
        "Requires trust and courage to request",
        "Reveals patterns you miss yourself",
      ],
      statement: "Used together, self-assessment and feedback give a fuller resilience picture than either alone.",
      statementTrue: true,
      explanation: "Self-assessment reveals your internal experience; feedback reveals your external impact.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about resilience assessment.",
      items: [],
      statement: "A resilience quiz score is a permanent label of your capability.",
      statementTrue: false,
      explanation: "Quiz scores are snapshots that identify patterns, not fixed judgments of your worth or potential.",
    },
    cloze: {
      kind: "cloze",
      prompt: "Complete the key idea: choose the term that belongs in the blank.",
      items: [],
      blankedSentence: "Your ______ are the compass that guides resilient career choices.",
      options: ["values", "salary", "job title", "CV"],
      answer: "values",
      explanation: "Values clarify what matters, helping you distinguish significant threats from noise.",
    },
  },
  quiz: [
    {
      prompt: "What is the purpose of a resilience audit?",
      options: [
        "To label you as resilient or not resilient.",
        "To identify your current strengths, gaps, and patterns.",
        "To compare you with other professionals.",
        "To predict your future salary.",
      ],
      correctOption: 1,
      explanation: "A resilience audit is a diagnostic tool, not a judgment or ranking.",
      optionExplanations: [
        "Not quite — it is not a pass/fail label.",
        "Correct — it reveals where you are strong and where you need support.",
        "Not quite — it is personal, not comparative.",
        "Not quite — it does not predict earnings.",
      ],
      sourceLessonIndex: 0,
    },
    {
      prompt: "How do career values relate to resilience?",
      options: [
        "They have no connection to resilience.",
        "They help you distinguish significant setbacks from minor disappointments.",
        "They make you less resilient by creating rigid expectations.",
        "They matter only when you are choosing a first job.",
      ],
      correctOption: 1,
      explanation: "Values guide which career threats matter most and which responses align with what you care about.",
      optionExplanations: [
        "Not quite — values are central to resilient decision-making.",
        "Correct — values act as a filter for what deserves your resilience energy.",
        "Not quite — clarity about values increases, not decreases, resilience.",
        "Not quite — values matter throughout your career.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "What is the best way to use resilience quiz results?",
      options: [
        "As a permanent measure of your capability.",
        "As conversation starters to identify patterns and areas to work on.",
        "To compare yourself with colleagues.",
        "To include on your CV as a credential.",
      ],
      correctOption: 1,
      explanation: "Quiz results highlight patterns; they are not verdicts or credentials.",
      optionExplanations: [
        "Not quite — results are snapshots, not fixed labels.",
        "Correct — they are diagnostic tools for growth.",
        "Not quite — they are personal, not comparative.",
        "Not quite — they are not formal credentials.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "What should you do when collecting feedback about your resilience?",
      options: [
        "Defend your actions and explain why the feedback is wrong.",
        "Listen without defending, note what you hear, and look for patterns.",
        "Ask only people who will say positive things.",
        "Ignore feedback that surprises you.",
      ],
      correctOption: 1,
      explanation: "Useful feedback requires listening openly and looking for repeated themes.",
      optionExplanations: [
        "Not quite — defending closes the conversation and loses information.",
        "Correct — open listening and pattern-seeking yield the most useful data.",
        "Not quite — only positive feedback misses blind spots.",
        "Not quite — surprising feedback is often the most valuable.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt: "What do recruiters look for when assessing resilience?",
      options: [
        "A flawless career with no setbacks.",
        "Evidence of recovery, adaptation, and learning from challenges.",
        "The longest tenure at a single employer.",
        "Never having changed jobs.",
      ],
      correctOption: 1,
      explanation: "Recruiters value how you respond to difficulty, not an absence of difficulty.",
      optionExplanations: [
        "Not quite — a flawless history is rare and not the point.",
        "Correct — they look for evidence of bouncing back and learning.",
        "Not quite — tenure alone does not indicate resilience.",
        "Not quite — job changes can demonstrate adaptability.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "True or false: Rejection of a job application is a verdict on your worth as a professional.",
      options: ["True", "False"],
      correctOption: 1,
      explanation: "Rejection reflects a specific fit or decision, not your overall professional value.",
      optionExplanations: [
        "Correct — rejection is information about one situation, not a judgment of you.",
        "Not quite — rejection does not define your worth.",
      ],
      sourceLessonIndex: 6,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 4 — Career Resilience and External Challenges                   */
/* ------------------------------------------------------------------ */

const MODULE_4: ModuleEnhancement = {
  headings: [
    "World Shifts, Your Response Shifts Too",
    "Climate Disruption, Career Adaptation",
    "Shocks and Surprises, Plan Anyway",
    "Politics and Policy, Read the Signals",
    "Workforce Changes, Read the Room",
    "Technology Advances, Skill Accordingly",
    "Flexible Working, Design Your Edge",
    "Week Four Insight, Take It Forward",
    "Deep Dive Near, Lessons Clear",
    "Worked Example Bright, Learning Light",
    "Key Insight, Just Right",
  ],
  lessonTitles: [
    "Career resilience when the world changes",
    "Climate change and environmental disruption",
    "Catastrophic events and unexpected shocks",
    "Political events and policy change",
    "Changing workplace demographics",
    "Advances in technology and AI",
    "Flexible working and new employment models",
    "Applying external challenge resilience this week",
  ],
  sections: [
    `Some challenges are beyond any individual's control. This lesson, **{title}**, helps you distinguish global and societal shifts from personal setbacks, and focus your resilience energy where it can make a difference.

Climate change affects careers through disrupted supply chains, changing regulations, new green roles, and physical risks to workplaces. Assess whether your industry is exposed and identify skills that might future-proof you. Position yourself ahead of the shift rather than reacting to it.` ,    `Climate change affects careers through disrupted supply chains, changing regulations, new green roles, and physical risks to workplaces. This lesson, **{title}**, shows how to assess whether your industry is exposed and what skills might future-proof you.

Catastrophic events — pandemics, natural disasters, economic crashes — create sudden career disruption. Prepare with financial buffers, portable skills, and networks that sustain you when the unexpected happens. You cannot predict shocks, but you can reduce your vulnerability to them.` ,    `Catastrophic events — pandemics, natural disasters, economic crashes — create sudden career disruption. This lesson, **{title}**, covers practical preparation: financial buffers, portable skills, and networks that sustain you when the unexpected happens.

Political decisions shape labour markets, immigration rules, public sector funding, and industry regulation. Track policy signals relevant to your career and adjust your plans accordingly. Awareness of the policy landscape gives you time to adapt before changes hit.` ,    `Political decisions shape labour markets, immigration rules, public sector funding, and industry regulation. This lesson, **{title}**, helps you track policy signals relevant to your career and adjust your plans accordingly.

Workplace demographics are shifting — longer working lives, multigenerational teams, migration, and changing expectations. Demographic change creates both challenges and opportunities. Understand the shifts in your sector and position yourself to benefit from them.` ,    `Workplace demographics are shifting — longer working lives, multigenerational teams, migration, and changing expectations. This lesson, **{title}**, shows how demographic change creates both challenges and opportunities for your career.

Technology and AI are transforming how work happens. Assess which parts of your role are likely to change and build complementary skills rather than competing with automation. Focus on what humans do well — judgment, empathy, complex communication — and let technology handle the rest.` ,    `Technology and AI are transforming how work happens. This lesson, **{title}**, helps you assess which parts of your role are likely to change and how to build complementary skills rather than compete with automation.

Flexible working — remote, hybrid, portfolio, gig — changes how careers are built. Maintain visibility, relationships, and progression when you are not always in the same room as colleagues. Design your working pattern deliberately so it serves your resilience, not just your convenience.` ,    `Flexible working — remote, hybrid, portfolio, gig — changes how careers are built. This lesson, **{title}**, explores how to maintain visibility, relationships, and progression when you are not always in the same room as colleagues.

Consolidate what you have explored: global, technological, political, and demographic trends affecting your career. Identify which external trends matter most to your own career and name one concrete preparation step for each.` ,    `This week you have explored external challenges to career resilience — global, technological, political, and demographic. This lesson, **{title}**, helps you consolidate and identify which external trends matter most to your own career.

Employer decisions — restructures, redundancies, mergers, leadership changes — can reshape your career overnight. Respond constructively when your organisation changes around you. You cannot control the change, but you can control your preparation and your response.` ,  ],
  objectives: [
    "Identify external trends and events that can affect your career resilience.",
    "Assess your own exposure to specific external challenges in your industry.",
    "Plan practical responses to external changes within your control.",
  ],
  examples: [
    {
      context: "A retail manager sees automation reducing checkout roles in her sector.",
      move: "She researches customer experience and e-commerce management roles, then completes a short course in digital retail operations.",
      result: "She transitions to an online retail team lead role before her current position is affected.",
    },
    {
      context: "A policy change reduces public funding for a community programme.",
      move: "A programme coordinator diversifies funding sources and builds relationships with private sector partners.",
      result: "The programme continues operating with a mixed funding model despite the public cut.",
    },
  ],
  simulations: [
    {
      prompt: "News reports that your industry is facing major disruption from new technology. What do you do first?",
      options: [
        "Assume your job is safe and continue as before.",
        "Research how the technology is being used in your field and identify one skill to build.",
        "Immediately resign before any changes happen.",
      ],
      feedback: [
        "Consequence: assuming safety leaves you unprepared if change arrives faster than expected.",
        "Consequence: informed preparation keeps your options open and your skills relevant.",
        "Consequence: resigning without a plan trades one uncertainty for a greater one.",
      ],
      followUps: [
        {
          prompt: "You identify a skill gap but cannot afford a full qualification. What do you do?",
          options: [
            "Use free or low-cost online resources, employer training, and on-the-job practice to build the skill.",
            "Wait until you can afford the full qualification before acting.",
            "Assume the skill is not important if you cannot study formally.",
          ],
          feedback: [
            "Consequence: incremental, affordable learning keeps you moving without financial strain.",
            "Consequence: waiting delays your readiness and may miss the window of opportunity.",
            "Consequence: informal learning can be just as valuable as formal credentials.",
          ],
        },
        null,
        null,
      ],
    },
  ],
  responseTasks: [
    { prompt: "List three external trends that could affect your industry in the next five years.", placeholder: "1. … 2. … 3. …" },
    { prompt: "Identify one trend where you have some control or influence. What is one action you can take?", placeholder: "Trend: … Action: …" },
    { prompt: "Describe one portable skill you have that would be valuable in a different sector.", placeholder: "Skill: … How it transfers: …" },
    { prompt: "Plan one step to strengthen your financial buffer for unexpected career disruption.", placeholder: "My step is…" },
  ],
  deepDive: "Deep-dive practice: conduct an external resilience scan for your career. List the global, technological, political, and demographic trends affecting your industry. For the two most relevant, assess your exposure and name one concrete preparation step for each. Source concepts adapted from OpenLearn, Developing Career Resilience (The Open University), Week 4.",
  reflectionPrompt: "Which external trend concerns you most about your career, and what is one practical step you can take this month to reduce your vulnerability?",
  keyTakeaway: "A useful {title} practice: scan external trends, assess your exposure, build portable skills and buffers, and respond where you have influence rather than worrying where you do not.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall external resilience concepts before you flip each card.",
      items: [],
      pairs: [
        { term: "Portable skill", definition: "A skill valuable across industries and employers." },
        { term: "External challenge", definition: "A career-affecting trend or event beyond individual control." },
        { term: "Financial buffer", definition: "Savings or resources that sustain you during career disruption." },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea: respond where you have ______.",
      items: [],
      blankedSentence: "Respond where you have influence rather than worrying where you do not.",
      answer: "influence",
      hint: "The answer appears in the key takeaway of this lesson.",
      explanation: "Resilience means focusing energy on what you can affect, not what you cannot.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put the steps for an external resilience scan in order.",
      items: [
        "List trends affecting your industry",
        "Assess your exposure to each trend",
        "Prioritise the two most relevant",
        "Name one preparation step for each",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each external challenge as global/societal or workplace-specific.",
      items: [],
      buckets: ["Global/societal", "Workplace-specific"],
      pairs: [
        { term: "Climate change regulation", definition: "Global/societal" },
        { term: "Team restructure at your employer", definition: "Workplace-specific" },
        { term: "AI adoption across your industry", definition: "Global/societal" },
        { term: "New manager changing team processes", definition: "Workplace-specific" },
        { term: "National immigration policy", definition: "Global/societal" },
        { term: "Office relocation", definition: "Workplace-specific" },
      ],
      explanation: "Global trends affect whole sectors; workplace changes affect your immediate situation.",
    },
    match: {
      kind: "match",
      prompt: "Match each external trend to a practical resilience response.",
      items: [],
      pairs: [
        { term: "Technology change", definition: "Build complementary skills and stay curious" },
        { term: "Political change", definition: "Track policy signals and adjust plans" },
        { term: "Economic shock", definition: "Maintain financial buffer and network" },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement: "Respond where you have influence rather than worrying where you do not.",
      items: [
        "Respond where you have influence rather than worrying where you do not.",
        "Worry about everything equally to stay safe.",
        "Assume external changes will not affect you.",
        "Wait for others to solve industry problems.",
      ],
      answer: "Respond where you have influence rather than worrying where you do not.",
      explanation: "This sentence directs resilience energy toward actionable areas.",
    },
    spotError: {
      kind: "spotError",
      prompt: "One sentence misuses an external resilience concept. Tap the sentence containing the error.",
      items: [],
      sentences: [
        "Portable skills help you move between sectors.",
        "External trends are completely outside any individual response.",
        "A financial buffer supports you during disruption.",
        "Tracking policy signals helps career planning.",
      ],
      answer: "External trends are completely outside any individual response.",
      hint: "While you cannot control trends, you can control your preparation and response.",
      explanation: "You cannot control external trends, but you can influence how you prepare for and respond to them.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt: "Compare global external challenges with workplace-specific changes.",
      items: [],
      compareLeftTitle: "Global/societal challenges",
      compareRightTitle: "Workplace-specific changes",
      compareLeft: [
        "Affect whole industries or societies",
        "Require awareness and preparation",
        "Individual response is adaptation, not prevention",
      ],
      compareRight: [
        "Affect your team, role, or employer directly",
        "May allow direct influence or discussion",
        "Individual response can include negotiation and action",
      ],
      statement: "Both types of challenge require resilience, but your response strategy differs.",
      statementTrue: true,
      explanation: "Global trends call for preparation and flexibility; workplace changes may allow direct engagement.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about external challenges.",
      items: [],
      statement: "If a challenge is beyond your control, there is nothing you can do to build resilience against it.",
      statementTrue: false,
      explanation: "You can build skills, buffers, and networks that reduce your vulnerability even to uncontrollable events.",
    },
    cloze: {
      kind: "cloze",
      prompt: "Complete the key idea: choose the term that belongs in the blank.",
      items: [],
      blankedSentence: "A ______ is a skill valuable across industries and employers.",
      options: ["portable skill", "niche certification", "company-specific process", "single-tool expertise"],
      answer: "portable skill",
      explanation: "Portable skills retain value when you change roles, sectors, or employers.",
    },
  },
  quiz: [
    {
      prompt: "What is an external career challenge?",
      options: [
        "A difficulty entirely within your personal control.",
        "A trend or event beyond individual control that affects careers.",
        "A personal skill gap.",
        "A daily task you dislike.",
      ],
      correctOption: 1,
      explanation: "External challenges are trends and events affecting work that individuals cannot fully control.",
      optionExplanations: [
        "Not quite — external challenges are not fully controllable.",
        "Correct — they are trends or events beyond individual control.",
        "Not quite — a skill gap is internal, not external.",
        "Not quite — a disliked task is a preference issue, not an external challenge.",
      ],
      sourceLessonIndex: 0,
    },
    {
      prompt: "How can you build resilience against technological change?",
      options: [
        "Ignore new technology until it disappears.",
        "Research how it is used in your field and build one complementary skill.",
        "Resign before any change occurs.",
        "Assume technology will not affect your role.",
      ],
      correctOption: 1,
      explanation: "Informed preparation keeps your skills relevant and your options open.",
      optionExplanations: [
        "Not quite — ignoring change leaves you unprepared.",
        "Correct — research and skill-building maintain relevance.",
        "Not quite — resigning without a plan increases uncertainty.",
        "Not quite — most roles are affected by technology in some way.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "What is a portable skill?",
      options: [
        "A skill usable only at one employer.",
        "A skill valuable across industries and employers.",
        "A skill that requires expensive certification.",
        "A skill only useful in technical roles.",
      ],
      correctOption: 1,
      explanation: "Portable skills retain value when you change roles, sectors, or employers.",
      optionExplanations: [
        "Not quite — portable means transferable, not locked to one place.",
        "Correct — they maintain value across contexts.",
        "Not quite — portability does not require formal certification.",
        "Not quite — portable skills exist in all fields, not just technical ones.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "Why maintain a financial buffer for career resilience?",
      options: [
        "To never work again.",
        "To sustain yourself during unexpected career disruption.",
        "To impress employers with wealth.",
        "To avoid job searching entirely.",
      ],
      correctOption: 1,
      explanation: "A financial buffer gives you time and options when career disruption occurs.",
      optionExplanations: [
        "Not quite — the buffer is for transition, not permanent withdrawal.",
        "Correct — it provides stability during unexpected change.",
        "Not quite — wealth display is not the purpose.",
        "Not quite — the buffer supports you while you seek or create work.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "How does political change affect career resilience?",
      options: [
        "It has no impact on careers.",
        "It shapes labour markets, funding, and regulation relevant to your industry.",
        "It only affects politicians.",
        "It is impossible to track or respond to.",
      ],
      correctOption: 1,
      explanation: "Policy decisions influence the environments in which careers operate.",
      optionExplanations: [
        "Not quite — political change affects many sectors.",
        "Correct — it shapes markets, funding, and regulation.",
        "Not quite — its effects extend beyond politicians.",
        "Not quite — policy signals can be tracked and anticipated.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "True or false: External trends are completely outside any individual response.",
      options: ["True", "False"],
      correctOption: 1,
      explanation: "You cannot control trends, but you can control your preparation, skills, and response.",
      optionExplanations: [
        "Correct — preparation and response remain within your influence.",
        "Not quite — while trends are uncontrollable, your readiness is not.",
      ],
      sourceLessonIndex: 6,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 5 — Employer Changes and Team Resilience                        */
/* ------------------------------------------------------------------ */

const MODULE_5: ModuleEnhancement = {
  headings: [
    "Employer Shifts, Your Response Shifts",
    "Redundancy Hurts, Planning Helps",
    "Staffing Changes, Stay Engaged",
    "Team Resilience, Built Together",
    "Supportive Cultures, Everyone Wins",
    "Organisational Change, Navigate Well",
    "Uncertainty at Work, Act Anyway",
    "Week Five Insight, Take It Forward",
    "Deep Dive Near, Lessons Clear",
    "Worked Example Bright, Learning Light",
    "Key Insight, Just Right",
  ],
  lessonTitles: [
    "Career resilience when your employer makes changes",
    "Redundancy and job loss",
    "Staffing changes and restructuring",
    "Team resilience and how to support it",
    "Building supportive team cultures",
    "Organisational change and your response",
    "Navigating uncertainty at work",
    "Applying employer change resilience this week",
  ],
  sections: [
    `Employer decisions — restructures, redundancies, mergers, leadership changes — can reshape your career overnight. This lesson, **{title}**, helps you respond constructively when your organisation changes around you.

Redundancy is one of the hardest career events. Understand your rights, manage your finances, update your evidence, and treat redundancy as a transition rather than a verdict. A redundancy is about a role ending, not about personal failure.` ,    `Redundancy is one of the hardest career events. This lesson, **{title}**, covers practical steps: understanding your rights, managing finances, updating your evidence, and treating redundancy as a transition rather than a verdict.

Staffing changes — new managers, departing colleagues, team merges — alter your working relationships and workflow. Stay engaged and useful during personnel transitions. Offer suggestions, maintain performance, and keep your value visible.` ,    `Staffing changes — new managers, departing colleagues, team merges — alter your working relationships and workflow. This lesson, **{title}**, shows how to stay engaged and useful during personnel transitions.

Team resilience is collective. A supportive team absorbs shocks better than isolated individuals. Build and contribute to team resilience through communication, trust, and shared purpose. Your resilience strengthens the team, and the team strengthens yours.` ,    `Team resilience is collective. A supportive team absorbs shocks better than isolated individuals. This lesson, **{title}**, explores how to build and contribute to team resilience through communication, trust, and shared purpose.

Supportive team cultures do not happen by accident. They are built through psychological safety, reliable behaviour, and mutual support. Identify concrete behaviours that strengthen team resilience — and practise them yourself.` ,    `Supportive team cultures do not happen by accident. They are built through psychological safety, reliable behaviour, and mutual support. This lesson, **{title}**, identifies concrete behaviours that strengthen team resilience.

Organisational change is constant. Your influence over the change itself may be limited, but your response is yours to choose. Navigate change while protecting your wellbeing and career trajectory. Focus your energy where you can make a difference.` ,    `Organisational change is constant. Your influence over the change itself may be limited, but your response is yours to choose. This lesson, **{title}**, offers strategies for navigating change while protecting your wellbeing and career trajectory.

Uncertainty at work — not knowing what comes next — is a major resilience drain. Act within uncertainty, create temporary structure, and maintain momentum without full clarity. You do not need certainty to take the next step.` ,    `Uncertainty at work — not knowing what comes next — is a major resilience drain. This lesson, **{title}**, teaches you to act within uncertainty, create temporary structure, and maintain momentum without full clarity.

Consolidate your employer-change resilience plan. You have explored redundancy, staffing, team dynamics, and organisational uncertainty. Identify one behaviour you will adopt to support your team's resilience during change.` ,    `This week you have explored resilience in the face of employer changes — redundancy, staffing, team dynamics, and organisational uncertainty. This lesson, **{title}**, helps you consolidate your employer-change resilience plan.

Self-esteem is your overall sense of worth. Self-efficacy is your belief that you can succeed in specific situations. Both matter for career resilience — self-esteem sustains you through setbacks, and self-efficacy drives you to try. Distinguish the two and strengthen both.` ,  ],
  objectives: [
    "Respond constructively to employer-initiated changes affecting your role.",
    "Plan practical steps for redundancy or job loss.",
    "Contribute to team resilience during organisational transitions.",
  ],
  examples: [
    {
      context: "An administrator learns her department is being outsourced.",
      move: "She requests a meeting to understand the timeline, updates her CV, informs her network, and schedules financial planning.",
      result: "She secures a new role within two months and leaves with a positive reference and severance package.",
    },
    {
      context: "A new manager restructures a team without consulting members.",
      move: "A team member requests a one-to-one to clarify expectations, offers suggestions for the transition, and maintains performance during the change.",
      result: "The manager includes them in planning discussions, and their role is retained in the new structure.",
    },
  ],
  simulations: [
    {
      prompt: "You are told your role may be made redundant. What is your best first response?",
      options: [
        "Assume the worst and stop performing at work.",
        "Request written details, understand your rights, and begin preparing your materials.",
        "Confront leadership and demand the decision be reversed.",
      ],
      feedback: [
        "Consequence: disengagement harms your reference and future prospects.",
        "Consequence: information and preparation give you options and reduce panic.",
        "Consequence: confrontation rarely reverses a decision and damages relationships.",
      ],
      followUps: [
        {
          prompt: "You have a redundancy date in three months. What should you prioritise?",
          options: [
            "Update your CV, activate your network, and arrange financial planning immediately.",
            "Wait until the last month to begin job searching.",
            "Focus only on your current tasks and ignore the future.",
          ],
          feedback: [
            "Consequence: early action maximises options and reduces financial stress.",
            "Consequence: late action limits your network and increases pressure.",
            "Consequence: ignoring the future leaves you unprepared when the date arrives.",
          ],
        },
        null,
        null,
      ],
    },
  ],
  responseTasks: [
    { prompt: "Describe one organisational change you have experienced. How did you respond, and what would you do differently?", placeholder: "The change was… My response was… I would…" },
    { prompt: "List three things you can do to support team resilience during a restructure.", placeholder: "1. … 2. … 3. …" },
    { prompt: "Identify one uncertainty you are facing at work. What is one small action you can take despite it?", placeholder: "Uncertainty: … Action: …" },
    { prompt: "Draft a redundancy preparation checklist for yourself.", placeholder: "1. … 2. … 3. …" },
  ],
  deepDive: "Deep-dive practice: map your organisation's recent changes — restructures, leadership shifts, staffing changes. For each, note how it affected you, how you responded, and one lesson for the next change. Identify one relationship you want to strengthen before the next organisational shift. Source concepts adapted from OpenLearn, Developing Career Resilience (The Open University), Week 4.",
  reflectionPrompt: "What is one behaviour you can adopt to support your team's resilience during change, and how will you practise it this week?",
  keyTakeaway: "A useful {title} practice: respond to employer change with information and preparation, support your team through transitions, and act within uncertainty rather than waiting for clarity.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall employer change resilience concepts before you flip each card.",
      items: [],
      pairs: [
        { term: "Redundancy", definition: "Job loss due to organisational restructuring, not performance." },
        { term: "Team resilience", definition: "A team's collective capacity to absorb and adapt to change." },
        { term: "Psychological safety", definition: "The belief that you can speak up without fear of negative consequences." },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea: treat redundancy as ______.",
      items: [],
      blankedSentence: "Treat redundancy as a transition rather than a verdict.",
      answer: "a transition rather than a verdict",
      hint: "The answer appears in the second section of this lesson.",
      explanation: "Redundancy is about a role ending, not about personal failure.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put the steps for responding to potential redundancy in order.",
      items: [
        "Request written details and understand your rights",
        "Update your CV and evidence of achievement",
        "Inform your network and begin exploring options",
        "Arrange financial planning and budgeting",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each behaviour as team-resilience-building or team-resilience-undermining.",
      items: [],
      buckets: ["Builds team resilience", "Undermines team resilience"],
      pairs: [
        { term: "Sharing information openly during change", definition: "Builds team resilience" },
        { term: "Blaming colleagues when things go wrong", definition: "Undermines team resilience" },
        { term: "Checking in on teammates who seem stressed", definition: "Builds team resilience" },
        { term: "Withholding useful information to protect yourself", definition: "Undermines team resilience" },
        { term: "Acknowledging uncertainty and discussing it honestly", definition: "Builds team resilience" },
        { term: "Complaining privately without offering solutions", definition: "Undermines team resilience" },
      ],
      explanation: "Resilient teams communicate, support, and solve problems together.",
    },
    match: {
      kind: "match",
      prompt: "Match each employer change scenario to the most useful first response.",
      items: [],
      pairs: [
        { term: "Redundancy announced", definition: "Request details, understand rights, prepare materials" },
        { term: "New manager appointed", definition: "Request a one-to-one to clarify expectations" },
        { term: "Team restructure", definition: "Stay engaged, offer suggestions, maintain performance" },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement: "Treat redundancy as a transition rather than a verdict.",
      items: [
        "Treat redundancy as a transition rather than a verdict.",
        "Redundancy means you failed at your job.",
        "You should stop working once redundancy is mentioned.",
        "Only poor performers are made redundant.",
      ],
      answer: "Treat redundancy as a transition rather than a verdict.",
      explanation: "This sentence reframes redundancy as an organisational event, not a personal judgment.",
    },
    spotError: {
      kind: "spotError",
      prompt: "One sentence misuses an employer change concept. Tap the sentence containing the error.",
      items: [],
      sentences: [
        "Team resilience is built through communication and trust.",
        "You should wait for certainty before taking any action during change.",
        "Supportive cultures are built through reliable behaviour.",
        "Uncertainty can be managed with temporary structure.",
      ],
      answer: "You should wait for certainty before taking any action during change.",
      hint: "Waiting for full certainty often means acting too late.",
      explanation: "Resilience means acting within uncertainty, creating temporary structure, and maintaining momentum.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt: "Compare individual resilience with team resilience during organisational change.",
      items: [],
      compareLeftTitle: "Individual resilience",
      compareRightTitle: "Team resilience",
      compareLeft: [
        "Your personal capacity to adapt and recover",
        "Your own networks, skills, and buffers",
        "Your response to change",
      ],
      compareRight: [
        "The team's collective capacity to absorb shocks",
        "Shared trust, communication, and purpose",
        "How the team responds together",
      ],
      statement: "Strong individual resilience strengthens team resilience, and vice versa.",
      statementTrue: true,
      explanation: "Resilient individuals contribute to resilient teams, and supportive teams buffer individual stress.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about employer change.",
      items: [],
      statement: "During organisational change, you should wait until you have full clarity before acting.",
      statementTrue: false,
      explanation: "Waiting for full certainty often means acting too late; resilience means acting within uncertainty.",
    },
    cloze: {
      kind: "cloze",
      prompt: "Complete the key idea: choose the term that belongs in the blank.",
      items: [],
      blankedSentence: "Team resilience is the team's collective capacity to ______.",
      options: ["absorb and adapt to change", "avoid all organisational change", "work without any stress", "never experience conflict"],
      answer: "absorb and adapt to change",
      explanation: "Team resilience is about collective adaptation, not avoiding change entirely.",
    },
  },
  quiz: [
    {
      prompt: "What is the best first response when your role may be made redundant?",
      options: [
        "Stop performing and disengage from work.",
        "Request written details, understand your rights, and prepare your materials.",
        "Demand that leadership reverse the decision.",
        "Apply for every job you see without targeting.",
      ],
      correctOption: 1,
      explanation: "Information and preparation give you options and reduce panic.",
      optionExplanations: [
        "Not quite — disengagement damages your reference and prospects.",
        "Correct — preparation creates options and reduces uncertainty.",
        "Not quite — confrontation rarely reverses decisions and harms relationships.",
        "Not quite — untargeted applications waste energy and reduce quality.",
      ],
      sourceLessonIndex: 0,
    },
    {
      prompt: "How should you treat redundancy?",
      options: [
        "As proof of personal failure.",
        "As a transition — an organisational event, not a verdict on you.",
        "As a reason to withdraw from the job market.",
        "As something to hide from future employers.",
      ],
      correctOption: 1,
      explanation: "Redundancy is about a role ending, not about personal inadequacy.",
      optionExplanations: [
        "Not quite — redundancy is organisational, not personal failure.",
        "Correct — it is a transition, not a verdict.",
        "Not quite — withdrawal limits your options.",
        "Not quite — honesty about redundancy can be managed professionally.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "What builds team resilience during a restructure?",
      options: [
        "Withholding information to protect yourself.",
        "Open communication, mutual support, and honest discussion of uncertainty.",
        "Blaming colleagues for problems.",
        "Waiting for management to solve everything.",
      ],
      correctOption: 1,
      explanation: "Resilient teams communicate, support each other, and solve problems together.",
      optionExplanations: [
        "Not quite — withholding information erodes trust.",
        "Correct — these behaviours build collective capacity.",
        "Not quite — blame divides the team.",
        "Not quite — passive waiting reduces agency.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "How can you contribute to team resilience during staffing changes?",
      options: [
        "Disengage until the new structure is settled.",
        "Stay engaged, maintain performance, and offer constructive suggestions.",
        "Complain to colleagues about the changes.",
        "Refuse to work with new team members.",
      ],
      correctOption: 1,
      explanation: "Engagement and constructive input preserve your value and relationships during transitions.",
      optionExplanations: [
        "Not quite — disengagement reduces your influence and options.",
        "Correct — you remain useful and visible during change.",
        "Not quite — complaining without solutions erodes team morale.",
        "Not quite — refusing collaboration harms your reputation.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "What is psychological safety in a team?",
      options: [
        "The belief that you can speak up without fear of negative consequences.",
        "A guarantee that no mistakes will ever happen.",
        "A policy that protects jobs during restructuring.",
        "A requirement that everyone agrees all the time.",
      ],
      correctOption: 1,
      explanation: "Psychological safety enables open communication and learning from mistakes.",
      optionExplanations: [
        "Correct — it is about interpersonal risk-taking, not absence of errors.",
        "Not quite — mistakes still happen; safety is about how they are handled.",
        "Not quite — this is job security, not psychological safety.",
        "Not quite — disagreement is healthy in psychologically safe teams.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt: "True or false: During organisational change, you should wait for full clarity before acting.",
      options: ["True", "False"],
      correctOption: 1,
      explanation: "Resilience means acting within uncertainty and creating temporary structure.",
      optionExplanations: [
        "Correct — waiting for full certainty delays useful action.",
        "Not quite — acting within uncertainty is more effective than waiting.",
      ],
      sourceLessonIndex: 6,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 6 — Self-Belief, Goals and Career Narrative                     */
/* ------------------------------------------------------------------ */

const MODULE_6: ModuleEnhancement = {
  headings: [
    "Self-Belief Builds, Doubt Shrinks",
    "Self-Esteem and Self-Efficacy, Know Both",
    "Goals and Setbacks, Plan and Persist",
    "The GROW Model, Step by Step",
    "Career Narrative, Tell It Well",
    "Successful Narratives, Learn from Them",
    "Your Own Narrative, Own It",
    "Week Six Insight, Take It Forward",
    "Deep Dive Near, Lessons Clear",
    "Worked Example Bright, Learning Light",
    "Key Insight, Just Right",
  ],
  lessonTitles: [
    "Self-esteem and career resilience",
    "Self-efficacy: belief in your capability",
    "Achieving goals and dealing with setbacks",
    "Dealing with setbacks constructively",
    "Achieving goals using the GROW model",
    "Developing a career narrative",
    "Successful career narratives",
    "Applying self-belief and narrative resilience this week",
  ],
  sections: [
    `Self-esteem is your overall sense of worth. Self-efficacy is your belief that you can succeed in specific situations. Both matter for career resilience — self-esteem sustains you through setbacks, and self-efficacy drives you to try. This lesson, **{title}**, distinguishes the two and shows how to strengthen both.

Self-efficacy is built through mastery experiences — small wins that prove you can do what you set out to do. Create success experiences that build your confidence to take on bigger challenges. Start small, succeed, and build from there.` ,    `Self-efficacy is built through mastery experiences — small wins that prove you can do what you set out to do. This lesson, **{title}**, shows how to create success experiences that build your confidence to take on bigger challenges.

Goals give resilience direction. Setbacks give resilience practice. Set meaningful career goals and respond to setbacks without losing momentum. A goal keeps you moving forward; a setback teaches you how to adjust.` ,    `Goals give resilience direction. Setbacks give resilience practice. This lesson, **{title}**, shows how to set meaningful career goals and respond to setbacks without losing momentum.

The GROW model — Goal, Reality, Options, Will — is a simple structure for turning intention into action. Define what you want, assess where you are, explore what you could do, and commit to what you will do. Use it for any career goal.` ,    `Setbacks are information, not identity. This lesson, **{title}**, teaches you to analyse a setback — what happened, what you controlled, what you did not — and extract the lesson without self-blame.

A career narrative is the story you tell about your working life — where you have been, what you have learned, and where you are going. Craft a narrative that highlights resilience and growth. Your story should make sense of your journey, not just list your jobs.` ,    `The GROW model — Goal, Reality, Options, Will — is a simple structure for turning intention into action. This lesson, **{title}**, walks you through using GROW for a career goal.

Successful career narratives do not hide difficulties; they integrate them. They show setbacks, learning, and redirection as part of a coherent journey. Examine examples and identify the shape of your own story.` ,    `A career narrative is the story you tell about your working life — where you have been, what you have learned, and where you are going. This lesson, **{title}**, shows how to craft a narrative that highlights resilience and growth.

Consolidate your self-efficacy practices and narrative draft. You have explored self-belief, goals, setbacks, and career narrative. Plan how you will tell your career story — one that owns both your successes and your setbacks.` ,    `Successful career narratives do not hide difficulties; they integrate them. They show setbacks, learning, and redirection as part of a coherent journey. This lesson, **{title}**, examines examples and helps you identify the shape of your own story.

Reframing is not positive thinking. It is the deliberate practice of looking at the same situation from a different angle and choosing the interpretation that supports action. When you face a setback, ask: what is another way to see this?` ,    `This week you have explored self-belief, goals, setbacks, and career narrative. This lesson, **{title}**, helps you consolidate your self-efficacy practices and narrative draft.

Your thoughts are not always facts. Notice automatic thoughts, test them against evidence, and replace unhelpful interpretations with more accurate ones. Just because you think something does not make it true.` ,  ],
  objectives: [
    "Distinguish self-esteem from self-efficacy and strengthen both.",
    "Apply the GROW model to a career goal.",
    "Develop a career narrative that integrates setbacks and growth.",
  ],
  examples: [
    {
      context: "A graduate has been unemployed for six months after university.",
      move: "She sets a GROW goal to apply to three roles a week, identifies her reality (limited experience, strong research skills), explores options (internships, freelance, further training), and commits to a weekly review.",
      result: "She secures a three-month contract within eight weeks and rebuilds her self-efficacy through repeated applications and interviews.",
    },
    {
      context: "A manager is passed over for promotion.",
      move: "He writes his career narrative highlighting the project he led, the team he developed, and the skills he gained during the setback year.",
      result: "He uses the narrative in interviews and secures a senior role at another organisation within four months.",
    },
  ],
  simulations: [
    {
      prompt: "You receive harsh feedback after a presentation. What is your best first response?",
      options: [
        "Conclude you are bad at public speaking and avoid it.",
        "Ask for specific feedback, identify one improvement, and practise it.",
        "Ignore the feedback and present the same way next time.",
      ],
      feedback: [
        "Consequence: one experience becomes a fixed limitation and reduces future effort.",
        "Consequence: feedback becomes a development tool and confidence grows with practice.",
        "Consequence: the same issue repeats and self-efficacy does not improve.",
      ],
      followUps: [
        {
          prompt: "You have practised and feel ready to present again, but you are nervous. What do you do?",
          options: [
            "Present anyway, using the improvement you practised, and review afterwards.",
            "Ask someone else to present in your place.",
            "Cancel the presentation to avoid the discomfort.",
          ],
          feedback: [
            "Consequence: action builds evidence of capability and reduces anxiety over time.",
            "Consequence: avoidance strengthens the belief that you cannot do it.",
            "Consequence: avoiding the situation prevents the mastery experience you need.",
          ],
        },
        null,
        null,
      ],
    },
  ],
  responseTasks: [
    { prompt: "Write one career goal using the GROW model: Goal, Reality, Options, Will.", placeholder: "Goal: … Reality: … Options: … Will: …" },
    { prompt: "Describe one setback you faced and one lesson you learned from it.", placeholder: "Setback: … Lesson: …" },
    { prompt: "Draft the opening paragraph of your career narrative — who you are professionally and what drives you.", placeholder: "I am… What drives me is…" },
    { prompt: "Identify one mastery experience you can create this week to build self-efficacy.", placeholder: "My mastery experience will be…" },
  ],
  deepDive: "Deep-dive practice: write your full career narrative — one page covering your career journey, key turning points, setbacks and what you learned from them, and where you are heading. Share it with one trusted person and ask what strengths they see in your story. Source concepts adapted from OpenLearn, Developing Career Resilience (The Open University), Week 5.",
  reflectionPrompt: "What is one limiting belief about your career capabilities that you want to reframe, and what evidence could support the reframe?",
  keyTakeaway: "A useful {title} practice: build self-efficacy through small wins, use setbacks as data, set goals with GROW, and tell your career story as one of growth and resilience.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall self-belief and narrative concepts before you flip each card.",
      items: [],
      pairs: [
        { term: "Self-esteem", definition: "Your overall sense of worth and value." },
        { term: "Self-efficacy", definition: "Your belief that you can succeed in specific situations." },
        { term: "GROW model", definition: "Goal, Reality, Options, Will — a structure for goal achievement." },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea: setbacks are ______.",
      items: [],
      blankedSentence: "Setbacks are information, not identity.",
      answer: "information, not identity",
      hint: "The answer appears in the fourth section of this lesson.",
      explanation: "A setback tells you about a situation, not your worth as a person.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put the GROW model steps in order.",
      items: [
        "Goal — what you want to achieve",
        "Reality — where you are now",
        "Options — what you could do",
        "Will — what you will do",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each thought as self-esteem-related or self-efficacy-related.",
      items: [],
      buckets: ["Self-esteem", "Self-efficacy"],
      pairs: [
        { term: "I am a worthwhile person regardless of this outcome.", definition: "Self-esteem" },
        { term: "I can learn this software and use it well.", definition: "Self-efficacy" },
        { term: "My value is not defined by one rejection.", definition: "Self-esteem" },
        { term: "I believe I can handle this presentation.", definition: "Self-efficacy" },
        { term: "I deserve respect and fair treatment.", definition: "Self-esteem" },
        { term: "I can solve this problem if I break it down.", definition: "Self-efficacy" },
      ],
      explanation: "Self-esteem is about worth; self-efficacy is about capability in specific situations.",
    },
    match: {
      kind: "match",
      prompt: "Match each GROW step to its purpose.",
      items: [],
      pairs: [
        { term: "Goal", definition: "Define what you want to achieve" },
        { term: "Reality", definition: "Assess your current situation honestly" },
        { term: "Options", definition: "Generate possible paths forward" },
        { term: "Will", definition: "Commit to specific actions" },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement: "Setbacks are information, not identity.",
      items: [
        "Setbacks are information, not identity.",
        "A setback proves you are not capable.",
        "One failure defines your entire career.",
        "Never try again after a setback.",
      ],
      answer: "Setbacks are information, not identity.",
      explanation: "This sentence separates the event from your self-worth.",
    },
    spotError: {
      kind: "spotError",
      prompt: "One sentence misuses a self-belief concept. Tap the sentence containing the error.",
      items: [],
      sentences: [
        "Self-efficacy grows through mastery experiences.",
        "Self-esteem means you never doubt yourself.",
        "Small wins build confidence for bigger challenges.",
        "Self-efficacy is specific to situations, not general.",
      ],
      answer: "Self-esteem means you never doubt yourself.",
      hint: "Self-esteem is about worth, not the absence of doubt.",
      explanation: "Self-esteem can coexist with occasional doubt; it is a baseline sense of worth, not constant confidence.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt: "Compare self-esteem with self-efficacy.",
      items: [],
      compareLeftTitle: "Self-esteem",
      compareRightTitle: "Self-efficacy",
      compareLeft: [
        "Overall sense of worth",
        "Sustains you through setbacks",
        "Broader self-regard",
      ],
      compareRight: [
        "Belief in capability for specific tasks",
        "Drives you to try and persist",
        "Situation-specific confidence",
      ],
      statement: "Both self-esteem and self-efficacy are needed for career resilience.",
      statementTrue: true,
      explanation: "Self-esteem keeps you steady; self-efficacy keeps you moving.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about self-belief.",
      items: [],
      statement: "Self-efficacy is a general belief that you can do anything.",
      statementTrue: false,
      explanation: "Self-efficacy is situation-specific — you may feel efficacious in one area and not another.",
    },
    cloze: {
      kind: "cloze",
      prompt: "Complete the key idea: choose the term that belongs in the blank.",
      items: [],
      blankedSentence: "The GROW model stands for Goal, Reality, ______, Will.",
      options: ["Options", "Obstacles", "Outputs", "Outcomes"],
      answer: "Options",
      explanation: "GROW = Goal, Reality, Options, Will.",
    },
  },
  quiz: [
    {
      prompt: "What is the difference between self-esteem and self-efficacy?",
      options: [
        "They are the same thing.",
        "Self-esteem is overall worth; self-efficacy is belief in capability for specific tasks.",
        "Self-esteem matters more than self-efficacy for careers.",
        "Self-efficacy cannot be developed.",
      ],
      correctOption: 1,
      explanation: "Self-esteem sustains you; self-efficacy drives you to act.",
      optionExplanations: [
        "Not quite — they are related but distinct concepts.",
        "Correct — worth versus capability in specific situations.",
        "Not quite — both matter for career resilience.",
        "Not quite — self-efficacy is developable.",
      ],
      sourceLessonIndex: 0,
    },
    {
      prompt: "How is self-efficacy built?",
      options: [
        "By never failing.",
        "Through mastery experiences — small wins that prove capability.",
        "By avoiding challenges.",
        "By comparing yourself with others.",
      ],
      correctOption: 1,
      explanation: "Repeated successful experiences create evidence of capability.",
      optionExplanations: [
        "Not quite — failure is part of learning.",
        "Correct — small wins build confidence for larger challenges.",
        "Not quite — avoidance prevents growth.",
        "Not quite — comparison undermines self-efficacy.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "What does the GROW model help you do?",
      options: [
        "Remember past failures.",
        "Turn a career intention into a structured action plan.",
        "Evaluate other people's performance.",
        "Write a CV.",
      ],
      correctOption: 1,
      explanation: "GROW structures goal-setting from intention to commitment.",
      optionExplanations: [
        "Not quite — it is future-focused, not past-focused.",
        "Correct — it moves from goal to committed action.",
        "Not quite — it is for your own goals, not evaluating others.",
        "Not quite — it is a planning tool, not a document writer.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt: "What is a career narrative?",
      options: [
        "A list of every job you have held.",
        "The story of your working life — where you have been, what you learned, and where you are going.",
        "A fictional account of your ideal career.",
        "A document only used by executives.",
      ],
      correctOption: 1,
      explanation: "A career narrative integrates your experiences into a coherent story of growth.",
      optionExplanations: [
        "Not quite — it is more than a job list.",
        "Correct — it connects past, learning, and future direction.",
        "Not quite — it is based on real experience.",
        "Not quite — it is useful at every career stage.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "How should you respond to a setback for resilience?",
      options: [
        "Treat it as proof you are not capable.",
        "Analyse what happened, what you controlled, and what you learned.",
        "Blame others and move on.",
        "Never try the same thing again.",
      ],
      correctOption: 1,
      explanation: "Setbacks are data for learning, not judgments of identity.",
      optionExplanations: [
        "Not quite — this conflates an event with identity.",
        "Correct — analysis extracts learning without self-blame.",
        "Not quite — blaming prevents learning.",
        "Not quite — avoidance limits growth.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "True or false: Self-efficacy is a general belief that you can do anything.",
      options: ["True", "False"],
      correctOption: 1,
      explanation: "Self-efficacy is situation-specific, not universal.",
      optionExplanations: [
        "Correct — it varies by context and task.",
        "Not quite — general confidence is different from self-efficacy.",
      ],
      sourceLessonIndex: 1,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 7 — Reframing and Cognitive Flexibility                         */
/* ------------------------------------------------------------------ */

const MODULE_7: ModuleEnhancement = {
  headings: [
    "Reframe the Story, Change the Response",
    "Thoughts Are Not Facts, Check Them",
    "Setbacks to Setups, Find the Angle",
    "Cognitive Flexibility, Bend Not Break",
    "Perspective Shift, New Options",
    "From What If to What Next",
    "Resilient Thinking, Practise Daily",
    "Week Seven Insight, Take It Forward",
    "Deep Dive Near, Lessons Clear",
    "Worked Example Bright, Learning Light",
    "Key Insight, Just Right",
  ],
  lessonTitles: [
    "Reflection and reframing",
    "Reframing techniques",
    "Cognitive flexibility and perspective",
    "From setback to setup",
    "Resilient thinking habits",
    "Managing catastrophic thinking",
    "Your resilient mindset",
    "Applying reframing resilience this week",
  ],
  sections: [
    `Reframing is not positive thinking. It is the deliberate practice of looking at the same situation from a different angle and choosing the interpretation that supports action. This lesson, **{title}**, introduces reframing as a core resilience skill.

Cognitive flexibility is the ability to shift your thinking when circumstances change. Consider alternative explanations, take different perspectives, and avoid rigid thinking patterns. Flexible thinking reveals options that rigid thinking misses.` ,    `Your thoughts are not always facts. This lesson, **{title}**, shows you how to notice automatic thoughts, test them against evidence, and replace unhelpful interpretations with more accurate ones.

A setback can become a setup — the conditions for something new. Reframe failure, rejection, and closed doors as redirection rather than defeat. Ask: where is this redirecting me, and what can I do next?` ,    `Cognitive flexibility is the ability to shift your thinking when circumstances change. This lesson, **{title}**, covers perspective-taking, considering alternative explanations, and avoiding rigid thinking patterns.

Resilient thinking is a habit, not a one-time event. Use thought records, perspective shifts, and evidence-checking daily until reframing becomes automatic. Small, consistent practice builds lasting change.` ,    `A setback can become a setup — the conditions for something new. This lesson, **{title}**, shows how to reframe failure, rejection, and closed doors as redirection rather than defeat.

Catastrophic thinking — imagining the worst-case scenario as inevitable — erodes resilience. Spot catastrophising, assess probability realistically, and focus on what you can actually influence. Most feared outcomes never happen, and most that do are manageable.` ,    `Resilient thinking is a habit, not a one-time event. This lesson, **{title}**, introduces daily practices — thought records, perspective shifts, and evidence-checking — that make reframing automatic.

Your resilient mindset is the collection of thinking habits you bring to career challenges. Audit your current patterns and design the mindset you want. Choose thoughts that support action, not thoughts that paralyse you.` ,    `Catastrophic thinking — imagining the worst-case scenario as inevitable — erodes resilience. This lesson, **{title}**, teaches you to spot catastrophising, assess probability, and focus on what you can actually influence.

Consolidate your reframing toolkit and plan daily practice. You have explored reframing, cognitive flexibility, and resilient thinking. Identify one reframe you will practise this week when unhelpful thoughts arise.` ,    `Your resilient mindset is the collection of thinking habits you bring to career challenges. This lesson, **{title}**, helps you audit your current patterns and design the mindset you want.

Career resilience does not happen in a vacuum. Your physical health, emotional wellbeing, and financial stability are internal resources that determine how you respond to work pressure. Invest in these foundations so they are there when you need them.` ,    `This week you have explored reframing, cognitive flexibility, and resilient thinking. This lesson, **{title}**, helps you consolidate your reframing toolkit and plan daily practice.

Physical health is career infrastructure. Sleep, movement, and nutrition affect your mood, focus, and ability to handle pressure. Protect your health even during busy work periods — it is not a luxury, it is your capacity to perform.` ,  ],
  objectives: [
    "Apply reframing techniques to career setbacks and challenges.",
    "Identify and challenge unhelpful automatic thoughts.",
    "Develop daily resilient thinking habits.",
  ],
  examples: [
    {
      context: "A project loses its funding after six months of work.",
      move: "Instead of seeing wasted effort, the team lead reframes: the research and relationships built are assets for the next proposal.",
      result: "The team reuses 70% of the work in a successful funding application three months later.",
    },
    {
      context: "A job application is rejected after final interview.",
      move: "The candidate reframes from 'they didn't want me' to 'this was not the right fit, and I improved my interview skills through the process.'",
      result: "She applies to three more roles within the week and receives two interview invitations.",
    },
  ],
  simulations: [
    {
      prompt: "A colleague says your idea 'won't work' in a meeting. What is your best reframed response?",
      options: [
        "Accept that your idea is bad and stay quiet for the rest of the meeting.",
        "Ask what specific concern they have and offer to address it.",
        "Defend your idea aggressively and prove them wrong.",
      ],
      feedback: [
        "Consequence: you silence a potentially useful contribution and lose confidence.",
        "Consequence: you turn criticism into useful data and keep the conversation productive.",
        "Consequence: you damage the relationship and close off collaboration.",
      ],
      followUps: [
        {
          prompt: "They raise a genuine flaw in your idea. What do you do?",
          options: [
            "Acknowledge the flaw, thank them, and suggest refining the idea together.",
            "Insist the flaw does not matter.",
            "Withdraw the idea entirely.",
          ],
          feedback: [
            "Consequence: you model cognitive flexibility and strengthen the idea.",
            "Consequence: you miss a chance to improve and appear inflexible.",
            "Consequence: you abandon a potentially good idea over one flaw.",
          ],
        },
        null,
        null,
      ],
    },
  ],
  responseTasks: [
    { prompt: "Identify one automatic thought you have when facing career setbacks. Write it down and then write a more balanced alternative.", placeholder: "Automatic thought: … Balanced alternative: …" },
    { prompt: "Take one past career setback and reframe it: what did it redirect you toward, or what did it teach you?", placeholder: "Setback: … Reframe: …" },
    { prompt: "Plan one daily resilient thinking habit you will practise this week.", placeholder: "My habit is…" },
    { prompt: "Describe a situation where catastrophic thinking affected you. What was the actual outcome?", placeholder: "Situation: … Catastrophic thought: … Actual outcome: …" },
  ],
  deepDive: "Deep-dive practice: keep a thought record for one week. Each time you notice a strong negative reaction at work, record the situation, your automatic thought, the evidence for and against it, and a more balanced alternative. Review the pattern at the end of the week. Source concepts adapted from OpenLearn, Developing Career Resilience (The Open University), Week 5.",
  reflectionPrompt: "What is one recurring unhelpful thought pattern in your career, and what is one reframe you will practise this week?",
  keyTakeaway: "A useful {title} practice: thoughts are not facts — reframe setbacks as redirection, challenge automatic interpretations, and build resilient thinking as a daily habit.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall reframing and resilient thinking concepts before you flip each card.",
      items: [],
      pairs: [
        { term: "Reframing", definition: "Looking at the same situation from a different angle to support action." },
        { term: "Cognitive flexibility", definition: "The ability to shift thinking when circumstances change." },
        { term: "Catastrophic thinking", definition: "Assuming the worst-case scenario is inevitable." },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea: your thoughts are not ______.",
      items: [],
      blankedSentence: "Your thoughts are not facts.",
      answer: "facts",
      hint: "The answer appears in the second section of this lesson.",
      explanation: "Automatic thoughts are interpretations, not objective reality.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put the steps for reframing a setback in order.",
      items: [
        "Notice the automatic thought",
        "Test it against evidence",
        "Generate an alternative interpretation",
        "Choose the response that supports action",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each thought as helpful or unhelpful for resilience.",
      items: [],
      buckets: ["Helpful", "Unhelpful"],
      pairs: [
        { term: "This is a setback, but I can learn from it.", definition: "Helpful" },
        { term: "I always fail at everything.", definition: "Unhelpful" },
        { term: "This did not work; what is my next option?", definition: "Helpful" },
        { term: "This proves I am not capable.", definition: "Unhelpful" },
        { term: "I do not know yet, but I can find out.", definition: "Helpful" },
        { term: "The worst thing will definitely happen.", definition: "Unhelpful" },
      ],
      explanation: "Helpful thoughts support action and learning; unhelpful thoughts stop you.",
    },
    match: {
      kind: "match",
      prompt: "Match each thinking habit to its resilience benefit.",
      items: [],
      pairs: [
        { term: "Thought record", definition: "Makes automatic thoughts visible and examinable" },
        { term: "Perspective shift", definition: "Reveals options you did not see before" },
        { term: "Evidence-checking", definition: "Separates interpretation from fact" },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement: "Your thoughts are not facts.",
      items: [
        "Your thoughts are not facts.",
        "Every thought you have is true.",
        "Negative thoughts predict the future accurately.",
        "You should believe everything you think.",
      ],
      answer: "Your thoughts are not facts.",
      explanation: "This sentence establishes the foundation for cognitive reframing.",
    },
    spotError: {
      kind: "spotError",
      prompt: "One sentence misuses a reframing concept. Tap the sentence containing the error.",
      items: [],
      sentences: [
        "Reframing means finding a more useful interpretation of the same situation.",
        "Catastrophic thinking means assuming the best outcome is guaranteed.",
        "Cognitive flexibility helps you adapt to change.",
        "Resilient thinking is a habit, not a one-time event.",
      ],
      answer: "Catastrophic thinking means assuming the best outcome is guaranteed.",
      hint: "Catastrophic thinking assumes the worst, not the best.",
      explanation: "Catastrophic thinking is the assumption that the worst-case scenario is inevitable.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt: "Compare unhelpful thinking with resilient thinking.",
      items: [],
      compareLeftTitle: "Unhelpful thinking",
      compareRightTitle: "Resilient thinking",
      compareLeft: [
        "Thoughts treated as facts",
        "Catastrophic predictions",
        "Fixed interpretations",
      ],
      compareRight: [
        "Thoughts tested against evidence",
        "Realistic assessment of options",
        "Flexible perspectives",
      ],
      statement: "Resilient thinking can be learned through daily practice.",
      statementTrue: true,
      explanation: "Thinking habits are trainable; reframing becomes easier with repetition.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about reframing.",
      items: [],
      statement: "Reframing means pretending everything is fine.",
      statementTrue: false,
      explanation: "Reframing acknowledges the difficulty and chooses a more constructive interpretation, not denial.",
    },
    cloze: {
      kind: "cloze",
      prompt: "Complete the key idea: choose the term that belongs in the blank.",
      items: [],
      blankedSentence: "______ thinking is assuming the worst-case scenario is inevitable.",
      options: ["Catastrophic", "Optimistic", "Realistic", "Flexible"],
      answer: "Catastrophic",
      explanation: "Catastrophic thinking assumes the worst outcome will happen.",
    },
  },
  quiz: [
    {
      prompt: "What is reframing?",
      options: [
        "Pretending a problem does not exist.",
        "Looking at the same situation from a different angle to support action.",
        "Ignoring negative feedback.",
        "Always thinking positively regardless of reality.",
      ],
      correctOption: 1,
      explanation: "Reframing acknowledges the situation and chooses a more constructive interpretation.",
      optionExplanations: [
        "Not quite — reframing does not deny the problem.",
        "Correct — it is about perspective, not denial.",
        "Not quite — feedback is still considered.",
        "Not quite — reframing is realistic, not blindly positive.",
      ],
      sourceLessonIndex: 0,
    },
    {
      prompt: "Why should you test automatic thoughts against evidence?",
      options: [
        "Because all automatic thoughts are wrong.",
        "Because thoughts are interpretations, not facts.",
        "Because you should never trust your own judgment.",
        "Because evidence always proves you right.",
      ],
      correctOption: 1,
      explanation: "Automatic thoughts need checking because they may be inaccurate interpretations.",
      optionExplanations: [
        "Not quite — some automatic thoughts are accurate.",
        "Correct — interpretations need evidence-checking.",
        "Not quite — judgment is still useful when informed.",
        "Not quite — evidence may challenge or confirm your thought.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "What is cognitive flexibility?",
      options: [
        "Thinking the same way in every situation.",
        "The ability to shift thinking when circumstances change.",
        "Never changing your mind.",
        "Agreeing with everyone else's opinion.",
      ],
      correctOption: 1,
      explanation: "Cognitive flexibility lets you adapt your thinking to new information.",
      optionExplanations: [
        "Not quite — rigid thinking reduces resilience.",
        "Correct — it is about adapting your perspective.",
        "Not quite — flexibility includes changing your mind.",
        "Not quite — independent thinking matters more than agreement.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "How can a setback become a setup?",
      options: [
        "By ignoring what happened.",
        "By reframing it as redirection and identifying what it teaches you.",
        "By blaming others for the setback.",
        "By never attempting the same thing again.",
      ],
      correctOption: 1,
      explanation: "Reframing turns failure into a source of learning and new direction.",
      optionExplanations: [
        "Not quite — ignoring prevents learning.",
        "Correct — setbacks can redirect you to new opportunities.",
        "Not quite — blame avoids responsibility.",
        "Not quite — avoidance limits future options.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "What is catastrophic thinking?",
      options: [
        "Assuming the worst-case scenario is inevitable.",
        "Planning for multiple possible outcomes.",
        "Being realistic about risks.",
        "Preparing a backup plan.",
      ],
      correctOption: 1,
      explanation: "Catastrophic thinking treats the worst outcome as certain.",
      optionExplanations: [
        "Correct — it assumes the worst will happen.",
        "Not quite — contingency planning is useful, not catastrophic.",
        "Not quite — realism considers likelihood, not certainty of disaster.",
        "Not quite — backup plans are practical preparation.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "True or false: Reframing means pretending everything is fine.",
      options: ["True", "False"],
      correctOption: 1,
      explanation: "Reframing acknowledges difficulty and chooses a constructive interpretation.",
      optionExplanations: [
        "Correct — it is not denial or false positivity.",
        "Not quite — reframing is honest about the situation.",
      ],
      sourceLessonIndex: 6,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 8 — Sources of Support: Internal                                */
/* ------------------------------------------------------------------ */

const MODULE_8: ModuleEnhancement = {
  headings: [
    "Health First, Resilience Follows",
    "Physical Wellbeing, Career Fuel",
    "Self-Esteem, Built Daily",
    "Motivation and Reward, Sustain Yourself",
    "Energy Management, Work With It",
    "Sleep and Nutrition, Foundations",
    "Emotional Wellbeing, Tend It",
    "Week Eight Insight, Take It Forward",
    "Deep Dive Near, Lessons Clear",
    "Worked Example Bright, Learning Light",
    "Key Insight, Just Right",
  ],
  lessonTitles: [
    "Internal support for resilience",
    "Maintaining good physical health",
    "Developing self-esteem",
    "Motivation and reward",
    "Energy management and recovery",
    "Sleep, nutrition, and resilience",
    "Emotional wellbeing practices",
    "Applying internal support resilience this week",
  ],
  sections: [
    `Career resilience does not happen in a vacuum. Your physical health, emotional wellbeing, and financial stability are internal resources that determine how you respond to work pressure. This lesson, **{title}**, introduces internal sources of resilience.

Self-esteem is not fixed. Build it through keeping promises to yourself, recognising your strengths, and acting in line with your values. Practical self-esteem practices for working life include acknowledging your wins and treating yourself with the same fairness you would extend to a colleague.` ,    `Physical health is career infrastructure. Sleep, movement, and nutrition affect your mood, focus, and ability to handle pressure. This lesson, **{title}**, shows how to protect your health even during busy work periods.

Motivation fluctuates. Reward systems help you sustain effort when motivation dips. Design small rewards and recognise progress without relying on willpower alone. Celebrate completion, not just perfection.` ,    `Self-esteem is not fixed. You can build it through keeping promises to yourself, recognising your strengths, and acting in line with your values. This lesson, **{title}**, covers practical self-esteem practices for working life.

Energy, not time, is your limiting resource. Match demanding work to your energy peaks and schedule recovery when your energy dips. Work with your natural rhythms rather than against them.` ,    `Motivation fluctuates. Reward systems help you sustain effort when motivation dips. This lesson, **{title}**, shows how to design small rewards and recognise progress without relying on willpower alone.

Sleep and nutrition are resilience foundations, not luxuries. Poor sleep impairs judgement and emotional regulation; poor nutrition affects energy and mood. Treat these as career priorities — they directly affect your capacity to show up.` ,    `Energy, not time, is your limiting resource. This lesson, **{title}**, teaches you to match demanding work to your energy peaks and schedule recovery when your energy dips.

Emotional wellbeing practices — naming emotions, regulating reactions, seeking support — keep you functioning under pressure. Practical emotional self-care for professionals is not optional; it is how you sustain performance over time.` ,    `Sleep and nutrition are resilience foundations, not luxuries. Poor sleep impairs judgement and emotional regulation; poor nutrition affects energy and mood. This lesson, **{title}**, makes the case for treating these as career priorities.

Consolidate your internal support plan. You have explored health, self-esteem, motivation, energy, sleep, and emotional wellbeing. Identify one internal resource you have been neglecting and one change you will make this week.` ,    `Emotional wellbeing practices — naming emotions, regulating reactions, seeking support — keep you functioning under pressure. This lesson, **{title}**, introduces practical emotional self-care for professionals.

External support — money, employers, networks, coaches, counsellors — is the scaffolding around your internal resilience. Identify the external resources available to you and build relationships before you need them.` ,    `This week you have explored internal sources of resilience — health, self-esteem, motivation, energy, sleep, and emotional wellbeing. This lesson, **{title}**, helps you consolidate your internal support plan.

Financial resilience — savings, manageable debt, insurance — gives you options when your career is disrupted. Take practical steps to build your financial buffer and reduce career vulnerability. Money in the bank buys you time and choices.` ,  ],
  objectives: [
    "Identify internal resources that support your career resilience.",
    "Protect physical health and emotional wellbeing during busy work periods.",
    "Design motivation and energy practices that sustain your career.",
  ],
  examples: [
    {
      context: "A lawyer works 60-hour weeks during a major case.",
      move: "She protects seven hours of sleep, takes a 20-minute walk at lunch, and schedules one evening off per week.",
      result: "She maintains focus and emotional regulation through the case and avoids burnout.",
    },
    {
      context: "A teacher feels demotivated by administrative workload.",
      move: "She sets a small reward — a coffee with a colleague — after completing each batch of paperwork.",
      result: "The reward creates momentum and makes the administrative work more bearable.",
    },
  ],
  simulations: [
    {
      prompt: "You have a deadline tomorrow and feel exhausted. What do you do?",
      options: [
        "Work through the night without sleep to finish.",
        "Sleep for six hours, work focused blocks in the morning, and deliver what you can.",
        "Miss the deadline to rest completely.",
      ],
      feedback: [
        "Consequence: sleep deprivation impairs judgement and quality, often creating more work later.",
        "Consequence: protected rest plus focused effort produces better output than exhausted grinding.",
        "Consequence: missing the deadline creates professional consequences when rest could have been planned.",
      ],
      followUps: [
        {
          prompt: "You regularly feel exhausted by Thursday. What do you change?",
          options: [
            "Schedule recovery during the week — earlier bedtimes, breaks, and one protected evening.",
            "Push through until Friday and crash at the weekend.",
            "Rely on caffeine and sugar to get through.",
          ],
          feedback: [
            "Consequence: proactive recovery prevents cumulative exhaustion.",
            "Consequence: boom-and-bust cycles reduce sustainable performance.",
            "Consequence: stimulants mask fatigue without addressing the cause.",
          ],
        },
        null,
        null,
      ],
    },
  ],
  responseTasks: [
    { prompt: "Rate your sleep, nutrition, and exercise on a scale of 1–10. Which one needs the most attention?", placeholder: "Sleep: … Nutrition: … Exercise: …" },
    { prompt: "Identify one energy-draining habit at work. What is one energy-giving habit you could replace it with?", placeholder: "Draining: … Giving: …" },
    { prompt: "Design one small reward for completing a career task this week.", placeholder: "Task: … Reward: …" },
    { prompt: "Name one emotion you often feel at work and one healthy way to respond to it.", placeholder: "Emotion: … Response: …" },
  ],
  deepDive: "Deep-dive practice: audit your internal resilience resources. Track your sleep, energy levels, mood, and nutrition for three days. Identify one pattern that undermines your resilience and one change you will make for two weeks. Source concepts adapted from OpenLearn, Developing Career Resilience (The Open University), Week 6.",
  reflectionPrompt: "What is one internal resource you have been neglecting, and what is one small change you will make this week to restore it?",
  keyTakeaway: "A useful {title} practice: protect your health, build self-esteem through small wins, match work to your energy, and treat recovery as career infrastructure.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall internal support resilience concepts before you flip each card.",
      items: [],
      pairs: [
        { term: "Internal support", definition: "Your own health, self-esteem, motivation, and emotional resources." },
        { term: "Energy management", definition: "Matching demanding work to your energy peaks and scheduling recovery." },
        { term: "Self-esteem", definition: "Your sense of worth, built through keeping promises to yourself." },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea: treat recovery as ______.",
      items: [],
      blankedSentence: "Treat recovery as career infrastructure, not a luxury.",
      answer: "career infrastructure, not a luxury",
      hint: "The answer appears in the key takeaway of this lesson.",
      explanation: "Recovery enables sustained performance, not indulgence.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put the steps for energy management in order.",
      items: [
        "Identify your energy peaks and dips",
        "Schedule demanding work at peak times",
        "Protect recovery during low-energy periods",
        "Review and adjust weekly",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each practice as physical health or emotional wellbeing support.",
      items: [],
      buckets: ["Physical health", "Emotional wellbeing"],
      pairs: [
        { term: "Seven hours of sleep", definition: "Physical health" },
        { term: "Naming your emotions", definition: "Emotional wellbeing" },
        { term: "Regular movement breaks", definition: "Physical health" },
        { term: "Seeking support from a friend", definition: "Emotional wellbeing" },
        { term: "Balanced nutrition", definition: "Physical health" },
        { term: "Regulating your reactions under pressure", definition: "Emotional wellbeing" },
      ],
      explanation: "Physical and emotional resources work together to sustain resilience.",
    },
    match: {
      kind: "match",
      prompt: "Match each internal resource to the resilience benefit it provides.",
      items: [],
      pairs: [
        { term: "Sleep", definition: "Supports judgement and emotional regulation" },
        { term: "Self-esteem", definition: "Sustains you through setbacks" },
        { term: "Energy management", definition: "Matches work to your capacity" },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement: "Treat recovery as career infrastructure, not a luxury.",
      items: [
        "Treat recovery as career infrastructure, not a luxury.",
        "Rest is for people who do not have enough work.",
        "You can perform well indefinitely without recovery.",
        "Sleep is optional during busy periods.",
      ],
      answer: "Treat recovery as career infrastructure, not a luxury.",
      explanation: "This sentence frames recovery as essential to sustained performance.",
    },
    spotError: {
      kind: "spotError",
      prompt: "One sentence misuses an internal support concept. Tap the sentence containing the error.",
      items: [],
      sentences: [
        "Physical health affects your ability to handle pressure.",
        "Self-esteem cannot be changed once you are an adult.",
        "Motivation fluctuates and can be supported by rewards.",
        "Emotional regulation helps you function under pressure.",
      ],
      answer: "Self-esteem cannot be changed once you are an adult.",
      hint: "Self-esteem is developable through practice and values-aligned action.",
      explanation: "Self-esteem is not fixed; it can be strengthened at any age.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt: "Compare physical health support with emotional wellbeing support.",
      items: [],
      compareLeftTitle: "Physical health support",
      compareRightTitle: "Emotional wellbeing support",
      compareLeft: [
        "Sleep, nutrition, movement",
        "Biological capacity to perform",
        "Measurable through energy and health markers",
      ],
      compareRight: [
        "Naming emotions, regulating reactions, seeking support",
        "Psychological capacity to cope",
        "Measurable through mood and relationship quality",
      ],
      statement: "Physical and emotional resources are both essential for career resilience.",
      statementTrue: true,
      explanation: "You need both bodily capacity and psychological resources to sustain a career.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about internal support.",
      items: [],
      statement: "Self-esteem is fixed and cannot be improved in adulthood.",
      statementTrue: false,
      explanation: "Self-esteem is developable through keeping promises to yourself, recognising strengths, and values-aligned action.",
    },
    cloze: {
      kind: "cloze",
      prompt: "Complete the key idea: choose the term that belongs in the blank.",
      items: [],
      blankedSentence: "______ management means matching demanding work to your energy peaks.",
      options: ["Energy", "Time", "Task", "Stress"],
      answer: "Energy",
      explanation: "Energy management focuses on when you work best, not just how much time you have.",
    },
  },
  quiz: [
    {
      prompt: "Why is physical health career infrastructure?",
      options: [
        "It has no effect on work performance.",
        "Sleep, movement, and nutrition affect mood, focus, and pressure tolerance.",
        "It matters only for manual jobs.",
        "It is less important than skills.",
      ],
      correctOption: 1,
      explanation: "Physical resources directly affect your cognitive and emotional capacity at work.",
      optionExplanations: [
        "Not quite — health directly affects work performance.",
        "Correct — health underpins focus, mood, and resilience.",
        "Not quite — all roles require cognitive and emotional capacity.",
        "Not quite — skills cannot compensate for depleted health.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "How can you build self-esteem as an adult?",
      options: [
        "It cannot be changed after childhood.",
        "By keeping promises to yourself, recognising strengths, and acting on values.",
        "Only through therapy.",
        "By comparing yourself with others.",
      ],
      correctOption: 1,
      explanation: "Self-esteem is developed through practice, not fixed by age.",
      optionExplanations: [
        "Correct — self-esteem grows through deliberate practice.",
        "Not quite — self-esteem is developable at any age.",
        "Not quite — therapy is one route, not the only one.",
        "Not quite — comparison usually undermines self-esteem.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "What is energy management?",
      options: [
        "Working as many hours as possible.",
        "Matching demanding work to your energy peaks and protecting recovery.",
        "Ignoring fatigue until the work is done.",
        "Using caffeine to stay awake.",
      ],
      correctOption: 1,
      explanation: "Energy management aligns work with your natural energy rhythms.",
      optionExplanations: [
        "Not quite — more hours do not equal better output.",
        "Correct — schedule demanding work when your energy is highest.",
        "Not quite — ignoring fatigue reduces quality and increases errors.",
        "Not quite — stimulants mask fatigue without restoring capacity.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt: "Why treat recovery as career infrastructure?",
      options: [
        "Because rest is for people without ambition.",
        "Because recovery enables sustained performance and prevents burnout.",
        "Because you can work indefinitely without rest.",
        "Because recovery is optional during busy periods.",
      ],
      correctOption: 1,
      explanation: "Recovery is a prerequisite for sustainable career performance.",
      optionExplanations: [
        "Not quite — rest supports, not opposes, ambition.",
        "Correct — recovery protects performance over the long term.",
        "Not quite — performance declines without recovery.",
        "Not quite — recovery is essential, not optional.",
      ],
      sourceLessonIndex: 6,
    },
    {
      prompt: "How do rewards support motivation?",
      options: [
        "They replace the need for meaningful work.",
        "They create momentum when motivation dips.",
        "They should only be given by managers.",
        "They work only for financial rewards.",
      ],
      correctOption: 1,
      explanation: "Small rewards sustain effort when willpower and motivation fluctuate.",
      optionExplanations: [
        "Not quite — rewards complement, not replace, meaningful work.",
        "Correct — rewards create momentum during low motivation.",
        "Not quite — self-designed rewards are effective too.",
        "Not quite — non-financial rewards also work.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "True or false: Self-esteem cannot be improved in adulthood.",
      options: ["True", "False"],
      correctOption: 1,
      explanation: "Self-esteem is developable through values-aligned action and self-recognition.",
      optionExplanations: [
        "Correct — self-esteem grows at any age.",
        "Not quite — adulthood is not a deadline for self-esteem development.",
      ],
      sourceLessonIndex: 2,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 9 — Sources of Support: External and Professional               */
/* ------------------------------------------------------------------ */

const MODULE_9: ModuleEnhancement = {
  headings: [
    "External Support, Build Your Network",
    "Financial Resilience, Plan Ahead",
    "Employer Support, Use What Exists",
    "Professional Networks, Grow Them",
    "Coaching and Careers Advice, Get Guidance",
    "Counselling, Professional Help",
    "Your Support Ecosystem, Map It",
    "Week Nine Insight, Take It Forward",
    "Deep Dive Near, Lessons Clear",
    "Worked Example Bright, Learning Light",
    "Key Insight, Just Right",
  ],
  lessonTitles: [
    "External support for resilience",
    "Financial resilience",
    "Support from your employer",
    "Developing your professional networks",
    "Coaching and careers advice",
    "Counselling and professional support",
    "Building your support ecosystem",
    "Applying external support resilience this week",
  ],
  sections: [
    `External support — money, employers, networks, coaches, counsellors — is the scaffolding around your internal resilience. This lesson, **{title}**, introduces external resources and how to access them.

Your employer may offer support you have not used — training, employee assistance programmes, internal mobility, mentoring. Identify and request what is available. These resources exist to help you succeed.` ,    `Financial resilience — savings, manageable debt, insurance — gives you options when your career is disrupted. This lesson, **{title}**, covers practical steps to build financial buffer and reduce career vulnerability.

Professional networks are not just for job searching. They provide information, advice, referrals, and emotional support throughout your career. Build and maintain authentic professional relationships before you need them.` ,    `Your employer may offer support you have not used — training, employee assistance programmes, internal mobility, mentoring. This lesson, **{title}**, helps you identify and request what is available.

Coaching and careers advice help you see your situation more clearly and plan next steps. Find and work with a coach or careers adviser when you need an outside perspective on your career direction.` ,    `Professional networks are not just for job searching. They provide information, advice, referrals, and emotional support throughout your career. This lesson, **{title}**, shows how to build and maintain authentic professional relationships.

Counselling and professional support are for mental health and emotional challenges that affect your work. Reduce stigma and access therapeutic help when needed. Seeking help is a sign of strength, not weakness.` ,    `Coaching and careers advice help you see your situation more clearly and plan next steps. This lesson, **{title}**, explains how to find and work with a coach or careers adviser.

A support ecosystem combines internal resources with external relationships. Map your current support and identify gaps to fill. Know who you can turn to for advice, emotional support, and practical help before a crisis hits.` ,    `Counselling and professional support are for mental health and emotional challenges that affect your work. This lesson, **{title}**, reduces stigma and shows how to access therapeutic help when needed.

Consolidate your external support strategy. You have explored finances, employers, networks, coaching, and counselling. Identify one external support you have not yet used and one step to access it this month.` ,    `A support ecosystem combines internal resources with external relationships. This lesson, **{title}**, helps you map your current support and identify gaps to fill.

Employability skills — communication, problem solving, teamwork, digital literacy, self-management — are the foundation of career resilience. Audit your existing skills and identify gaps. You already have more than you think; build on it.` ,    `This week you have explored external sources of resilience — finances, employers, networks, coaching, and counselling. This lesson, **{title}**, helps you consolidate your external support strategy.

Planning and preparation reduce the impact of surprise. Create career contingency plans — what you will do if your role changes, your industry shifts, or you need to move quickly. Prepare before you need to.` ,  ],
  objectives: [
    "Identify external resources that support your career resilience.",
    "Build financial resilience and professional networks.",
    "Access employer, coaching, and counselling support when needed.",
  ],
  examples: [
    {
      context: "An accountant is made redundant.",
      move: "She uses her three-month emergency fund, contacts her professional network, and accesses outplacement support from her former employer.",
      result: "She secures a new role within six weeks without taking the first available job out of panic.",
    },
    {
      context: "A software developer feels stuck in their career.",
      move: "They hire a career coach for three sessions, clarify their direction, and join a local developers' meetup.",
      result: "They identify a specialisation path and receive two freelance referrals through the meetup.",
    },
  ],
  simulations: [
    {
      prompt: "You need careers advice but cannot afford a private coach. What do you do?",
      options: [
        "Give up on getting advice.",
        "Use free resources — careers services, alumni networks, professional body guidance, and library resources.",
        "Wait until you can afford a coach before making any career moves.",
      ],
      feedback: [
        "Consequence: you delay progress and miss available support.",
        "Consequence: many high-quality resources are free or low-cost if you know where to look.",
        "Consequence: waiting delays your career development unnecessarily.",
      ],
      followUps: [
        {
          prompt: "You find a free careers workshop but feel nervous about attending alone.",
          options: [
            "Attend anyway — many participants feel the same, and it is a chance to practise networking.",
            "Skip it because the discomfort is too high.",
            "Ask a friend to come with you as moral support.",
          ],
          feedback: [
            "Consequence: you build confidence and make connections despite initial nerves.",
            "Consequence: you miss an opportunity and reinforce avoidance.",
            "Consequence: moral support can lower the barrier to entry.",
          ],
        },
        null,
        null,
      ],
    },
  ],
  responseTasks: [
    { prompt: "List three people in your professional network you could contact for advice this month.", placeholder: "1. … 2. … 3. …" },
    { prompt: "Identify one employer resource you have not used (training, EAP, mentoring, internal mobility).", placeholder: "Resource: … How to access: …" },
    { prompt: "Describe one financial step you will take to build career resilience.", placeholder: "My step is…" },
    { prompt: "Map your current support ecosystem: who do you turn to for advice, emotional support, and practical help?", placeholder: "Advice: … Emotional: … Practical: …" },
  ],
  deepDive: "Deep-dive practice: map your support ecosystem. List people, organisations, and resources you can turn to for career advice, emotional support, and practical help. Identify one gap and one step to fill it in the next month. Source concepts adapted from OpenLearn, Developing Career Resilience (The Open University), Week 6.",
  reflectionPrompt: "What is one external support you have not yet used, and what is one step to access it this month?",
  keyTakeaway: "A useful {title} practice: build financial resilience, cultivate professional networks, use employer resources, and access coaching or counselling when needed.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall external support resilience concepts before you flip each card.",
      items: [],
      pairs: [
        { term: "Support ecosystem", definition: "The combination of internal resources and external relationships that sustain your resilience." },
        { term: "Financial resilience", definition: "Savings and financial practices that give you options during career disruption." },
        { term: "Professional network", definition: "Relationships that provide information, advice, and opportunities." },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea: map your ______.",
      items: [],
      blankedSentence: "Map your support ecosystem.",
      answer: "support ecosystem",
      hint: "The answer appears in the seventh section of this lesson.",
      explanation: "A support ecosystem includes all the people and resources you can draw on.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put the steps for building a professional network in order.",
      items: [
        "Identify people in your field you want to know",
        "Reach out with a specific, genuine reason",
        "Offer value before asking for help",
        "Maintain contact periodically",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each resource as internal or external support.",
      items: [],
      buckets: ["Internal support", "External support"],
      pairs: [
        { term: "Your own self-esteem", definition: "Internal support" },
        { term: "A professional mentor", definition: "External support" },
        { term: "Your sleep routine", definition: "Internal support" },
        { term: "Employer training programme", definition: "External support" },
        { term: "Your emotional regulation skills", definition: "Internal support" },
        { term: "A careers adviser", definition: "External support" },
      ],
      explanation: "Internal resources are within you; external resources come from people and organisations around you.",
    },
    match: {
      kind: "match",
      prompt: "Match each external support type to what it provides.",
      items: [],
      pairs: [
        { term: "Financial resilience", definition: "Options and buffer during career disruption" },
        { term: "Professional network", definition: "Information, advice, and referrals" },
        { term: "Careers coaching", definition: "Clarity and planning for next steps" },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement: "Map your support ecosystem.",
      items: [
        "Map your support ecosystem.",
        "You should handle everything alone.",
        "External support is a sign of weakness.",
        "One person can meet all your support needs.",
      ],
      answer: "Map your support ecosystem.",
      explanation: "This sentence directs you to inventory your support resources.",
    },
    spotError: {
      kind: "spotError",
      prompt: "One sentence misuses an external support concept. Tap the sentence containing the error.",
      items: [],
      sentences: [
        "Professional networks provide information and referrals.",
        "Asking for careers advice is a sign of weakness.",
        "Employer resources may include training and EAPs.",
        "Counselling is professional help for emotional challenges.",
      ],
      answer: "Asking for careers advice is a sign of weakness.",
      hint: "Seeking guidance is a proactive career management behaviour.",
      explanation: "Seeking advice shows self-awareness and commitment to your development, not weakness.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt: "Compare internal and external sources of resilience.",
      items: [],
      compareLeftTitle: "Internal support",
      compareRightTitle: "External support",
      compareLeft: [
        "Your own health, self-esteem, and skills",
        "Within your direct control",
        "Always available to you",
      ],
      compareRight: [
        "Money, networks, employers, coaches, counsellors",
        "Requires building relationships and access",
        "Complement your internal resources",
      ],
      statement: "Internal and external support work together to sustain career resilience.",
      statementTrue: true,
      explanation: "Internal resources give you capacity; external resources give you options and perspective.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about external support.",
      items: [],
      statement: "Seeking careers advice or counselling is a sign of weakness.",
      statementTrue: false,
      explanation: "Seeking guidance is a proactive, strength-based career management behaviour.",
    },
    cloze: {
      kind: "cloze",
      prompt: "Complete the key idea: choose the term that belongs in the blank.",
      items: [],
      blankedSentence: "A ______ is the combination of internal resources and external relationships that sustain your resilience.",
      options: ["support ecosystem", "professional network", "financial plan", "career path"],
      answer: "support ecosystem",
      explanation: "A support ecosystem includes both what you have within you and who you can draw on.",
    },
  },
  quiz: [
    {
      prompt: "What is external support for career resilience?",
      options: [
        "Only your own willpower.",
        "Money, employers, networks, coaches, and counsellors outside yourself.",
        "Something only needed during crises.",
        "A replacement for internal resilience.",
      ],
      correctOption: 1,
      explanation: "External support is the scaffolding around your internal resilience.",
      optionExplanations: [
        "Not quite — that is internal support.",
        "Correct — external resources come from outside you.",
        "Not quite — external support is useful ongoing, not just in crises.",
        "Not quite — it complements, not replaces, internal resilience.",
      ],
      sourceLessonIndex: 0,
    },
    {
      prompt: "Why does financial resilience matter for career resilience?",
      options: [
        "It guarantees you will never lose your job.",
        "It gives you options and time when your career is disrupted.",
        "It makes you wealthy.",
        "It removes all career risk.",
      ],
      correctOption: 1,
      explanation: "Financial resources reduce the pressure to take the wrong job out of desperation.",
      optionExplanations: [
        "Not quite — money does not prevent job loss.",
        "Correct — it creates choice during transitions.",
        "Not quite — financial resilience is about stability, not wealth.",
        "Not quite — risk always exists in careers.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "What might an employer offer to support your resilience?",
      options: [
        "Nothing — employers never help.",
        "Training, employee assistance programmes, internal mobility, and mentoring.",
        "Only a paycheck.",
        "Guaranteed lifetime employment.",
      ],
      correctOption: 1,
      explanation: "Many employers offer resources that employees do not fully use.",
      optionExplanations: [
        "Not quite — many employers provide support programmes.",
        "Correct — these resources are often underused.",
        "Not quite — support goes beyond pay.",
        "Not quite — no employer guarantees lifetime employment.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "What is the main value of a professional network?",
      options: [
        "Only finding new jobs.",
        "Information, advice, referrals, and emotional support throughout your career.",
        "Collecting as many contacts as possible.",
        "Replacing the need for skills.",
      ],
      correctOption: 1,
      explanation: "Networks provide ongoing value, not just job leads.",
      optionExplanations: [
        "Not quite — networks are useful beyond job changes.",
        "Correct — they provide multiple forms of support.",
        "Not quite — quality relationships matter more than quantity.",
        "Not quite — skills remain essential.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "When might counselling be appropriate for career resilience?",
      options: [
        "Never — it is unrelated to work.",
        "When emotional or mental health challenges affect your work.",
        "Only after redundancy.",
        "Only if your employer requires it.",
      ],
      correctOption: 1,
      explanation: "Counselling supports the emotional capacity that underpins career performance.",
      optionExplanations: [
        "Not quite — mental health affects work performance.",
        "Correct — professional help supports emotional resilience.",
        "Not quite — it is useful in many situations, not only redundancy.",
        "Not quite — you can seek counselling independently.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "True or false: Asking for careers advice is a sign of weakness.",
      options: ["True", "False"],
      correctOption: 1,
      explanation: "Seeking guidance is proactive career management.",
      optionExplanations: [
        "Correct — it shows self-awareness and commitment.",
        "Not quite — seeking advice is a strength, not a weakness.",
      ],
      sourceLessonIndex: 6,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 10 — Skills, Agency and Your Resilience Plan                    */
/* ------------------------------------------------------------------ */

const MODULE_10: ModuleEnhancement = {
  headings: [
    "Skills You Already Have, Use Them",
    "Planning and Preparation, Act Early",
    "Communication Works, Use It Well",
    "Problem Solving, Step by Step",
    "The Four Cs of Career Adaptability",
    "Control, Know What Is Yours",
    "More Employable, More Choices",
    "Your Resilience Plan, Put It Together",
    "Deep Dive Near, Lessons Clear",
    "Worked Example Bright, Learning Light",
    "Key Insight, Just Right",
  ],
  lessonTitles: [
    "Employability skills for career resilience",
    "Planning and preparation",
    "Effective communication",
    "Problem solving",
    "The four Cs of career adaptability",
    "Understanding the idea of control",
    "Making yourself more employable",
    "Creating your personal career resilience plan",
  ],
  sections: [
    `Employability skills — communication, problem solving, teamwork, digital literacy, self-management — are the foundation of career resilience. This lesson, **{title}**, helps you audit your existing skills and identify gaps.

Effective communication is a resilience multiplier. It helps you negotiate, ask for support, manage expectations, and maintain relationships under pressure. Practise clear, purposeful communication — it is a skill that pays off in every situation.` ,    `Planning and preparation reduce the impact of surprise. This lesson, **{title}**, shows how to create career contingency plans — what you will do if your role changes, your industry shifts, or you need to move quickly.

Problem solving is resilience in action. Use a structured approach — define the problem, generate options, evaluate, act, and review — so you do not feel stuck when challenges arise. Break big problems into small, solvable steps.` ,    `Effective communication is a resilience multiplier. It helps you negotiate, ask for support, manage expectations, and maintain relationships under pressure. This lesson, **{title}**, covers practical communication for career resilience.

The four Cs of career adaptability — concern, control, curiosity, and confidence — describe how you engage with your career future. Rate yourself on each and identify where to focus. These are capacities you can build, not fixed traits.` ,    `Problem solving is resilience in action. This lesson, **{title}**, teaches a structured approach — define the problem, generate options, evaluate, act, and review — so you do not feel stuck when challenges arise.

Control is about distinguishing what you can influence from what you cannot. Focus your energy where it matters and let go of what you cannot change. Worrying about uncontrollables drains resilience; acting on controllables builds it.` ,    `The four Cs of career adaptability — concern, control, curiosity, and confidence — describe how you engage with your career future. This lesson, **{title}**, introduces the framework and helps you rate yourself on each.

Employability is not static. Keep your skills current, your evidence visible, and your options open through continuous development. Your employability is an asset you maintain, not a status you achieve once.` ,    `Control is about distinguishing what you can influence from what you cannot. This lesson, **{title}**, helps you focus your energy where it matters and let go of what you cannot change.

Create your personal career resilience plan — goals, support, skills, and actions — that you can review and update regularly. A plan is only useful if you use it. Schedule your first review now.` ,    `Employability is not static. This lesson, **{title}**, shows how to keep your skills current, your evidence visible, and your options open through continuous development.` ,
    `This final lesson brings everything together. You will create your personal career resilience plan — goals, support, skills, and actions — that you can review and update regularly.` ,
  ],
  objectives: [
    "Audit your employability skills and identify development priorities.",
    "Apply the four Cs of career adaptability to your own career.",
    "Create a personal career resilience plan with review points.",
  ],
  examples: [
    {
      context: "A retail supervisor wants to move into operations.",
      move: "She audits her skills — team leadership, scheduling, customer handling — identifies a gap in data analysis, and completes a short course while volunteering for inventory reporting at work.",
      result: "She transfers to an operations coordinator role within six months.",
    },
    {
      context: "A journalist faces industry contraction.",
      move: "She builds a contingency plan — identifies transferable skills (writing, research, interviewing), updates her portfolio, and contacts three former editors.",
      result: "She secures freelance work with two organisations within two months.",
    },
  ],
  simulations: [
    {
      prompt: "You need to make a career decision but do not have full information. What do you do?",
      options: [
        "Wait until you have complete certainty before deciding.",
        "Identify what you know, what you need to know, and make the best decision you can with a review point.",
        "Let someone else decide for you.",
      ],
      feedback: [
        "Consequence: waiting for certainty often means missing opportunities.",
        "Consequence: a decision with a review point keeps you moving and allows correction.",
        "Consequence: abdicating decisions reduces your agency and control.",
      ],
      followUps: [
        {
          prompt: "You make the decision but feel uncertain afterward. What do you do?",
          options: [
            "Review the evidence at your planned review point and adjust if needed.",
            "Second-guess yourself constantly and delay action.",
            "Reverse the decision immediately.",
          ],
          feedback: [
            "Consequence: scheduled review gives you data without constant anxiety.",
            "Consequence: rumination reduces confidence and effectiveness.",
            "Consequence: reversing too quickly prevents learning from the decision.",
          ],
        },
        null,
        null,
      ],
    },
  ],
  responseTasks: [
    { prompt: "List five employability skills you have and one you want to develop this year.", placeholder: "1. … 2. … 3. … 4. … 5. … Develop: …" },
    { prompt: "Draft one contingency plan: if your current role changed tomorrow, what would you do in the first week?", placeholder: "Step 1: … Step 2: … Step 3: …" },
    { prompt: "Rate yourself on the four Cs of career adaptability: concern, control, curiosity, confidence (1–10 each).", placeholder: "Concern: … Control: … Curiosity: … Confidence: …" },
    { prompt: "Write one SMART goal for your career resilience over the next three months.", placeholder: "My goal is…" },
  ],
  deepDive: "Deep-dive practice: create your personal career resilience plan. Include your top three resilience strengths, two development priorities, one contingency scenario, your support network contacts, and a review date in three months. Share the plan with one trusted person. Source concepts adapted from OpenLearn, Developing Career Resilience (The Open University), Weeks 7–8.",
  reflectionPrompt: "What is one action from this course you will commit to in the next month, and how will you know it is working?",
  keyTakeaway: "A useful {title} practice: audit your skills, plan for contingencies, apply the four Cs of adaptability, focus on what you control, and review your resilience plan regularly.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall skills and resilience planning concepts before you flip each card.",
      items: [],
      pairs: [
        { term: "Employability skills", definition: "Skills that help you get, keep, and progress in work." },
        { term: "Four Cs of career adaptability", definition: "Concern, control, curiosity, and confidence." },
        { term: "Career resilience plan", definition: "A personal plan for goals, support, skills, and actions with review points." },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea: focus on ______.",
      items: [],
      blankedSentence: "Focus on what you can control and influence.",
      answer: "what you can control and influence",
      hint: "The answer appears in the sixth section of this lesson.",
      explanation: "Energy spent on uncontrollables drains resilience; energy on controllables builds it.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put the structured problem-solving steps in order.",
      items: [
        "Define the problem",
        "Generate options",
        "Evaluate and choose",
        "Act",
        "Review the result",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each item as within your control or outside your control.",
      items: [],
      buckets: ["Within my control", "Outside my control"],
      pairs: [
        { term: "How you respond to feedback", definition: "Within my control" },
        { term: "Whether your employer restructures", definition: "Outside my control" },
        { term: "The skills you develop", definition: "Within my control" },
        { term: "The job market in your sector", definition: "Outside my control" },
        { term: "Whether you update your CV", definition: "Within my control" },
        { term: "Whether a specific role is available", definition: "Outside my control" },
      ],
      explanation: "Resilience means directing energy to controllables and responding constructively to uncontrollables.",
    },
    match: {
      kind: "match",
      prompt: "Match each of the four Cs to its meaning.",
      items: [],
      pairs: [
        { term: "Concern", definition: "Awareness of and interest in your career future" },
        { term: "Control", definition: "Belief that you can influence your career outcomes" },
        { term: "Curiosity", definition: "Exploring possibilities and options" },
        { term: "Confidence", definition: "Belief in your ability to achieve career goals" },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement: "Focus on what you can control and influence.",
      items: [
        "Focus on what you can control and influence.",
        "Worry about everything equally to be safe.",
        "Assume you control nothing in your career.",
        "Try to control other people's decisions.",
      ],
      answer: "Focus on what you can control and influence.",
      explanation: "This sentence directs resilience energy toward actionable areas.",
    },
    spotError: {
      kind: "spotError",
      prompt: "One sentence misuses a resilience planning concept. Tap the sentence containing the error.",
      items: [],
      sentences: [
        "A contingency plan prepares you for unexpected change.",
        "Employability is static — once you have skills, you never need to update them.",
        "The four Cs include concern, control, curiosity, and confidence.",
        "Review points keep your resilience plan current.",
      ],
      answer: "Employability is static — once you have skills, you never need to update them.",
      hint: "Employability requires continuous development as industries change.",
      explanation: "Skills and evidence need regular updating to remain relevant in changing industries.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt: "Compare reactive career management with proactive resilience planning.",
      items: [],
      compareLeftTitle: "Reactive career management",
      compareRightTitle: "Proactive resilience planning",
      compareLeft: [
        "Responds after change happens",
        "Limited options under pressure",
        "Short-term focus",
      ],
      compareRight: [
        "Prepares before change is needed",
        "Multiple options developed in advance",
        "Long-term view with review points",
      ],
      statement: "Proactive planning expands your options and reduces crisis-driven decisions.",
      statementTrue: true,
      explanation: "Preparation creates choices; reaction limits them.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about resilience planning.",
      items: [],
      statement: "A career resilience plan is a one-time document that never needs updating.",
      statementTrue: false,
      explanation: "A resilience plan should be reviewed and updated regularly as your circumstances change.",
    },
    cloze: {
      kind: "cloze",
      prompt: "Complete the key idea: choose the term that belongs in the blank.",
      items: [],
      blankedSentence: "The four Cs of career adaptability are concern, control, ______, and confidence.",
      options: ["curiosity", "certainty", "caution", "comfort"],
      answer: "curiosity",
      explanation: "The four Cs are concern, control, curiosity, and confidence.",
    },
  },
  quiz: [
    {
      prompt: "What are employability skills?",
      options: [
        "Only technical skills for one job.",
        "Skills that help you get, keep, and progress in work.",
        "Skills you learn only in formal education.",
        "Skills that never need updating.",
      ],
      correctOption: 1,
      explanation: "Employability skills are transferable capabilities for getting, keeping, and advancing in work.",
      optionExplanations: [
        "Not quite — they are broader than one job's technical skills.",
        "Correct — they support getting, keeping, and progressing in work.",
        "Not quite — they are developed through experience too.",
        "Not quite — they require continuous updating.",
      ],
      sourceLessonIndex: 0,
    },
    {
      prompt: "What is a contingency plan for career resilience?",
      options: [
        "A prediction that nothing will change.",
        "A plan for what you will do if your role, industry, or situation changes unexpectedly.",
        "A guarantee of employment.",
        "A document only for executives.",
      ],
      correctOption: 1,
      explanation: "Contingency planning prepares you for disruption before it happens.",
      optionExplanations: [
        "Not quite — it assumes change may occur.",
        "Correct — it is a pre-planned response to unexpected change.",
        "Not quite — no plan guarantees employment.",
        "Not quite — everyone benefits from contingency planning.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "Which of the four Cs of career adaptability involves exploring possibilities?",
      options: [
        "Concern",
        "Control",
        "Curiosity",
        "Confidence",
      ],
      correctOption: 2,
      explanation: "Curiosity is about exploring possibilities and options.",
      optionExplanations: [
        "Not quite — concern is about awareness of your career future.",
        "Not quite — control is about influencing outcomes.",
        "Correct — curiosity drives exploration of options.",
        "Not quite — confidence is about belief in your ability.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt: "Why focus on what you can control?",
      options: [
        "Because you can control everything in your career.",
        "Because energy spent on uncontrollables drains resilience without producing results.",
        "Because uncontrollables do not matter.",
        "Because control eliminates all risk.",
      ],
      correctOption: 1,
      explanation: "Directing energy to controllables builds resilience; worrying about uncontrollables depletes it.",
      optionExplanations: [
        "Not quite — many career factors are outside your control.",
        "Correct — focus energy where it produces results.",
        "Not quite — uncontrollables matter, but you respond rather than control them.",
        "Not quite — no amount of control removes all career risk.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "How can you make yourself more employable?",
      options: [
        "Never update your skills after getting hired.",
        "Keep skills current, maintain evidence of achievement, and keep options open.",
        "Stay in one role forever.",
        "Avoid networking.",
      ],
      correctOption: 1,
      explanation: "Employability requires continuous development and visible evidence.",
      optionExplanations: [
        "Not quite — industries change and skills become outdated.",
        "Correct — current skills, evidence, and options maintain employability.",
        "Not quite — staying static reduces options.",
        "Not quite — networking expands opportunities.",
      ],
      sourceLessonIndex: 6,
    },
    {
      prompt: "True or false: A career resilience plan is a one-time document that never needs updating.",
      options: ["True", "False"],
      correctOption: 1,
      explanation: "A resilience plan should be reviewed and updated regularly.",
      optionExplanations: [
        "Correct — circumstances change and the plan should too.",
        "Not quite — regular review keeps the plan relevant.",
      ],
      sourceLessonIndex: 7,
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

export const CAREER_RESILIENCE_ENHANCEMENTS: readonly ModuleEnhancement[] = [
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

export function enhanceCareerResilienceModules(
  modules: CourseModule[]
): CourseModule[] {
  return modules.map((module, moduleIndex) => {
    const enhancement = CAREER_RESILIENCE_ENHANCEMENTS[moduleIndex];
    if (!enhancement) return module;

    const lessons = module.lessons.map((lesson, lessonIndex) => {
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
        example: {
          ...lesson.example,
          ...enhancement.examples[lessonIndex % enhancement.examples.length],
        },
        simulation: cloneSimulation(
          enhancement.simulations[
            lessonIndex % enhancement.simulations.length
          ]
        ),
        responseTasks: enhancement.responseTasks.map((task, taskIndex) => ({
          id: `cr-task-${taskIndex + 1}`,
          prompt: fill(task.prompt, lessonTitle),
          placeholder: fill(task.placeholder, lessonTitle),
          required: true,
        })),
        deepDive: fill(enhancement.deepDive, lessonTitle),
        reflectionPrompt: fill(enhancement.reflectionPrompt, lessonTitle),
        keyTakeaway: fill(enhancement.keyTakeaway, lessonTitle),
        exercise: cloneExercise(
          enhancement.exerciseBank[KINDS[(lessonIndex + moduleIndex) % KINDS.length]]
        ),
        exercises: [
          cloneExercise(
            enhancement.exerciseBank[
              KINDS[(lessonIndex + moduleIndex + 4) % KINDS.length]
            ]
          ),
        ],
      };
    });

    return {
      ...module,
      lessons,
      quiz: enhancement.quiz.map((question, questionIndex) => {
        const sourceLesson =
          lessons[question.sourceLessonIndex] ?? lessons[0];
        const sourceTitle = sourceLesson?.title ?? "";
        return {
          id: `${CAREER_RESILIENCE_SLUG}-${module.id}-q${questionIndex + 1}`,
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
