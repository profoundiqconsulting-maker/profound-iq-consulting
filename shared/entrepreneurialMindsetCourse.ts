/**
 * The Entrepreneurial Mindset — enhanced edition.
 *
 * Preserves the catalog's module order, lesson titles, and the 11 generated
 * section headings/order for every lesson. Only prose, worked examples,
 * simulations, response tasks, embedded exercises, and module quizzes are
 * replaced, with concepts mined from OpenLearn's
 * "Entrepreneurship – from ideas to reality" (The Open University) and
 * rewritten as active, learner-centred copy.
 *
 * Applied in courseCatalog only when the course slug matches.
 */
import type {
  CourseModule,
  LessonExercise,
  LessonExerciseKind,
  LessonSimulation,
} from "./courseCatalog";

export const ENTREPRENEURIAL_MINDSET_SLUG = "entrepreneurial-mindset";

export const OPENLEARN_ATTRIBUTION =
  "Concepts adapted from OpenLearn, Entrepreneurship – from ideas to reality, The Open University (CC BY-NC-SA 4.0).";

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

/* ------------------------------------------------------------------ */
/* Module 1 — Entrepreneurial orientation (OpenLearn Sessions 1 & 8)   */
/* ------------------------------------------------------------------ */

const MODULE_1: ModuleEnhancement = {
  headings: ["Ideas are everywhere — opportunities are earned", "Orientation: notice, judge fit, act small", "Spot one possibility in your week", "The idea talked out of existence", "Practise through a small experiment", "Use the simulation and transfer", "Entrepreneurs in real life: strengths and support", "Deep Dive", "Worked Example", "Key Takeaway", "Reflection Prompt"],
  lessonTitles: ["Every business starts with someone else's problem", "Where good ideas actually come from", "Is this idea good — and good for you?", "Strengths, gaps, and the support you will need", "Case study: talking yourself out of the idea", "Audit your entrepreneurial strengths honestly", "Field note: start smaller than you think"],

  sections: [
    `Start here, in **{title}**: an entrepreneurial orientation is not a personality you were born with. It is a way of noticing possibilities, judging your own fit honestly, and acting in small, survivable steps. OpenLearn's course promises that you will identify an entrepreneur's strengths and the support needed to run a business — notice the pairing. Strengths matter, and so does the support map you build around the gaps. This module helps you write both lists from evidence, not slogans.`,
    `Your orientation has three moving parts. **Awareness**: you regularly ask what problem, gap, or irritation could become value for someone. **Fit**: you name the skills, values, and attitudes to risk you actually bring — not the ones a motivational poster assigns you. **Action threshold**: you know what “acceptable loss” means for you, the bare minimum you and anyone depending on you could survive on if early income is little or nothing (OpenLearn, Session 8). When those three are explicit, opportunity stops being a mood and becomes a decision you can defend.`,
    `Do a ten-minute orientation audit before you read on. List three strengths with evidence — a sentence beginning “I have actually…” beats an adjective every time. Then list two support needs: a person, a skill, or a service (bookkeeping, legal advice, a mentor who has traded). Finally, write your acceptable-loss line: the monthly floor you must protect, and how many months of runway that implies. You have just built the document every later module will reuse.`,
    `Wanjiku, a primary-school teacher, described herself as “not an entrepreneur” while running a Saturday revision club that 40 parents paid for termly. Her audit rewrote the story: strength evidence (retention, parent referrals, fee collection), support gaps (records, a second tutor), acceptable loss (one term of club income at risk, salary untouched). She did not quit her job. She formalised the club — the orientation arrived before the resignation ever did.`,
    `Your-week experiment: collect three pieces of strength evidence from real tasks — money handled, people coordinated, problems fixed under pressure. For each, write the observable result. Then name one support person you will ask a specific question this week. Evidence plus one live support link is orientation in action; “I feel enterprising” is only weather.`,
    `The simulation puts you at the two moments orientation is tested: staring at self-doubt before a first step, and tempted to bluff past a support gap. Your choices will show consequences, then branch into the follow-up move — calculate, test small, or ask — that real entrepreneurs use instead of waiting to feel fearless.`,
    `In practice, {title} looks like an intrapreneur inside an existing organisation as much as a founder: you spot a costly irritation, evidence your fit, recruit support, and propose a survivable test. It also looks like saying no: an opportunity outside your acceptable loss or values is not “thinking small”, it is orientation doing its job.`,
    `Go deeper on risk attitude. OpenLearn asks you to assess your own skills, values, and attitudes to risk before building anything. Serial founders, Session 8 notes, often operate on “acceptable loss”: they carefully consider costs, listen to people who have made mistakes, and separate committed partners from passengers. Risk-taking is therefore a calculation with a floor, not a temperament. Source concepts adapted from OpenLearn, Entrepreneurship – from ideas to reality, The Open University, Sessions 1 and 8.`,
    `Context: Brian wants to resign tomorrow to “go all in”. Move: his audit shows six weeks of family expenses saved, no customer yet, and one support gap — nobody has checked his pricing. Result: he keeps the job, runs a priced pilot with ten buyers, and resigns only after deposits cover three months. Same ambition, survivable sequence.`,
    `A useful {title} practice: evidence your strengths, map your support, name your acceptable loss — then test before you leap.`,
    `Look at your audit again. Which line — strength, support, or acceptable loss — is currently the weakest, and what is the smallest action that strengthens it this week?`,
  ],
  objectives: [
    "Describe entrepreneurial orientation as awareness, honest fit, and a survivable action threshold.",
    "Evidence your strengths and map the support needed to run a venture responsibly.",
    "Calculate an acceptable-loss floor before testing or leaving secure income.",
  ],
  examples: [
    {
      context:
        "A teacher calls herself “not an entrepreneur” while 40 parents already pay her Saturday revision club.",
      move: "Her audit lists evidence of retention and fees, names bookkeeping support, and protects her salary floor.",
      result:
        "She formalises the club without resigning — orientation precedes the leap.",
    },
    {
      context:
        "Brian wants to resign tomorrow with six weeks saved, no customer, and unchecked pricing.",
      move: "He keeps the job, runs a priced pilot with ten buyers, and waits for deposits covering three months.",
      result:
        "Same ambition, survivable sequence — the resignation is earned by evidence.",
    },
  ],
  simulations: [
    {
      prompt:
        "Self-doubt is loud. You have a promising idea but no customer, and you are tempted to quit your job tomorrow to “figure it out”. What is your best first move?",
      options: [
        "Calculate acceptable loss, keep income, and run a small priced test with your first ten potential buyers.",
        "Resign now — real entrepreneurs commit fully or not at all.",
        "Wait until you feel completely confident, then start.",
      ],
      feedback: [
        "Consequence: you protect the floor your household needs while buying real evidence cheaply. Confidence follows data, not the other way round.",
        "Consequence: full commitment with no customer converts an idea into a countdown. Bills do not pause for pivots.",
        "Consequence: waiting for fearlessness usually means waiting forever. Small tests are how doubt gets answered.",
      ],
      followUps: [
        {
          prompt: "Three of ten buyers pay a deposit. Your next move?",
          options: [
            "Extend the test to a defined small batch and record what breaks before scaling anything.",
            "Resign immediately — deposits prove you have made it.",
          ],
          feedback: [
            "Deposits are traction, not a business. Learning what breaks at small scale is the cheapest education available.",
            "Three deposits fund weeks, not a household. Let evidence, not excitement, set the resignation date.",
          ],
        },
        null,
        null,
      ],
    },
    {
      prompt:
        "Your strength audit is strong, but every support gap glows red — no bookkeeping, no legal advice, no mentor. What do you do?",
      options: [
        "Bluff confidence; successful founders project certainty.",
        "Ask one experienced person one specific question this week and book one professional advice session.",
        "Abandon the idea — gaps mean you are not entrepreneur material.",
      ],
      feedback: [
        "Consequence: projected certainty impresses strangers and starves decisions. Gaps ignored become crises invoiced later.",
        "Consequence: specific questions and booked advice convert weaknesses into a support map — exactly what OpenLearn's first outcome demands.",
        "Consequence: gaps are normal at orientation stage. The question is whether you close them deliberately, not whether they exist.",
      ],
      followUps: [
        null,
        {
          prompt:
            "The mentor says pricing is your biggest blind spot. Best response?",
          options: [
            "Test two price points with real buyers and bring the numbers back to her.",
            "Explain that your pricing is basically correct and thank her politely.",
          ],
          feedback: [
            "You recruited evidence against your blind spot and kept the supporter engaged — orientation plus humility.",
            "Defending the blind spot politely spends the relationship and keeps the risk. Data settles pricing disputes faster.",
          ],
        },
        null,
      ],
    },
  ],
  responseTasks: [
    {
      prompt:
        "Quote the exact evidence sentence for one strength of yours: “I have actually…”, with an observable result.",
      placeholder: "I have actually … and the result was …",
    },
    {
      prompt:
        "Write a three-sentence orientation plan: sentence 1 your strongest evidenced strength, sentence 2 your most urgent support need, sentence 3 your acceptable-loss floor.",
      placeholder: "Sentence 1… Sentence 2… Sentence 3…",
    },
    {
      prompt:
        "Rewrite this reckless line into an orientation line: “Real entrepreneurs just go all in, no safety net.” Keep the courage, add the floor.",
      placeholder: "Your rewritten line…",
    },
    {
      prompt:
        "List two support people or services for your idea and the exact question you will ask each this week.",
      placeholder: "Person/service… Question… Person/service… Question…",
    },
    {
      prompt:
        "Calculate your acceptable loss: monthly floor you must protect, months of runway you hold, and the test size that fits inside both.",
      placeholder: "Floor KES… Runway months… Safe test size…",
    },
  ],
  deepDive:
    "Deep-dive practice: turn your audit into a one-page orientation profile — three evidenced strengths, two support gaps with named owners, acceptable-loss floor and runway, and one small test that fits inside the floor. OpenLearn's course outcomes begin with identifying an entrepreneur's strengths and the support needed to run a business; this page is that outcome made personal. Revisit it whenever an opportunity tempts you: the profile, not your mood, votes first. Source concepts adapted from OpenLearn, Entrepreneurship – from ideas to reality, The Open University, Sessions 1 and 8.",
  reflectionPrompt:
    "Where could you practise {title} this week, and what evidence — a priced test, a named supporter, a calculated floor — would tell you orientation is becoming action?",
  keyTakeaway:
    "A useful {title} practice: evidence your strengths, map your support, name your acceptable loss — then test before you leap.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall the orientation vocabulary before you flip each card.",
      items: [],
      pairs: [
        {
          term: "Entrepreneurial orientation",
          definition:
            "Awareness of possibilities, honest fit, and willingness to act within a survivable floor.",
        },
        {
          term: "Strength evidence",
          definition:
            "An observable result — “I handled… and produced…” — not an adjective about yourself.",
        },
        {
          term: "Support gap",
          definition:
            "A skill, person, or service you need but do not yet have in place.",
        },
        {
          term: "Acceptable loss",
          definition:
            "The bare minimum you and your dependants could survive on if the venture brings in little or nothing.",
        },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea about action thresholds.",
      items: [],
      blankedSentence:
        "An entrepreneurial orientation combines opportunity awareness with willingness to act within an ______ loss.",
      answer: "acceptable",
      alternates: ["acceptable-loss"],
      hint: "Session 8's principle has a floor in its name: calculate the loss you could survive before you test.",
      explanation:
        "Acceptable loss turns courage into arithmetic: the venture may fail, but the household floor must not.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put an orientation audit in order.",
      items: [
        "List strengths with observable evidence",
        "Map support gaps and name who could fill each",
        "Calculate your acceptable-loss floor and runway",
        "Choose one small test that fits inside the floor",
        "Set a review date to repeat the audit",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each item: is it strength evidence, or a support need?",
      items: [],
      buckets: ["Strength evidence", "Support need"],
      pairs: [
        {
          term: "Retained 40 paying club members for three terms",
          definition: "Strength evidence",
        },
        { term: "No one has checked my pricing", definition: "Support need" },
        {
          term: "Collected fees on time for a full year",
          definition: "Strength evidence",
        },
        {
          term: "Bookkeeping done from memory in a notebook",
          definition: "Support need",
        },
        {
          term: "Coordinated six volunteers weekly without dropouts",
          definition: "Strength evidence",
        },
        {
          term: "No mentor who has actually traded",
          definition: "Support need",
        },
      ],
      explanation:
        "Evidence shows what you already carry; support needs show what to recruit before the load grows.",
    },
    match: {
      kind: "match",
      prompt: "Match each orientation moment with the move that fits it.",
      items: [],
      pairs: [
        {
          term: "Self-doubt before a first test",
          definition: "Run a small priced test inside your floor",
        },
        {
          term: "A glowing support gap",
          definition: "Ask one specific question; book professional advice",
        },
        {
          term: "Temptation to resign tomorrow",
          definition: "Wait for deposits covering a defined runway",
        },
        {
          term: "An adjective strength claim",
          definition: "Rewrite it as observable evidence with a result",
        },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement:
        "Strengths alone are not enough; support must be mapped deliberately.",
      items: [],
      sentences: [
        "Every great business starts with a good idea.",
        "identify strengths of an entrepreneur and what support is needed to run a business",
        "Entrepreneurs just start without planning support.",
        "Confidence is the main qualification for founding.",
      ],
      answer:
        "identify strengths of an entrepreneur and what support is needed to run a business",
      explanation:
        "The course outcome pairs strengths with needed support in one breath — the audit does the same.",
    },
    spotError: {
      kind: "spotError",
      prompt:
        "One habit undermines orientation. Tap the sentence describing the error.",
      items: [],
      sentences: [
        "Evidence each strength with an observable result.",
        "Name support gaps and recruit owners for them.",
        "List only your strengths and start immediately.",
        "Calculate acceptable loss before the first test.",
      ],
      answer: "List only your strengths and start immediately.",
      explanation:
        "Half an audit produces full-speed exposure: support gaps ignored at orientation become crises at execution.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt:
        "Compare the born-trait view with the practice view, then judge the takeaway.",
      items: [],
      compareLeftTitle: "Born trait",
      compareRightTitle: "Practised orientation",
      compareLeft: [
        "Waits to feel like an entrepreneur",
        "Hides support gaps behind confidence",
        "Leaps without a floor",
      ],
      compareRight: [
        "Evidences fit from real results",
        "Maps and recruits support openly",
        "Tests inside an acceptable-loss floor",
      ],
      statement:
        "Orientation can be built through audits and small tests rather than discovered as a personality type.",
      statementTrue: true,
      explanation:
        "Audits, support maps, and priced tests are learnable behaviours — which is why a course can teach them.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about entrepreneurial risk.",
      items: [],
      statement:
        "Calculated risk-taking means ignoring risk entirely once you decide to act.",
      statementTrue: false,
      explanation:
        "The acceptable-loss principle is the opposite: calculate the floor first, then act decisively inside it.",
    },
    cloze: {
      kind: "cloze",
      prompt:
        "Complete the key idea: choose the phrase that belongs in the blank.",
      items: [],
      blankedSentence:
        "A strength claim becomes credible when it is backed by ______.",
      options: [
        "observable evidence",
        "high confidence",
        "a business title",
        "more adjectives",
      ],
      answer: "observable evidence",
      explanation:
        "“I am organised” is weather; “I coordinated six volunteers with zero dropouts” is climate data a partner can trust.",
    },
  },
  quiz: [
    {
      prompt: "What best describes an entrepreneurial orientation?",
      options: [
        "A born personality type that either has courage or does not",
        "Awareness of possibilities, honest fit, and action within a survivable floor",
        "Immediate resignation from secure income at the first idea",
        "Confidence projected loudly enough to attract investors",
      ],
      correctOption: 1,
      explanation:
        "Orientation pairs awareness with evidenced fit and an acceptable-loss threshold — a practice, not a temperament.",
      optionExplanations: [
        "Not quite — courses teach orientation precisely because it is built, not born.",
        "Correct — awareness, evidenced fit, and a calculated floor.",
        "Not quite — leaping without evidence or runway is exposure, not orientation.",
        "Not quite — projected certainty starves the support decisions that matter.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "Which strength claim is credible evidence?",
      options: [
        "“I am a natural leader.”",
        "“I coordinated six volunteers weekly for a term with zero dropouts.”",
        "“I feel very entrepreneurial.”",
        "“Everyone says I should start something.”",
      ],
      correctOption: 1,
      explanation:
        "Observable results can be checked by partners and customers; adjectives and feelings cannot.",
      optionExplanations: [
        "Not quite — “natural” is a label with no result attached.",
        "Correct — task, duration, and measurable outcome.",
        "Not quite — feelings are weather, not evidence.",
        "Not quite — unattributed hearsay delegates your credibility to absent witnesses.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "What is “acceptable loss” in OpenLearn's Session 8?",
      options: [
        "Any loss a brave founder refuses to think about",
        "The bare minimum you and your dependants could survive on if the venture brings in little",
        "The maximum loan a bank will approve",
        "A marketing phrase for discount pricing",
      ],
      correctOption: 1,
      explanation:
        "The floor is calculated before action: costs, household needs, and runway decide how big a first test may be.",
      optionExplanations: [
        "Not quite — the principle demands the calculation bravery usually skips.",
        "Correct — survive first, then test inside the floor.",
        "Not quite — credit limits measure a lender's risk appetite, not your floor.",
        "Not quite — discounts are pricing tactics, unrelated to household survival.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt:
        "Your audit shows strong evidence but no bookkeeping support. Best move?",
      options: [
        "Ignore it; spreadsheets are optional at launch",
        "Recruit bookkeeping help and ask one specific pricing question this week",
        "Abandon the venture — gaps disqualify founders",
        "Bluff competence to suppliers until revenue arrives",
      ],
      correctOption: 1,
      explanation:
        "Support mapping is an OpenLearn outcome: gaps are closed deliberately, not hidden or treated as disqualification.",
      optionExplanations: [
        "Not quite — memory-based records fail exactly when transactions multiply.",
        "Correct — name the gap, recruit the owner, ask the specific question.",
        "Not quite — every founder starts with gaps; closing them is the job.",
        "Not quite — bluff collapses at the first reconciled ledger.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt: "Why keep secure income during a first priced test?",
      options: [
        "Because employment legally forbids side ventures everywhere",
        "Because testing inside your acceptable-loss floor turns doubt into data without betting the household",
        "Because customers only trust employed sellers",
        "Because resignation reduces idea quality",
      ],
      correctOption: 1,
      explanation:
        "A protected floor lets the first test be about learning, not survival — deposits, not desperation, set the exit date.",
      optionExplanations: [
        "Not quite — employment terms vary and must simply be checked, not assumed.",
        "Correct — runway buys honest experiments.",
        "Not quite — buyers judge offers and evidence, not payroll status.",
        "Not quite — resignation timing changes runway, not idea quality.",
      ],
      sourceLessonIndex: 5,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 2 — Opportunity recognition (OpenLearn Session 1)            */
/* ------------------------------------------------------------------ */

const MODULE_2: ModuleEnhancement = {
  headings: ["Good ideas come from thinking about needs", "From irritation to opportunity", "Score three ideas against demand", "One problem, three different businesses", "Practise through a small experiment", "Use the simulation and transfer", "Opportunities hiding in your daily work", "Deep Dive", "Worked Example", "Key Takeaway", "Reflection Prompt"],
  lessonTitles: ["Invention is not yet innovation", "Spot opportunities where needs already shout", "Evaluate an idea before you build it", "Ideas evolve: let yours change shape", "Case study: one irritation, three business ideas", "Score your ideas against evidence", "Field note: test one idea this week"],

  sections: [
    `Opportunities rarely announce themselves with a trumpet. In **{title}**, you learn to hear them in irritation, repetition, and workaround — the places OpenLearn's Session 1 sends you to listen: your own experience, customers, suppliers, distributors, competitors, and trends that quietly rearrange an industry. An opportunity is not a product yet. It is a problem worth solving, for identifiable people, in a way you could feasibly deliver and they would accept.`,
    `Keep three words separate. An **invention** creates something new. **Innovation** puts the new thing to work — it makes a change that people actually adopt. An **enterprise** organises the delivery so value keeps flowing. Dyson's famous persistence — thousands of prototypes before the bagless cleaner sold — is usually told as invention romance; OpenLearn frames it as problem framing plus iteration: define the real problem, generate alternatives, test, learn from mistakes. Ideas are abundant. Opportunities are ideas that survive contact with a defined problem.`,
    `Try the opportunity scanner on your last seven days. Write three episodes where you thought “someone should fix this” or watched someone work around a clumsy process. For each, name the sufferer, the current workaround, and what the workaround costs in time, money, or dignity. If you cannot name a sufferer and a cost, you have a topic, not yet an opportunity. Topics are cheap; costs are clues.`,
    `Amina kept hearing suppliers complain that salon owners in her town ordered stock by phone and guessed quantities, losing sales to stock-outs and cash to over-ordering. She framed the problem narrowly — “reliable reorder quantities for two product lines” — interviewed six owners, and prototyped a simple weekly SMS template. Three owners paid for the first month before any app existed. The opportunity was never “salon software”. It was predictable shelves.`,
    `Your experiment this week: collect five opportunity signals — a repeated complaint, a workaround, a price someone already pays grudgingly, a queue, a spreadsheet held together by hope. Score each on three questions OpenLearn implies: Is it suitable (worth solving)? Feasible (can you deliver a version)? Acceptable (will the sufferer pay or change)? Keep the one signal that passes all three, however small.`,
    `The simulation tests the two classic recognition errors: falling in love with your invention before framing the problem, and chasing a profitable-looking idea that fails feasibility or acceptability. Notice how the strongest moves sound boring — interview, count, prototype small. Boredom is what rigour feels like before it feels like insight.`,
    `In practice, {title} looks like design thinking with muddy boots: empathise with the sufferer, define the problem in their words, ideate alternatives, prototype the cheapest honest version, and test whether behaviour changes. Mistakes are curriculum here — solving part of the problem, worsening it, or solving the wrong problem are OpenLearn's named traps, and each one is diagnosable if you framed honestly at the start.`,
    `Go deeper on problem framing. Observation tells you what people do; framing decides what problem is worth solving, and most wasted effort is a brilliant solution to a mis-framed problem. Ask “why does this workaround exist?” until the answer names a cost somebody feels. Then verify the benefit is big enough to make them switch — convenience, money saved, time returned, or dignity restored. Source concepts adapted from OpenLearn, Entrepreneurship – from ideas to reality, The Open University, Session 1.`,
    `Context: a graduate builds a polished inventory app nobody asked for. Move: he interviews six shopkeepers, discovers the pain is supplier stock-outs not record-keeping, and pivots to a reorder-alert service. Result: three pay within a month. The invention shrank; the opportunity grew.`,
    `A useful {title} practice: find the sufferer, name the cost, frame the problem narrowly, then check suitability, feasibility, and acceptability before building.`,
    `Look at one irritation from your week. Who suffers, what does it cost them, and what workaround proves they already care? Write the opportunity sentence: “For [sufferer], [cost] makes [problem] worth solving.”`,
  ],
  objectives: [
    "Distinguish invention, innovation, and enterprise without confusing novelty with value.",
    "Scan your own experience, customers, suppliers, competitors, and trends for opportunity signals.",
    "Frame a problem narrowly and test suitability, feasibility, and acceptability before building.",
  ],
  examples: [
    {
      context:
        "Salon owners guess reorder quantities by phone, losing sales to stock-outs and cash to over-ordering.",
      move: "Amina frames “reliable quantities for two lines”, interviews six owners, and prototypes an SMS template.",
      result:
        "Three owners pay for month one — the opportunity was predictable shelves, not salon software.",
    },
    {
      context:
        "A graduate builds a polished inventory app that solves a problem shopkeepers never named.",
      move: "Interviews reveal supplier stock-outs are the pain; he pivots to a reorder-alert service.",
      result:
        "Three shops pay within a month — the invention shrank, the opportunity grew.",
    },
  ],
  simulations: [
    {
      prompt:
        "You have invented a clever device, but in interviews nobody can name a problem it solves. What is your best move?",
      options: [
        "Interview sufferers about their workarounds, reframe the problem narrowly, and prototype only that version.",
        "Launch anyway — education will create demand.",
        "Add more features until a problem appears.",
      ],
      feedback: [
        "Consequence: workarounds reveal felt costs. Reframing shrinks the invention to the problem people already pay to escape.",
        "Consequence: demand-creation marketing for an unnamed problem burns runway teaching a market that may never care.",
        "Consequence: features multiply guessing. Each added feature is another unframed problem wearing a costume.",
      ],
      followUps: [
        {
          prompt:
            "Interviews show the real pain is a ten-minute daily chore your device does in eleven. Best move?",
          options: [
            "Abandon or radically reframe — the benefit does not justify switching.",
            "Market it harder at launch events.",
          ],
          feedback: [
            "A smaller, honest benefit check saves you from polishing a negative. Opportunities must beat the workaround, not merely exist.",
            "Volume cannot fix a benefit gap. The workaround is your true competitor, and it is winning.",
          ],
        },
        null,
        null,
      ],
    },
    {
      prompt:
        "A trend looks profitable — everyone is entering it — but you lack the skills, licences, and capital to deliver safely. What do you check first?",
      options: [
        "Suitability: is the problem worth your entry? Feasibility: can you deliver a safe version? Acceptability: will buyers actually switch to you?",
        "Competitor count: if many entered, margins must be proven.",
        "Your excitement level after watching three success stories.",
      ],
      feedback: [
        "Consequence: the three-part check separates crowds from opportunities. A profitable market you cannot serve is a spectator sport.",
        "Consequence: crowded entry usually signals thinning margins and copied offers — the opposite of evidence for you specifically.",
        "Consequence: success stories are selected survivors. Your feasibility constraints are data; their highlight reels are not.",
      ],
      followUps: [
        {
          prompt:
            "Feasibility fails on licensing, but acceptability tests strongly. Best next step?",
          options: [
            "Partner with a licensed provider or redesign the offer around what you may legally deliver.",
            "Enter anyway and regularise later.",
          ],
          feedback: [
            "Partnership and redesign convert a hard constraint into a modelled business — standard entrepreneurial resourcefulness.",
            "Entering unlicensed risks closure, fines, and reputation before the opportunity can pay you anything.",
          ],
        },
        null,
        null,
      ],
    },
  ],
  responseTasks: [
    {
      prompt:
        "Quote the exact workaround sentence you observed this week — the words or action that proved someone feels the problem.",
      placeholder: "“…” — the cost it reveals is…",
    },
    {
      prompt:
        "Write a three-sentence opportunity scan: sentence 1 the sufferer, sentence 2 their workaround and its cost, sentence 3 your suitability–feasibility–acceptability verdict.",
      placeholder: "Sentence 1… Sentence 2… Sentence 3…",
    },
    {
      prompt:
        "Rewrite this invention-led pitch into a problem-led one: “My app uses AI dashboards for traders.” Name the sufferer, cost, and benefit instead.",
      placeholder: "Your problem-led pitch…",
    },
    {
      prompt:
        "Quote the exact interview question you will ask to reveal workarounds — “Walk me through the last time you…” — and paste your version here.",
      placeholder: "“Walk me through the last time…”",
    },
    {
      prompt:
        "List three opportunity signals from your week and rank them by cost-to-sufferer. Which one deserves a prototype, and why?",
      placeholder: "1… 2… 3… Prototype… because…",
    },
  ],
  deepDive:
    "Deep-dive practice: build a one-page opportunity card — sufferer, felt cost, current workaround, narrow problem frame, three-part verdict (suitable, feasible, acceptable), and the cheapest honest prototype. OpenLearn's Session 1 treats mistakes as data: solving part of the problem, worsening it, or solving the wrong one are all visible on this card before they are expensive in the market. Source concepts adapted from OpenLearn, Entrepreneurship – from ideas to reality, The Open University, Session 1.",
  reflectionPrompt:
    "Where could you practise {title} this week, and what evidence — a named sufferer, a quoted cost, a passing three-part check — would tell you a signal is truly an opportunity?",
  keyTakeaway:
    "A useful {title} practice: find the sufferer, name the cost, frame the problem narrowly, then check suitability, feasibility, and acceptability before building.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall the opportunity vocabulary before you flip each card.",
      items: [],
      pairs: [
        {
          term: "Invention",
          definition: "Creating something new that did not exist before.",
        },
        {
          term: "Innovation",
          definition:
            "Introducing something new into use so a change actually happens.",
        },
        {
          term: "Enterprise",
          definition:
            "Organising delivery so value keeps flowing to customers sustainably.",
        },
        {
          term: "Opportunity",
          definition:
            "A framed problem worth solving, feasibly deliverable, that sufferers will accept.",
        },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea about novelty versus value.",
      items: [],
      blankedSentence:
        "An invention creates something new, while ______ puts the new thing to work so people actually adopt it.",
      answer: "innovation",
      alternates: ["Innovation"],
      hint: "Session 1's trio separates creating, adopting, and organising — the middle word is the adoption step.",
      explanation:
        "Novelty without adoption is a museum piece; innovation is measured by changed behaviour, not by newness alone.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put opportunity recognition in order.",
      items: [
        "Notice a repeated irritation or workaround",
        "Name the sufferer and the cost they feel",
        "Frame the problem narrowly in their words",
        "Check suitability, feasibility, and acceptability",
        "Prototype the cheapest honest version and test",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt:
        "Sort each signal: evidence of an opportunity, or merely an idea?",
      items: [],
      buckets: ["Opportunity evidence", "Idea only"],
      pairs: [
        {
          term: "Six owners lose sales weekly to stock-outs",
          definition: "Opportunity evidence",
        },
        {
          term: "A clever gadget with no named sufferer",
          definition: "Idea only",
        },
        {
          term: "Buyers already pay grudgingly for a workaround",
          definition: "Opportunity evidence",
        },
        { term: "A trending topic with no felt cost", definition: "Idea only" },
        {
          term: "Three users ask when they can pay",
          definition: "Opportunity evidence",
        },
        {
          term: "Your friends say the concept sounds fun",
          definition: "Idea only",
        },
      ],
      explanation:
        "Evidence names sufferers, costs, and existing spend; ideas alone name only the inventor's enthusiasm.",
    },
    match: {
      kind: "match",
      prompt: "Match each recognition moment with the move that fits it.",
      items: [],
      pairs: [
        {
          term: "Nobody can name the problem your invention solves",
          definition: "Interview workarounds; reframe narrowly",
        },
        {
          term: "A profitable trend you cannot deliver safely",
          definition: "Run suitability, feasibility, acceptability checks",
        },
        {
          term: "A repeated complaint with a costly workaround",
          definition: "Log it as an opportunity signal",
        },
        {
          term: "Features multiplying without users",
          definition: "Stop; the problem was never framed",
        },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement:
        "Opportunity sources include the whole value chain, not only customers.",
      items: [],
      sentences: [
        "Ideas come only from brainstorming alone.",
        "look to your own experience, and to customers, suppliers, distributors and competitors",
        "Trends never create opportunities for new firms.",
        "A good invention automatically finds its problem.",
      ],
      answer:
        "look to your own experience, and to customers, suppliers, distributors and competitors",
      explanation:
        "The sentence lists the scanning field explicitly — experience plus every actor around the value chain.",
    },
    spotError: {
      kind: "spotError",
      prompt:
        "One habit wastes opportunity recognition. Tap the sentence describing the error.",
      items: [],
      sentences: [
        "Name the sufferer and the cost of the current workaround.",
        "Frame the problem narrowly before prototyping.",
        "Build the full invention, then search for a problem it fits.",
        "Check suitability, feasibility, and acceptability early.",
      ],
      answer: "Build the full invention, then search for a problem it fits.",
      explanation:
        "Solution-first building is OpenLearn's wrong-problem trap: the frame must precede the prototype, or iteration polishes irrelevance.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt:
        "Compare invention-led with problem-led recognition, then judge the takeaway.",
      items: [],
      compareLeftTitle: "Invention-led",
      compareRightTitle: "Problem-led",
      compareLeft: [
        "Starts from a novel artefact",
        "Markets demand into existence afterwards",
        "Measures success by features shipped",
      ],
      compareRight: [
        "Starts from a felt cost and workaround",
        "Prototypes the narrowest honest fix",
        "Measures success by behaviour changed",
      ],
      statement:
        "Problem-led recognition produces smaller first products but realer opportunities.",
      statementTrue: true,
      explanation:
        "Framing before building shrinks the artefact and enlarges the evidence — buyers pay for costs removed, not novelty admired.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about opportunities.",
      items: [],
      statement:
        "If a market is profitable for others, it is automatically an opportunity for you.",
      statementTrue: false,
      explanation:
        "Suitability, feasibility, and acceptability are personal checks: a market you cannot serve safely is spectacle, not opportunity.",
    },
    cloze: {
      kind: "cloze",
      prompt:
        "Complete the key idea: choose the phrase that belongs in the blank.",
      items: [],
      blankedSentence:
        "An opportunity exists when a framed problem is worth solving, feasibly delivered, and ______ by sufferers.",
      options: ["accepted", "advertised", "patented", "subsidised"],
      answer: "accepted",
      explanation:
        "Acceptability is behavioural: sufferers must change, pay, or switch — approval in conversation is not acceptance.",
    },
  },
  quiz: [
    {
      prompt: "What separates an innovation from a mere invention?",
      options: [
        "Innovation is patented; invention is not",
        "Innovation is put to work and adopted; invention is created new",
        "Innovation is cheaper to build",
        "Innovation requires a larger team",
      ],
      correctOption: 1,
      explanation:
        "Creation, adoption, and organised delivery are three different achievements — buyers pay for the second and third.",
      optionExplanations: [
        "Not quite — patents protect rights; they do not define adoption.",
        "Correct — value appears when behaviour changes, not when novelty exists.",
        "Not quite — cost varies in both directions and defines neither term.",
        "Not quite — team size is incidental to both concepts.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "Which signal is evidence of an opportunity rather than an idea?",
      options: [
        "Friends call the concept fun",
        "Six buyers lose money weekly to a workaround and ask when they can pay",
        "The technology is trending online",
        "You feel excited every morning about it",
      ],
      correctOption: 1,
      explanation:
        "Named sufferers, felt costs, and existing spend are evidence; enthusiasm and trends alone are weather.",
      optionExplanations: [
        "Not quite — politeness is not purchase behaviour.",
        "Correct — cost plus willingness to pay is the opportunity signature.",
        "Not quite — trends signal crowds, not your framed problem.",
        "Not quite — founder excitement is the weakest evidence class there is.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt:
        "What is the first move when nobody can name the problem your invention solves?",
      options: [
        "Launch and educate the market",
        "Add features until a use emerges",
        "Interview workarounds, reframe narrowly, prototype that version",
        "Rename it until the benefit sounds clearer",
      ],
      correctOption: 2,
      explanation:
        "Framing precedes building: workarounds reveal the felt cost your prototype must beat to deserve adoption.",
      optionExplanations: [
        "Not quite — educating demand for an unnamed problem burns runway.",
        "Not quite — features multiply unframed guesses.",
        "Correct — sufferer, cost, narrow frame, cheapest test.",
        "Not quite — clearer labelling does not create a felt problem.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "Which three checks convert a signal into an opportunity?",
      options: [
        "Novelty, funding, publicity",
        "Suitability, feasibility, acceptability",
        "Speed, secrecy, scale",
        "Passion, persistence, perfection",
      ],
      correctOption: 1,
      explanation:
        "Worth solving, deliverable by you safely, and acceptable enough to change behaviour — all three, in your case.",
      optionExplanations: [
        "Not quite — those describe resources and reach, not the opportunity itself.",
        "Correct — the three-part verdict every signal must pass.",
        "Not quite — tactics cannot substitute for the three checks.",
        "Not quite — virtues sustain the work but do not validate the signal.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt: "OpenLearn's named framing mistakes include:",
      options: [
        "Solving only part of the problem, worsening it, or solving the wrong problem",
        "Prototyping too early with real users",
        "Interviewing sufferers before building",
        "Writing the problem in the customer's words",
      ],
      correctOption: 0,
      explanation:
        "Partial, harmful, and wrong-problem solutions are the framing traps — each visible early if the frame is honest.",
      optionExplanations: [
        "Correct — the three named traps of problem framing.",
        "Not quite — early user prototypes are the recommended remedy, not a mistake.",
        "Not quite — workaround interviews are how frames get verified.",
        "Not quite — the sufferer's own words are the framing standard.",
      ],
      sourceLessonIndex: 6,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 3 — Customer empathy (OpenLearn Session 4)                   */
/* ------------------------------------------------------------------ */

const MODULE_3: ModuleEnhancement = {
  headings: ["Innovation meets marketing", "Customers, markets, competitors: one domain", "Interview before you build", "The imagined customer meets the real one", "Practise through a small experiment", "Use the simulation and transfer", "Marketing a new business is not maintaining share", "Deep Dive", "Worked Example", "Key Takeaway", "Reflection Prompt"],
  lessonTitles: ["Who is this actually for?", "Get to know your customers beyond transactions", "Segments: groups who buy for different reasons", "The marketing mix: product, price, place, promotion", "Case study: the customer you imagined vs the real one", "Map your first customer segment", "Field note: interview one potential customer"],

  sections: [
    `Empathy in business is not warmth; it is accuracy about other people. In **{title}**, you practise OpenLearn Session 4's customer discipline: know who buys, where they are, what they need and want, how they decide, and how you will listen beyond the first transaction. Your offering only creates value inside someone else's life, so their needs, wallets, habits, and alternatives set your design constraints — whether you acknowledge them or not.`,
    `Start by refusing the average customer. Different customers create value differently, which is why Reinartz and Kumar's loyalty model (via OpenLearn) separates **true friends** (long-term, high profitability), **butterflies** (short-term, high profitability), **barnacles** (long-term, low profitability), and **strangers** (short-term, low profitability). The strategic point is listening to the right customers: delight true friends, serve butterflies transactionally well, control costs for barnacles, and stop investing in strangers. One message for all four is empathy failure disguised as inclusivity.`,
    `Run a five-conversation empathy sprint this week. Ask each potential customer to walk you through the last time they solved this problem: what they did, what it cost, who helped decide, what nearly stopped them. Record exact phrases. Then replace your four Ps thinking with the customer-side four Cs — needs/wants for product, cost for price, convenience for place, communication for promotion (OpenLearn, Session 4). The Cs force two-way language: convenience and communication remind you the relationship runs both directions.`,
    `Grace sold “affordable” exercise classes until interviews revealed members quit over mat hygiene and class times clashing with childcare — not price. She reframed the offer around clean-equipment guarantees and a 45-minute post-school slot, segments invisible in her original survey. Attendance doubled and members prepaid termly. Nothing about her fitness expertise changed; her customer accuracy did. Empathy was the product upgrade.`,
    `Your experiment: segment before you slogan. Take your best-guess customer list and sort it into the four loyalty groups using two questions — how long will they likely stay, and how profitable is each relationship after costs? Write one different listening action per group. If a group has no action, you do not yet know them; interview before you spend.`,
    `The simulation traps two empathy errors: designing for yourself as the “typical customer”, and listening to the loudest segment until the valuable one quietly leaves. Watch for the moment a choice trades accuracy for comfort — that trade is where most customer research dies.`,
    `In practice, {title} also means looking beyond transactions. OpenLearn's Session 4 closes by asking what kind of organisation you want to develop — a small loyal following, critical darlings, or arena-scale reach — because empathy includes choosing whom you serve deeply. B2B or B2C, local or international, frequent or one-off purchases: each shape changes decision-makers, channels, and the conversations that matter.`,
    `Go deeper on knowing customers. OpenLearn's leaving questions are practical: who are they, where are they, what do they currently do or make do with, what would make them switch, and what do they tell friends? Competitors include the status quo — habits, delays, and do-nothing alternatives compete for every customer you hope to win. Source concepts adapted from OpenLearn, Entrepreneurship – from ideas to reality, The Open University, Session 4.`,
    `Context: a bookstore-café assumes students want discounts. Move: interviews show they want quiet tables, socket access, and late hours during exams. Result: exam-season passes sell out at full price. The students were never price-sensitive; they were context-desperate.`,
    `A useful {title} practice: interview the walk-through, record exact phrases, segment by loyalty and profit, translate Ps into Cs, and design one listening action per segment.`,
    `Recall the last time you assumed you were the typical customer. What did that assumption design out — a cost, a constraint, or a decision-maker you never met?`,
  ],
  objectives: [
    "Describe customers by need, location, decision process, and current workaround — not by averages.",
    "Segment customers using loyalty and profitability, and listen differently to each segment.",
    "Translate the four Ps into the customer-side four Cs for sharper offer design.",
  ],
  examples: [
    {
      context:
        "Members quit “affordable” classes over dirty mats and childcare-clashing times, never over price.",
      move: "Clean-equipment guarantee plus a post-school 45-minute slot, discovered through walk-through interviews.",
      result:
        "Attendance doubles and members prepay termly — empathy was the product upgrade.",
    },
    {
      context:
        "A bookstore-café assumes students want discounts and plans a price promotion.",
      move: "Interviews reveal demand for quiet tables, sockets, and late exam hours instead.",
      result:
        "Exam passes sell out at full price; context, not discounting, was the value.",
    },
  ],
  simulations: [
    {
      prompt:
        "You are your own typical customer, so your first survey asks people like you what they want. Sales are flat. What is your best correction?",
      options: [
        "Interview actual walk-throughs of the last purchase, record exact phrases, and segment listeners by loyalty and profit.",
        "Survey more people like you, faster.",
        "Discount until the segment you understand responds.",
      ],
      feedback: [
        "Consequence: walk-throughs expose costs and constraints your self-portrait designed out. Segmentation stops one loud group from steering the whole offer.",
        "Consequence: more of the same sample manufactures confidence, not accuracy.",
        "Consequence: discounts recruit price-sensitive strangers while the real constraint — time, trust, access — stays unfixed.",
      ],
      followUps: [
        {
          prompt:
            "Interviews reveal decision-users differ: buyers are parents, users are children. Your move?",
          options: [
            "Design communication for buyers and experience for users — two segments, two messages.",
            "Pick one and ignore the other.",
          ],
          feedback: [
            "B2B and family markets routinely split payer and user. Serving both explicitly is empathy with structure.",
            "Ignoring either half loses either the sale or the renewal — usually both, sequentially.",
          ],
        },
        null,
        null,
      ],
    },
    {
      prompt:
        "Your loudest segment demands constant attention and pays least; a quiet segment prepays termly. Where does listening time go?",
      options: [
        "Equally — fairness in attention.",
        "Mostly to true friends; set cost-controlled service for barnacles and transactional excellence for butterflies.",
        "All to the loudest, to keep them quiet.",
      ],
      feedback: [
        "Consequence: equal attention subsidises noise with your scarcest resource. Profitability-blind fairness bankrupts quietly.",
        "Consequence: loyalty-model listening allocates care where value compounds and controls cost where it does not.",
        "Consequence: the loudest low-profit segment sets your roadmap while prepayers — your true friends — receive leftovers.",
      ],
      followUps: [
        null,
        {
          prompt:
            "A barnacle (loyal, low-profit) asks for expensive customisation. Best response?",
          options: [
            "Offer the standard excellent service and price customisation separately, or decline kindly.",
            "Build it free to protect the relationship.",
          ],
          feedback: [
            "Strict cost control for low-profit loyalty is the model's prescription — kindness without subsidy.",
            "Free customisation converts loyalty into leakage. Relationships survive honest pricing better than resentment.",
          ],
        },
        null,
      ],
    },
  ],
  responseTasks: [
    {
      prompt:
        "Quote the exact phrase from a customer walk-through that changed your design — the words you recorded verbatim.",
      placeholder: "“…” — it changed…",
    },
    {
      prompt:
        "Write a three-sentence customer sketch: sentence 1 who and where, sentence 2 need plus current workaround, sentence 3 who decides and what would make them switch.",
      placeholder: "Sentence 1… Sentence 2… Sentence 3…",
    },
    {
      prompt:
        "Rewrite this seller-centred line into a four-Cs line: “Our promotion offers competitive pricing.” Use cost, convenience, communication, or needs — pick the honest one.",
      placeholder: "Your customer-side rewrite…",
    },
    {
      prompt:
        "List your likely segments in the loyalty model and one listening action for each. Which segment currently gets your best listening — and is that right?",
      placeholder: "True friends… Butterflies… Barnacles… Strangers…",
    },
    {
      prompt:
        "Name your status-quo competitor: what do customers currently do or make do with? Quote the exact cost of doing nothing.",
      placeholder: "Status quo… Its cost…",
    },
  ],
  deepDive:
    "Deep-dive practice: run one empathy sprint — five walk-through interviews, exact phrases recorded, segments assigned, four Cs translated, one design change shipped. OpenLearn's Session 4 activity replaces the Ps with Cs precisely to force customer orientation: communication and convenience are two-way words business-centred language keeps forgetting. Source concepts adapted from OpenLearn, Entrepreneurship – from ideas to reality, The Open University, Session 4.",
  reflectionPrompt:
    "Where could you practise {title} this week, and what evidence — a quoted constraint, a segment-specific action, a switched buyer — would tell you empathy improved accuracy?",
  keyTakeaway:
    "A useful {title} practice: interview the walk-through, record exact phrases, segment by loyalty and profit, translate Ps into Cs, and design one listening action per segment.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt:
        "Recall the customer-empathy vocabulary before you flip each card.",
      items: [],
      pairs: [
        {
          term: "True friends",
          definition:
            "Long-term, high-profitability customers; delight, defend, and retain them deliberately.",
        },
        {
          term: "Butterflies",
          definition:
            "Short-term, high-profitability customers; serve transactionally well, do not chase loyalty.",
        },
        {
          term: "Barnacles",
          definition:
            "Long-term, low-profitability customers; grow share of wallet or control service costs strictly.",
        },
        {
          term: "Strangers",
          definition:
            "Short-term, low-profitability customers; make profit per transaction and invest nothing.",
        },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea about typical customers.",
      items: [],
      blankedSentence:
        "Designing for yourself as the typical customer fails because actual customers differ in needs, ______ and decision processes.",
      answer: "wants",
      alternates: ["want"],
      hint: "OpenLearn's customer questions list who, where, needs and the paired word that follows — the one that drives switching.",
      explanation:
        "Self-projection designs out exactly the constraints — time, access, decision-makers — that decide real purchases.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put an empathy sprint in order.",
      items: [
        "Interview walk-throughs of the last purchase or workaround",
        "Record exact customer phrases and felt costs",
        "Segment customers by loyalty length and profitability",
        "Translate the offer into the four customer-side Cs",
        "Ship one design change per priority segment",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each customer by the loyalty model.",
      items: [],
      buckets: ["True friend", "Butterfly"],
      pairs: [
        {
          term: "Prepays termly for years and refers friends",
          definition: "True friend",
        },
        {
          term: "Buys intensely this season, will switch next",
          definition: "Butterfly",
        },
        {
          term: "Long-term member, delight keeps renewals high",
          definition: "True friend",
        },
        {
          term: "High-margin one-off buyer serving a short need",
          definition: "Butterfly",
        },
      ],
      explanation:
        "Duration times profit sorts the top row; butterflies deserve excellent transactions, not loyalty programmes.",
    },
    match: {
      kind: "match",
      prompt: "Match each customer-side C with its seller-side P.",
      items: [],
      pairs: [
        { term: "Customer needs/wants", definition: "Product" },
        { term: "Cost", definition: "Price — total cost to the customer" },
        { term: "Convenience", definition: "Place" },
        { term: "Communication", definition: "Promotion" },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement:
        "The four Cs exist to orient the business around customers, not itself.",
      items: [],
      sentences: [
        "One reason for replacing the Ps with Cs is that it forces businesses to orientate themselves around customers rather than thinking about it from a purely organisational perspective.",
        "Marketing is mainly about advertising reach.",
        "All customers should receive identical attention.",
        "Price is the only customer-relevant variable.",
      ],
      answer:
        "One reason for replacing the Ps with Cs is that it forces businesses to orientate themselves around customers rather than thinking about it from a purely organisational perspective.",
      explanation:
        "The sentence states the translation's purpose directly: customer orientation replaces organisational self-reference.",
    },
    spotError: {
      kind: "spotError",
      prompt:
        "One listening habit destroys empathy accuracy. Tap the sentence describing the error.",
      items: [],
      sentences: [
        "Record exact phrases from customer walk-throughs.",
        "Segment listeners by loyalty length and profitability.",
        "Ask people like yourself what everyone wants.",
        "Design one listening action per segment.",
      ],
      answer: "Ask people like yourself what everyone wants.",
      explanation:
        "Self-as-sample manufactures confidence about a segment that may not exist — empathy starts with actual others.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt:
        "Compare seller-centred with customer-centred language, then judge the takeaway.",
      items: [],
      compareLeftTitle: "Seller-centred (Ps)",
      compareRightTitle: "Customer-centred (Cs)",
      compareLeft: [
        "Product features listed proudly",
        "Price defended as cost-plus",
        "Promotion broadcast one-way",
      ],
      compareRight: [
        "Needs and wants named first",
        "Total cost to the customer considered",
        "Communication as two-way listening",
      ],
      statement:
        "Translating Ps into Cs changes decisions, not just vocabulary.",
      statementTrue: true,
      explanation:
        "Convenience and communication force design questions — access, dialogue, switching costs — that feature lists suppress.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about customer segments.",
      items: [],
      statement:
        "Strangers (short-term, low-profit) deserve the deepest relationship investment.",
      statementTrue: false,
      explanation:
        "The loyalty model prescribes the opposite: profit per transaction, minimal investment, attention reserved for true friends.",
    },
    cloze: {
      kind: "cloze",
      prompt:
        "Complete the key idea: choose the phrase that belongs in the blank.",
      items: [],
      blankedSentence:
        "Your strongest competitor is often the ______ — what customers currently do or make do with.",
      options: [
        "status quo",
        "loudest rival",
        "cheapest supplier",
        "newest entrant",
      ],
      answer: "status quo",
      explanation:
        "Habits and workarounds defend market share without marketing budgets; switching must beat doing nothing.",
    },
  },
  quiz: [
    {
      prompt: "What does the loyalty model prescribe for butterflies?",
      options: [
        "Deep loyalty investment to convert them",
        "Transactional satisfaction without chasing attitudinal loyalty",
        "Immediate delisting at first purchase",
        "Identical treatment to true friends",
      ],
      correctOption: 1,
      explanation:
        "Short-term high-profit customers repay excellent transactions, not devotion — invest accordingly and cease in time.",
      optionExplanations: [
        "Not quite — short tenure makes loyalty spending unrecoverable.",
        "Correct — milk the transaction well; do not marry the butterfly.",
        "Not quite — high profitability is worth serving profitably.",
        "Not quite — segment-blind equality wastes delight where it compounds.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "Which interview move produces empathy-grade data?",
      options: [
        "“Would you buy a product like this?”",
        "“Walk me through the last time you solved this problem — what did it cost and who decided?”",
        "“Do you like this concept?”",
        "“How much would you pay, hypothetically?”",
      ],
      correctOption: 1,
      explanation:
        "Past behaviour, costs, and decision processes are recorded facts; hypothetical approval is politeness in data clothing.",
      optionExplanations: [
        "Not quite — concept approval predicts applause, not purchases.",
        "Correct — walk-throughs surface constraints surveys design out.",
        "Not quite — liking costs the respondent nothing.",
        "Not quite — hypothetical prices anchor nowhere near real switching behaviour.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "Match the C to its P: convenience corresponds to…",
      options: ["Product", "Price", "Place", "Promotion"],
      correctOption: 2,
      explanation:
        "Convenience is place seen from the customer's side — how easily the offer can be accessed and used.",
      optionExplanations: [
        "Not quite — needs/wants map to product.",
        "Not quite — cost maps to price, the total sacrifice to the customer.",
        "Correct — place becomes convenience in customer language.",
        "Not quite — communication maps to promotion.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "Why segment by profitability as well as loyalty length?",
      options: [
        "To justify ignoring all low-profit customers instantly",
        "Because listening time is scarce and segments repay different actions — delight, serve, control costs, or disinvest",
        "Profitability data is legally required for marketing",
        "Loyalty length alone determines all strategy",
      ],
      correctOption: 1,
      explanation:
        "The two axes generate four different listening prescriptions; one axis alone misallocates your scarcest resource.",
      optionExplanations: [
        "Not quite — barnacles still warrant cost-controlled service and growth attempts.",
        "Correct — segment-specific actions are the model's whole point.",
        "Not quite — the requirement is commercial logic, not legal obligation.",
        "Not quite — high-profit butterflies need the opposite playbook to true friends.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt:
        "A member quits over mat hygiene and childcare timing, not price. The empathetic correction is:",
      options: [
        "A bigger discount campaign",
        "Redesign around the quoted constraints — hygiene guarantee and post-school slot",
        "Ask members like you what to fix",
        "Advertise the cheap price harder",
      ],
      correctOption: 1,
      explanation:
        "Recorded walk-through constraints became design requirements — empathy converted directly into retention and prepayment.",
      optionExplanations: [
        "Not quite — discounting an undeliverable experience accelerates churn.",
        "Correct — fix the named constraint, segment, then communicate.",
        "Not quite — self-samples reproduce the original blind spot.",
        "Not quite — louder promotion of the wrong variable deepens the mismatch.",
      ],
      sourceLessonIndex: 5,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 4 — Testing assumptions (OpenLearn Session 3)                */
/* ------------------------------------------------------------------ */

const MODULE_4: ModuleEnhancement = {
  headings: ["Value first, paperwork second", "Your business model on one page", "Test the assumption that can kill you", "A model meets its first customer", "Practise through a small experiment", "Use the simulation and transfer", "Stay flexible: models adapt or die", "Deep Dive", "Worked Example", "Key Takeaway", "Reflection Prompt"],
  lessonTitles: ["A business is a value delivery system", "Describe your business model before you spend", "Value is more than price: cost, benefit, meaning", "Dilemmas every founder must choose through", "Case study: the model that survived first contact", "List your riskiest assumption — then test it", "Field note: run your smallest useful test"],

  sections: [
    `Every business model is a pile of assumptions wearing a diagram. In **{title}**, you learn to treat the canvas as hypotheses to test, not posters to admire. OpenLearn's Session 3 calls a business model “a value delivery system” (Lanning and Michaels, 1988) and warns that models built on momentum routinely miss the moment the market shifts. Testing assumptions is how you find that moment on purpose, cheaply, before competitors find it for you.`,
    `List your model's load-bearing assumptions first: customers exist in reachable numbers; the problem hurts enough to switch for; your channel reaches them at survivable cost; revenue exceeds the costs your key activities truly impose; partners deliver what the diagram promises. For each, write the cheapest test that could prove you wrong — a landing page, a priced pilot, a supplier quote, ten walk-through interviews. Assumptions you cannot make falsifiable are wishes with formatting.`,
    `Now sequence the tests by danger. Test the assumption whose failure kills fastest and investigate cheapest — usually demand before infrastructure, willingness to pay before polish. Manfred Max-Neef's needs matrix, used by OpenLearn, helps widen the lens: a product may satisfy a need while violating wellbeing or freedom, and customers feel that contradiction before your spreadsheet does. Test the whole person, not only the transaction.`,
    `Kamau's matatu-adjacent parcel service assumed traders wanted app booking. Five priced pilots later, traders wanted one thing: guaranteed evening pickup before highway departures. He killed the app roadmap, ran bookings by phone with printed receipts, and tested expansion only after evening routes sold out weekly. The canvas changed less than the calendar did — assumptions tested in the right order rewrote the business without a relaunch.`,
    `Your experiment this week: write your three riskiest assumptions as falsifiable sentences — “At least 20 traders will prepay KES 300 for weekly pickup” — then design the cheapest test for the riskiest one. Set a kill-or-keep date before you run it. A test without a decision date is entertainment, not learning.`,
    `The simulation gives you the two testing traps: polishing before validating demand, and falling in love with a canvas board while the market moves. Notice that both mistakes feel like progress. Your job is choosing evidence over momentum in the moment the feeling peaks.`,
    `In practice, {title} means managing growth through dilemmas rather than denying them. OpenLearn's Session 3 dilemmas — uniqueness of offer, managing growth, confidence and support networks — persist after launch. A **pivot** is a structured change of model based on tested learning, not a panicked rebrand: same evidence, new hypothesis, dated test. Steady-state businesses that never re-test assumptions are simply waiting for their disruption to be scheduled by someone else.`,
    `Go deeper on uniqueness. “Our offer must be unique” is itself an assumption to test, not a commandment: Session 3 probes whether uniqueness lives in product, job-to-be-done, channel, or simply serving an ignored segment supremely well. Some models win by being the best copy for a neglected local need. Test where your difference actually changes switching behaviour before funding its perfection. Source concepts adapted from OpenLearn, Entrepreneurship – from ideas to reality, The Open University, Session 3.`,
    `Context: a salon-software model assumes owners want automation. Move: priced pilots show owners want walk-in discovery; the team pivots marketing features to a customer-booking page. Result: trials triple without changing the core product. One assumption, tested, relocated the uniqueness.`,
    `A useful {title} practice: list load-bearing assumptions, make each falsifiable, test the deadliest cheapest first, and decide by a date you set before results arrive.`,
    `Which assumption in your current model would kill you fastest if false — and what is the cheapest test that could prove it wrong this week?`,
  ],
  objectives: [
    "Convert a business model canvas into a list of falsifiable assumptions.",
    "Sequence tests by lethality and cost — demand and payment before polish and scale.",
    "Recognise pivots as evidence-based model changes rather than panicked relaunches.",
  ],
  examples: [
    {
      context:
        "A parcel service assumes traders want app booking; five pilots disagree before any code ships.",
      move: "Kamau kills the app roadmap, runs phone booking with evening pickup, and expands only after sell-outs.",
      result:
        "The calendar, not the canvas, rewrote the business — cheaply and early.",
    },
    {
      context:
        "Salon software assumes owners want automation; priced pilots show walk-in discovery matters more.",
      move: "The team pivots unique features to a customer-booking page without touching the core product.",
      result: "Trials triple — one tested assumption relocated the uniqueness.",
    },
  ],
  simulations: [
    {
      prompt:
        "Your canvas looks beautiful, but demand is untested and the build estimate keeps growing. What do you do before writing more code?",
      options: [
        "Run the cheapest demand test — priced pilot or deposit page — with a kill-or-keep date.",
        "Finish the polished product; quality will create demand.",
        "Present the canvas to more investors for encouragement.",
      ],
      feedback: [
        "Consequence: demand falsified cheaply saves the entire build cost. A dated decision rule prevents drift.",
        "Consequence: polish on unproven demand is the most expensive way to learn the market shrugged.",
        "Consequence: investor encouragement measures narrative quality, not buyer behaviour. Applause is not a test.",
      ],
      followUps: [
        {
          prompt:
            "The deposit page gets curiosity but zero deposits. Best interpretation?",
          options: [
            "Interest is not demand at this price and promise — reframe the test or kill the assumption.",
            "Launch louder; the page must be the problem.",
          ],
          feedback: [
            "Zero deposits at a clear price is data: the value claim does not yet beat the workaround. Reframe once, kill honestly if it repeats.",
            "Volume on a falsified claim just scales the falsification. Change the promise or the model, with a date.",
          ],
        },
        null,
        null,
      ],
    },
    {
      prompt:
        "Sales grow, but your canvas assumed a partner who now delivers late and expensive. The model is being disrupted from inside. Best move?",
      options: [
        "Finish the perfect plan first, then address partners next quarter.",
        "Re-test the partner assumption now: quote alternatives, renegotiate, or pivot that block with a dated decision.",
        "Ignore it while growth feels good.",
      ],
      feedback: [
        "Consequence: perfection-first planning lets a broken block compound daily. Momentum is not evidence the block works.",
        "Consequence: timely re-tests turn disruption into a managed dilemma — alternatives priced before crisis prices them for you.",
        "Consequence: comfortable growth on a failing assumption is how steady-state firms rehearse their sudden collapse.",
      ],
      followUps: [
        null,
        {
          prompt:
            "Alternatives quote 20% higher but deliver reliably. Your decision rule?",
          options: [
            "Test the reliable option on one route or segment and compare margin plus retention before switching fully.",
            "Switch immediately to the cheapest quote.",
          ],
          feedback: [
            "A bounded test prices reliability in real margin and churn — the assumption that matters is retention, not unit cost.",
            "Cheapest-quote switching swaps one untested assumption for another. Test before you commit the whole model.",
          ],
        },
        null,
      ],
    },
  ],
  responseTasks: [
    {
      prompt:
        "Quote your riskiest assumption as a falsifiable sentence with a number and a date — “At least … will … by …”.",
      placeholder: "At least … will … by …",
    },
    {
      prompt:
        "Write a three-sentence test plan: sentence 1 the assumption, sentence 2 the cheapest test, sentence 3 the kill-or-keep decision rule and date.",
      placeholder: "Sentence 1… Sentence 2… Sentence 3…",
    },
    {
      prompt:
        "Rewrite this unfalsifiable hope into a testable claim: “Customers will love our unique eco brand.” Add a number, behaviour, and date.",
      placeholder: "Your falsifiable claim…",
    },
    {
      prompt:
        "List your canvas blocks and mark which carry load-bearing assumptions. Which block is assumed, never tested?",
      placeholder: "Block… Assumption… Tested? …",
    },
    {
      prompt:
        "Quote the exact evidence that would make you pivot one block of your model. Paste the sentence and the date you will check it.",
      placeholder: "If … by … I will pivot…",
    },
  ],
  deepDive:
    "Deep-dive practice: convert your canvas into an assumption ledger — claim, falsifier, cheapest test, cost, decision date — sorted by lethality. OpenLearn's Session 3 frames the model as a value delivery system under constant disruption pressure; the ledger is how you detect movement while it is still cheap. Include one uniqueness test: where must your difference change switching behaviour to justify its cost? Source concepts adapted from OpenLearn, Entrepreneurship – from ideas to reality, The Open University, Session 3.",
  reflectionPrompt:
    "Where could you practise {title} this week, and what evidence — deposits, a falsified claim, a dated pivot — would tell you testing is steering the model?",
  keyTakeaway:
    "A useful {title} practice: list load-bearing assumptions, make each falsifiable, test the deadliest cheapest first, and decide by a date you set before results arrive.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt:
        "Recall the assumption-testing vocabulary before you flip each card.",
      items: [],
      pairs: [
        {
          term: "Business model",
          definition:
            "A value delivery system: how value is created, delivered, captured, and sustained.",
        },
        {
          term: "Assumption",
          definition:
            "A claim your model needs to be true, stated so evidence could prove it wrong.",
        },
        {
          term: "Pivot",
          definition:
            "A structured change to part of the model based on tested learning, with a new hypothesis.",
        },
        {
          term: "Load-bearing assumption",
          definition:
            "A claim whose falsity collapses the model fastest — test these first.",
        },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea about falsifiability.",
      items: [],
      blankedSentence:
        "An assumption becomes testable when it names a number, a behaviour, and a ______ by which evidence arrives.",
      answer: "date",
      alternates: ["deadline"],
      hint: "“Customers will love it” cannot be falsified; “20 will prepay by Friday” can.",
      explanation:
        "Number, behaviour, and date turn hopes into claims evidence can judge — and a decision date prevents drift.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put assumption testing in order.",
      items: [
        "List the model's load-bearing assumptions",
        "Rewrite each as a falsifiable claim",
        "Rank by lethality if false and cost to test",
        "Run the deadliest cheapest test first",
        "Decide keep, revise, or pivot by the preset date",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each claim: falsifiable assumption, or unfalsifiable hope?",
      items: [],
      buckets: ["Falsifiable assumption", "Unfalsifiable hope"],
      pairs: [
        {
          term: "20 traders will prepay KES 300 by Friday",
          definition: "Falsifiable assumption",
        },
        {
          term: "Customers will love our brand",
          definition: "Unfalsifiable hope",
        },
        {
          term: "Three salons pay for month one after the pilot",
          definition: "Falsifiable assumption",
        },
        {
          term: "Our unique eco brand will inspire loyalty",
          definition: "Unfalsifiable hope",
        },
        {
          term: "Evening pickup sells out four weeks running",
          definition: "Falsifiable assumption",
        },
        {
          term: "Word will spread when quality speaks",
          definition: "Unfalsifiable hope",
        },
      ],
      explanation:
        "Numbers, behaviours, and dates can lose; adjectives and vibes cannot — and therefore cannot teach.",
    },
    match: {
      kind: "match",
      prompt: "Match each testing trap with the corrective move.",
      items: [],
      pairs: [
        {
          term: "Polishing before demand is tested",
          definition: "Run a priced pilot with a kill date",
        },
        {
          term: "Zero deposits on a clear offer",
          definition: "Reframe once, then kill the assumption honestly",
        },
        {
          term: "A partner block quietly failing",
          definition: "Quote alternatives and test reliability",
        },
        {
          term: "Canvas admired, market moving",
          definition: "Re-test blocks on a dated ledger",
        },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement:
        "A business model is a value delivery system, vulnerable to disruption.",
      items: [],
      sentences: [
        "A business model is a static plan that guarantees success.",
        "a business model is a value delivery system",
        "Models only matter after launch.",
        "Disruption affects only technology firms.",
      ],
      answer: "a business model is a value delivery system",
      explanation:
        "Lanning and Michaels' definition, quoted by OpenLearn, frames the model as flowing value — hence testable and perishable.",
    },
    spotError: {
      kind: "spotError",
      prompt:
        "One habit makes testing theatre. Tap the sentence describing the error.",
      items: [],
      sentences: [
        "State each assumption with a number and a date.",
        "Test the deadliest claim with the cheapest evidence.",
        "Present the canvas until investors feel encouraged.",
        "Set the kill-or-keep rule before results arrive.",
      ],
      answer: "Present the canvas until investors feel encouraged.",
      explanation:
        "Encouragement measures narrative, not behaviour; only priced actions and dated decisions falsify assumptions.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt:
        "Compare momentum-led with evidence-led modelling, then judge the takeaway.",
      items: [],
      compareLeftTitle: "Momentum-led",
      compareRightTitle: "Evidence-led",
      compareLeft: [
        "Polishes untested demand",
        "Adores the canvas, ignores movement",
        "Pivots only in crisis",
      ],
      compareRight: [
        "Tests deadliest assumptions cheaply",
        "Re-tests blocks on a dated ledger",
        "Pivots by rule, before crisis",
      ],
      statement:
        "Evidence-led modelling feels slower at first and is cheaper by launch.",
      statementTrue: true,
      explanation:
        "Cheap falsification early replaces expensive relaunch later — the pivot you schedule beats the collapse you inherit.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about uniqueness.",
      items: [],
      statement:
        "Every successful offer must be unique in all regards before testing.",
      statementTrue: false,
      explanation:
        "Uniqueness is itself an assumption to test — sometimes ignored-segment fit or channel convenience is the difference that switches buyers.",
    },
    cloze: {
      kind: "cloze",
      prompt:
        "Complete the key idea: choose the phrase that belongs in the blank.",
      items: [],
      blankedSentence:
        "A pivot is a structured model change driven by _______, not a panicked relaunch.",
      options: [
        "tested learning",
        "investor mood",
        "competitor rumours",
        "founder boredom",
      ],
      answer: "tested learning",
      explanation:
        "Same evidence, new hypothesis, dated test — that sequence separates pivots from thrash.",
    },
  },
  quiz: [
    {
      prompt:
        "What is a business model in Lanning and Michaels' definition used by OpenLearn?",
      options: [
        "A pitch deck for fundraising",
        "A value delivery system",
        "A legal registration form",
        "A five-year sales forecast",
      ],
      correctOption: 1,
      explanation:
        "Value created, delivered, captured, and sustained — a flowing system that disruption can interrupt at any block.",
      optionExplanations: [
        "Not quite — decks narrate models; they are not the delivery system itself.",
        "Correct — the 1988 definition anchoring OpenLearn's Session 3.",
        "Not quite — registration creates legal personality, not value flow.",
        "Not quite — forecasts estimate; models explain how value moves.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "Which claim is falsifiable?",
      options: [
        "“Customers will love our eco brand.”",
        "“At least 20 traders will prepay KES 300 for weekly pickup by Friday.”",
        "“Quality speaks for itself.”",
        "“Our unique offer will inspire loyalty.”",
      ],
      correctOption: 1,
      explanation:
        "Number, behaviour, price, and date give evidence a chance to say no — the precondition of learning anything.",
      optionExplanations: [
        "Not quite — love and eco-brand adjectives cannot lose, so they cannot teach.",
        "Correct — countable buyers, money, and a deadline.",
        "Not quite — a proverb is not a test design.",
        "Not quite — uniqueness asserted is not uniqueness measured.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "How should tests be sequenced across assumptions?",
      options: [
        "Easiest first to build morale",
        "In canvas order, left to right",
        "Deadliest if false, cheapest to test — first",
        "Whatever investors ask about",
      ],
      correctOption: 2,
      explanation:
        "Lethality times cheapness prioritises learning: demand and payment usually precede polish and infrastructure.",
      optionExplanations: [
        "Not quite — morale-first sequencing protects feelings and exposes the firm.",
        "Not quite — diagram geography carries no risk information.",
        "Correct — falsify the fatal claims while falsification is affordable.",
        "Not quite — investor curiosity tracks narrative, not lethality.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "A deposit page earns curiosity but zero deposits. Best reading?",
      options: [
        "Marketing volume must triple",
        "Interest is not demand at this price and promise — reframe once or kill honestly",
        "Deposits are an outdated metric",
        "The page needs more adjectives",
      ],
      correctOption: 1,
      explanation:
        "Clear offers plus zero payment falsify the value claim — behaviour outranks traffic as evidence.",
      optionExplanations: [
        "Not quite — volume scales a falsified claim efficiently.",
        "Correct — reframe the promise or retire the assumption, by date.",
        "Not quite — money behaviour remains the demand gold standard.",
        "Not quite — adjectives are what the test just rejected.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "What distinguishes a pivot from a panicked relaunch?",
      options: [
        "A new logo and launch event",
        "Tested learning driving a structured block change with a dated hypothesis",
        "Founder exhaustion after launch",
        "Competitor imitation pressure alone",
      ],
      correctOption: 1,
      explanation:
        "Evidence, new claim, bounded test, decision date — the pivot's skeleton separates strategy from thrash.",
      optionExplanations: [
        "Not quite — cosmetics announce change without testing anything.",
        "Correct — learning changes the model; panic merely changes the subject.",
        "Not quite — fatigue is a signal to rest or delegate, not re-found.",
        "Not quite — imitation pressure without evidence is rumour-driven drift.",
      ],
      sourceLessonIndex: 6,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 5 — Resourcefulness (OpenLearn Sessions 6 & 2)               */
/* ------------------------------------------------------------------ */

const MODULE_5: ModuleEnhancement = {
  headings: ["Constraints are a design brief", "Resources become capabilities through transformation", "Repurpose what you already have", "Strengths first, gaps mapped honestly", "Practise through a small experiment", "Use the simulation and transfer", "Bootstrapping without burning out", "Deep Dive", "Worked Example", "Key Takeaway", "Reflection Prompt"],
  lessonTitles: ["Bootstrapping: start with what you have", "Resources into capabilities: the transformation model", "Scan your environment before you commit", "Play to your strengths, borrow the rest", "Case study: capability built from constraints", "Map your resources and your gaps", "Field note: achieve one goal with zero spend"],

  sections: [
    `Resourcefulness is not having little; it is aligning what you have — and can borrow, rent, build, or recruit — into a capability competitors cannot copy this afternoon. In **{title}**, OpenLearn Session 6 gives you the grammar: scan the environment (STEEPLE, Porter's Five Forces), understand your **transformation process** (inputs turned into outputs), then map **resources to capabilities** — tangible, intangible “know-how”, and human. Session 2 adds the founder's version: bootstrapping, starting on many fronts at once.`,
    `The transformation lens comes first. A bakery transforms ingredients (materials), orders and recipes (information), and customers' hunger into finished goods (people transformed). Your enterprise does the same with different inputs. Ask of every input: scarce or abundant? Owned or accessed? Substitutable? Then ask the configuration question OpenLearn emphasises: how are resources aligned into a capability — the recipe, routine, or relationship that rivals cannot lift from a photograph? Alignment, not inventory, is the moat.`,
    `Map your capabilities honestly this hour. List tangible resources (tools, premises, stock), intangible ones (reputation, supplier trust, hard-won know-how), and human ones (skills, energy, networks). For each, mark VRIO-lite: valuable? rare locally? hard to imitate? organised so you can actually exploit it? OpenLearn's VIRO table draws the implication: valuable alone gives parity; valuable and rare gives temporary advantage; all four sustained — provided the organisation is arranged to exploit it.`,
    `Daniel repaired phones from a borrowed kiosk corner. His resources were thin; his alignment was not. Supplier trust (30-day terms others lacked) plus diagnostic know-how plus student word-of-mouth formed a capability: same-day diagnosis others quoted two days for. A chain offered to buy his “client list”; he declined — the list was worthless without the alignment that produced it. Resourcefulness sold speed, not gadgets.`,
    `Your experiment: run a capability map on your current or planned venture. Produce three columns — have, access (borrow, rent, partner), build (learn or hire). Move one item from “wish” to “access” this week by asking, renting, or bartering. Bootstrapping, Session 2's founder discipline, is exactly this: maximum control with minimum external claim, funding the next step from sales rather than applause.`,
    `The simulation tests the two resourcefulness traps: buying assets before aligning capabilities, and scanning rivals so obsessively that no one tends your own garden. OpenLearn's Session 6 discussion is blunt — environmental scans are snapshots you must repeat, and you decide what matters. Resourcefulness is judgement about your own alignment first.`,
    `In practice, {title} looks like configuring inputs cleverly: supplier credit instead of a loan, a partner's premises on quiet days, customer prepayments instead of investor equity, one multi-skilled hire instead of three narrow ones. It also looks like STEEPLE awareness — social ageing, new technology, tax shifts, regulation — scheduled quarterly, not panicked over during crises.`,
    `Go deeper on sustainability. Competitive advantage erodes as rivals imitate, so Session 6 asks you to keep scanning both environments and to name key success factors: what must you do well, better than alternatives, for your value proposition to survive? Resources that are valuable, rare, inimitable, and organisationally exploited sustain advantage; anything less is a head start with an expiry date. Source concepts adapted from OpenLearn, Entrepreneurship – from ideas to reality, The Open University, Sessions 6 and 2.`,
    `Context: a catering startup cannot afford a commercial kitchen. Move: it aligns a church hall on weekday mornings, borrowed cold storage from a butcher friend, and prepayment from office clients. Result: zero debt, capacity proven, kitchen lease negotiated from sales — resourcefulness funded the learning.`,
    `A useful {title} practice: map inputs, align them into one hard-to-copy capability, close one gap by access this week, and re-scan the environment quarterly.`,
    `Which resource in your venture looks ordinary alone but becomes rare when aligned with your others — and who else is currently the only owner of that alignment?`,
  ],
  objectives: [
    "Map tangible, intangible, and human resources into a transformation process.",
    "Assess resources with VIRO logic: valuable, rare, inimitable, and organised for exploitation.",
    "Close capability gaps by access — borrow, rent, partner, prepay — before buying assets.",
  ],
  examples: [
    {
      context:
        "A phone repairer owns almost nothing but a borrowed kiosk corner and diagnostic skill.",
      move: "Supplier credit, know-how, and student referrals align into same-day diagnosis competitors quote in two days.",
      result:
        "A chain offers to buy his client list; the alignment, not the list, was the asset.",
    },
    {
      context:
        "A caterer cannot afford a commercial kitchen lease before proving demand.",
      move: "Church hall on quiet mornings, borrowed cold storage, office-client prepayments fund the first month.",
      result: "Zero debt, proven capacity, lease later negotiated from sales.",
    },
  ],
  simulations: [
    {
      prompt:
        "You have grant money and your instinct is to buy equipment first. What does resourcefulness ask instead?",
      options: [
        "Map the transformation and alignment first; access equipment until capability is proven.",
        "Buy everything now while funds exist.",
        "Spend the grant on branding to look established.",
      ],
      feedback: [
        "Consequence: assets without alignment depreciate in a storeroom. Access-first sequencing turns money into learning, then into owned capability.",
        "Consequence: owned kit locks cash into one unproven configuration. Rivals renting flexibly will out-learn you.",
        "Consequence: branding signals a capability you have not yet built — customers discover the gap at delivery time.",
      ],
      followUps: [
        {
          prompt: "Rental access works but queues grow. Best next step?",
          options: [
            "Buy only the bottleneck asset, funded by the sales the rental period proved.",
            "Buy the full equipment list to remove all queues at once.",
          ],
          feedback: [
            "Bottleneck-first buying converts proven demand into targeted ownership — bootstrapping logic applied to assets.",
            "Full-list buying guesses at tomorrow's bottleneck. The queue you measured is the only asset purchase evidence supports.",
          ],
        },
        null,
        null,
      ],
    },
    {
      prompt:
        "Your STEEPLE scan is excellent, but you have not mapped your own capabilities in months. What is misbalanced?",
      options: [
        "Nothing — external awareness is the strategy.",
        "Scanning rivals while your alignment decays: map resources to capabilities and name key success factors.",
        "The scan needs more factors, urgently.",
      ],
      feedback: [
        "Consequence: OpenLearn's warning applies — if you spend all your time worrying what others do, who worries about yours?",
        "Consequence: internal alignment is where sustainable advantage is manufactured; scans merely choose where to aim it.",
        "Consequence: more factors deepen the snapshot problem. Timing and ownership of the response matter more than list length.",
      ],
      followUps: [
        null,
        {
          prompt:
            "Your map shows one rare, valuable capability nobody exploits weekly. First move?",
          options: [
            "Organise a routine that exploits it — schedule, owner, metric — this week.",
            "Patent it and wait for enquiries.",
          ],
          feedback: [
            "VIRO's fourth letter is the killer: unexploited rarity earns parity, not advantage. Routine converts it to income.",
            "Protection without exploitation defends revenue that does not exist yet.",
          ],
        },
        null,
      ],
    },
  ],
  responseTasks: [
    {
      prompt:
        "Quote the exact sentence describing your transformation: “We turn [inputs] into [outputs] for [whom].” Paste yours here.",
      placeholder: "We turn … into … for …",
    },
    {
      prompt:
        "Write a three-sentence resourcefulness plan: sentence 1 your rarest aligned capability, sentence 2 one gap you will access this week, sentence 3 your quarterly re-scan date.",
      placeholder: "Sentence 1… Sentence 2… Sentence 3…",
    },
    {
      prompt:
        "Rewrite “We need funding to buy equipment” into a bootstrapping sentence using access or prepayment instead.",
      placeholder: "We will access… funded by…",
    },
    {
      prompt:
        "List one tangible, one intangible, and one human resource you hold. Mark each valuable, rare, inimitable, exploited — Y or N.",
      placeholder: "Tangible… Intangible… Human…",
    },
    {
      prompt:
        "Quote the exact ask you will make this week to access a resource — borrow, rent, partner, or prepay. Paste the sentence you will send.",
      placeholder: "“Would you…?”",
    },
  ],
  deepDive:
    "Deep-dive practice: complete a VIRO table for your three most differentiating resources and a transformation map (inputs, configuration, outputs, feedback). OpenLearn's Session 6 uses both tools to show alignment creating strategic value rivals cannot photocopy. Then apply Session 2's bootstrapping rule: fund the next capability step from sales or access, not from hope. Source concepts adapted from OpenLearn, Entrepreneurship – from ideas to reality, The Open University, Sessions 6 and 2.",
  reflectionPrompt:
    "Where could you practise {title} this week, and what evidence — an accessed resource, an organised routine, a booked re-scan — would tell you alignment improved?",
  keyTakeaway:
    "A useful {title} practice: map inputs, align them into one hard-to-copy capability, close one gap by access this week, and re-scan the environment quarterly.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt:
        "Recall the resourcefulness vocabulary before you flip each card.",
      items: [],
      pairs: [
        {
          term: "Transformation process",
          definition:
            "Inputs — materials, information, people — configured into outputs customers use.",
        },
        {
          term: "Capability",
          definition:
            "Resources aligned into a routine or know-how that delivers value reliably.",
        },
        {
          term: "Bootstrapping",
          definition:
            "Funding growth from own resources and sales, retaining control, minimising external claims.",
        },
        {
          term: "VIRO",
          definition:
            "Valuable, Inimitable, Rare, Organised — the test for sustained advantage.",
        },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea about alignment.",
      items: [],
      blankedSentence:
        "Sustainable advantage comes not from resources alone but from how they are ______ into capabilities.",
      answer: "aligned",
      alternates: ["configured"],
      hint: "Session 6's refrain: the way you align resources is what makes your enterprise different.",
      explanation:
        "Inventory lists what you own; alignment describes the routine rivals cannot copy from a photograph.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put a capability map in order.",
      items: [
        "Scan the environment for threats and shifts",
        "Diagram your transformation: inputs to outputs",
        "List tangible, intangible, and human resources",
        "Test each with VIRO logic",
        "Close one gap by access and exploit weekly",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each resource by type.",
      items: [],
      buckets: ["Tangible resource", "Intangible resource"],
      pairs: [
        {
          term: "A rented workshop and diagnostic rig",
          definition: "Tangible resource",
        },
        {
          term: "Supplier trust giving 30-day terms",
          definition: "Intangible resource",
        },
        { term: "Hard-won repair know-how", definition: "Intangible resource" },
        {
          term: "A borrowed cold-storage unit",
          definition: "Tangible resource",
        },
        {
          term: "Reputation for same-day diagnosis",
          definition: "Intangible resource",
        },
        {
          term: "Printed receipts and a phone booking line",
          definition: "Tangible resource",
        },
      ],
      explanation:
        "Touchables depreciate and copy easily; trust, reputation, and know-how align into moats.",
    },
    match: {
      kind: "match",
      prompt: "Match each resourcefulness moment with the move that fits it.",
      items: [],
      pairs: [
        {
          term: "Grant money before proof",
          definition: "Access assets first; buy the proven bottleneck",
        },
        {
          term: "Rare capability exploited never",
          definition: "Build the weekly routine, owner, and metric",
        },
        {
          term: "Environment shifting fast",
          definition: "Re-run STEEPLE quarterly, decide priorities yourself",
        },
        {
          term: "Kitchen lease unaffordable",
          definition: "Align borrowed space plus prepayments",
        },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement:
        "Alignment of resources, not their mere possession, creates difference.",
      items: [],
      sentences: [
        "Wealthy firms always out-compete poor firms.",
        "how you use the resources at your disposal, how you acquire the ones you need and how you configure them to make your enterprise different from others",
        "Environmental scans replace capability building.",
        "Assets bought early guarantee advantage.",
      ],
      answer:
        "how you use the resources at your disposal, how you acquire the ones you need and how you configure them to make your enterprise different from others",
      explanation:
        "OpenLearn's critical questions centre use, acquisition, and configuration — alignment verbs, not inventory nouns.",
    },
    spotError: {
      kind: "spotError",
      prompt:
        "One habit destroys resourcefulness. Tap the sentence describing the error.",
      items: [],
      sentences: [
        "Access the bottleneck asset until demand is proven.",
        "Run VIRO on your most differentiating resources.",
        "Buy the full equipment list while funds exist.",
        "Re-scan the environment on a booked quarterly date.",
      ],
      answer: "Buy the full equipment list while funds exist.",
      explanation:
        "Ownership before alignment locks cash into an unproven configuration; access converts money into learning first.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt:
        "Compare asset-led with capability-led venturing, then judge the takeaway.",
      items: [],
      compareLeftTitle: "Asset-led",
      compareRightTitle: "Capability-led",
      compareLeft: [
        "Buys equipment before proof",
        "Lists resources, exploits none weekly",
        "Scans rivals instead of aligning",
      ],
      compareRight: [
        "Accesses, tests, then buys bottlenecks",
        "Routines exploit rare resources",
        "Scans quarterly, builds weekly",
      ],
      statement:
        "Capability-led venturing usually reaches proven demand with less capital than asset-led venturing.",
      statementTrue: true,
      explanation:
        "Access and alignment sequence spending behind evidence — the bootstrapping advantage in one sentence.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about VIRO.",
      items: [],
      statement:
        "A valuable and rare resource automatically produces sustained advantage.",
      statementTrue: false,
      explanation:
        "Without inimitability and organisational exploitation, VIRO predicts temporary advantage at best — routine is the fourth letter.",
    },
    cloze: {
      kind: "cloze",
      prompt:
        "Complete the key idea: choose the phrase that belongs in the blank.",
      items: [],
      blankedSentence:
        "Bootstrapping funds the next step from sales and access, retaining ______.",
      options: ["control", "debt", "secrecy", "delay"],
      answer: "control",
      explanation:
        "No external capital means no external veto: founders decide quickly and experiment freely within cash discipline.",
    },
  },
  quiz: [
    {
      prompt: "In the transformation model, which set names the input types?",
      options: [
        "Rent, wages, tax",
        "Materials, information, people",
        "Shares, loans, grants",
        "Launch, growth, exit",
      ],
      correctOption: 1,
      explanation:
        "Things turned, knowledge processed, and people changed — every enterprise transforms all three in some proportion.",
      optionExplanations: [
        "Not quite — those are cost and finance lines, not transformation inputs.",
        "Correct — the model's three input families.",
        "Not quite — funding sources belong to Session 7's financing lens.",
        "Not quite — lifecycle stages describe time, not inputs.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt:
        "A resource is valuable and rare but imitable and unexploited. VIRO's implication is:",
      options: [
        "Sustained advantage guaranteed",
        "Temporary advantage at best — rarity without protection or routine evaporates",
        "Competitive disadvantage",
        "Parity with all rivals",
      ],
      correctOption: 1,
      explanation:
        "Each missing letter downgrades the implication; exploitation routines and inimitability are what sustain.",
      optionExplanations: [
        "Not quite — all four letters must hold for sustained advantage.",
        "Correct — valuable plus rare without the rest buys time, not tenure.",
        "Not quite — disadvantage requires failing the valuable test itself.",
        "Not quite — parity is the valuable-only outcome.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "What does bootstrapping primarily protect?",
      options: [
        "Founder control and decision speed, by funding steps from sales and access",
        "Immunity from ever needing finance",
        "Secrecy from competitors",
        "Freedom from record-keeping",
      ],
      correctOption: 0,
      explanation:
        "Own-resource funding removes external vetoes while cash discipline forces prioritisation — growth is slower but owned.",
      optionExplanations: [
        "Correct — control plus focus is the bootstrapping trade.",
        "Not quite — bootstrapped firms still deploy debt, prepayments, and later equity deliberately.",
        "Not quite — visibility to customers is usually an asset.",
        "Not quite — cash discipline demands better records, not fewer.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt:
        "Grant money arrives before demand is proven. Resourceful sequencing is:",
      options: [
        "Buy the full equipment list immediately",
        "Access assets, prove the transformation, then buy only the bottleneck",
        "Hold the grant unspent forever",
        "Spend on branding to look established",
      ],
      correctOption: 1,
      explanation:
        "Access converts funding into learning; ownership follows measured queues, not anticipated ones.",
      optionExplanations: [
        "Not quite — full-list buying freezes an unproven configuration in depreciating metal.",
        "Correct — rent, learn, then own the bottleneck evidence nominates.",
        "Not quite — unspent grants breach conditions and teach nothing.",
        "Not quite — signalling capability before building it guarantees delivery-time exposure.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "Why re-run STEEPLE/Porter scans quarterly rather than once?",
      options: [
        "Because the first scan is always wrong",
        "Because scans are snapshots and environments move — threats arrive unannounced",
        "Because rivals expect the ritual",
        "Because factor lists grow annually",
      ],
      correctOption: 1,
      explanation:
        "OpenLearn warns that analysis is a snapshot: dominant factors, rates of change, and impacts must be re-judged on a cadence you own.",
      optionExplanations: [
        "Not quite — a good first scan is useful; its expiry date is the problem.",
        "Correct — periodicity converts a snapshot into an early-warning system.",
        "Not quite — rivals neither know nor care about your calendar.",
        "Not quite — lists are stable; the environment's emphasis is not.",
      ],
      sourceLessonIndex: 6,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 6 — Risk and learning (OpenLearn Sessions 8 & 2)             */
/* ------------------------------------------------------------------ */

const MODULE_6: ModuleEnhancement = {
  headings: ["Courage is acting with doubt present", "Acceptable loss and reversible steps", "Learn cheaply, early, and on purpose", "The pivot: changing course without shame", "Practise through a small experiment", "Use the simulation and transfer", "Risk, motivation, and staying in the game", "Deep Dive", "Worked Example", "Key Takeaway", "Reflection Prompt"],
  lessonTitles: ["Self-doubt is data, not a verdict", "Motivation and context: why you, why now", "Acceptable loss: risk you can survive", "Flexibility is a strategy, not a personality", "Case study: the pivot that saved the business", "Write your risk-and-learning plan", "Field note: take one reversible step"],

  sections: [
    `Risk and learning are the same coin spent two ways. In **{title}**, you stop asking “am I a risk-taker?” and start asking OpenLearn's better questions: What loss can I accept? What will this step teach me? What must be protected before speed is safe? Session 8's **acceptable loss** principle and Session 2's intellectual-property discipline meet here — courage calculated inside a floor, learning extracted from every step.`,
    `Build your risk floor explicitly. List fixed monthly obligations, dependants' needs, and the minimum viable month. That number is your acceptable-loss boundary; the gap between it and your resources is your experiment budget. Inside that budget, prefer reversible, information-rich steps: deposits before stock, pilots before leases, advice before signing. Outside it, no opportunity — however exciting — gets to spend your household's survival.`,
    `Then protect the learning asset itself: your idea and your relationships. Session 2 warns that intellectual property — inventions, designs, names, images used in commerce (WIPO, via OpenLearn) — is expensive to lose casually. Check employment terms before building on an employer's time or tools; use confidentiality agreements for expert conversations; agree co-founder terms in writing early; assign contractor IP to the company; respect open-source licences and image copyright. Protection is risk management applied to tomorrow's value.`,
    `Zawadi nearly lost her tutoring brand because a helper she hired created the logo and worksheets inside his own accounts. Session 2's checklist saved the relaunch: assignments signed, files transferred, employment terms checked, the brand name searched before printing banners. She lost a month of printing, not the business. The lesson she banked: protect first drafts as if they were final ones — because legally, often they are.`,
    `Your experiment this week: write your risk floor (monthly minimum, runway months, experiment budget) and run Session 2's IP checklist on any idea you are developing — employer terms, confidentiality needs, collaborator agreements, contractor assignments, licence checks, markets you will trade in. One page, dated. Risks unnamed are risks unmanaged.`,
    `The simulation tests the two risk illusions: bravery as skipping the floor calculation, and secrecy as a substitute for agreements. In both, the winning move looks administrative — a number, a signature, a checked clause — right up until it saves the venture.`,
    `In practice, {title} looks like corrective action taken early: start part-time, measure, adjust, teach the cost of the next step down until acting becomes the obvious move. OpenLearn's final session calls the alternative “paralysis by analysis” — overthinking that feels prudent while competitors learn in public. Learning velocity inside a floor is the entrepreneurial risk posture.`,
    `Go deeper on doubt. Session 8 normalises it: giving up steady income and employer-held decisions for uncertainty is genuinely frightening, and isolation magnifies fear. The antidotes it prescribes are structural, not motivational — acceptable-loss arithmetic, part-time starts, corrective action, and a network that answers questions doubt cannot. Source concepts adapted from OpenLearn, Entrepreneurship – from ideas to reality, The Open University, Sessions 8 and 2.`,
    `Context: a designer plans to resign Friday with a bold portfolio and no signed client. Move: she calculates a four-month floor, books two paid discovery projects inside employment terms she checks, and resigns after deposits cover the floor. Result: the leap becomes a scheduled step in a learning ladder.`,
    `A useful {title} practice: calculate the floor, budget experiments inside it, protect IP and agreements early, and take corrective action weekly — doubt is data, not direction.`,
    `Write your floor numbers now. Which planned step currently sits outside your acceptable loss, and what smaller step inside the floor would teach the same lesson?`,
  ],
  objectives: [
    "Calculate an acceptable-loss floor and experiment budget before acting.",
    "Protect intellectual property and agreements using Session 2's professional checklist.",
    "Replace paralysis by analysis with small, reversible, information-rich corrective steps.",
  ],
  examples: [
    {
      context:
        "A hired helper creates a tutor's logo and worksheets inside his own accounts — ownership is suddenly contested.",
      move: "Zawadi signs assignments, transfers files, checks employment terms, and searches the brand name before printing.",
      result:
        "A month of printing is lost, not the business — protection applied to first drafts.",
    },
    {
      context:
        "A designer plans to resign Friday with enthusiasm and zero signed clients.",
      move: "Four-month floor calculated; two paid projects booked inside checked employment terms; resignation after deposits cover the floor.",
      result: "The leap becomes a scheduled rung in a learning ladder.",
    },
  ],
  simulations: [
    {
      prompt:
        "A collaborator offers to build your prototype “as a favour”, inside his own accounts and tools. What is your best move before he starts?",
      options: [
        "Accept gratefully — speed beats paperwork at this stage.",
        "Agree IP assignment, file ownership, and terms in writing first; check your employment contract too.",
        "Refuse all collaboration until you can pay market rates.",
      ],
      feedback: [
        "Consequence: favours without assignments regularly become ownership disputes at exactly valuation time. Speed purchased with ambiguity is debt.",
        "Consequence: one page now protects the asset being created and keeps the collaboration fast later.",
        "Consequence: purity delays learning you could safely buy with agreements and phased payment.",
      ],
      followUps: [
        {
          prompt: "He says paperwork signals distrust. Best reply?",
          options: [
            "Frame it as protecting him too: clear ownership lets both parties invest without fear.",
            "Drop the paperwork to keep the friendship.",
          ],
          feedback: [
            "Assignments protect the contributor's claim to fair credit and payment as surely as the venture's title — trust, documented.",
            "Undocumented goodwill is how friendships become litigation. Clarity is the kindness.",
          ],
        },
        null,
        null,
      ],
    },
    {
      prompt:
        "Overthinking has replaced action for eight weeks. Your floor calculation is done and shows a survivable test budget. Best next step?",
      options: [
        "Research two more months until certainty feels complete.",
        "Run the smallest reversible test inside the budget this week, with a review date.",
        "Announce the venture publicly to force yourself.",
      ],
      feedback: [
        "Consequence: certainty does not arrive before contact with reality; eight weeks of analysis already cost the learning eight weeks.",
        "Consequence: a bounded test converts doubt into data at a price your floor approved — corrective action begins.",
        "Consequence: public pressure without a test budget risks reputation on an unexamined claim.",
      ],
      followUps: [
        null,
        {
          prompt:
            "The test underwhelms: weak interest, clear reasons. Best response?",
          options: [
            "Record the lesson, adjust one variable, and run the next bounded test by the review date.",
            "Abandon entrepreneurship permanently.",
          ],
          feedback: [
            "Weak results with clear reasons are tuition, not verdicts — correct, adjust, and keep moving inside the floor.",
            "One bounded failure inside a survivable budget is the system working. Permanence is an overreaction priced in advance.",
          ],
        },
        null,
      ],
    },
  ],
  responseTasks: [
    {
      prompt:
        "Quote your acceptable-loss numbers: monthly floor, runway months, experiment budget. Paste the three figures here.",
      placeholder: "Floor… Runway… Budget…",
    },
    {
      prompt:
        "Write a three-sentence risk plan: sentence 1 your floor, sentence 2 this week's reversible test inside it, sentence 3 the IP or agreement protection you will complete.",
      placeholder: "Sentence 1… Sentence 2… Sentence 3…",
    },
    {
      prompt:
        "Rewrite this brave-but-unfloored line: “Burn the boats — no retreat, no regrets.” Keep the commitment, add the calculation.",
      placeholder: "Your floored rewrite…",
    },
    {
      prompt:
        "Run the IP checklist quickly: employer terms, confidentiality, collaborator terms, contractor assignment, licences, markets. Quote the one item you have not secured.",
      placeholder: "Unsecured: … I will secure it by…",
    },
    {
      prompt:
        "Name one step you have over-analysed for over two weeks. Shrink it until it fits your experiment budget and write the shrunken version.",
      placeholder: "Original step… Shrunken test… Review date…",
    },
  ],
  deepDive:
    "Deep-dive practice: build a one-page risk-and-learning sheet — acceptable-loss floor, experiment budget, IP checklist status, next reversible test, review date. OpenLearn Session 8 supplies the floor and the corrective-action habit; Session 2 supplies the protection checklist (employment terms, confidentiality agreements, collaborator and contractor terms, licence compliance, market coverage). Together they convert fear into a managed portfolio of tests. Source concepts adapted from OpenLearn, Entrepreneurship – from ideas to reality, The Open University, Sessions 8 and 2.",
  reflectionPrompt:
    "Where could you practise {title} this week, and what evidence — a calculated floor, a signed assignment, a completed bounded test — would tell you risk is being learned from rather than feared?",
  keyTakeaway:
    "A useful {title} practice: calculate the floor, budget experiments inside it, protect IP and agreements early, and take corrective action weekly — doubt is data, not direction.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt:
        "Recall the risk-and-learning vocabulary before you flip each card.",
      items: [],
      pairs: [
        {
          term: "Acceptable loss",
          definition:
            "The bare minimum you and dependants could survive on if venture income is little or nothing.",
        },
        {
          term: "Experiment budget",
          definition:
            "Resources between your floor and your total that tests may spend on learning.",
        },
        {
          term: "Intellectual property",
          definition:
            "Intangible property from ideas — inventions, designs, names, images used in commerce.",
        },
        {
          term: "Corrective action",
          definition:
            "Small reversible steps adjusted by results, replacing paralysis by analysis.",
        },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea about floors.",
      items: [],
      blankedSentence:
        "Calculate the ______ before you test, so experiments spend learning budget rather than household survival.",
      answer: "floor",
      alternates: ["acceptable-loss floor"],
      hint: "Session 8's principle is arithmetic first: obligations, minimum month, runway — then action inside the remainder.",
      explanation:
        "A named floor separates survivable tuition from existential bets; courage operates inside the remainder.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put risk-and-learning preparation in order.",
      items: [
        "Calculate monthly floor, runway, and experiment budget",
        "Check employment terms and IP ownership",
        "Sign confidentiality or assignment agreements needed",
        "Run the smallest reversible test inside the budget",
        "Review results and take corrective action by date",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each item: protects the venture, or endangers it?",
      items: [],
      buckets: ["Protects the venture", "Endangers the venture"],
      pairs: [
        {
          term: "IP assignment signed before prototype work",
          definition: "Protects the venture",
        },
        {
          term: "Prototype built in a collaborator's own accounts",
          definition: "Endangers the venture",
        },
        {
          term: "Employment terms checked before side work",
          definition: "Protects the venture",
        },
        {
          term: "Brand name printed before any search",
          definition: "Endangers the venture",
        },
        {
          term: "Licence terms for open-source code reviewed",
          definition: "Protects the venture",
        },
        {
          term: "Resigning with runway below the floor",
          definition: "Endangers the venture",
        },
      ],
      explanation:
        "Protection is unglamorous paperwork applied early; endangerment is ambiguity discovered at valuation time.",
    },
    match: {
      kind: "match",
      prompt: "Match each risk moment with the move that fits it.",
      items: [],
      pairs: [
        {
          term: "Eight weeks of over-analysis",
          definition: "Shrink to a reversible test inside budget",
        },
        {
          term: "A free prototype offer",
          definition: "Sign assignment and file-ownership terms first",
        },
        {
          term: "Doubt magnified by working alone",
          definition: "Use network support and floor arithmetic",
        },
        {
          term: "A helper's files in his accounts",
          definition: "Transfer and assign before relaunching",
        },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement:
        "Successful founders decide by acceptable loss, not by bravado.",
      items: [],
      sentences: [
        "Serial entrepreneurs are impulsive risk takers.",
        "they often operate based on the principle you were introduced to earlier in this session of ‘acceptable loss’",
        "Guaranteed income makes testing unnecessary.",
        "Doubt disappears once a business registers.",
      ],
      answer:
        "they often operate based on the principle you were introduced to earlier in this session of ‘acceptable loss’",
      explanation:
        "Session 8's summary sentence names the operating principle directly — calculation, not temperament.",
    },
    spotError: {
      kind: "spotError",
      prompt:
        "One habit converts risk into ruin. Tap the sentence describing the error.",
      items: [],
      sentences: [
        "Calculate your floor before choosing a test size.",
        "Assign contractor IP to the company in writing.",
        "Build first drafts in a collaborator's accounts.",
        "Review bounded tests and adjust weekly.",
      ],
      answer: "Build first drafts in a collaborator's accounts.",
      explanation:
        "Unassigned first drafts can become someone else's property — protection applied late is protection applied expensively.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt:
        "Compare floored experimentation with unfloored leaping, then judge the takeaway.",
      items: [],
      compareLeftTitle: "Floored experimentation",
      compareRightTitle: "Unfloored leaping",
      compareLeft: [
        "Tests sized by survival arithmetic",
        "IP and terms secured before speed",
        "Failure costs tuition, not household stability",
      ],
      compareRight: [
        "Test size set by enthusiasm",
        "Ownership discovered during disputes",
        "Failure costs the floor itself",
      ],
      statement:
        "Floored experimentation is not slower entrepreneurship; it is entrepreneurship that survives its lessons.",
      statementTrue: true,
      explanation:
        "Runway converts failures into curriculum. Founders who survive their tests get to keep learning; leapers get one lesson, terminally priced.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about IP conversations.",
      items: [],
      statement:
        "A confidentiality agreement before expert advice signals distrust and should be avoided.",
      statementTrue: false,
      explanation:
        "Session 2 prescribes NDAs precisely so advice conversations can be open without jeopardising your position — paperwork enables trust.",
    },
    cloze: {
      kind: "cloze",
      prompt:
        "Complete the key idea: choose the phrase that belongs in the blank.",
      items: [],
      blankedSentence:
        "Overthinking that replaces action is OpenLearn's ______ by analysis.",
      options: ["paralysis", "profit", "planning", "protection"],
      answer: "paralysis",
      explanation:
        "The named failure mode feels prudent while competitors learn in public; bounded tests are the prescribed antidote.",
    },
  },
  quiz: [
    {
      prompt:
        "What does the acceptable-loss principle require you to calculate?",
      options: [
        "Maximum investor return",
        "The bare minimum you and dependants could survive on if income is little or nothing",
        "Competitor price floors",
        "The largest safe loan",
      ],
      correctOption: 1,
      explanation:
        "Floor first: obligations and runway define the experiment budget inside which bold tests are survivable.",
      optionExplanations: [
        "Not quite — investor return is a pitch variable, not a survival floor.",
        "Correct — Session 8's founding arithmetic for serial founders.",
        "Not quite — competitor pricing belongs to market analysis, not household survival.",
        "Not quite — loan capacity measures a lender's appetite, not your minimum month.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt:
        "A collaborator builds your prototype in his own accounts without terms. The risk is:",
      options: [
        "None — possession is irrelevant",
        "Ownership of the asset is contested exactly when it gains value",
        "Only aesthetic inconsistency",
        "Faster delivery, purely beneficial",
      ],
      correctOption: 1,
      explanation:
        "Session 2's assignment discipline exists because first drafts become valuable drafts — title must follow contribution, in writing.",
      optionExplanations: [
        "Not quite — accounts and contracts determine claims at dispute time.",
        "Correct — ambiguity now, litigation economics later.",
        "Not quite — branding consistency is recoverable; ownership often is not.",
        "Not quite — speed bought with ambiguity is deferred debt.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "Which IP checklist item protects conversations with advisers?",
      options: [
        "A confidentiality or non-disclosure agreement before sharing details",
        "Public announcement of the full concept",
        "Registering every possible trade name worldwide",
        "Avoiding expert input entirely",
      ],
      correctOption: 0,
      explanation:
        "Session 2: NDAs let you seek expert help without jeopardising your position — protection enables openness.",
      optionExplanations: [
        "Correct — the prescribed instrument for safe advice-seeking.",
        "Not quite — announcement precedes protection in the harm queue.",
        "Not quite — registration scope follows markets and advice, not maximalism.",
        "Not quite — isolation trades IP risk for ignorance risk.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt:
        "Eight weeks of analysis, zero tests, floor already calculated. OpenLearn's prescription is:",
      options: [
        "Two more months of research",
        "A small reversible test inside budget with corrective action — escape paralysis by analysis",
        "Public launch to force commitment",
        "Abandon the idea permanently",
      ],
      correctOption: 1,
      explanation:
        "Certainty follows contact with reality; bounded tests convert doubt into data at tuition prices.",
      optionExplanations: [
        "Not quite — analysis past the floor calculation is delay wearing a lab coat.",
        "Correct — shrink, test, review, adjust: the corrective-action loop.",
        "Not quite — pressure without a test budget gambles reputation.",
        "Not quite — one bounded failure inside a floor is the system working.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "Why check employment terms before building a side venture?",
      options: [
        "Employers automatically own all employee ideas everywhere",
        "Your employer may own ideas or inventions made in their time, tools, or role — keep the boundary explicit",
        "Side ventures are legally impossible while employed",
        "Contracts never affect IP",
      ],
      correctOption: 1,
      explanation:
        "Session 2 warns that under-the-radar work with employer resources creates downstream claims — separation protects both ventures.",
      optionExplanations: [
        "Not quite — ownership varies by contract and jurisdiction; checking replaces assuming.",
        "Correct — the distinction between employed work and venture work must be clean.",
        "Not quite — permission and separation usually govern, not prohibition.",
        "Not quite — contracts are precisely where IP claims originate.",
      ],
      sourceLessonIndex: 2,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 7 — Resilient execution (OpenLearn Sessions 2 & 3)           */
/* ------------------------------------------------------------------ */

const MODULE_7: ModuleEnhancement = {
  headings: ["Three jobs, every single week", "Delivering, running, getting — balanced", "Structure and protection that fit", "Growth planned before it hurts", "Practise through a small experiment", "Use the simulation and transfer", "Running the business while you build it", "Deep Dive", "Worked Example", "Key Takeaway", "Reflection Prompt"],
  lessonTitles: ["Delivering, running, getting: three jobs at once", "Choose a structure that fits the work", "Protect the idea without freezing it", "Planning for growth before growth hurts", "Case study: the avoidable reasons businesses fail early", "Your three-aspects balance check", "Field note: fix the weakest of the three"],

  sections: [
    `Execution resilience is keeping three plates spinning at once. OpenLearn Session 2 names them: **delivering** the business (consistently meeting demand for something people pay for), **running** it (law, obligations, stakeholder expectations), and **getting** it (continuously finding new sales and customers). In **{title}**, you learn to diagnose which plate is wobbling before it crashes — most “execution problems” are one neglected plate demanding payment.`,
    `The plates fail in characteristic ways. Delivering fails when quality, stock, or capacity cannot meet the demand marketing already promised. Running fails quietly — tax deadlines, licence gaps, supplier promises — until penalties arrive loudly. Getting fails slowly: no pipeline, no repeat purchase, capital depleting against obligations. Resilience is a weekly three-plate review with one corrective action per wobbling plate, recorded where future-you will actually read it.`,
    `Run the plate diagnostic on your venture or project now. Score each plate 1–5 on last month's evidence, not intentions. Delivering: did fulfilment match promises? Running: are obligations, records, and stakeholder expectations current? Getting: what is the pipeline of new paying customers? Write the lowest score's single corrective action and its owner. That sentence is this module in miniature.`,
    `Mutiso's tutoring centre nearly collapsed with full classrooms: delivering was excellent, getting was strong — and running was fiction. Fees were collected in cash notebooks, tutor contracts unsigned, county permits renewed by luck. A compliance scare cost more than a bookkeeper would have. He hired part-time admin, digitised fees, and diarised obligations. Enrolment never dipped; the wobbling plate was legal and financial, invisible in the classroom.`,
    `Your experiment this week: hold a 30-minute three-plate review. Evidence each score with one artefact — delivery log, obligations calendar, sales pipeline. Choose one corrective action per plate below 4/5, assign owners and dates, and review next week whether the artefact changed. Resilience compounds from boring reviews repeated, not heroic rescues performed.`,
    `The simulation drops you into the two classic crashes: growth that breaks delivery, and a structure choice that confuses today's convenience with tomorrow's obligations. Notice both reward the same move — diagnose the plate, act on the smallest corrective step, and verify with an artefact.`,
    `In practice, {title} includes Session 2's structural decisions made with eyes open: sole trader, partnership, limited company, social business, franchise — each trading administration, liability, finance access, and tax against your goals and growth ambitions. It also includes Session 3's managed-growth dilemma: confidence and support networks are execution resources, built before the crunch, not during it.`,
    `Go deeper on goals. Session 2 asks what growth is for: lifestyle business, employer, exit, or impact at scale — because structure, hiring, and finance choices cascade from that answer. “Grow” without a definition buys other people's ambitions at your cash-flow's expense. Set the goal, choose the structure that serves it, and revisit both when the plates rebalance. Source concepts adapted from OpenLearn, Entrepreneurship – from ideas to reality, The Open University, Sessions 2 and 3.`,
    `Context: a bakery's social-media fame doubles orders; quality slips and refunds spike. Move: pause new orders one week, add a qualified second baker, announce the capacity limit honestly. Result: reviews recover, preorders smooth production, and growth resumes inside delivery capacity.`,
    `A useful {title} practice: review delivering, running, and getting weekly with artefacts; act on the wobbling plate; let goals choose structures — never the reverse.`,
    `Score your three plates from last month's evidence. Which plate is below 4, who owns its corrective action, and what artefact will prove it spinning again?`,
  ],
  objectives: [
    "Diagnose execution health across delivering, running, and getting the business.",
    "Choose and revisit legal structure against goals, obligations, liability, and finance needs.",
    "Run weekly plate reviews with artefacts, owners, and corrective actions.",
  ],
  examples: [
    {
      context:
        "A tutoring centre thrives in classrooms while cash records, contracts, and permits run on luck.",
      move: "Part-time admin hired, fees digitised, obligations diarised — running repaired without touching teaching.",
      result:
        "Enrolment never dips; the compliance scare costs more than the bookkeeper would have.",
    },
    {
      context:
        "Social-media fame doubles bakery orders overnight; quality slips and refunds spike.",
      move: "One week of paused orders, a qualified second baker, honest capacity limits announced publicly.",
      result:
        "Reviews recover and preorders smooth production — growth resumes inside capacity.",
    },
  ],
  simulations: [
    {
      prompt:
        "A viral post doubles orders this week. Delivery quality is already slipping. What is your execution move?",
      options: [
        "Diagnose delivering first: pause or cap orders, add capacity, reset promises honestly, then feed getting again.",
        "Accept every order — momentum must never be refused.",
        "Quietly lower quality standards to keep up.",
      ],
      feedback: [
        "Consequence: protecting delivery preserves the reputation getting just earned. A capped week with honest notice beats a month of refunds.",
        "Consequence: uncapped acceptance converts fame into evidence against you — reviews record the wobble permanently.",
        "Consequence: silent quality cuts spend the brand getting created. Customers forgive capacity limits faster than betrayal.",
      ],
      followUps: [
        {
          prompt:
            "Customers praise the honesty and preorder next week anyway. Best system now?",
          options: [
            "Convert the pause into a preorder rhythm that smooths production to capacity.",
            "Return to uncapped orders now that demand proved itself.",
          ],
          feedback: [
            "You institutionalised the corrective action: demand-shaped production is delivering and getting in balance.",
            "Proven demand without capacity discipline recreates last week's crash with this week's evidence attached.",
          ],
        },
        null,
        null,
      ],
    },
    {
      prompt:
        "You are choosing a legal structure. A limited company sounds prestigious, but you are solo, pre-revenue, and administration-heavy options scare you. Best approach?",
      options: [
        "Choose prestige; structure signals seriousness to clients.",
        "List your goals, liability exposure, finance needs, and admin tolerance; discuss options with a professional adviser, then decide.",
        "Postpone structure entirely until profit forces the issue.",
      ],
      feedback: [
        "Consequence: prestige structure adds filings, accounts, and cost against zero current benefit — running-plate weight without getting-plate gain.",
        "Consequence: Session 2's questions narrow options properly: partners, leaving, finance, collateral, tax, asset protection, community impact.",
        "Consequence: informal trading while obligations accrue creates personal exposure that later formalisation cannot retroactively cure.",
      ],
      followUps: [
        null,
        {
          prompt:
            "Adviser suggests starting simpler with a defined review trigger. Your best trigger?",
          options: [
            "Revenue level, hiring, or liability event — written now, reviewed quarterly.",
            "Whenever it feels like too much paperwork.",
          ],
          feedback: [
            "Dated, measurable triggers turn structure into a managed dilemma instead of a crisis decision.",
            "Feelings-based triggers fire late — usually after the liability event they were meant to precede.",
          ],
        },
        null,
      ],
    },
  ],
  responseTasks: [
    {
      prompt:
        "Quote the artefact evidence for your weakest plate last month — the log, calendar, or pipeline figure that scored it.",
      placeholder: "Plate… Artefact… Score…",
    },
    {
      prompt:
        "Write a three-sentence plate review: sentence 1 delivering evidence, sentence 2 running evidence, sentence 3 getting evidence plus the corrective action you choose.",
      placeholder: "Sentence 1… Sentence 2… Sentence 3…",
    },
    {
      prompt:
        "Rewrite this growth slogan into a resilient goal: “Scale fast at any cost.” Add the capacity or obligation constraint it must respect.",
      placeholder: "Grow … while …",
    },
    {
      prompt:
        "List your structure question answers: partners and exits, admin tolerance, finance and collateral, tax and asset protection. Quote the line that most constrains your choice.",
      placeholder: "Constraint: “… ”",
    },
    {
      prompt:
        "Name your structure review trigger — revenue, hiring, or liability event — and the date you will review it even if nothing feels urgent.",
      placeholder: "Trigger… Review date…",
    },
  ],
  deepDive:
    "Deep-dive practice: build a one-page execution dashboard — three plate scores with artefact links, obligations calendar, pipeline count, structure trigger, and weekly review slot. OpenLearn Session 2's three simultaneous aspects and Session 3's managed-growth dilemma become operating rhythm rather than exam answers. Revisit structure whenever goals change; a lifestyle business and an exit-bound venture should not share paperwork by accident. Source concepts adapted from OpenLearn, Entrepreneurship – from ideas to reality, The Open University, Sessions 2 and 3.",
  reflectionPrompt:
    "Where could you practise {title} this week, and what artefact — a delivery log, a diarised obligation, a pipeline count — would tell you the wobbling plate is spinning again?",
  keyTakeaway:
    "A useful {title} practice: review delivering, running, and getting weekly with artefacts; act on the wobbling plate; let goals choose structures — never the reverse.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall the three execution plates before you flip each card.",
      items: [],
      pairs: [
        {
          term: "Delivering the business",
          definition:
            "Consistently meeting demand for something worth paying for, at promised quality.",
        },
        {
          term: "Running the business",
          definition:
            "Fulfilling legal obligations and stakeholder expectations properly, every period.",
        },
        {
          term: "Getting the business",
          definition:
            "Continuously finding new sales, contracts, and customers to fund the future.",
        },
        {
          term: "Structure trigger",
          definition:
            "A preset revenue, hiring, or liability event that forces revisiting legal form.",
        },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea about simultaneity.",
      items: [],
      blankedSentence:
        "A sustainable business balances delivering, running, and ______ the business at the same time.",
      answer: "getting",
      alternates: ["Getting"],
      hint: "Session 2's three plates spin simultaneously — neglect any one and cash or reputation pays.",
      explanation:
        "Delivery without pipeline starves tomorrow; pipeline without delivery destroys today; both without running invite penalties.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put a weekly plate review in order.",
      items: [
        "Gather artefacts for delivering, running, and getting",
        "Score each plate from evidence, 1 to 5",
        "Choose one corrective action for any plate below 4",
        "Assign owner and date for each action",
        "Verify next week whether the artefact changed",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each activity by execution plate.",
      items: [],
      buckets: ["Delivering", "Running"],
      pairs: [
        {
          term: "Baking to the promised standard, on time",
          definition: "Delivering",
        },
        { term: "Filing returns and renewing permits", definition: "Running" },
        {
          term: "Second qualified baker added for capacity",
          definition: "Delivering",
        },
        {
          term: "Tutor contracts signed and fees digitised",
          definition: "Running",
        },
        {
          term: "Refunds processed for slipped quality",
          definition: "Delivering",
        },
        { term: "Obligations diarised with owners", definition: "Running" },
      ],
      explanation:
        "Delivering meets today's promises; running keeps tomorrow's licence to operate — both fail loudly when ignored.",
    },
    match: {
      kind: "match",
      prompt: "Match each wobble with its first corrective move.",
      items: [],
      pairs: [
        {
          term: "Orders double, quality slips",
          definition: "Cap orders, add capacity, reset promises",
        },
        {
          term: "Permits and fees running on luck",
          definition: "Hire admin, digitise, diarise obligations",
        },
        {
          term: "Prestige structure, pre-revenue solo",
          definition: "Align goals, liability, admin tolerance; advise, decide",
        },
        {
          term: "Pipeline empty next month",
          definition: "Work getting: channels, referrals, repeat offers",
        },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement: "The three execution aspects must be managed simultaneously.",
      items: [],
      sentences: [
        "Clearly, having a successful, sustainable business means being able to balance and address all three aspects at the same time.",
        "Delivery quality alone guarantees survival.",
        "Legal compliance can wait until growth stabilises.",
        "New sales fix every operational problem.",
      ],
      answer:
        "Clearly, having a successful, sustainable business means being able to balance and address all three aspects at the same time.",
      explanation:
        "OpenLearn's conclusion names simultaneity as the sustainability condition — each plate alone is insufficient.",
    },
    spotError: {
      kind: "spotError",
      prompt:
        "One habit topples a plate. Tap the sentence describing the error.",
      items: [],
      sentences: [
        "Score plates from artefacts, not intentions.",
        "Cap orders when delivery quality slips.",
        "Accept every order whatever the queue becomes.",
        "Review structure against a written trigger.",
      ],
      answer: "Accept every order whatever the queue becomes.",
      explanation:
        "Uncapped acceptance converts marketing success into delivery evidence against the brand — diagnose delivering first.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt:
        "Compare heroic rescue with rhythmic review, then judge the takeaway.",
      items: [],
      compareLeftTitle: "Heroic rescue",
      compareRightTitle: "Rhythmic plate review",
      compareLeft: [
        "Crises handled by founder heroics",
        "Artefacts discovered during penalties",
        "Structure chosen by prestige or panic",
      ],
      compareRight: [
        "Wobbles caught weekly by artefacts",
        "Owners and dates assigned early",
        "Structure triggers set before events",
      ],
      statement:
        "Rhythmic reviews look slower than heroics and prevent most of them.",
      statementTrue: true,
      explanation:
        "Thirty boring minutes weekly replace the compliance scare, refund storm, and emergency restructure — resilience is rhythm.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about growth.",
      items: [],
      statement:
        "Rapid growth is resilient execution whenever sales rise fast enough.",
      statementTrue: false,
      explanation:
        "Growth against delivery capacity or running obligations is fragility with momentum — plates must spin together.",
    },
    cloze: {
      kind: "cloze",
      prompt:
        "Complete the key idea: choose the phrase that belongs in the blank.",
      items: [],
      blankedSentence:
        "Let your ______ for the business choose its legal structure — never prestige alone.",
      options: ["goals", "logo", "anniversary", "competitors"],
      answer: "goals",
      explanation:
        "Lifestyle, employer, exit, and impact ambitions cascade into admin, liability, and finance choices worth paying for.",
    },
  },
  quiz: [
    {
      prompt: "What are Session 2's three simultaneous aspects?",
      options: [
        "Hiring, firing, retiring",
        "Delivering, running, and getting the business",
        "Saving, spending, investing",
        "Designing, branding, advertising",
      ],
      correctOption: 1,
      explanation:
        "Meet demand worth paying for, fulfil obligations properly, and keep new sales coming — together, always.",
      optionExplanations: [
        "Not quite — staffing events sit inside the plates, not across them.",
        "Correct — the three-plate simultaneity condition for sustainability.",
        "Not quite — personal finance verbs describe none of the plates precisely.",
        "Not quite — marketing tasks are part of getting, not the whole frame.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt:
        "Full classrooms, excellent teaching, but permits and contracts run on luck. Which plate wobbles?",
      options: ["Delivering", "Running", "Getting", "None — growth covers it"],
      correctOption: 1,
      explanation:
        "Legal and stakeholder obligations are the running plate; its failures arrive as penalties, not feedback forms.",
      optionExplanations: [
        "Not quite — delivery evidence is strongest in this scenario.",
        "Correct — obligations, records, and expectations are running-plate artefacts.",
        "Not quite — enrolment proves getting is currently strong.",
        "Not quite — growth finances today's rescue and tomorrow's penalty equally.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt:
        "Orders double after a viral post and quality slips. Resilient first move?",
      options: [
        "Accept all orders to honour momentum",
        "Cap or pause orders, add capacity, reset promises honestly",
        "Cut quality quietly to keep up",
        "Raise prices until demand self-cancels",
      ],
      correctOption: 1,
      explanation:
        "Diagnose delivering before feeding getting: protected quality converts fame into preorders; betrayal converts it into reviews.",
      optionExplanations: [
        "Not quite — uncapped fame becomes permanent evidence against the brand.",
        "Correct — capacity honesty now, smoothed demand next.",
        "Not quite — silent cuts spend the reputation the post created.",
        "Not quite — price rationing without communication reads as opportunism.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "Which questions should narrow a legal-structure choice?",
      options: [
        "Logo prestige and launch-event optics",
        "Partners and exits, admin load, finance and collateral, tax and asset protection, goals",
        "Competitor structures this quarter",
        "Founder birth order and hobbies",
      ],
      correctOption: 1,
      explanation:
        "Session 2's decision list maps structure to circumstance — then a professional adviser stress-tests the choice.",
      optionExplanations: [
        "Not quite — optics add filings cost against zero operating benefit.",
        "Correct — the circumstances-first narrowing process OpenLearn prescribes.",
        "Not quite — rivals' paperwork optimises their goals, not yours.",
        "Not quite — irrelevancies decide nothing except horoscopes.",
      ],
      sourceLessonIndex: 6,
    },
    {
      prompt: "What makes a structure review trigger resilient?",
      options: [
        "It fires when paperwork feels heavy",
        "A preset revenue, hiring, or liability event with a dated quarterly review",
        "It never fires once registered",
        "It copies the market leader's trigger",
      ],
      correctOption: 1,
      explanation:
        "Measurable triggers convert a crisis decision into a scheduled dilemma — managed growth in Session 3's sense.",
      optionExplanations: [
        "Not quite — feelings fire late, typically after the liability event.",
        "Correct — written thresholds reviewed on cadence.",
        "Not quite — goals and exposure change; form should follow.",
        "Not quite — borrowed triggers optimise borrowed ambitions.",
      ],
      sourceLessonIndex: 4,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 8 — Value creation (OpenLearn Sessions 5 & 3)                */
/* ------------------------------------------------------------------ */

const MODULE_8: ModuleEnhancement = {
  headings: ["Advantage lives in perceived value", "Building a proposition customers repeat back", "Make both sides win", "Brand, USP, or genuine difference?", "Practise through a small experiment", "Use the simulation and transfer", "Capturing value sustainably", "Deep Dive", "Worked Example", "Key Takeaway", "Reflection Prompt"],
  lessonTitles: ["Why do some businesses win? Start with value", "The value proposition: in the eye of the beholder", "Mutual value: both sides must gain", "Dimensions of value beyond money", "Case study: brand, USP, or both?", "Draft your value proposition in one sentence", "Field note: capture your share of the value"],

  sections: [
    `Value is the courtroom where every business idea is tried. In **{title}**, OpenLearn Session 5 gives you the verdict criteria: a **value proposition** answers what you are building, for whom, which problem or need it solves, and how the gain beats current alternatives — for a group big enough to sustain you. Value, Session 5 warns, is “in the eye of the beholder”: measured, finally, by willingness to pay. Your job is aligning your beholding with theirs.`,
    `Mutual value is the sustainability test. Customers gain a problem alleviated or a benefit amplified; you capture enough per transaction — after serving costs — to make time, energy, and risk worthwhile, while suppliers, distributors, staff, and investors also perceive worth. Session 5 breaks mutual value into four dimensions worth auditing separately: **strategic** (fit with customers' lives and values), **economic** (price above cost for you, worth-paying for them), **operational** (convenient touchpoints), and **behavioural** (how staff behaviour makes customers feel).`,
    `Draft your proposition in one sentence before reading further: “For [segment], who [felt cost], we [gain] through [mechanism], unlike [current alternative].” If any bracket is foggy, that fog is your next interview question. Spreadsheets won accountants by removing complexity, manual input, errors, and duplication; social apps won billions by serving entertainment and connection needs. Different needs, same discipline: name the beholder, the gain, and the beaten alternative.`,
    `Otieno sold “premium honey”. Interviews reframed the proposition: office buyers wanted reliable monthly supply with invoicing, not romance. He added scheduled delivery and tax invoices — operational and economic value — and the same honey commanded a premium. Strategic fit (“local, traceable”) stayed as story; operations closed the sale. The proposition moved from adjective to architecture.`,
    `Your experiment this week: audit one offer across all four dimensions. Score strategic fit, economic logic both directions, operational convenience at each touchpoint, and behavioural feeling at last contact. Fix the lowest dimension before touching price. Most “pricing problems” are operational disappointments wearing a discount request.`,
    `The simulation tests two value confusions: features mistaken for benefits, and brand claims mistaken for willingness to pay. In both, the winning move returns to Session 5's discipline — segment, alternative, gain — then tests whether the beholder's wallet agrees with your beholding.`,
    `In practice, {title} means optimising value, not maximising features. Session 5's optimisation loop asks: who and where is the audience, how do they perceive the offer, how is it positioned against rivals (including unrelated alternatives — a car competes with bicycles and taxis too), and how is value communicated around what they care about most? Brands and USPs — the mint with the hole, the reusable jar — add memorable difference people pay more for, built slowly with communication budget.`,
    `Go deeper on uniqueness. Not every winner is unique in all regards; many reduce friction in an existing service — banking by app changed the experience while the payment stayed the same. Find your dimension of difference (strategic, economic, operational, behavioural) and prove it changes switching behaviour. Uniqueness nobody perceives is inventory. Source concepts adapted from OpenLearn, Entrepreneurship – from ideas to reality, The Open University, Sessions 5 and 3.`,
    `Context: a printer-maker drops hardware margin and earns on consumable pods. Move: value migrates to refills and reliability, priced transparently at purchase. Result: customers accept the model because total cost and convenience were communicated upfront — mutual value designed, not discovered in complaints.`,
    `A useful {title} practice: name beholder, cost, gain, and beaten alternative; audit four dimensions; fix the lowest before discounting; prove difference changes switching.`,
    `Write your one-sentence proposition with all four brackets filled. Which bracket is still fog — and whose interview would clear it this week?`,
  ],
  objectives: [
    "Build a value proposition naming segment, felt cost, gain, mechanism, and beaten alternative.",
    "Audit mutual value across strategic, economic, operational, and behavioural dimensions.",
    "Optimise value and prove uniqueness changes switching behaviour before pricing on it.",
  ],
  examples: [
    {
      context:
        "Office buyers ignore “premium honey” romance; invoices and schedules are nowhere in the offer.",
      move: "Scheduled delivery plus tax invoicing added — operational and economic value around the same honey.",
      result:
        "A premium holds because the proposition became architecture, not adjective.",
    },
    {
      context:
        "Hardware margin collapses as printers commoditise; customers feel ambushed by consumable prices.",
      move: "Value redesigned around refills and reliability, total cost communicated transparently at purchase.",
      result:
        "Mutual value by design: customers accept the model instead of resenting it.",
    },
  ],
  simulations: [
    {
      prompt:
        "Your pitch lists twenty features. Prospects look polite and unconvinced. What is your best rewrite move?",
      options: [
        "Compress to segment, felt cost, gain, mechanism, and beaten alternative — then test willingness to pay.",
        "Add a discount code to force attention.",
        "Present features slower and louder.",
      ],
      feedback: [
        "Consequence: features describe you; benefits describe the beholder's gain. Compression to the five-part proposition makes value testable in one conversation.",
        "Consequence: discounts subsidise indifference. Unconvinced buyers at half price churn at full price.",
        "Consequence: delivery pace cannot repair a missing-beholder problem. The fog is in the brackets, not the volume.",
      ],
      followUps: [
        {
          prompt:
            "A prospect says: “Interesting — what do we do now instead?” Best answer?",
          options: [
            "Name the current alternative's felt cost in their words and quantify one gain's switching test.",
            "List more features available in the premium tier.",
          ],
          feedback: [
            "You named the beaten alternative — the status quo is the competitor every proposition must out-argue.",
            "Tier features deepen the original confusion. Answer the comparison question actually asked.",
          ],
        },
        null,
        null,
      ],
    },
    {
      prompt:
        "You plan a price premium on brand alone, from a standing start, with no awareness budget. What does Session 5 warn?",
      options: [
        "Brands form instantly when logos look premium.",
        "Brand equity takes sustained time, marketing, and budget — prove value dimensions first, charge premium as they compound.",
        "Premiums are always exploitative and should be avoided.",
      ],
      feedback: [
        "Consequence: a new logo is a claim, not equity. Customers pay premiums for accumulated associations — classic, quality, trendy — earned over time.",
        "Consequence: friction reduction, reliability, and operational ease can justify early premiums honestly while brand accrues.",
        "Consequence: premiums on proven value are legitimate mutual value; the warning targets unearned premiums, not pricing itself.",
      ],
      followUps: [
        null,
        {
          prompt:
            "Which early premium justification is strongest for a new entrant?",
          options: [
            "Measurable friction removed versus the current alternative, evidenced in a pilot.",
            "Founder confidence in the brand story.",
          ],
          feedback: [
            "Behavioural evidence — switched users naming the removed friction — is the beholder's verdict Session 5 demands.",
            "Confidence is the seller beholding itself. Premiums need the buyer's eyes, not the mirror's.",
          ],
        },
        null,
      ],
    },
  ],
  responseTasks: [
    {
      prompt:
        "Quote your current proposition sentence and mark the foggiest bracket: segment, cost, gain, mechanism, or alternative.",
      placeholder: "“…” Foggiest bracket: …",
    },
    {
      prompt:
        "Write a three-sentence value audit: sentence 1 strategic and economic scores, sentence 2 operational and behavioural scores, sentence 3 the lowest dimension you will fix before touching price.",
      placeholder: "Sentence 1… Sentence 2… Sentence 3…",
    },
    {
      prompt:
        "Rewrite this feature list into benefits: “We have GPS, cloud sync, and AI reports.” Name the felt cost each feature removes, for whom.",
      placeholder: "For … we remove … by…",
    },
    {
      prompt:
        "Quote the exact current alternative your best customer uses today — the workaround or rival they would switch from.",
      placeholder: "“Currently we…” — switching needs…",
    },
    {
      prompt:
        "List your dimension of difference — strategic, economic, operational, or behavioural — and the switching evidence you will collect to prove it.",
      placeholder: "Dimension… Evidence…",
    },
  ],
  deepDive:
    "Deep-dive practice: score one live offer on all four mutual-value dimensions with customer evidence per score, then fix the lowest dimension and re-test willingness to pay. OpenLearn Session 5's optimisation questions — audience, perception, positioning against all alternatives, communication around what customers care about — form the audit spine. Add one brand/USP experiment only after the four dimensions hold. Source concepts adapted from OpenLearn, Entrepreneurship – from ideas to reality, The Open University, Sessions 5 and 3.",
  reflectionPrompt:
    "Where could you practise {title} this week, and what evidence — a filled proposition bracket, a dimension fix, a switched buyer — would tell you value is being perceived as you intend?",
  keyTakeaway:
    "A useful {title} practice: name beholder, cost, gain, and beaten alternative; audit four dimensions; fix the lowest before discounting; prove difference changes switching.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall the value-creation vocabulary before you flip each card.",
      items: [],
      pairs: [
        {
          term: "Value proposition",
          definition:
            "What you build, for whom, which problem it solves, and why they choose you over alternatives.",
        },
        {
          term: "Mutual value",
          definition:
            "Gain for customers plus captured worth for you and every key stakeholder in the exchange.",
        },
        {
          term: "Operational value",
          definition:
            "Convenience and ease at every customer touchpoint, from first contact to support.",
        },
        {
          term: "USP",
          definition:
            "A unique selling point: a memorable difference customers perceive and pay more for.",
        },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea about beholders.",
      items: [],
      blankedSentence:
        "Value is judged by the beholder — ultimately measured by willingness to ______.",
      answer: "pay",
      alternates: ["Pay"],
      hint: "Session 5's courtroom rule: your adjectives testify, but the customer's wallet delivers the verdict.",
      explanation:
        "Perceived gain must survive comparison with alternatives at a price — advocacy without payment is applause, not value.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put proposition building in order.",
      items: [
        "Name the segment and their felt cost",
        "State the gain and your mechanism",
        "Name the current alternative being beaten",
        "Audit strategic, economic, operational, behavioural value",
        "Fix the lowest dimension and test willingness to pay",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each claim by value dimension.",
      items: [],
      buckets: ["Economic value", "Operational value"],
      pairs: [
        {
          term: "Price below total cost of the alternative",
          definition: "Economic value",
        },
        {
          term: "Reliable monthly delivery with invoices",
          definition: "Operational value",
        },
        {
          term: "Margin survives serving costs per sale",
          definition: "Economic value",
        },
        {
          term: "One-tap reorder at every touchpoint",
          definition: "Operational value",
        },
        {
          term: "Worth paying versus the do-nothing option",
          definition: "Economic value",
        },
        {
          term: "Appointment reminders that save a trip",
          definition: "Operational value",
        },
      ],
      explanation:
        "Economic value balances both wallets; operational value removes friction wherever customers meet you.",
    },
    match: {
      kind: "match",
      prompt: "Match each value dimension with its audit question.",
      items: [],
      pairs: [
        {
          term: "Strategic value",
          definition: "Does this fit their lives, values, and identity?",
        },
        {
          term: "Economic value",
          definition: "Is price worth paying for them and above cost for us?",
        },
        {
          term: "Operational value",
          definition: "Is every touchpoint convenient and easy?",
        },
        {
          term: "Behavioural value",
          definition: "How do our people's actions make customers feel?",
        },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement: "Value is ultimately measured by what people will pay.",
      items: [],
      sentences: [
        "Value is in the eye of the beholder!",
        "Features create value automatically.",
        "Founders decide what customers value.",
        "Brands guarantee willingness to pay.",
      ],
      answer: "Value is in the eye of the beholder!",
      explanation:
        "Session 5's beholder principle — completed by willingness to pay — relocates judgement from seller intent to buyer perception.",
    },
    spotError: {
      kind: "spotError",
      prompt:
        "One habit destroys perceived value. Tap the sentence describing the error.",
      items: [],
      sentences: [
        "Name the beholder and the beaten alternative.",
        "Audit all four dimensions before discounting.",
        "List twenty features and call it a proposition.",
        "Test willingness to pay with real switching behaviour.",
      ],
      answer: "List twenty features and call it a proposition.",
      explanation:
        "Features describe the seller; propositions describe the beholder's gain versus their alternative — confusion here is fatal.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt:
        "Compare feature-led with proposition-led selling, then judge the takeaway.",
      items: [],
      compareLeftTitle: "Feature-led",
      compareRightTitle: "Proposition-led",
      compareLeft: [
        "Twenty capabilities, no beholder",
        "Discounts to force attention",
        "Uniqueness asserted, never tested",
      ],
      compareRight: [
        "Segment, cost, gain, alternative named",
        "Lowest dimension fixed before price moves",
        "Difference proven by switching behaviour",
      ],
      statement:
        "Proposition-led selling usually needs fewer features and supports firmer prices.",
      statementTrue: true,
      explanation:
        "When gain beats a named alternative, price debates shrink — buyers argue about switching costs, not your spec sheet.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about brands.",
      items: [],
      statement: "A premium logo creates brand premium from a standing start.",
      statementTrue: false,
      explanation:
        "Session 5: brand equity accumulates through time, marketing, and budget; new entrants prove value dimensions first.",
    },
    cloze: {
      kind: "cloze",
      prompt:
        "Complete the key idea: choose the phrase that belongs in the blank.",
      items: [],
      blankedSentence:
        "A value proposition must give a big enough segment a compelling reason to choose you over the ______ alternative.",
      options: ["current", "cheapest", "loudest", "oldest"],
      answer: "current",
      explanation:
        "The beaten alternative is usually the status quo — habits and workarounds — not merely the nearest rival firm.",
    },
  },
  quiz: [
    {
      prompt: "Session 5's value proposition answers which core question?",
      options: [
        "How fast can we launch?",
        "What are we trying to build, and for whom — solving which problem, how?",
        "What is our registration number?",
        "Who is our cheapest supplier?",
      ],
      correctOption: 1,
      explanation:
        "Problem, relief or gain, and named customers — plus a reason to choose you over alternatives.",
      optionExplanations: [
        "Not quite — launch speed is execution, not proposition.",
        "Correct — the beholder-centred definition anchoring the session.",
        "Not quite — registration creates legality, not perceived gain.",
        "Not quite — sourcing economics matter later, inside economic value.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "Which dimension covers convenience at every touchpoint?",
      options: ["Strategic", "Economic", "Operational", "Behavioural"],
      correctOption: 2,
      explanation:
        "Touchpoints are operational territory: wherever customers meet you, friction either reinforces or destroys value.",
      optionExplanations: [
        "Not quite — strategic fit concerns lives, values, and relevance.",
        "Not quite — economic value balances price against cost both ways.",
        "Correct — convenience is operational value in Session 5's audit.",
        "Not quite — behavioural value is how people and service make customers feel.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt:
        "A pitch lists twenty features; prospects seem polite, unconvinced. Best rewrite?",
      options: [
        "Add a discount code",
        "Compress to segment, felt cost, gain, mechanism, and beaten alternative; test payment",
        "Slow down and speak louder",
        "Translate features into jargon",
      ],
      correctOption: 1,
      explanation:
        "Features describe the seller; the five-part proposition describes the beholder's verdict — then the wallet tests it.",
      optionExplanations: [
        "Not quite — discounts subsidise indifference and train churn.",
        "Correct — name the beholder's gain against their current workaround.",
        "Not quite — volume cannot repair a missing-beholder problem.",
        "Not quite — jargon deepens the original fog.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt:
        "Why can a new entrant rarely charge a brand premium immediately?",
      options: [
        "Premiums are always unethical",
        "Brand equity needs sustained time, communication, and budget associations to accumulate",
        "Logos cannot be premium-looking",
        "Customers refuse all new brands",
      ],
      correctOption: 1,
      explanation:
        "Classic, quality, trendy associations are earned memories; early premiums must ride proven value dimensions instead.",
      optionExplanations: [
        "Not quite — premiums on proven value are legitimate mutual value.",
        "Correct — equity compounds; it is not printed with the logo.",
        "Not quite — aesthetics are cheap; associations are expensive.",
        "Not quite — buyers trial new brands when friction and risk fall.",
      ],
      sourceLessonIndex: 6,
    },
    {
      prompt: "What must uniqueness prove before it justifies price?",
      options: [
        "Founder pride in the difference",
        "That it changes switching behaviour versus the current alternative",
        "Patent filing receipts",
        "Competitor absence in the market",
      ],
      correctOption: 1,
      explanation:
        "Perceived difference that moves behaviour is economic value; unperceived uniqueness is inventory with confidence.",
      optionExplanations: [
        "Not quite — seller feeling is the beholder error Session 5 warns against.",
        "Correct — switching evidence is the court's verdict.",
        "Not quite — patents protect; they do not persuade buyers.",
        "Not quite — monopolies without switching prove captivity, not value.",
      ],
      sourceLessonIndex: 4,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 9 — Entrepreneurial collaboration (OpenLearn Sessions 8, 4)  */
/* ------------------------------------------------------------------ */

const MODULE_9: ModuleEnhancement = {
  headings: ["Your network is an asset — build it early", "Who helps, who buys, who advises", "Ask well: specific help, clear boundaries", "The first customer arrived through a person", "Practise through a small experiment", "Use the simulation and transfer", "Collaboration that protects the idea", "Deep Dive", "Worked Example", "Key Takeaway", "Reflection Prompt"],
  lessonTitles: ["No founder grows alone: build the network", "Customers, partners, mentors: who does what", "Getting help without giving away the idea", "Stakeholders who must see mutual value", "Case study: the network that found the first customer", "Map your support network", "Field note: ask one person for one thing"],

  sections: [
    `No venture survives inside one skull. In **{title}**, you build the collaboration system OpenLearn's final sessions prescribe: a network involved with your idea as sounding boards, advisers, prospective users or customers, mentors, or partners — plus the co-working spaces, accelerators, and incubators that reduce isolation and concentrate people in similar boats. Collaboration is not “collecting contacts”. It is recruiting specific roles, asking specific questions, and honouring every loop you open.`,
    `Role clarity makes networks useful. A **sounding board** thinks aloud with you without selling. An **adviser** gives expert judgement on a defined problem. A **mentor** has travelled your road and lends pattern recognition. A **prospective user** lends behaviour — walk-throughs, pilots, honest switching costs. A **partner** shares risk and delivery. Session 6's capability question sits underneath: what are you good at, what should partners do, and how do you align the seam so customers feel one enterprise?`,
    `Build the map this week. Four columns — sound, advise, use, partner — three names each, one specific ask per name. “Can I walk you through a pilot and record where you stall?” beats “Let's network sometime” by evidence and by courtesy. Session 4's beyond-transactions point applies internally too: relationships maintained before need are the ones that answer during it.`,
    `Njeri's stationery venture grew a network deliberately: two shopkeeper sounding boards, one accountant adviser, her first wholesale buyer as pilot user, and a boda rider as delivery partner with a written rate card. When a supplier delayed stock, the buyer extended terms; the rider rerouted pickups; the accountant modelled cash cover. No single contact “funded” her — the aligned roles absorbed the shock. Isolation would have charged interest on every problem.`,
    `Your experiment: send three role-specific asks this week — one sounding-board conversation, one adviser question, one pilot invitation to a prospective user. Log what each role returns. If two asks go unanswered, the ask was vague, not the network cold. Specificity is politeness with a date attached.`,
    `The simulation tests the two collaboration errors: networking as vague collecting, and partner selection by friendliness instead of capability fit. Watch how the winning moves all sound administrative — role, question, date, terms — because trust at scale is administration repeated kindly.`,
    `In practice, {title} also means designing collaboration terms before crisis needs them: who owns what, who decides, how money flows, how exits work. Session 2's warning about loose co-founder arrangements applies with full force here — agreements made while relations are warm are the ones that hold when they cool. Warmth is a reason to document, not a substitute for documenting.`,
    `Go deeper on isolation economics. Session 8 notes that working alone, perhaps at home, magnifies doubt and hides blind spots that teams surface accidentally. Co-working and accelerator communities manufacture accidental surfacing: corridor sanity checks, overheard pricing conversations, borrowed credibility. Renting proximity is buying error-detection at wholesale prices. Source concepts adapted from OpenLearn, Entrepreneurship – from ideas to reality, The Open University, Sessions 8, 4, and 6.`,
    `Context: a solo designer pitches “partnership synergy” to a developer friend. Move: they map capabilities first — her client access, his build speed — then pilot one paid project with written split and IP terms. Result: the friendship survives its first invoice, and a second project follows. Role clarity preceded romance.`,
    `A useful {title} practice: recruit by role, ask specifically with dates, document terms while relations are warm, and review the network map monthly.`,
    `Draw your four-column network map now. Which role column is emptiest — and what is the specific ask that fills its first cell this week?`,
  ],
  objectives: [
    "Recruit collaborators by role: sounding board, adviser, mentor, pilot user, and partner.",
    "Make specific, dated asks products of courtesy and evidence rather than vague networking.",
    "Document collaboration terms — ownership, decisions, money, exits — while relations are warm.",
  ],
  examples: [
    {
      context:
        "A solo stationery venture faces a supplier delay with no buffer and mounting doubt.",
      move: "Shopkeeper sounding boards, accountant adviser, pilot buyer, and rider partner each absorb one part of the shock.",
      result:
        "Buyer extends terms, rider reroutes — aligned roles replace isolation's interest charges.",
    },
    {
      context:
        "A designer pitches “synergy” to a developer friend with no terms discussion.",
      move: "Capabilities mapped first, then one paid pilot with written split and IP terms.",
      result:
        "Friendship survives its first invoice; a second project follows on clarity.",
    },
  ],
  simulations: [
    {
      prompt:
        "Your network list has 200 names and zero answers. What changes first?",
      options: [
        "Add 200 more names at the next event.",
        "Re-ask three people by role with a specific question, a date, and one paragraph of context.",
        "Post a generic “looking to connect” message monthly.",
      ],
      feedback: [
        "Consequence: volume without role or ask manufactures a contact museum. Curated specificity outperforms reach.",
        "Consequence: sounding board, adviser, and pilot-user asks each carry a decidable yes — and return different kinds of gold.",
        "Consequence: generic broadcasts invite generic silence. People help decisions, not vibes.",
      ],
      followUps: [
        {
          prompt:
            "The pilot user says yes but ghosts the scheduled walk-through. Best move?",
          options: [
            "Send one warm, specific reschedule with a smaller 15-minute version and new dates.",
            "Remove them from the list permanently and note disloyalty.",
          ],
          feedback: [
            "Busy prospective users repay friction reduction. A smaller ask often converts the ghost into your best evidence source.",
            "Permanence over one scheduling failure spends a relationship for a diary event. Shrink the ask first.",
          ],
        },
        null,
        null,
      ],
    },
    {
      prompt:
        "A friendly potential partner brings enthusiasm but duplicates your skills and cannot cover the capability gap you actually face. Best move?",
      options: [
        "Partner anyway — chemistry beats spreadsheets.",
        "Map capabilities against the gap; pilot a bounded collaboration only where fit exists, with terms in writing.",
        "Reject collaboration until a perfect partner appears.",
      ],
      feedback: [
        "Consequence: duplicated enthusiasm creates cost without coverage. Friendships survive boundary-setting better than failed ventures.",
        "Consequence: capability-fit piloting tests the seam cheaply — Session 6's alignment question answered with evidence.",
        "Consequence: perfection-seeking preserves isolation, whose costs Session 8 itemises in doubt and blind spots.",
      ],
      followUps: [
        null,
        {
          prompt:
            "The bounded pilot reveals fit in one narrow task, not the whole venture. Best outcome?",
          options: [
            "Contract that narrow task properly and keep the wider door open — role-sized collaboration.",
            "Force the full partnership because the pilot “basically worked”.",
          ],
          feedback: [
            "Role-sized collaboration banks the proven seam without mortgaging the venture to an unproven one.",
            "Over-scaling a narrow proof is how pilots become disputes. Grow roles by tested evidence.",
          ],
        },
        null,
      ],
    },
  ],
  responseTasks: [
    {
      prompt:
        "Quote the exact specific ask you will send one person this week — role, question, and date in evidence-ready words.",
      placeholder: "“Could you… by…?”",
    },
    {
      prompt:
        "Write a three-sentence network plan: sentence 1 the emptiest role column, sentence 2 your specific ask to fill it, sentence 3 the terms you will document if they agree.",
      placeholder: "Sentence 1… Sentence 2… Sentence 3…",
    },
    {
      prompt:
        "Rewrite this vague networking line: “Let's connect sometime — would love to pick your brain.” Add role, question, duration, and date.",
      placeholder: "Your specific ask…",
    },
    {
      prompt:
        "List one name per role — sounding board, adviser, mentor, pilot user, partner candidate — and the capability each covers that you lack.",
      placeholder: "Role… Name… Covers…",
    },
    {
      prompt:
        "Quote the collaboration term you most need in writing — ownership, decision rights, money split, or exit — and the sentence you will propose.",
      placeholder: "“I propose…”",
    },
  ],
  deepDive:
    "Deep-dive practice: maintain a living network map — roles, last contact, specific ask outstanding, terms documented — reviewed monthly. OpenLearn Session 8 prescribes involving people as sounding boards, advisers, prospective users or customers, mentors, or partners, with co-working and incubator proximity reducing isolation. Session 6 adds the capability seam: partners cover what you are not good at, aligned deliberately. Source concepts adapted from OpenLearn, Entrepreneurship – from ideas to reality, The Open University, Sessions 8, 4, and 6.",
  reflectionPrompt:
    "Where could you practise {title} this week, and what evidence — a answered specific ask, a piloted role, a signed term — would tell you the network is functioning rather than merely listed?",
  keyTakeaway:
    "A useful {title} practice: recruit by role, ask specifically with dates, document terms while relations are warm, and review the network map monthly.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall the collaboration roles before you flip each card.",
      items: [],
      pairs: [
        {
          term: "Sounding board",
          definition:
            "Thinks aloud with you honestly, without selling or judging the venture.",
        },
        {
          term: "Adviser",
          definition:
            "Expert judgement on a defined problem, engaged for a specific question.",
        },
        {
          term: "Mentor",
          definition:
            "Someone who has travelled your road and lends pattern recognition.",
        },
        {
          term: "Pilot user",
          definition:
            "A prospective customer who lends real behaviour — trials, walk-throughs, switching costs.",
        },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea about isolation.",
      items: [],
      blankedSentence:
        "Co-working and incubator proximity reduce ______ by manufacturing accidental sanity checks.",
      answer: "isolation",
      alternates: ["Isolation"],
      hint: "Session 8's solo founder magnifies doubt alone; neighbours surface blind spots cheaply.",
      explanation:
        "Corridor conversations are wholesale error detection — doubts shrink when other traders normalise them.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put network building in order.",
      items: [
        "Map roles: sound, advise, use, partner",
        "Name candidates who fit each role's capability",
        "Send specific asks with dates and context",
        "Pilot one bounded collaboration with written terms",
        "Review the map monthly and close every loop",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each collaborator by primary role.",
      items: [],
      buckets: ["Adviser or mentor", "Pilot user or partner"],
      pairs: [
        {
          term: "Accountant modelling cash cover for an hour",
          definition: "Adviser or mentor",
        },
        {
          term: "Shopkeeper trialling weekly stock for a month",
          definition: "Pilot user or partner",
        },
        {
          term: "Founder ten years ahead reviewing pricing",
          definition: "Adviser or mentor",
        },
        {
          term: "Office buyer testing scheduled delivery",
          definition: "Pilot user or partner",
        },
        {
          term: "Incubator coach stress-testing your pitch",
          definition: "Adviser or mentor",
        },
        {
          term: "Rider partner running the pilot route daily",
          definition: "Pilot user or partner",
        },
      ],
      explanation:
        "Advice lends judgement; pilot users lend behaviour — ventures need both currencies, neither substitutes.",
    },
    match: {
      kind: "match",
      prompt: "Match each network moment with the move that fits it.",
      items: [],
      pairs: [
        {
          term: "200 contacts, zero replies",
          definition: "Three role-specific asks with dates",
        },
        {
          term: "Pilot user ghosts a walk-through",
          definition: "Offer a smaller 15-minute version",
        },
        {
          term: "Friendly partner, wrong capabilities",
          definition: "Map the gap; pilot only fitting tasks",
        },
        {
          term: "Warm co-founder chemistry",
          definition: "Document ownership, money, and exit now",
        },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement:
        "Networks should involve people in defined roles around your idea.",
      items: [],
      sentences: [
        "Networking means collecting as many contacts as possible.",
        "involve them in some way with your idea – as sounding boards, advisers, prospective users or customers, mentors or partners",
        "Solo founders perform best without outside input.",
        "Partnerships should rely on chemistry alone.",
      ],
      answer:
        "involve them in some way with your idea – as sounding boards, advisers, prospective users or customers, mentors or partners",
      explanation:
        "Session 8 enumerates the roles explicitly — involvement with purpose, not contact accumulation.",
    },
    spotError: {
      kind: "spotError",
      prompt:
        "One networking habit guarantees silence. Tap the sentence describing the error.",
      items: [],
      sentences: [
        "Ask one adviser one defined question by a date.",
        "Send a generic “pick your brain sometime” broadcast.",
        "Shrink a ghosted ask to fifteen minutes.",
        "Document partner terms while relations are warm.",
      ],
      answer: "Send a generic “pick your brain sometime” broadcast.",
      explanation:
        "Undecidable asks get deferred forever; specificity — role, question, duration, date — is what busy helpers repay.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt:
        "Compare contact-collecting with role-recruiting, then judge the takeaway.",
      items: [],
      compareLeftTitle: "Contact-collecting",
      compareRightTitle: "Role-recruiting",
      compareLeft: [
        "200 names, no asks",
        "Generic broadcasts, generic silence",
        "Terms avoided to preserve warmth",
      ],
      compareRight: [
        "Four roles, named candidates",
        "Specific dated asks, logged returns",
        "Terms documented while warm",
      ],
      statement:
        "Role-recruiting feels slower than collecting and produces collaborators faster.",
      statementTrue: true,
      explanation:
        "Decidable asks convert names into helpers; documentation converts helpers into durable partners.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about solo founding.",
      items: [],
      statement:
        "Working alone sharpens resolve, so founders should avoid communities deliberately.",
      statementTrue: false,
      explanation:
        "Session 8 prescribes the opposite: networks and co-working reduce the isolation that magnifies doubt and hides blind spots.",
    },
    cloze: {
      kind: "cloze",
      prompt:
        "Complete the key idea: choose the phrase that belongs in the blank.",
      items: [],
      blankedSentence:
        "Document collaboration terms while relations are ______, because warmth is when clarity is cheapest.",
      options: ["warm", "new", "profitable", "public"],
      answer: "warm",
      explanation:
        "Agreements made in goodwill survive cooled relations; goodwill alone rarely survives its first invoice.",
    },
  },
  quiz: [
    {
      prompt: "Which set names OpenLearn Session 8's network roles?",
      options: [
        "Investors, regulators, competitors only",
        "Sounding boards, advisers, prospective users or customers, mentors, or partners",
        "Employees, suppliers, landlords only",
        "Followers, fans, critics only",
      ],
      correctOption: 1,
      explanation:
        "Involvement by role — thinking, advising, using, mentoring, partnering — turns contacts into venture infrastructure.",
      optionExplanations: [
        "Not quite — that cast excludes the learning roles the session prescribes.",
        "Correct — the five-role involvement list from Session 8.",
        "Not quite — operational contacts matter, but the list teaches venture learning roles.",
        "Not quite — audience metrics describe attention, not collaboration.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "Your 200-name network returns silence. First correction?",
      options: [
        "Collect 200 more names",
        "Send three role-specific asks with a question and a date",
        "Buy a larger mailing tool",
        "Wait for reputation to precede you",
      ],
      correctOption: 1,
      explanation:
        "Decidable asks — role, question, duration, date — convert museum contacts into helpers.",
      optionExplanations: [
        "Not quite — volume without asks compounds the museum.",
        "Correct — specificity is the intervention, not reach.",
        "Not quite — tooling scales whatever message already fails.",
        "Not quite — reputation follows useful loops, not precedes them.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt: "A pilot user ghosts a walk-through. Best move?",
      options: [
        "Blacklist them permanently",
        "Offer a smaller fifteen-minute reschedule",
        "Triple the original meeting length",
        "Abandon user research entirely",
      ],
      correctOption: 1,
      explanation:
        "Friction reduction converts busy prospects into evidence sources; permanence over a diary event wastes relationships.",
      optionExplanations: [
        "Not quite — one scheduling failure rarely merits exile.",
        "Correct — shrink the ask, keep the behaviour data coming.",
        "Not quite — longer meetings raise the cost that caused the ghosting.",
        "Not quite — research is where assumptions go to be corrected.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "Why pair capability mapping with partner selection?",
      options: [
        "Chemistry guarantees delivery",
        "Partners should cover gaps in your capabilities, aligned at the seam customers experience",
        "Duplicated skills deepen bench strength",
        "Friendship discounts replace contracts",
      ],
      correctOption: 1,
      explanation:
        "Session 6's alignment question — what you do well, what partners do — prevents enthusiasm from duplicating costs.",
      optionExplanations: [
        "Not quite — chemistry without coverage delivers warmth, not outputs.",
        "Correct — complementarity plus documented terms is the partnership test.",
        "Not quite — duplication without division is redundancy with wages.",
        "Not quite — discounts expire; contracts and roles endure.",
      ],
      sourceLessonIndex: 6,
    },
    {
      prompt: "When is the cheapest moment to document partner terms?",
      options: [
        "After the first dispute",
        "During valuation due diligence",
        "While relations are warm, before money tests them",
        "Never — writing signals distrust",
      ],
      correctOption: 2,
      explanation:
        "Session 2's loose-arrangement warning: warm-stage clarity is inexpensive; cooled-stage reconstruction is litigation-priced.",
      optionExplanations: [
        "Not quite — disputes are precisely when reconstruction costs peak.",
        "Not quite — diligence discovers missing terms as discounts.",
        "Correct — document ownership, decisions, money, and exits in goodwill.",
        "Not quite — clarity protects the relationship it supposedly threatens.",
      ],
      sourceLessonIndex: 6,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 10 — Entrepreneurial mindset capstone (OpenLearn S8 & S7)    */
/* ------------------------------------------------------------------ */

const MODULE_10: ModuleEnhancement = {
  headings: ["Just start — with a plan", "Cash flow, funding, and staying alive", "Your 90-day action plan", "The pitch that gains support", "Practise through a small experiment", "Use the simulation and transfer", "Financing growth without losing the business", "Deep Dive", "Worked Example", "Key Takeaway", "Reflection Prompt"],
  lessonTitles: ["Bringing it all together: just start", "Financing reality: cash flow keeps you alive", "Choose funding that fits your stage", "Pitch: the story that gains support", "Case study: from action plan to first revenue", "Write your 90-day action plan", "Capstone: your measures of success"],

  sections: [
    `Capstones fail in two directions: endless preparation or breathless launch. This module, **{title}**, follows OpenLearn Session 8's closing prescription — “just start”, inside an action plan that increases your network, prioritises researchable model elements, and ends in an effective pitch. You will assemble the course into artefacts: orientation profile, opportunity card, customer evidence, assumption ledger, capability map, risk floor, three-plate dashboard, value proposition, network map, and a finance snapshot.`,
    `The pitch is your compression test. Session 8 structures it as a narrative covering why, what, who, how much, and when: vision and value proposition in breathless summary; the problem, told as story; the opportunity, zoomed to a researched segment; the solution, arriving after the audience feels the problem; the business model and revenue streams; early successes and traction; marketing channels; the team with gaps honestly named; financials as trends, breakeven, and assumptions; competition including the status quo; planned investment and exit; and a prototype demonstration rehearsed in its real environment.`,
    `Finance joins the pitch through Session 7's discipline: businesses fail when cash runs out, so manage cash flow — the timing of income and expenditure — before chasing growth capital. Know your sources — equity (ownership contributed, dividends hoped, never formally repaid), debt (repaid with interest, lender first in line), reinvested profits (cash must actually materialise), and grants (non-repayable, competitive, project-bound). Read three statements fluently enough to discuss them: balance sheet, profit and loss, cash-flow statement. Capturing mutual value per transaction funds everything else.`,
    `Grace's capstone pitch opened with one sentence — “Nursing mothers in this town lose income to missed shifts; we cover the shift” — then her Session 4 interview quotes, the segment maths, pilot deposits, and a prototype rota rehearsed on a real ward calendar. Financials showed breakeven at eleven clients with assumptions stated plainly. The ask was specific: twelve months of coordinator salary against named milestones. Investors remembered the ward calendar longest. Artefacts pitch; adjectives merely accompany.`,
    `Your fourteen-day start sprint: day 1–3, one priced pilot conversation daily; day 4–7, one prototype demo to a prospective user; day 8–10, network asks by role from Module 9; day 11–14, pitch rehearsal recorded and repaired. Define your bottom line — OpenLearn Session 8's personal measure of success, built on acceptable loss — and one metric per week. Small steps, corrective action, no paralysis.`,
    `The simulation gives you the two capstone judgements: sequencing a pitch so solution lands after problem, and choosing finance that matches cash reality instead of founder mood. Both test synthesis — every earlier module voting at once, artefacts on the table.`,
    `In practice, {title} extends beyond launch into the enterprise lifecycle: funding sources rotate as growth capital needs outrun retained profits; models re-test as disruption moves; networks become boards, partners, and talent pipelines. Session 8's closing truth holds throughout — entrepreneurship correlates closely with learning: about yourself, what you can use, and what you must still learn. The capstone is a rhythm, not a graduation.`,
    `Go deeper on “just start”. Session 8 observes there are many more would-be entrepreneurs than real ones, and self-doubt is often the only tollbooth. Its antidotes are this course sequenced: acceptable loss, part-time starts where needed, corrective action, network involvement, and success defined by you — serial founders, it notes, look impulsive while operating on carefully considered costs and hard-won advice. Start inside the floor, learn in public, adjust weekly. Source concepts adapted from OpenLearn, Entrepreneurship – from ideas to reality, The Open University, Session 8 (with Session 7 financing).`,
    `Context: a founder rehearses a pitch that opens with twenty minutes of product features. Move: problem story first, segment maths second, solution third, money and team after, prototype last and live. Result: investor questions move from “what is it?” to “what do you need?” — narrative order did the persuading.`,
    `A useful {title} practice: assemble artefacts, pitch why–what–who–how much–when, fund from cash reality, define your bottom line, and take the next corrective step this week.`,
    `Assemble your capstone page now: ten artefacts, one-sentence proposition, finance snapshot, pitch order, bottom line, and fourteen-day sprint. Which artefact would a sceptical investor inspect first — and does it survive inspection?`,
  ],
  objectives: [
    "Assemble ten course artefacts into a launch-ready capstone portfolio.",
    "Pitch in narrative order — problem, segment, solution, money, team, proof, prototype.",
    "Choose finance from cash-flow reality and define a personal bottom line for success.",
  ],
  examples: [
    {
      context:
        "A pitch opens with twenty minutes of product features; investors cannot order the story.",
      move: "Problem story, segment maths, solution, money and team, then a live prototype rehearsed on a real calendar.",
      result:
        "Questions shift from “what is it?” to “what do you need?” — order persuaded.",
    },
    {
      context:
        "A founder seeks growth equity while receivables lag 60 days and cash cover is three weeks.",
      move: "Cash-flow forecast first; bridge via faster invoicing and a small facility sized to receivables, equity later.",
      result:
        "Survival financed honestly; equity conversation restarts from strength, not desperation.",
    },
  ],
  simulations: [
    {
      prompt:
        "Your pitch draft opens with product features because the technology is impressive. Investors skim. Best restructure?",
      options: [
        "Vision and problem story first, researched segment second, solution third, then model, team, financials, and a live prototype.",
        "Keep features first — impressiveness compels attention.",
        "Replace the opening with founder biography.",
      ],
      feedback: [
        "Consequence: narrative order lets the audience feel the problem before meeting the cure — Session 8's why–what–who sequence doing persuasion work.",
        "Consequence: impressed-but-unoriented listeners cannot price what they cannot place. Features first manufactures polite exit.",
        "Consequence: biography may earn warmth later; opening with it delays the only question investors fund — whose costly problem, solved how?",
      ],
      followUps: [
        {
          prompt:
            "Mid-pitch, a prototype fails on the projector. Best recovery?",
          options: [
            "Narrate the failure honestly, show the recorded rehearsal, and state the fix date — practised environments fail less, candour repairs the rest.",
            "Apologise profusely and skip to financials.",
          ],
          feedback: [
            "Session 8 warns the streamed demo can score an own goal — rehearsal, correct environment, and an honest fallback convert accident into trust evidence.",
            "Skipping abandons your strongest proof. A narrated failure with a fix date demonstrates the team investors actually fund.",
          ],
        },
        null,
        null,
      ],
    },
    {
      prompt:
        "Growth beckons, receivables lag 60 days, cash cover is three weeks, and equity investors circle. What does Session 7 discipline demand first?",
      options: [
        "Sign the equity term sheet — cash solves fragility.",
        "Forecast cash timing, repair collections, and size any facility to proven receivables before diluting ownership.",
        "Pause all growth indefinitely.",
      ],
      feedback: [
        "Consequence: equity sold from visible fragility prices your desperation. Cash timing repaired first negotiates from strength.",
        "Consequence: managing when income and expenditure arise is the key sustainability skill — facilities then fit real gaps.",
        "Consequence: indefinite pause wastes the demand asset. Sequenced repair keeps selling while the floor is rebuilt.",
      ],
      followUps: [
        null,
        {
          prompt:
            "Collections improve to 30 days; growth still needs capital beyond retained profits. Best next source?",
          options: [
            "Compare debt, equity, reinvested profits, and grants against control, cost, and growth aims — with advice.",
            "Take the first investor who returns calls.",
          ],
          feedback: [
            "Fit-seeking across sources — ownership given, obligations accepted, timing matched — is Session 7's decision discipline.",
            "Availability is not suitability. Control surrendered casually rarely returns at any price.",
          ],
        },
        null,
      ],
    },
  ],
  responseTasks: [
    {
      prompt:
        "Quote your one-sentence pitch opener — vision and problem in a single breath a stranger could repeat.",
      placeholder: "“For … who …, we …”",
    },
    {
      prompt:
        "Write a three-sentence capstone plan: sentence 1 your fourteen-day sprint's first artefact, sentence 2 your finance snapshot in one line, sentence 3 your personal bottom line.",
      placeholder: "Sentence 1… Sentence 2… Sentence 3…",
    },
    {
      prompt:
        "Rewrite this feature-first opener into narrative order: “Our platform leverages AI analytics dashboards.” Start with sufferer and cost instead.",
      placeholder: "Problem-first opener…",
    },
    {
      prompt:
        "List your ten artefacts and mark which are missing. Quote the exact date you will create the first missing one.",
      placeholder: "Missing… Created by…",
    },
    {
      prompt:
        "Write your bottom line: the income, hours, or impact floor that makes the venture a success for you — and the metric you will review monthly.",
      placeholder: "Success for me means… Metric…",
    },
  ],
  deepDive:
    "Deep-dive practice: rehearse the full pitch recorded — why, what, who, how much, when — with prototype in its real environment, then repair the weakest ninety seconds. Attach a one-page finance snapshot: cash-flow forecast, source comparison (equity, debt, reinvested profits, grants), and statement fluency notes. OpenLearn Session 8 closes by defining success personally, on acceptable-loss ground; Session 7 supplies the cash discipline that keeps the definition reachable. Source concepts adapted from OpenLearn, Entrepreneurship – from ideas to reality, The Open University, Sessions 8 and 7.",
  reflectionPrompt:
    "Where could you practise {title} beyond this course — and what artefact, created this month, would prove the mindset is now a weekly rhythm rather than a completed module?",
  keyTakeaway:
    "A useful {title} practice: assemble artefacts, pitch why–what–who–how much–when, fund from cash reality, define your bottom line, and take the next corrective step this week.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall the capstone vocabulary before you flip each card.",
      items: [],
      pairs: [
        {
          term: "Pitch",
          definition:
            "A narrative covering why, what, who, how much, and when — problem before solution, proof before ask.",
        },
        {
          term: "Cash flow management",
          definition:
            "Forecasting when income and expenditure arise so obligations are met in short and long term.",
        },
        {
          term: "Equity financing",
          definition:
            "Ownership contributed by founders or investors; not repaid, dividends hoped for when profitable.",
        },
        {
          term: "Bottom line",
          definition:
            "Your personal definition of success and minimum viable outcome for the venture.",
        },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea about failure causes.",
      items: [],
      blankedSentence:
        "One of the main reasons businesses fail is that they run out of ______.",
      answer: "cash",
      alternates: ["Cash"],
      hint: "Session 7 opens with the starkest statistic in the course — sustainable models still die of timing.",
      explanation:
        "Profitability over time cannot rescue a firm whose obligations arrive before its income does — cash timing is survival.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put a capstone pitch in narrative order.",
      items: [
        "Vision and value proposition in one breath",
        "Problem story with a felt human cost",
        "Opportunity: researched segment and maths",
        "Solution arriving after the problem lands",
        "Business model, proof, team, financials, competition, ask, prototype",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each pitch block: problem and market, or money and proof?",
      items: [],
      buckets: ["Problem and market", "Money and proof"],
      pairs: [
        {
          term: "The problem story and felt cost",
          definition: "Problem and market",
        },
        {
          term: "Breakeven point and stated assumptions",
          definition: "Money and proof",
        },
        {
          term: "Segment size, location, and reachability",
          definition: "Problem and market",
        },
        {
          term: "Planned use of investment funds",
          definition: "Money and proof",
        },
        {
          term: "Current alternative customers switch from",
          definition: "Problem and market",
        },
        {
          term: "Early orders and pilot deposits",
          definition: "Money and proof",
        },
      ],
      explanation:
        "Audiences fund felt problems in reachable segments — then demand proof the money logic survives contact.",
    },
    match: {
      kind: "match",
      prompt: "Match each finance source with its profile.",
      items: [],
      pairs: [
        {
          term: "Equity financing",
          definition: "Ownership shared; no repayment, dividends hoped for",
        },
        {
          term: "Debt financing",
          definition: "Loan repaid with interest; lender first in queue",
        },
        {
          term: "Reinvested profits",
          definition: "Own cash returns only after profits materialise",
        },
        {
          term: "Grants",
          definition: "Non-repayable, competitive, usually project-bound",
        },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement: "Pitch content follows why, what, who, how much, and when.",
      items: [],
      sentences: [
        "There are many things you may want to cover in your pitch: the why, what, who, how much and when.",
        "Open every pitch with twenty minutes of features.",
        "Financial assumptions should never be discussed.",
        "Prototypes persuade less than adjectives.",
      ],
      answer:
        "There are many things you may want to cover in your pitch: the why, what, who, how much and when.",
      explanation:
        "Session 8's framing sentence orders the narrative — motive, offer, audience, money, and timing before detail.",
    },
    spotError: {
      kind: "spotError",
      prompt:
        "One pitch habit loses investors. Tap the sentence describing the error.",
      items: [],
      sentences: [
        "Tell the problem story before presenting the solution.",
        "State financial assumptions behind breakeven plainly.",
        "Open with twenty minutes of product features.",
        "Rehearse the prototype in its real environment.",
      ],
      answer: "Open with twenty minutes of product features.",
      explanation:
        "Features before problem manufacture polite exits; narrative order lets the cure land on a felt cost.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt:
        "Compare feature-first with narrative-first pitching, then judge the takeaway.",
      items: [],
      compareLeftTitle: "Feature-first",
      compareRightTitle: "Narrative-first",
      compareLeft: [
        "Impressed, unoriented audience",
        "Questions: “what is it, exactly?”",
        "Prototype as afterthought, unrehearsed",
      ],
      compareRight: [
        "Problem felt before solution arrives",
        "Questions: “what do you need?”",
        "Prototype live, in its real setting",
      ],
      statement:
        "Narrative-first pitching converts curiosity into fundable questions faster than feature lists.",
      statementTrue: true,
      explanation:
        "Order is persuasion architecture: cost, segment, cure, money, proof — each block makes the next believable.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about starting.",
      items: [],
      statement:
        "Real entrepreneurs wait until the plan feels complete before taking any corrective step.",
      statementTrue: false,
      explanation:
        "Session 8's “just start” is bounded action inside acceptable loss — small steps, corrective learning, no paralysis.",
    },
    cloze: {
      kind: "cloze",
      prompt:
        "Complete the key idea: choose the phrase that belongs in the blank.",
      items: [],
      blankedSentence:
        "A pitch that works covers why, what, who, how much, and ______.",
      options: ["when", "wherefore", "whoever", "whatever"],
      answer: "when",
      explanation:
        "Timing — milestones, investment use, exit horizon — completes the five-question narrative investors price.",
    },
  },
  quiz: [
    {
      prompt: "What is the correct narrative order for a Session 8 pitch?",
      options: [
        "Features, biography, logo",
        "Vision/problem, segment, solution, model and proof, team, financials, competition, ask, prototype",
        "Financial statements first, story last",
        "Exit strategy, then problem",
      ],
      correctOption: 1,
      explanation:
        "Why–what–who–how much–when: felt problem and researched segment make the arriving solution fundable.",
      optionExplanations: [
        "Not quite — impressiveness without orientation manufactures polite exits.",
        "Correct — the full narrative sequence from problem to live proof.",
        "Not quite — statements without story cannot be interpreted or believed.",
        "Not quite — exit pricing needs a venture worth exiting first.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt:
        "Why does Session 7 put cash-flow management at the centre of financing?",
      options: [
        "Because profit photographs better than cash",
        "Because businesses fail when obligations arrive before income, whatever the model",
        "Because banks legally require weekly forecasts",
        "Because equity replaces cash discipline",
      ],
      correctOption: 1,
      explanation:
        "Timing is survival: forecast when money arises and falls due, in short and long term, before funding growth.",
      optionExplanations: [
        "Not quite — optics do not pay wages on Friday.",
        "Correct — running out of cash is a main failure cause despite sound models.",
        "Not quite — discipline is commercial logic, not merely lender theatre.",
        "Not quite — equity timing and conditions make cash forecasting more necessary.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "Which finance source is never repaid yet shares ownership?",
      options: ["Debt", "Grants", "Equity financing", "Supplier credit"],
      correctOption: 2,
      explanation:
        "Equity contributors own upfront and hope for dividends; debt is repaid with interest, grants are the other non-repayable route.",
      optionExplanations: [
        "Not quite — loans return principal plus interest, lender first in line.",
        "Not quite — grants are non-repayable without ownership loss, the distinguishing exception.",
        "Correct — ownership contributed, repayment only on liquidation circumstances.",
        "Not quite — trade credit is short-term debt by another name.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt:
        "Your prototype fails live on the projector. Session 8's prepared recovery is:",
      options: [
        "Skip to financials silently",
        "Rehearse in the correct environment beforehand; narrate honestly with a recorded fallback and fix date",
        "Blame the venue thoroughly",
        "Describe the prototype verbally instead",
      ],
      correctOption: 1,
      explanation:
        "Demonstration risk is managed before the room: environment, practice, enthusiastic-testing proof, and candour if it fails.",
      optionExplanations: [
        "Not quite — skipping abandons your strongest proof at its test moment.",
        "Correct — preparation plus honest fallback converts accident into trust evidence.",
        "Not quite — venue blame spends credibility investors came to assess.",
        "Not quite — words were the substitute the demonstration exists to replace.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt:
        "What does OpenLearn Session 8 mean by setting your own bottom line?",
      options: [
        "The lowest price competitors tolerate",
        "Your personal definition of success, grounded in acceptable loss, measured monthly",
        "The final line of the pitch script",
        "A guaranteed profit target",
      ],
      correctOption: 1,
      explanation:
        "Success is relative and self-defined — income, hours, or impact floors reviewed against acceptable-loss arithmetic.",
      optionExplanations: [
        "Not quite — rival tolerance is market data, not personal success definition.",
        "Correct — the founder's sustainable minimum, deliberately chosen.",
        "Not quite — scripts end; bottom lines govern operating decisions.",
        "Not quite — no targets guarantee outcomes; bottom lines define acceptable ones.",
      ],
      sourceLessonIndex: 4,
    },
  ],
};

export const ENTREPRENEURIAL_MINDSET_ENHANCEMENTS: readonly ModuleEnhancement[] =
  [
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
          cloze.explanation ??
          `${cloze.answer} completes the sentence correctly.`,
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

/**
 * Apply the enhanced Entrepreneurial Mindset editions to already-built
 * modules, preserving module order, lesson ids/titles, section headings, and
 * generated illustration/visual fields. Only prose, objectives, examples,
 * simulations, response tasks, embedded exercises, and module quizzes are
 * replaced. Quiz questions are remapped to the generated lesson ids/titles.
 */
export function enhanceEntrepreneurialMindsetModules(
  modules: CourseModule[]
): CourseModule[] {
  return modules.map((module, moduleIndex) => {
    const enhancement = ENTREPRENEURIAL_MINDSET_ENHANCEMENTS[moduleIndex];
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
            id: `${ENTREPRENEURIAL_MINDSET_SLUG}-${module.id}-q${questionIndex + 1}`,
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
