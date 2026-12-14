/**
 * Effective Communication Essentials — enhanced edition.
 *
 * Preserves the catalog's module order, lesson titles, and the 11 generated
 * section headings/order for every lesson. Only the prose, worked examples,
 * simulations, response tasks, embedded exercises, and module quizzes are
 * replaced, with concepts mined from OpenLearn's
 * "Effective communication in the workplace" (The Open University,
 * CC BY-NC-SA) and rewritten as active, learner-centred copy.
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

export const EFFECTIVE_COMMUNICATION_SLUG =
  "effective-communication-essentials";

export const OPENLEARN_ATTRIBUTION =
  "Concepts adapted from OpenLearn, Effective communication in the workplace, The Open University (CC BY-NC-SA 4.0).";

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
/* Module 1 — Communication foundations (OpenLearn Week 1)             */
/* ------------------------------------------------------------------ */

const MODULE_1: ModuleEnhancement = {
  headings: ["You communicate all day — start noticing", "The loop: source, channel, receiver, feedback", "Spot the loop in your next conversation", "A message that landed — and one that didn't", "Practise through a small experiment", "Use the simulation and transfer", "Communication at work: where it breaks first", "Deep Dive", "Worked Example", "Key Takeaway", "Reflection Prompt"],
  lessonTitles: ["You communicated today — notice how", "The communication loop, link by link", "Barriers that distort your message", "The seven Cs: your quality checklist", "Case study: the update nobody read", "Your communication baseline: a self-audit", "Field note: close one loop today"],

  sections: [
    `You already communicated today — in a greeting, a text, an email, a nod in a meeting. This lesson, **{title}**, asks you to slow that down and look at the machinery underneath. OpenLearn's course opens with a simple observation: many workplace problems begin as communication problems, and most of us rarely stop to think about how we delivered our message. By the end of this module you will be able to name the parts of the communication process, spot the barriers that distort a message, and judge your own messages against the seven Cs.`,
    `Think of communication as a loop, not a one-way broadcast. A **source** encodes a message and sends it through a **channel**; a **receiver** decodes it and sends **feedback** back. That feedback is what tells the source the message landed as intended. Barriers can enter at every step: unclear encoding, the wrong channel, jargon during decoding, or missing feedback. Your job as a communicator is to check each link deliberately instead of assuming the loop closed itself.`,
    `Here is a small, real move you can make today. Before you send your next message, write one sentence at the top of your draft: *“This message succeeds if the reader can now ___.”* Then check: Is that outcome clear to anyone else? Would a call, a visit, or a document carry it better than a chat message? Are you inviting a reply that confirms understanding, or just firing and forgetting? Choosing the channel on purpose — face-to-face, phone, email, or message — is one of the cheapest upgrades in this whole course.`,
    `Wanjiku, a team coordinator, emailed a rota change on Friday afternoon. By Monday, three people had worked the wrong shift. Her encoding was clear to her, but she chose a crowded inbox thread on a weekend, assumed everyone would decode it the same way, and never asked for confirmation. When she re-sent the rota with a one-line reply request — “Please reply with your shift to confirm” — every error surfaced within the hour. The lesson: feedback is not politeness; it is error correction.`,
    `Your experiment this week: pick one message you send, in any setting, and run the loop on purpose. (1) Name the outcome in one sentence. (2) Choose the channel that fits the emotional weight. (3) Ask for feedback in a form you can actually check — a reply, a read-back, a nod with a paraphrase. Afterwards, note where the loop nearly broke. That note becomes the evidence for your personal development plan, which OpenLearn introduces in Week 1 and revisits every week.`,
    `The simulation below puts you inside a live loop that is quietly failing. Notice which link is broken before you choose: Is the problem encoding, channel, decoding, or missing feedback? Your choice will show you the consequence, then ask for the follow-up move a good source makes next. There is no trick answer — you are practising the judgement you will use at work and at home.`,
    `In practice, {title} shows up whenever a message is *sent* but not *received*. A manager announces a deadline in passing and assumes agreement; a parent leaves a note on the fridge and assumes it was read. The fix is rarely “try harder” — it is to make the invisible visible: state the outcome, pick the channel deliberately, and request feedback you can verify. Do this once a day and your messages stop depending on luck.`,
    `Go deeper on the process model. OpenLearn's Week 1 “Box 1: From source to receiver” stresses two points learners miss. First, one recipient may decode differently from another, so group messages need extra clarity, not less. Second, encoding is where the sender controls quality: appropriate language, awareness of what the receiver already knows, and respect for their viewpoint. Source concepts adapted from OpenLearn, Effective communication in the workplace (The Open University), Week 1.`,
    `Context: a clinic nurse tells a patient, “Take this twice daily,” and the patient nods. Move: she notices the nod is weak feedback, so she asks the patient to say back when he will take each dose. Result: his answer reveals he planned both doses at breakfast; she corrects the timing before he leaves. Same message, same channel — the only change is verified decoding.`,
    `A useful {title} practice: never treat “sent” as “communicated”. Name the outcome, choose the channel, and close the loop with feedback you can check.`,
    `Where in your week did a message get sent but not received? Which link failed — encoding, channel, decoding, or feedback — and what will you do differently on that exact link next time?`,
  ],
  objectives: [
    "Describe the communication process — source, encoding, channel, decoding, receiver, feedback — in your own words and give a workplace example of each.",
    "Identify common barriers to good communication and choose a channel that fits your audience and message.",
    "Judge a message against the seven Cs: clear, correct, complete, concrete, concise, coherent, and courteous.",
  ],
  examples: [
    {
      context:
        "A coordinator emails a shift rota on Friday; by Monday three staff worked the wrong hours.",
      move: "She re-sends it asking each person to reply with their confirmed shift — closing the feedback loop.",
      result:
        "Every misunderstanding surfaces within the hour, before it becomes a payroll problem.",
    },
    {
      context:
        "A father texts his daughter “money sent” but she is expecting school fees, not pocket money.",
      move: "He adds the amount, the purpose, and asks her to confirm receipt and what it covers.",
      result: "One clarifying text prevents a week of crossed assumptions.",
    },
  ],
  simulations: [
    {
      prompt:
        "You are the source. Your message about a changed deadline was sent by group chat, but replies suggest people still hold the old date. The loop is broken — what do you do first?",
      options: [
        "Send a short clarification on a clearer channel and ask each person to confirm the new date back to you.",
        "Repeat the same group-chat message louder, with more exclamation marks.",
        "Assume the people who got it wrong were not paying attention and move on.",
      ],
      feedback: [
        "Consequence: you repair decoding instead of blaming receivers, and written confirmation gives you proof everyone has the new date.",
        "Consequence: volume is not clarity. The same channel with the same encoding produces the same misreading, only louder.",
        "Consequence: the deadline problem survives, and now resentment joins it. Unverified assumptions are the barrier, not your colleagues.",
      ],
      followUps: [
        null,
        {
          prompt: "It is still not landing. What is your follow-up move?",
          options: [
            "Switch to a brief call with one person, ask them to say the date back, and note the gap to fix for the group.",
            "Send a third identical chat message.",
          ],
          feedback: [
            "Good recovery: a spoken check exposes exactly where decoding failed, so your next group message can be fixed once, properly.",
            "Repeating the failed approach rarely helps. Change the channel or the encoding.",
          ],
        },
        null,
      ],
    },
    {
      prompt:
        "A new colleague reads your instructions literally and keeps producing the wrong output. Which first move protects the loop?",
      options: [
        "Assume they are careless and escalate to their supervisor.",
        "Ask them to talk you through how they understood the instruction, then fix the encoding where it differed.",
        "Write even longer instructions in the same style.",
      ],
      feedback: [
        "Consequence: escalation punishes a decoding gap that your encoding created. Trust drops and the error pattern stays hidden.",
        "Consequence: you discover the exact phrase they decoded differently — evidence you can act on without blame.",
        "Consequence: longer is not clearer. If the channel and encoding are the problem, more of both deepens the confusion.",
      ],
      followUps: [
        null,
        {
          prompt:
            "They explain they understood “soon” as “by month-end”. What now?",
          options: [
            "Agree a concrete time-format for deadlines (“by Friday 17:00”) and confirm it back.",
            "Tell them to “use common sense” next time.",
          ],
          feedback: [
            "Exactly: you have replaced a vague word with a shared convention. That is encoding repaired at system level.",
            "Common sense differs by person — which is why conventions exist. Name the format instead.",
          ],
        },
        null,
      ],
    },
  ],
  responseTasks: [
    {
      prompt:
        "Recall a recent message that was sent but not received as intended. Which link failed — encoding, channel, decoding, or feedback? What evidence tells you?",
      placeholder: "Describe the moment and the broken link…",
    },
    {
      prompt:
        "Write the three-sentence plan you will use before your next important message: sentence 1 names the outcome, sentence 2 chooses the channel, sentence 3 requests the feedback.",
      placeholder: "Sentence 1… Sentence 2… Sentence 3…",
    },
    {
      prompt:
        "Rewrite this vague message into a complete one: “Soon we will look at the rota.” Include who, what changes, by when, and how to confirm.",
      placeholder: "Write your complete replacement message…",
    },
    {
      prompt:
        "Quote the exact feedback (or its absence) that told you whether your last message landed. What would stronger feedback have looked like?",
      placeholder: "Quote the reply, or describe the silence…",
    },
    {
      prompt:
        "Set one personal development goal for your communication this month, in the style of OpenLearn's weekly plans: specific behaviour, where, and how you will know it worked.",
      placeholder: "My goal is… I will know it is working when…",
    },
  ],
  deepDive:
    "Deep-dive practice: map one live conversation onto the process model. Label the source, the encoding choices you made, the channel, how the receiver decoded it, and the feedback you actually received. Then choose the weakest link and redesign only that link. OpenLearn's Week 1 model (source → encoding → channel → decoding → receiver → feedback) is the map; your repair is the experiment. Source concepts adapted from OpenLearn, Effective communication in the workplace, The Open University, Week 1.",
  reflectionPrompt:
    "This week, where could you practise {title} — at work, in study, or at home — and what specific evidence would tell you the practice is working?",
  keyTakeaway:
    "A useful {title} practice: never treat “sent” as “communicated” — name the outcome, choose the channel deliberately, and close the loop with feedback you can check.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt:
        "Recall the six parts of the communication process before you flip each card.",
      items: [],
      pairs: [
        {
          term: "Source",
          definition:
            "The sender who creates and sends the message — that is you when you speak or write.",
        },
        {
          term: "Encoding",
          definition:
            "Constructing the message: choosing words and language the receiver can decode correctly.",
        },
        {
          term: "Channel",
          definition:
            "The form the message takes — email, call, text, face-to-face — chosen to fit audience and purpose.",
        },
        {
          term: "Feedback",
          definition:
            "The receiver's response that tells the source whether the message was understood as intended.",
        },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt:
        "Complete the key idea: feedback is what closes the communication loop.",
      items: [],
      blankedSentence:
        "______ is critical because it helps the sender judge whether the message was received as intended.",
      answer: "Feedback",
      hint: "It comes from the receiver, back to the source — the return arrow in the process diagram.",
      explanation:
        "Without feedback, the source is guessing. A reply, a paraphrase, or a confirming action is evidence, not politeness.",
    },
    sequence: {
      kind: "sequence",
      prompt:
        "Put the communication process in order, from source to feedback.",
      items: [
        "Source encodes the message",
        "Message travels through a channel",
        "Receiver decodes the message",
        "Receiver sends feedback",
        "Source compares feedback with intent and adjusts",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt:
        "Sort each item: is it a barrier that distorts a message, or an enabler that helps it land?",
      items: [],
      buckets: ["Barrier", "Enabler"],
      pairs: [
        {
          term: "Excessive jargon the receiver cannot decode",
          definition: "Barrier",
        },
        {
          term: "Asking the receiver to paraphrase back",
          definition: "Enabler",
        },
        {
          term: "Assuming everyone interpreted the group email identically",
          definition: "Barrier",
        },
        {
          term: "Choosing a call for an emotional topic",
          definition: "Enabler",
        },
        {
          term: "No confirmation after a deadline change",
          definition: "Barrier",
        },
        {
          term: "Writing the outcome at the top of the message",
          definition: "Enabler",
        },
      ],
      explanation:
        "Barriers hide between encoding and decoding; enablers make each link observable and correctable.",
    },
    match: {
      kind: "match",
      prompt: "Match each term with its meaning in the communication process.",
      items: [],
      pairs: [
        {
          term: "Encoding",
          definition:
            "Building the message in language the receiver can decode",
        },
        {
          term: "Channel",
          definition: "Email, call, text, or face-to-face — the delivery form",
        },
        {
          term: "Decoding",
          definition: "How the receiver interprets what they heard or read",
        },
        {
          term: "Feedback",
          definition:
            "The response that confirms whether understanding happened",
        },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement:
        "Feedback lets the sender judge whether the message was understood as intended.",
      items: [],
      sentences: [
        "Communication happens every day, in writing, verbally, and non-verbally.",
        "The receiver must provide feedback to allow the sender to know that the message has been understood.",
        "A message can be sent long before it is received correctly.",
        "Different recipients may interpret the same message differently.",
      ],
      answer:
        "The receiver must provide feedback to allow the sender to know that the message has been understood.",
      explanation:
        "The supporting sentence names both the feedback and its judging function — matching the claim word for word in meaning.",
    },
    spotError: {
      kind: "spotError",
      prompt:
        "One sentence misuses a process term. Tap the sentence containing the error.",
      items: [],
      sentences: [
        "Encoding is how the sender constructs the message.",
        "The channel is the form of communication, such as email or a face-to-face conversation.",
        "Decoding is the process the sender uses to reply to feedback.",
        "Feedback helps the sender judge whether the message was understood.",
      ],
      answer: "Decoding is the process the sender uses to reply to feedback.",
      hint: "Decoding belongs to the receiver, not the sender — and it is about interpreting, not replying.",
      explanation:
        "Decoding is what the receiver does when they hear or read the message. Replying is feedback.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt: "Compare sending with communicating, then judge the takeaway.",
      items: [],
      compareLeftTitle: "Simply sending",
      compareRightTitle: "Communicating",
      compareLeft: [
        "Message leaves the source",
        "No evidence of understanding",
        "Same channel reused even when it fails",
      ],
      compareRight: [
        "Outcome named before sending",
        "Feedback checked and compared with intent",
        "Channel and encoding adjusted to the receiver",
      ],
      statement:
        "A message is communicated only when feedback confirms it was understood as intended.",
      statementTrue: true,
      explanation:
        "Sending ends at the channel; communicating ends when feedback verifies decoding.",
    },
    judge: {
      kind: "judge",
      prompt:
        "True or false? Judge this statement about the communication process.",
      items: [],
      statement:
        "If everyone in a group receives the same email, they will all interpret it in the same way.",
      statementTrue: false,
      explanation:
        "OpenLearn warns that one recipient may interpret a message differently from another — group messages need extra clarity and feedback, not assumptions.",
    },
    cloze: {
      kind: "cloze",
      prompt:
        "Complete the key idea: choose the term that belongs in the blank.",
      items: [],
      blankedSentence:
        "Effective ______ will demonstrate clarity and use appropriate language, reducing the risk of confusion.",
      options: ["encoding", "feedback", "decoding", "channel"],
      answer: "encoding",
      explanation:
        "Encoding is the sender's construction of the message — their main lever for clarity.",
    },
  },
  quiz: [
    {
      prompt:
        "In the communication process, what is the receiver's feedback for?",
      options: [
        "To let the sender judge whether the message was understood as intended",
        "To prove the receiver read every word",
        "To close the conversation politely",
        "To replace the original channel",
      ],
      correctOption: 0,
      explanation:
        "Feedback is the return arrow: it tells the source whether decoding matched intent, so errors can be corrected.",
      optionExplanations: [
        "Correct — feedback is evidence of understanding, not a courtesy.",
        "Not quite — a read receipt shows delivery, not understanding.",
        "Not quite — politeness may ride along, but the function is verification.",
        "Not quite — feedback travels back through a channel; it does not replace it.",
      ],
      sourceLessonIndex: 0,
    },
    {
      prompt: "Which choice is an example of encoding?",
      options: [
        "Selecting email instead of a call",
        "Rewriting a message in plain language the receiver already understands",
        "Nodding while listening",
        "Asking “Did that make sense?”",
      ],
      correctOption: 1,
      explanation:
        "Encoding is constructing the message — word choice and clarity are the sender's responsibility.",
      optionExplanations: [
        "Not quite — choosing email or a call is the channel decision.",
        "Correct — encoding is building the message so it can be decoded correctly.",
        "Not quite — nodding is feedback (non-verbal).",
        "Not quite — asking is how you invite feedback; the asking is not the encoding itself.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt:
        "A manager announces a deadline change in a crowded group chat. Two people still work to the old date. What failed first?",
      options: [
        "The receivers' intelligence",
        "Decoding, amplified by a weak channel and absent feedback",
        "The alphabet used in the message",
        "Nothing — sending guarantees understanding",
      ],
      correctOption: 1,
      explanation:
        "The loop broke at decoding: a noisy channel plus no confirmation meant different receivers decoded differently.",
      optionExplanations: [
        "Not quite — blaming receivers ignores the sender's encoding and channel choices.",
        "Correct — repair decoding with a clearer channel and requested confirmation.",
        "Not quite — the barrier is process design, not spelling.",
        "Not quite — OpenLearn states a message can be sent long before it is received correctly.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt: "Which set belongs to the seven Cs of effective communication?",
      options: [
        "Clear, concise, concrete, correct, coherent, courteous, complete",
        "Creative, casual, complex, clever, crowded, careful, calm",
        "Clear, complete, concrete, concise, coherent, courteous, creative",
        "Confident, loud, fast, formal, frequent, forceful, final",
      ],
      correctOption: 0,
      explanation:
        "The seven Cs are the checklist: clear, correct, complete, concrete, concise, coherent, courteous.",
      optionExplanations: [
        "Correct — those are the seven Cs, checked before sending.",
        "Not quite — pleasant alliteration, but not the framework.",
        "Not quite — “creative” is not one of the seven; “correct” (accuracy, checked before sending) is missing.",
        "Not quite — volume and speed are not communication quality criteria.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "Why does OpenLearn recommend choosing the channel deliberately?",
      options: [
        "Because written messages are always better than spoken ones",
        "Because the best channel depends on the audience, the message weight, and the feedback you need",
        "Because channels never affect interpretation",
        "Because face-to-face is legally required for deadlines",
      ],
      correctOption: 1,
      explanation:
        "Channel choice is a design decision: emotional weight, record-keeping, and verifiable feedback all point to different channels.",
      optionExplanations: [
        "Not quite — writing suits records and reflection; it is poor for fast emotional repair.",
        "Correct — sometimes written is best, sometimes a conversation is; understanding your audience decides.",
        "Not quite — the same words decode differently in a rushed chat than in a calm call.",
        "Not quite — no such rule; the recommendation is about effectiveness, not law.",
      ],
      sourceLessonIndex: 2,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 2 — Message architecture (OpenLearn Weeks 1 & 5)             */
/* ------------------------------------------------------------------ */

const MODULE_2: ModuleEnhancement = {
  headings: ["Every message needs an architecture", "Purpose, audience, structure, evidence", "Plan your next message in four moves", "Same facts, better-built message", "Practise through a small experiment", "Use the simulation and transfer", "Briefs and updates that get acted on", "Deep Dive", "Worked Example", "Key Takeaway", "Reflection Prompt"],
  lessonTitles: ["Why good facts still fail as messages", "Purpose first: the decision your message must cause", "Know your reader: audience before structure", "Structure that carries: headings, order, evidence", "Case study: competing priorities, one clear brief", "Plan your next message before you draft it", "Field note: rebuild one drifting message"],

  sections: [
    `Good messages are built, not typed. This module, **{title}**, treats every message as a small piece of architecture: purpose at the foundation, audience in view throughout, and structure carrying the load. OpenLearn's guidance is blunt — if you are not sure what your message is for, the person receiving it will not be sure either. By the end you will build messages backwards from the outcome you need, instead of forwards from everything you happen to know.`,
    `Encoding is where architecture happens. You choose how many ideas per sentence (one is ideal), which channel fits the weight of the topic, and what the receiver already knows so you spend words only where they add understanding. Avoid “reading between the lines” designs: if the reader must guess your priority, your structure has failed. A clear subject line, a one-sentence purpose at the top, and a single requested action already do most of the structural work.`,
    `Try this the next time you write. Draft your message in full, then interrogate it like an editor: delete every sentence that does not serve the one-sentence purpose; split any sentence carrying two ideas; replace vague words (“soon”, “somehow”, “as discussed”) with concrete ones (a date, a name, a number). OpenLearn's Week 5 email rules make the point practical — a clear subject line and a phone call instead of a marathon email are architecture decisions, not style preferences.`,
    `Brian's update to his director ran to nine paragraphs and buried the decision he needed in paragraph seven. Rebuilt backwards — decision requested first, two supporting facts, one clear ask with a date — the same content fit in five lines and was approved the same day. Nothing about Brian's knowledge changed; only the architecture did. Purpose first, evidence second, request last: that order is the module in one line.`,
    `Your experiment: take one real message you must send this week and rebuild it twice. Version A is your natural draft. Version B obeys three rules — purpose in the first line, one idea per sentence, every vague word replaced with a concrete one. Keep both. When the reply arrives, note which version earned the response you actually wanted. That comparison is stronger evidence than any tip list.`,
    `In the simulation you will choose how to structure a message under pressure — a rushed update, a sensitive request, a message to mixed audiences. Notice the trade-off in each option: completeness against brevity, formality against warmth. Architecture is choosing those trade-offs on purpose, before the reader has to absorb them by accident.`,
    `In daily practice, {title} looks like this: a WhatsApp message that opens with the decision needed, a school notice that states who must act and by when, a handover note a tired colleague can use at midnight. None of these is “well written” in a literary sense. All of them share architecture: purpose first, one idea per sentence, concrete details, explicit next step.`,
    `Go deeper on the seven Cs as an architecture checklist. Clear: one purpose. Concise: no repetition or filler. Concrete: facts a reader can picture. Correct: checked, error-free, professional. Coherent: points connected to the key topic with consistent tone. Courteous: friendly, honest, empathetic to the reader's position. Complete: everything the reader needs to act. Run the checklist before sending; it takes ninety seconds. Source concepts adapted from OpenLearn, Effective communication in the workplace, The Open University, Weeks 1 and 5.`,
    `Context: a bursar emails parents a long fee update with the payment date in paragraph four. Move: she rebuilds it — subject “Fees due Friday 12 May”, first line the amount and date, second line how to pay, third line who to contact with questions. Result: payment queries drop by half because the architecture answers before the anxiety starts.`,
    `A useful {title} practice: build backwards from the outcome — purpose first, one idea per sentence, concrete details, one explicit ask.`,
    `Take a message you have already sent. If you rebuilt it backwards from the outcome, what would move, shrink, or disappear — and what concrete words would replace the vague ones?`,
  ],
  objectives: [
    "Build a message backwards from its intended outcome, with the purpose stated in the first line.",
    "Limit each sentence to one main idea and replace vague words with concrete, checkable details.",
    "Choose a channel and structure that fit the audience, then verify tone and completeness before sending.",
  ],
  examples: [
    {
      context:
        "A nine-paragraph update buries the decision request in paragraph seven, and the director misses it.",
      move: "Rebuilt backwards: decision first, two supporting facts, one dated ask — five lines total.",
      result:
        "Approved the same day, with nothing important lost in the rebuild.",
    },
    {
      context:
        "Parents keep calling the bursar because the fee date is buried in paragraph four of a long email.",
      move: "Subject carries the date, first line carries amount and day, then payment method, then contact.",
      result:
        "Payment queries halve; the architecture answers before the anxiety starts.",
    },
  ],
  simulations: [
    {
      prompt:
        "You must tell your manager a project will miss its deadline. You have ten minutes before she reads updates. What structure do you choose?",
      options: [
        "Open with the new realistic date, then two facts that caused the slip, then what you need from her.",
        "Tell the whole story chronologically and mention the new date near the end, hoping context softens it.",
        "Send nothing today; she may not notice until Monday.",
      ],
      feedback: [
        "Consequence: she gets the decision-relevant fact first and can act — approve, reassign, or escalate — instead of doing archaeology.",
        "Consequence: chronological storytelling feels honest but buries the ask. She may skim and miss the date entirely.",
        "Consequence: silence becomes the message, and it reads as concealment when Monday arrives.",
      ],
      followUps: [
        {
          prompt: "She replies: “What do you propose?” What is your next move?",
          options: [
            "Give one concrete proposal with a date and the help you need to hit it.",
            "Repeat the reasons for the slip in more detail.",
          ],
          feedback: [
            "Good — you answered the question she actually asked, with architecture: proposal, date, resource.",
            "More reasons without a proposal leaves the decision with her and the problem with you.",
          ],
        },
        null,
        null,
      ],
    },
    {
      prompt:
        "Your audience mixes your supervisor, a client, and new interns. One message must serve all three. What do you do first?",
      options: [
        "Write three versions for three audiences and send the right one to each.",
        "Write one dense message containing everything, for everyone.",
        "Write only for the supervisor and let the others catch up informally.",
      ],
      feedback: [
        "Consequence: each reader gets an architecture built for their decoding — the same facts, three usable structures.",
        "Consequence: one dense message is usually decoded fully by nobody; interns drown, the client disengages.",
        "Consequence: informal catch-up is where versions diverge and errors breed.",
      ],
      followUps: [
        null,
        {
          prompt:
            "Time is short and you can only send one message today. What is the least-bad architecture?",
          options: [
            "Purpose and action first for the decision-maker, then a clearly labelled detail section others can dip into.",
            "Repeat the full dense version and hope.",
          ],
          feedback: [
            "Layered structure rescues the single message: action up front, depth below a visible heading.",
            "Hope is not an architecture. Layer it.",
          ],
        },
        null,
      ],
    },
  ],
  responseTasks: [
    {
      prompt:
        "Find a message you sent recently that earned a confused reply. Which architectural rule did it break — purpose, one idea per sentence, or concrete words?",
      placeholder: "Name the rule and quote the offending sentence…",
    },
    {
      prompt:
        "Draft a three-sentence plan for your next important message: sentence 1 states the purpose and outcome, sentence 2 chooses the channel and why, sentence 3 names the feedback you will request.",
      placeholder: "Sentence 1… Sentence 2… Sentence 3…",
    },
    {
      prompt:
        "Rewrite this sentence-combining exercise: combine “The meeting moved. It is now Tuesday. Bring the budget file. Tell Faith.” into one clear, concrete instruction of at most two sentences.",
      placeholder: "Write your combined version…",
    },
    {
      prompt:
        "Quote the exact sentence in a draft of yours that carries two ideas. Split it into two sentences and paste both versions.",
      placeholder: "Before: … After: … …",
    },
    {
      prompt:
        "Run the seven Cs checklist on your next draft before sending. Which C is hardest for you to satisfy consistently, and what habit will you add?",
      placeholder: "My hardest C is… my new habit is…",
    },
  ],
  deepDive:
    "Deep-dive practice: take your longest recent message and perform three deletions — every sentence that does not serve the first-line purpose, every repeated idea, and every filler phrase (“kind of”, “basically”, “just wanted to say”). Measure the word count before and after; most learners cut a quarter without losing meaning. Then add back only what a reader needs to act: date, amount, owner, next step. Source concepts adapted from OpenLearn, Effective communication in the workplace, The Open University, Weeks 1 and 5.",
  reflectionPrompt:
    "Where could you practise {title} this week, and what evidence — a faster reply, fewer questions, a decision made — would tell you the rebuild worked?",
  keyTakeaway:
    "A useful {title} practice: build backwards from the outcome — purpose first, one idea per sentence, concrete details, one explicit ask.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt:
        "Recall the seven Cs before you flip each card — say the C and what it demands.",
      items: [],
      pairs: [
        {
          term: "Clear",
          definition:
            "One purpose, stated so the reader never has to guess it — one main idea per sentence.",
        },
        {
          term: "Concise",
          definition:
            "Brief and without repetition; filler words and phrases deleted.",
        },
        {
          term: "Concrete",
          definition:
            "Specific facts and figures the reader can picture — not vague impressions.",
        },
        {
          term: "Courteous",
          definition:
            "Friendly, open, honest tone that keeps the reader's viewpoint in mind.",
        },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea about sentence architecture.",
      items: [],
      blankedSentence:
        "To keep a message clear, minimise the number of ideas in each sentence — ______ is ideal.",
      answer: "one",
      alternates: ["1"],
      hint: "The OpenLearn advice is numeric and strict: a single idea per sentence avoids forcing the reader to read between the lines.",
      explanation:
        "One idea per sentence is the smallest structural unit of clarity — combining ideas belongs to paragraphs, not sentences.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put building a message backwards from the outcome in order.",
      items: [
        "State the intended outcome in one sentence",
        "Choose the channel that fits the audience and weight",
        "Draft with one idea per sentence",
        "Replace vague words with concrete details",
        "Run the seven Cs checklist, then send and request feedback",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt:
        "Sort each habit: does it strengthen message architecture, or weaken it?",
      items: [],
      buckets: ["Strengthens architecture", "Weakens architecture"],
      pairs: [
        {
          term: "Purpose stated in the first line",
          definition: "Strengthens architecture",
        },
        {
          term: "Three ideas packed into one long sentence",
          definition: "Weakens architecture",
        },
        {
          term: "“By Friday 17:00” instead of “soon”",
          definition: "Strengthens architecture",
        },
        {
          term: "Repeating the same point in different words",
          definition: "Weakens architecture",
        },
        {
          term: "Subject line that names the decision needed",
          definition: "Strengthens architecture",
        },
        {
          term: "Hoping the reader reads between the lines",
          definition: "Weakens architecture",
        },
      ],
      explanation:
        "Architecture habits make priority visible; anti-habits push the work of understanding onto the reader.",
    },
    match: {
      kind: "match",
      prompt: "Match each C with what it demands of your draft.",
      items: [],
      pairs: [
        {
          term: "Correct",
          definition:
            "Checked and error-free, so the message looks professional",
        },
        {
          term: "Complete",
          definition: "Everything the reader needs to act, nothing missing",
        },
        {
          term: "Coherent",
          definition:
            "Points connected logically to the key topic, consistent tone",
        },
        {
          term: "Concrete",
          definition:
            "Stand-out facts with a laser-sharp focus on the key message",
        },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement:
        "If the sender is unsure of the purpose, the receiver will be unsure too.",
      items: [],
      sentences: [
        "Subject lines matter more than you might think.",
        "If you're not sure what's the purpose of your message, the person you're communicating with won't be either.",
        "Keep it brief and avoid repetition.",
        "Detail is important, but not too much.",
      ],
      answer:
        "If you're not sure what's the purpose of your message, the person you're communicating with won't be either.",
      explanation:
        "The supporting sentence states the claim almost verbatim — purpose uncertainty transfers directly from sender to receiver.",
    },
    spotError: {
      kind: "spotError",
      prompt:
        "One email habit breaks the architecture rules. Tap the sentence describing the error.",
      items: [],
      sentences: [
        "Change the subject line when the topic changes during an exchange.",
        "Send several short emails on separate subjects instead of one huge message.",
        "Keep the original subject line forever so the thread stays tidy.",
        "Proofread before sending to catch errors early.",
      ],
      answer:
        "Keep the original subject line forever so the thread stays tidy.",
      explanation:
        "When the topic changes, change the subject — it helps the receiver (and your future self) find the right message later.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt:
        "Compare chronological storytelling with outcome-first architecture, then judge the takeaway.",
      items: [],
      compareLeftTitle: "Chronological draft",
      compareRightTitle: "Outcome-first draft",
      compareLeft: [
        "Starts at the beginning of the story",
        "Decision buried mid-message",
        "Reader must reconstruct the priority",
      ],
      compareRight: [
        "Opens with purpose and the ask",
        "Facts support, in order of usefulness",
        "Reader can act within seconds",
      ],
      statement:
        "Outcome-first structure makes the reader's job easier without removing any important content.",
      statementTrue: true,
      explanation:
        "Reordering is not deleting: the same facts, sequenced by the outcome, become faster to decode and act on.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about message architecture.",
      items: [],
      statement: "Adding more detail always makes a message clearer.",
      statementTrue: false,
      explanation:
        "Detail matters, but only in service of the key message. Excess detail hides priority — concrete means specific facts, not maximum facts.",
    },
    cloze: {
      kind: "cloze",
      prompt:
        "Complete the key idea: choose the word that belongs in the blank.",
      items: [],
      blankedSentence:
        "Avoid unnecessary adjectives and filler words like “kind of” or “basically” — that is how a message stays ______.",
      options: ["concise", "courteous", "complete", "coherent"],
      answer: "concise",
      explanation:
        "Concise means brief without repetition or filler — the discipline of deletion.",
    },
  },
  quiz: [
    {
      prompt:
        "What is the first architectural decision when building a message?",
      options: [
        "Choosing a polite greeting",
        "Stating the intended outcome in one sentence",
        "Writing the longest possible explanation",
        "Copying in as many people as possible",
      ],
      correctOption: 1,
      explanation:
        "Purpose first: if you are not sure of your message's purpose, the receiver will not be either.",
      optionExplanations: [
        "Not quite — greetings matter socially, but they do not structure the message.",
        "Correct — outcome-first architecture organises everything after it.",
        "Not quite — length is the opposite of the conciseness discipline.",
        "Not quite — audience size is a channel decision that follows purpose.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "Which rewrite best applies “one idea per sentence”?",
      options: [
        "“The meeting moved because the room was double-booked, and also please bring the budget.”",
        "“The meeting has moved to Tuesday. Please bring the budget file.”",
        "“Meeting Tuesday bring budget bye.”",
        "“As discussed, the thing about the meeting and the budget situation…”",
      ],
      correctOption: 1,
      explanation:
        "Two sentences, two ideas, both concrete — the reader never has to unpack a compound thought.",
      optionExplanations: [
        "Not quite — three ideas (move, reason, request) fused into one sentence.",
        "Correct — each sentence carries one idea with concrete content.",
        "Not quite — brevity without completeness: no year, no time, no clarity.",
        "Not quite — vague and idea-stuffed; the opposite of the rule.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "“We will look at this soon” fails which C most directly?",
      options: ["Courteous", "Correct", "Concrete", "Coherent"],
      correctOption: 2,
      explanation:
        "Concrete means the reader can picture exactly what will happen — “soon” gives them nothing to picture.",
      optionExplanations: [
        "Not quite — tone is not the main failure here.",
        "Not quite — spelling is fine; specificity is missing.",
        "Correct — replace “soon” with a date and a named owner to satisfy concreteness.",
        "Not quite — the points connect; they are simply unusably vague.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt:
        "During a long email exchange the topic shifts from scheduling to budgets. What does OpenLearn advise?",
      options: [
        "Keep the old subject so the thread stays in one place",
        "Start a new email on the new subject with its own clear subject line",
        "Bold everything to signal importance",
        "Stop replying and restart verbally next month",
      ],
      correctOption: 1,
      explanation:
        "Change the subject line when the topic changes — it helps receivers file, search, and act correctly.",
      optionExplanations: [
        "Not quite — a stale subject misleads later searches and skimmers.",
        "Correct — separate subjects, separate messages, findable later.",
        "Not quite — shouting in capitals or bold does not fix structure.",
        "Not quite — avoidance delays a budget decision that needs a record.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt: "Which behaviour best shows encoding has been done well?",
      options: [
        "The sender feels satisfied after sending",
        "The receiver can paraphrase the purpose and required action without guessing",
        "The message is the longest in the thread",
        "The message uses formal vocabulary throughout",
      ],
      correctOption: 1,
      explanation:
        "Good encoding is verified at the receiver: they can state the purpose and action back accurately.",
      optionExplanations: [
        "Not quite — sender satisfaction is not evidence; feedback is.",
        "Correct — accurate paraphrase proves the encoding decoded as intended.",
        "Not quite — length correlates with confusion as often as clarity.",
        "Not quite — formality can raise the decoding barrier if the audience prefers plain language.",
      ],
      sourceLessonIndex: 5,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 3 — Listening for meaning (OpenLearn Week 2)                 */
/* ------------------------------------------------------------------ */

const MODULE_3: ModuleEnhancement = {
  headings: ["Hearing is passive; listening is work", "Active listening: focus, interest, feedback", "Listen without interrupting — today", "A paraphrase that changed the answer", "Practise through a small experiment", "Use the simulation and transfer", "Listening where it matters most: customers and conflict", "Deep Dive", "Worked Example", "Key Takeaway", "Reflection Prompt"],
  lessonTitles: ["Hearing is automatic; listening is not", "Active listening: focus, interest, feedback", "Questions that open answers up", "Staying non-judgemental under pressure", "Case study: the paraphrase that changed the answer", "Audit your listening habits", "Field note: one full listening conversation"],

  sections: [
    `Hearing is automatic; listening is a decision. This module, **{title}**, builds on OpenLearn's Week 2 claim that listening is the most fundamental component of interpersonal communication — and the one most professionals overestimate. Active listening, a term from Rogers and Farson in the 1950s, means the listener takes definite responsibility: grasping both the facts and the feelings, and helping the speaker work through their own thinking. Five behaviours carry it: focus fully, avoid interrupting, show interest, avoid seeming judgemental, and provide feedback.`,
    `Why does active listening change outcomes? Paying attention switches on a top-down pathway that tunes out distractions and foregrounds the speaker's meaning. The practical mechanics are learnable: put the phone face-down, track the speaker's point before composing your reply, and let the silence work instead of filling it. Each behaviour signals “your meaning matters more than my next turn” — and speakers respond by giving you the fuller, truer version of their message.`,
    `Try it in your next conversation: for the first two minutes, listen only to understand — no rebuttal rehearsal. Then paraphrase: “So the core issue is…, and the part that worries you most is…?” Notice what happens. People correct paraphrases precisely, which means you finally hear the accurate version. Customer-service staff, counsellors, and interpreters depend on this professionally, but OpenLearn's point is that every job — and every relationship — improves when listening becomes active.`,
    `A support officer, Grace, used to interrupt clients with solutions before they finished; complaints kept rising. She retrained herself to count silently to three after each speaker paused, and to paraphrase before responding. Within a month, repeat calls fell sharply — not because she gained new knowledge, but because clients finally felt heard enough to state the real problem. Listening first turned out to be the fastest route to fixing.`,
    `Your experiment: in one conversation this week, use the three-second rule (pause before responding), one paraphrase, and one open question (“What would help most right now?”). Afterwards write down what the speaker revealed after your paraphrase that they had not said before. That delta — the information silence and paraphrase unlocked — is your evidence that listening, not talking, moved the conversation.`,
    `The simulation places you with a speaker who is circling their real concern. Your choices test the five behaviours: interrupting with a solution, paraphrasing the feeling underneath, or jumping to judgement. Each choice shows its consequence for trust and understanding, then asks the follow-up question that either deepens or closes the exchange.`,
    `In practice, {title} shows up in small signals: putting the device away, naming the feeling you hear (“that sounds frustrating”), asking the question that opens rather than closes (“tell me more about…”). It also shows up in restraint — resisting the urge to finish sentences, fix instantly, or win the turn. Empathy, self-awareness, adaptability, and trust all grow from these behaviours; none of them can be faked for long.`,
    `Go deeper on questioning, the second Week 2 skill. Open questions (what, how, tell me about) invite the speaker's full thinking; closed questions (did you? is it?) mostly harvest yes/no and control the agenda. Effective questioners sequence open first, then specific closed questions to pin down facts. And self-awareness underpins both: you cannot listen past your own reactions if you have not noticed them. Source concepts adapted from OpenLearn, Effective communication in the workplace, The Open University, Week 2.`,
    `Context: a colleague says “the new system is rubbish.” Move: instead of defending the system, Grace paraphrases — “Sounds like it's slowing your morning work down” — and waits. Result: he explains the login queue, not the software, and they fix the rota instead. The first interpretation was the wrong target; listening found the right one.`,
    `A useful {title} practice: focus fully, do not interrupt, show interest, stay non-judgemental, and feed back what you heard — facts and feelings — before you respond.`,
    `Recall a conversation where you listened to reply rather than to understand. What did you miss, and which of the five behaviours would have recovered it?`,
  ],
  objectives: [
    "Explain active listening and practise its five behaviours: full focus, no interrupting, showing interest, non-judgement, and feedback.",
    "Use paraphrase and open questions to surface facts and feelings you would otherwise miss.",
    "Connect listening to self-awareness, empathy, adaptability, and trust in everyday communication.",
  ],
  examples: [
    {
      context:
        "A support officer interrupts clients with solutions, and complaints keep rising.",
      move: "She pauses three seconds after each pause and paraphrases before responding.",
      result:
        "Repeat calls fall within a month — clients finally state the real problem.",
    },
    {
      context:
        "A colleague says “the new system is rubbish” and expects an argument.",
      move: "His teammate paraphrases — “Sounds like it slows your mornings” — and waits.",
      result:
        "The real issue is a login queue; they fix the rota in ten minutes.",
    },
  ],
  simulations: [
    {
      prompt:
        "A colleague is venting about a client — voice rising, circling the same frustration. What is your best first move?",
      options: [
        "Paraphrase the feeling and the fact: “You expected the delivery Tuesday, and being let down in front of the client stung.”",
        "Interrupt with your own similar story about a difficult client.",
        "Immediately offer three solutions for the client problem.",
      ],
      feedback: [
        "Consequence: she feels accurately heard, which lowers the temperature and reveals the real concern underneath the venting.",
        "Consequence: you have competed for the floor instead of listening. The conversation becomes about you, and her point remains unspoken.",
        "Consequence: solutions offered before understanding usually solve the wrong problem — quickly, confidently, and repeatedly.",
      ],
      followUps: [
        {
          prompt: "She pauses and her tone softens. What do you say?",
          options: [
            "Ask an open question: “What would help most — fixing this delivery, or how we handle the client?”",
            "Fill the silence with your solution list to keep things moving.",
          ],
          feedback: [
            "Good — the open question hands her the agenda and invites the real next step.",
            "Filling silence rushes her back to surface level. The pause was working; let it.",
          ],
        },
        null,
        null,
      ],
    },
    {
      prompt:
        "In a meeting, a quiet team member starts to speak, is interrupted twice, and goes silent. What do you do — in the next ten seconds?",
      options: [
        "Say nothing; the agenda is tight and others are covering the points.",
        "Offer her the floor explicitly: “Brianne, you were about to say something — we'd like to hear it.”",
        "Repeat her half-finished point yourself as your own idea.",
      ],
      feedback: [
        "Consequence: tight agendas still lose the most expensive thing in the room — information only she had.",
        "Consequence: you repair the listening failure publicly and model the norm. Psychological safety rises for everyone watching.",
        "Consequence: you have technically included the point while erasing its author. Trust takes the hit.",
      ],
      followUps: [
        null,
        {
          prompt: "She speaks, but guards her words. Best follow-up?",
          options: [
            "Paraphrase her point accurately and invite pushback: “Have I got that right?”",
            "Move on quickly before she says more.",
          ],
          feedback: [
            "Accurate paraphrase plus an invitation confirms she was heard — the behaviour you are building.",
            "Rushing on confirms her caution was justified. Stay for the paraphrase.",
          ],
        },
        null,
      ],
    },
  ],
  responseTasks: [
    {
      prompt:
        "Recall a conversation where you listened to reply, not to understand. What did you miss? Which of the five behaviours would have recovered it?",
      placeholder: "Describe the moment and the missed meaning…",
    },
    {
      prompt:
        "Write a three-sentence listening plan for your next difficult conversation: sentence 1 your focus behaviour, sentence 2 your paraphrase opener, sentence 3 your open question.",
      placeholder: "Sentence 1… Sentence 2… Sentence 3…",
    },
    {
      prompt:
        "Rewrite this interrupting reply into an active-listening response. Original: “That's not a problem, just do X.” Rewrite it as paraphrase + open question.",
      placeholder: "Your rewritten response…",
    },
    {
      prompt:
        "Quote the exact sentence a speaker said that revealed the real problem only after you paraphrased or stayed silent. What unlocked it?",
      placeholder: "“…” — what unlocked it was…",
    },
    {
      prompt:
        "Which of the five behaviours is hardest for you under pressure — and what cue (phone down, three-second pause, note-taking) will you use?",
      placeholder: "My hardest behaviour is… my cue is…",
    },
  ],
  deepDive:
    "Deep-dive practice: record yourself (audio only, where appropriate and consented) in a routine conversation, then listen back counting interruptions, paraphrases, and open versus closed questions. Most professionals are surprised by their own interruption rate — and the count drops within a week once it is visible. Pair this with a self-awareness note: what triggers your urge to interrupt? Source concepts adapted from OpenLearn, Effective communication in the workplace, The Open University, Week 2.",
  reflectionPrompt:
    "Where could you practise {title} this week, and what evidence — a fuller reply, a corrected paraphrase, fewer errors — would tell you it is working?",
  keyTakeaway:
    "A useful {title} practice: focus fully, do not interrupt, show interest, stay non-judgemental, and feed back the facts and feelings before you respond.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt:
        "Recall the five behaviours of active listening before you flip each card.",
      items: [],
      pairs: [
        {
          term: "Focus fully on the speaker",
          definition:
            "Give undivided attention — phone away, distractions tuned out.",
        },
        {
          term: "Avoid interrupting",
          definition:
            "Let the speaker finish; count silently to three after they pause.",
        },
        {
          term: "Show interest",
          definition:
            "Nod, eye contact, and facial expressions that signal “I am with you.”",
        },
        {
          term: "Provide feedback",
          definition:
            "Paraphrase facts and feelings back so the speaker can correct you.",
        },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea about what active listening grasps.",
      items: [],
      blankedSentence:
        "Active listening tries to grasp both the ______ and the feelings in what the speaker says.",
      answer: "facts",
      hint: "Rogers and Farson pair this noun with “feelings” — the listener tracks information and emotion together.",
      explanation:
        "Facts without feelings miss half the message; feelings without facts give you nothing to act on.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put an active-listening exchange in order.",
      items: [
        "Focus fully and let the speaker finish without interrupting",
        "Notice facts and feelings underneath the words",
        "Paraphrase what you heard",
        "Invite correction with an open question",
        "Respond only after the speaker confirms you understood",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each move: does it build understanding or block it?",
      items: [],
      buckets: ["Builds understanding", "Blocks understanding"],
      pairs: [
        {
          term: "“So the delay itself worries you less than the client seeing it?”",
          definition: "Builds understanding",
        },
        {
          term: "Finishing the speaker's sentence for them",
          definition: "Blocks understanding",
        },
        {
          term: "Checking your phone while they talk",
          definition: "Blocks understanding",
        },
        {
          term: "“Tell me more about what happened next.”",
          definition: "Builds understanding",
        },
        {
          term: "Rehearsing your reply while they speak",
          definition: "Blocks understanding",
        },
        {
          term: "Three-second pause before responding",
          definition: "Builds understanding",
        },
      ],
      explanation:
        "Builders slow the exchange down enough for meaning to surface; blockers rush it back to the surface.",
    },
    match: {
      kind: "match",
      prompt:
        "Match each behaviour with its look or sound in a real conversation.",
      items: [],
      pairs: [
        {
          term: "Show interest",
          definition: "Eye contact, nods, and expressions that track the story",
        },
        {
          term: "Avoid seeming judgemental",
          definition: "Neutral tone; no eye-roll, sigh, or correcting face",
        },
        {
          term: "Provide feedback",
          definition: "“If I follow you, the issue is… — have I got it right?”",
        },
        {
          term: "Focus fully",
          definition: "Phone face-down, attention tuned to the speaker only",
        },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement:
        "Active listening achieves more understanding than interesting talk about listening.",
      items: [],
      sentences: [
        "Some professions depend almost entirely on being able to listen effectively.",
        "unless we are actively listening, we are unlikely to take in everything we hear.",
        "Some people are naturally 'good listeners', but the rest of us can improve by learning and practising.",
        "Empathy and trust facilitate effective communication.",
      ],
      answer:
        "unless we are actively listening, we are unlikely to take in everything we hear.",
      explanation:
        "The sentence states the gap directly: without the active decision to listen, hearing does not become understanding.",
    },
    spotError: {
      kind: "spotError",
      prompt:
        "One description contradicts active listening. Tap the sentence with the error.",
      items: [],
      sentences: [
        "The active listener tries to grasp the facts and the feelings in what is heard.",
        "Active listening means absorbing the words passively and waiting for a gap to speak.",
        "Paraphrasing helps the speaker work out their own problems.",
        "Staying non-judgemental keeps the speaker talking honestly.",
      ],
      answer:
        "Active listening means absorbing the words passively and waiting for a gap to speak.",
      explanation:
        "The opposite: active listening is “called active because the listener has a very definite responsibility” — the opposite of passive absorption (Rogers and Farson).",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt: "Compare hearing with active listening, then judge the takeaway.",
      items: [],
      compareLeftTitle: "Hearing",
      compareRightTitle: "Active listening",
      compareLeft: [
        "Automatic; words arrive whether you attend or not",
        "Attention drifts to your next reply",
        "Little is retained or understood",
      ],
      compareRight: [
        "A conscious decision to understand the speaker",
        "Focus tunes out distractions",
        "Facts and feelings both register and get fed back",
      ],
      statement:
        "The overlap between listening and speaking is understanding — hearing alone does not reach it.",
      statementTrue: true,
      explanation:
        "OpenLearn's Venn image makes the point: reveal plus listen overlap in understanding; hearing without listening stays outside it.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about listening.",
      items: [],
      statement:
        "Good listeners are simply born, so listening skills cannot be developed.",
      statementTrue: false,
      explanation:
        "Some people are naturally good listeners, but the rest improve by learning and practising specific behaviours.",
    },
    cloze: {
      kind: "cloze",
      prompt:
        "Complete the key idea: choose the behaviour that belongs in the blank.",
      items: [],
      blankedSentence:
        "To show interest without interrupting, the listener can use nods and brief encouragers — and most importantly, ______ fully on the speaker.",
      options: ["focus", "correct", "reply", "wait"],
      answer: "focus",
      explanation:
        "Full focus is the first of the five behaviours — attention is the resource everything else spends.",
    },
  },
  quiz: [
    {
      prompt: "What does “active” mean in active listening?",
      options: [
        "Talking energetically and often",
        "Taking definite responsibility to grasp facts and feelings and help the speaker think",
        "Memorising the speaker's exact words",
        "Agreeing with everything the speaker says",
      ],
      correctOption: 1,
      explanation:
        "Rogers and Farson: the listener does not passively absorb words; they actively grasp facts and feelings and help the speaker work out problems.",
      optionExplanations: [
        "Not quite — frequent talking is usually the opposite of the behaviour.",
        "Correct — responsibility plus feedback is what makes it active.",
        "Not quite — paraphrase beats verbatim recall; meaning matters more than wording.",
        "Not quite — understanding is not agreement; you can paraphrase accurately and still disagree later.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "Which response is a paraphrase of facts and feelings?",
      options: [
        "“Anyway, here's what I would do…”",
        "“So the shipment is late, and you're worried the client will blame you.”",
        "“Is that true? Are you sure?”",
        "“Mm-hm. Mm-hm. Right.”",
      ],
      correctOption: 1,
      explanation:
        "It names the fact (late shipment) and the feeling (worry about blame) — both halves of the message, offered for correction.",
      optionExplanations: [
        "Not quite — that redirects to your agenda before demonstrating understanding.",
        "Correct — facts plus feelings, checkable by the speaker.",
        "Not quite — a closed challenge, not feedback of understanding.",
        "Not quite — continuers show interest but carry no content to correct.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "Why is pausing three seconds after a speaker stops useful?",
      options: [
        "It makes you look thoughtful in photographs",
        "It avoids interrupting and gives the speaker space to add the truer point",
        "It forces the speaker to repeat themselves",
        "It ends awkward conversations faster",
      ],
      correctOption: 1,
      explanation:
        "Speakers often add the real concern after a pause. Interrupting at the first gap cuts off exactly that layer.",
      optionExplanations: [
        "Not quite — appearance is incidental; information is the point.",
        "Correct — the pause protects the speaker's completeness.",
        "Not quite — repetition is a side effect, not the purpose.",
        "Not quite — it usually lengthens exchanges by deepening them, productively.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt: "Which question is most likely to open up a speaker's thinking?",
      options: [
        "“Did you finish it?”",
        "“Is there anything else?” (asked while closing your notebook)",
        "“Tell me more about what happened next.”",
        "“Why would you do that?”",
      ],
      correctOption: 2,
      explanation:
        "Open invitations (tell me, what, how) hand the agenda to the speaker; closed ones harvest single bits under your control.",
      optionExplanations: [
        "Not quite — a closed yes/no question with minimal yield.",
        "Not quite — the body language closes the question it asks.",
        "Correct — open, invitational, and paced.",
        "Not quite — “why” accusations invite defence rather than reflection.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt:
        "Which set completes OpenLearn's supporting skills for effective communication?",
      options: [
        "Self-awareness, empathy, adaptability, building trust and relationships",
        "Speed, volume, formality, availability",
        "Memory, height, seniority, confidence",
        "Interruptions, solutions, opinions, jokes",
      ],
      correctOption: 0,
      explanation:
        "Week 2 names four supporting skills beyond listening and questioning: self-awareness, empathy, adaptability, and trust-building.",
      optionExplanations: [
        "Correct — those four facilitate effective communication.",
        "Not quite — delivery traits, not the named supporting skills.",
        "Not quite — seniority and confidence can even obstruct listening.",
        "Not quite — these tend to block the exchange.",
      ],
      sourceLessonIndex: 6,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 4 — Clarity and brevity (OpenLearn Weeks 1 & 5)              */
/* ------------------------------------------------------------------ */

const MODULE_4: ModuleEnhancement = {
  headings: ["Short is not the same as clear", "Clarity, brevity, and the 7 Cs", "Cut one paragraph to half its length", "Before and after: the bloated update", "Practise through a small experiment", "Use the simulation and transfer", "Reports and messages people actually finish", "Deep Dive", "Worked Example", "Key Takeaway", "Reflection Prompt"],
  lessonTitles: ["Finished is not the same as clear", "The seven Cs in action: clear, concise, concrete", "Correct, coherent, complete, courteous", "Cutting without losing meaning", "Case study: the 900-word update, halved", "Before you send: your pre-send checklist", "Field note: shorten one real message"],

  sections: [
    `Clarity is respect for the reader's time; brevity is respect for their attention. This module, **{title}**, takes two of the seven Cs — clear and concise — and turns them from slogans into editing habits. OpenLearn's test is severe: make your key messages stand out, minimise ideas per sentence, and never make people read between the lines, because they will fill gaps with misunderstandings. By the end you will edit drafts the way professionals do: fast, ruthless, and kind.`,
    `Brevity is not shortness for its own sake. Concise writing keeps the necessary and cuts the repeated, the filler (“kind of”, “basically”, “just wanted to let you know”), and the throat-clearing opener. Concrete writing does the opposite work at the same time: it replaces foggy generalities with dates, amounts, names, and observable actions. The pair work together — fewer words, each carrying more information.`,
    `Here is the daily drill. Write your message, then perform three passes. Pass one, purpose: underline the sentence that states what must happen; delete anything that does not serve it. Pass two, concrete: circle every vague word — soon, some, soon-ish, a few — and replace each with a checkable detail. Pass three, kind: read aloud; if a sentence sounds like an accusation, rewrite it as information plus a request. Three passes, five minutes, dramatically fewer clarifying replies.`,
    `Otieno's status emails ran to a page; nobody read past line three. He adopted the drill and cut his standard update to a subject line (“Stock: 2 items below reorder level”), three bullets, and one dated action. His manager stopped asking follow-up questions — not because Otieno wrote more, but because he finally wrote less, concretely. The page-long version had been complete and useless; the short version was complete and used.`,
    `Your experiment: take your most-sent message type (status update, reminder, request) and produce a reusable template that passes all three editing passes. This week, every time you send that message type, use the template and log one thing: did the reply rate or reply quality change? Templates turn brevity from willpower into infrastructure.`,
    `In the simulation you will edit under pressure — a rushed update with a vague deadline, a message whose tone curdled in drafting. Your choices practise the trade-off at the heart of this module: complete versus concise. The professional answer is almost never “add more words”; it is “choose the right words, once.”`,
    `In practice, {title} looks like removing “just” from requests (“just checking” apologises before asking), replacing “asap” with a date, and splitting the mega-sentence that carries a problem, its history, and its solution. It also looks like courage: sending the short version and trusting the reader, instead of hedging with eight clauses.`,
    `Go deeper on coherence, clarity's quiet partner. A coherent message connects every point to the key topic and keeps tone consistent from first line to last — no friendly opener collapsing into blame by paragraph three. OpenLearn lists coherence among the seven Cs because local clarity without global connection produces well-written confusion. Structure is clarity at paragraph scale. Source concepts adapted from OpenLearn, Effective communication in the workplace, The Open University, Weeks 1 and 5.`,
    `Context: a teacher's weekly note to parents runs to a full page of news with homework details scattered. Move: she restructures — headline date, learning this week (two lines), homework with the exact day, one ask (named reading books by Thursday). Result: fewer “I never saw it” emails; the clarity was in selection and order, not effort.`,
    `A useful {title} practice: edit in three passes — purpose, concrete, kind — and let brevity carry the information, not hide it.`,
    `Pick your longest recurring message. What would your three passes cut, concretise, and soften — and what would remain?`,
  ],
  objectives: [
    "Apply the seven Cs — especially clear, concise, and concrete — as an editing checklist on real drafts.",
    "Replace vague words with checkable details: dates, amounts, names, and observable actions.",
    "Edit for coherence and courtesy so tone stays consistent and the reader's viewpoint stays in view.",
  ],
  examples: [
    {
      context:
        "Status emails run to a page; the manager reads line three and asks follow-ups all week.",
      move: "Subject line carries the headline, three bullets, one dated action — edited in three passes.",
      result:
        "Follow-up questions stop; the short version gets used because it gets read.",
    },
    {
      context:
        "Parents keep missing homework details buried in a full-page weekly note.",
      move: "Headline date, two lines of learning, homework with exact day, one named ask with a date.",
      result:
        "“I never saw it” emails disappear; structure did the work effort never could.",
    },
  ],
  simulations: [
    {
      prompt:
        "You must send a deadline reminder that will not annoy anyone. Your draft reads: “Just wanted to kindly remind everyone that the thing is due soon-ish, thanks so much.” What is your best edit?",
      options: [
        "“Report due Friday 17:00. Please send to Faith and confirm when sent.”",
        "Add “!!!” and a smiley to make it friendlier.",
        "Send a second longer email explaining the reminder at length.",
      ],
      feedback: [
        "Consequence: concrete date, named recipient, explicit confirmation — courteous without apologising for existing.",
        "Consequence: decoration over vagueness. “Soon-ish” still gives nobody a checkable plan.",
        "Consequence: length compounds the problem; the reader now has two messages to decode instead of one.",
      ],
      followUps: [
        null,
        {
          prompt:
            "Your concrete version is sent but reads blunt. What is the kindest fix?",
          options: [
            "Add one appreciative clause before the ask, keeping the concrete core intact.",
            "Soften the date back to “when you can”.",
          ],
          feedback: [
            "Warmth added at the edges, precision kept in the middle — that is courtesy serving clarity.",
            "Vagueness purchased with kindness costs the reader their plan. Keep the date.",
          ],
        },
        null,
      ],
    },
    {
      prompt:
        "Your draft update is three paragraphs. The middle paragraph repeats the first point with different words. What do you do?",
      options: [
        "Keep it — repetition helps slower readers.",
        "Delete the repeated paragraph; if a point matters, state it once, concretely.",
        "Move the repetition to the end as a conclusion.",
      ],
      feedback: [
        "Consequence: repetition is not emphasis in working documents; it is noise that teaches readers to skim everything.",
        "Consequence: concise writing trusts the reader with one clear statement — and frees space for the action line.",
        "Consequence: a repeated conclusion still wastes the reader's attention once. Delete, don't relocate.",
      ],
      followUps: [
        null,
        null,
        {
          prompt: "After deleting, the message feels abrupt. Best repair?",
          options: [
            "Add a one-line signpost of what happens next, with a date.",
            "Restore one repeated sentence for smoothness.",
          ],
          feedback: [
            "A forward-looking signpost maintains coherence without repetition — structure, not padding.",
            "Smoothness bought by repetition trains skimming. Signpost instead.",
          ],
        },
      ],
    },
  ],
  responseTasks: [
    {
      prompt:
        "Take a draft of yours and run the three passes. Quote one sentence you cut, one vague word you concretised, and one tone fix you made.",
      placeholder: "Cut: … Concrete: … Kind: …",
    },
    {
      prompt:
        "Write a three-sentence plan for your next long message: sentence 1 its purpose, sentence 2 what you will delete, sentence 3 the concrete detail you will add.",
      placeholder: "Sentence 1… Sentence 2… Sentence 3…",
    },
    {
      prompt:
        "Rewrite this bloated sentence into at most two clear ones: “Just to let you know that basically we kind of need to think about maybe moving the meeting at some point soon, if that is okay with everybody.”",
      placeholder: "Your rewritten version…",
    },
    {
      prompt:
        "Quote the exact vague phrase you most often hide behind (“soon”, “as discussed”, “a few”). Write your replacement habit for it.",
      placeholder: "“…” → replaced by…",
    },
    {
      prompt:
        "Build a reusable template for your most-sent message type. Paste it here and name the three passes it already passes.",
      placeholder: "Subject: …\nLine 1…\nLine 2…",
    },
  ],
  deepDive:
    "Deep-dive practice: measure yourself. Count the words in your last five sent messages in one thread, then apply the three passes to the longest. Learners typically find 25–40% removable without information loss — filler openers, repeated points, and hedges like “just” and “kind of”. Track one metric for a week: clarifying replies received. Brevity that works shows up there first. Source concepts adapted from OpenLearn, Effective communication in the workplace, The Open University, Week 1 (seven Cs) and Week 5 (effective writing).",
  reflectionPrompt:
    "Where could you practise {title} this week, and what evidence — fewer clarifying replies, faster decisions — would tell you it is working?",
  keyTakeaway:
    "A useful {title} practice: edit in three passes — purpose, concrete, kind — and let brevity carry the information, not hide it.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall what each C demands before you flip the card.",
      items: [],
      pairs: [
        {
          term: "Concise",
          definition:
            "Brief, no repetition, filler words deleted — every word earns its place.",
        },
        {
          term: "Concrete",
          definition:
            "A clear picture for the reader: stand-out facts, exact details.",
        },
        {
          term: "Coherent",
          definition:
            "Logical connections to the key topic; consistent tone throughout.",
        },
        {
          term: "Complete",
          definition:
            "Everything the reader needs to act — and nothing they do not.",
        },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea about concise writing.",
      items: [],
      blankedSentence:
        "Concise writing avoids repetition and deletes unnecessary adjectives and filler words like “kind of” or ______.",
      answer: "basically",
      alternates: ["just"],
      hint: "OpenLearn pairs this filler with “kind of” as the classic example to delete.",
      explanation:
        "Filler words soften nothing and inform nobody; deleting them is the cheapest clarity available.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put the three-pass edit in order.",
      items: [
        "Pass 1 — Purpose: underline the outcome sentence, delete what does not serve it",
        "Pass 2 — Concrete: replace vague words with dates, names, amounts",
        "Pass 3 — Kind: read aloud and rewrite accusations as information plus request",
        "Send, then request confirmation feedback",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each phrase: concrete and checkable, or vague fog?",
      items: [],
      buckets: ["Concrete", "Vague fog"],
      pairs: [
        { term: "“By Friday 17:00”", definition: "Concrete" },
        { term: "“As soon as possible”", definition: "Vague fog" },
        { term: "“Send it to Faith and confirm”", definition: "Concrete" },
        { term: "“Everybody, you know what I mean”", definition: "Vague fog" },
        { term: "“Two copies, A4, by Thursday”", definition: "Concrete" },
        { term: "“In a bit”", definition: "Vague fog" },
      ],
      explanation:
        "Concrete phrases can be verified; fog phrases must be interpreted — and interpretations diverge.",
    },
    match: {
      kind: "match",
      prompt: "Match each editing move with the C it serves.",
      items: [],
      pairs: [
        { term: "Delete a repeated paragraph", definition: "Concise" },
        { term: "Replace “soon” with “Friday 17:00”", definition: "Concrete" },
        { term: "Order points around the key topic", definition: "Coherent" },
        {
          term: "Add the payment deadline parents kept missing",
          definition: "Complete",
        },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement:
        "Making the reader infer your priority creates misunderstanding.",
      items: [],
      sentences: [
        "Make your key messages stand out.",
        "You don't want people to have to read between the lines, as this could lead to misunderstandings.",
        "Detail is important, but not too much.",
        "Always keep your audience viewpoint in mind.",
      ],
      answer:
        "You don't want people to have to read between the lines, as this could lead to misunderstandings.",
      explanation:
        "The supporting sentence links hidden priority directly to misunderstanding — the claim in causal form.",
    },
    spotError: {
      kind: "spotError",
      prompt:
        "One editing habit breaks clarity and brevity. Tap the sentence describing the error.",
      items: [],
      sentences: [
        "Delete filler words such as “basically” and “kind of”.",
        "State the purpose in the first line so it stands out.",
        "Add three synonyms for the same point so it really lands.",
        "Replace “soon” with an exact date and time.",
      ],
      answer: "Add three synonyms for the same point so it really lands.",
      explanation:
        "Repetition is the enemy of conciseness; emphasis comes from placement and concreteness, not restatement.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt:
        "Compare the bloated draft with the edited draft, then judge the takeaway.",
      items: [],
      compareLeftTitle: "Bloated draft",
      compareRightTitle: "Edited draft",
      compareLeft: [
        "Purpose buried in paragraph three",
        "“Soon-ish” with no date or owner",
        "Apologetic filler: “just”, “kind of”",
      ],
      compareRight: [
        "Purpose and ask in line one",
        "Exact date, named owner, confirmation requested",
        "Every word checkable or cut",
      ],
      statement:
        "The edited draft is shorter and more complete at the same time.",
      statementTrue: true,
      explanation:
        "Completeness means everything needed to act — the bloated draft omitted the date while repeating itself. Cutting fog reveals the missing essentials.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about brevity.",
      items: [],
      statement:
        "Concise writing means leaving out information the reader needs.",
      statementTrue: false,
      explanation:
        "Concise means no repetition or filler — completeness (a separate C) still requires everything needed to act.",
    },
    cloze: {
      kind: "cloze",
      prompt: "Complete the key idea: choose the C that belongs in the blank.",
      items: [],
      blankedSentence:
        "When a message's points connect logically to the key topic and the tone stays consistent, it is ______.",
      options: ["coherent", "concise", "courteous", "concrete"],
      answer: "coherent",
      explanation:
        "Coherence is connection: points related to the key topic, tone held steady throughout.",
    },
  },
  quiz: [
    {
      prompt: "Which edit best makes a message concrete?",
      options: [
        "“We should deal with this soon.”",
        "“Please send the report to Faith by Friday 17:00.”",
        "“We should deal with this very soon.”",
        "“Dealing with this is really important.”",
      ],
      correctOption: 1,
      explanation:
        "Concrete means checkable: a named action, a named person, a clock time. Intensifiers (“very”) add emphasis without information.",
      optionExplanations: [
        "Not quite — “soon” cannot be pictured or verified.",
        "Correct — who, what, and when, all observable.",
        "Not quite — “very soon” is fog with volume.",
        "Not quite — importance is asserted, not specified.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "Which word is filler that concise editing deletes?",
      options: ["basically", "Friday", "confirm", "report"],
      correctOption: 0,
      explanation:
        "“Basically” and “kind of” are OpenLearn's named fillers — they soften without informing.",
      optionExplanations: [
        "Correct — a filler hedge; deleting it clarifies the sentence.",
        "Not quite — a date is concrete content, kept.",
        "Not quite — confirmation is an action the reader must take.",
        "Not quite — the object of the message, essential content.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt:
        "A message is locally clear sentence by sentence but confusing overall. Which C is failing?",
      options: ["Correct", "Coherent", "Concise", "Courteous"],
      correctOption: 1,
      explanation:
        "Coherence connects points to the key topic with consistent tone — global order, not local grammar.",
      optionExplanations: [
        "Not quite — correctness is about errors in craft.",
        "Correct — the points do not connect to one key topic.",
        "Not quite — length is not the diagnosed problem.",
        "Not quite — tone consistency is part of coherence, but connection is the primary failure.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "Why does OpenLearn advise one main idea per sentence?",
      options: [
        "To make sentences look longer and more academic",
        "So readers do not have to unpack multiple ideas and guess your priority",
        "Because grammar rules forbid compound sentences",
        "To reduce the number of words below ten per message",
      ],
      correctOption: 1,
      explanation:
        "Minimising ideas per sentence (one is ideal) stops readers reading between the lines — a named source of misunderstanding.",
      optionExplanations: [
        "Not quite — the aim is reader ease, not appearance.",
        "Correct — one idea per sentence makes priority visible.",
        "Not quite — compound sentences are legal; they are just expensive for readers.",
        "Not quite — no word quota exists; completeness still applies.",
      ],
      sourceLessonIndex: 0,
    },
    {
      prompt:
        "Which habit best protects the courteous C while editing for brevity?",
      options: [
        "Deleting all greetings and sign-offs",
        "Rewriting accusations as information plus a request",
        "Replacing “please” with “now” everywhere",
        "Sending without proofreading to save time",
      ],
      correctOption: 1,
      explanation:
        "Courteous editing keeps a friendly, open tone and the reader's viewpoint in mind — brevity must not curdle into bluntness.",
      optionExplanations: [
        "Not quite — stripping warmth trades one C for another.",
        "Correct — information plus request is firm and respectful at once.",
        "Not quite — that sharpens tone while adding nothing.",
        "Not quite — errors undermine the professional, courteous impression.",
      ],
      sourceLessonIndex: 6,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 5 — Written communication (OpenLearn Week 5)                 */
/* ------------------------------------------------------------------ */

const MODULE_5: ModuleEnhancement = {
  headings: ["Your reader cannot see your face", "Purpose, audience, and tone on the page", "Write the email your reader needs", "An email, proofread like a professional", "Practise through a small experiment", "Use the simulation and transfer", "Written communication beyond email", "Deep Dive", "Worked Example", "Key Takeaway", "Reflection Prompt"],
  lessonTitles: ["Writing without a face: why tone misfires", "Forms of workplace writing, and when each fits", "Email that earns a reply: purpose and audience", "Common email errors — and their fixes", "Case study: proofreading a report for a busy reader", "Your writing self-audit", "Field note: send one email by the checklist"],

  sections: [
    `Writing removes your voice, your face, and your timing — and leaves only words to be decoded alone. This module, **{title}**, follows OpenLearn's Week 5: because you cannot see or hear how a message is being read, the scope for misunderstanding is substantial, and the sender carries the whole burden of preventing it. Emails, reports, messages, and posts each have their own etiquette; the shared discipline is knowing your purpose and audience before you type.`,
    `Start with the channel question OpenLearn asks first: would a phone call be quicker and more effective? A very long email explaining context is usually a call wearing a costume. When writing is right, its rules are concrete: a subject line that works like a newspaper headline, clear and succinct text (several short emails can beat one sprawling one), proofreading always, and tone checked for politeness — remember that CAPITALS read as SHOUTING. Formality, and even emoticons, must be matched to this reader, not your habit.`,
    `Proofreading deserves its own ritual because the writer is the worst reader of their own text — you see what you meant, not what you wrote. Read aloud (the ear catches what the eye forgives), read backwards sentence by sentence for errors, and check the load-bearing details twice: names, dates, amounts, addresses. Reports add planning before writing: audience, purpose, structure, evidence — then proofreading after. The sequence matters: plan, draft, rest, proof, send.`,
    `Amina fired off a reply the moment an email annoyed her — technically accurate, relationally expensive. Her new rule, borrowed straight from OpenLearn: draft it, do not send it, wait an hour. In that hour she usually rewords, seeks advice, or picks up the phone. The rushed version would have won the argument and lost the working relationship. Written communication keeps receipts; give your future self good ones to read.`,
    `Your experiment: apply the pause rule once this week. For any message you want to send while annoyed or rushed, draft it fully, close it, and return after at least one focused task. Then choose: send as-is, reword, or convert to a call. Log which you chose and why. You are building the single highest-value habit in written communication: time between impulse and send.`,
    `The simulation drops you into three classic writing traps — the furious reply, the marathon email, the ambiguous instruction. Each asks: write, wait, or talk? Your choices reveal consequences for relationships and records, then branch into the follow-up that repairs or prevents the damage. Written words persist; choose them like they will be read back to you.`,
    `In practice, {title} means planning reports before drafting (purpose, audience, structure, evidence), writing emails a busy stranger can decode in twenty seconds, and proofreading as a separate act from composing. It also means adapting the same facts to different formats: a social post is not a mini-report, and a job application is not a diary entry. Format is a promise to the reader; keep it.`,
    `Go deeper on tone risk. OpenLearn warns that the reader's reaction is invisible to you — a message you read as efficient can land as cold, abrupt, or hostile. Before sending anything with emotional charge, ask: how might this feel to read at 8 a.m. on a bad day? If the answer worries you, change the tone or change the channel to a conversation. And never send while angry: compile the draft if it helps you think, then let thinking time do its work. Source concepts adapted from OpenLearn, Effective communication in the workplace, The Open University, Week 5.`,
    `Context: a supervisor's terse email — “Not acceptable. Fix by noon.” — triggers panic and a defensive reply. Move: the receiver waits, then extracts the concrete core (what, by when) and replies to that, calmly, with a plan. Result: the noon fix lands, and the relationship survives a message that was written for speed, not for feeling.`,
    `A useful {title} practice: purpose and audience first, channel chosen deliberately, proofread as its own step — and if you are annoyed, draft, wait, then decide.`,
    `Think about the last message you sent in haste. What did haste cost, and which step — planning, pausing, or proofreading — would have prevented it?`,
  ],
  objectives: [
    "Choose writing versus a call deliberately, using clear subject lines and succinct, proofread text.",
    "Apply email etiquette: tone checked, formality matched to the reader, and the pause-before-sending rule for charged messages.",
    "Plan reports before drafting and proofread as a separate, deliberate step.",
  ],
  examples: [
    {
      context:
        "An annoyed reply is drafted the second an irritating email arrives — accurate, but relationally expensive.",
      move: "It is drafted, closed, and revisited after an hour; often reworded, sometimes replaced by a call.",
      result:
        "The argument is not won, but the working relationship survives intact.",
    },
    {
      context:
        "A supervisor's terse “Not acceptable. Fix by noon” triggers panic and a defensive reply.",
      move: "The receiver waits, extracts the concrete core — what, by when — and replies with a plan.",
      result:
        "The noon fix lands; the relationship survives a message written for speed.",
    },
  ],
  simulations: [
    {
      prompt:
        "An email from a colleague has just annoyed you. Your draft reply is ready and sharp. What do you do?",
      options: [
        "Send it now while the points are fresh.",
        "Save the draft, wait an hour, then re-read and decide: send, reword, or call.",
        "Forward the exchange to the whole team for judgement.",
      ],
      feedback: [
        "Consequence: written words persist and get re-read in worse moods. Freshness wins seconds and costs weeks of trust.",
        "Consequence: thinking time converts impulse into choice — rewording, advice-seeking, or a spoken conversation all become possible.",
        "Consequence: you have escalated a private irritation into a public one. Receipts now exist for everyone, including you.",
      ],
      followUps: [
        null,
        {
          prompt: "After an hour, the draft still stings. Best next move?",
          options: [
            "Call the sender: resolve verbally, then send a brief confirming email.",
            "Send the original draft — you waited, so it must be fine now.",
          ],
          feedback: [
            "Exactly OpenLearn's advice: talk to resolve, write to record. The confirming email protects both of you.",
            "Waiting only helps if you actually re-read with fresh eyes. If it still stings, it is not ready.",
          ],
        },
        null,
      ],
    },
    {
      prompt:
        "You need to explain a complex scheduling problem. Your draft email is 900 words. What is your best first move?",
      options: [
        "Send it — completeness is a virtue.",
        "Ask whether a short call would resolve this faster, and send a brief email summarising the outcome afterwards.",
        "Split it into five emails sent back-to-back.",
      ],
      feedback: [
        "Consequence: a 900-word explanation people skim produces confident misunderstanding at scale.",
        "Consequence: complexity that needs dialogue gets dialogue; the short email afterwards creates the record.",
        "Consequence: five partial messages still demand assembly by the reader — the burden you were trying to remove.",
      ],
      followUps: [
        null,
        {
          prompt:
            "The call resolves most of it, but two details remain. What now?",
          options: [
            "Send one short email: decisions made, two open details, owners and dates.",
            "Write the 900-word version anyway for completeness.",
          ],
          feedback: [
            "Perfect architecture: conversation for understanding, email for the record — each medium doing its own job.",
            "Completeness after resolution is archaeology. Record outcomes, not the whole excavation.",
          ],
        },
        null,
      ],
    },
  ],
  responseTasks: [
    {
      prompt:
        "Recall a message you sent in haste. Which step would have saved it — planning, pausing, or proofreading? Quote the costly line.",
      placeholder: "“…” — the step that would have saved it was…",
    },
    {
      prompt:
        "Write a three-sentence plan for your next sensitive email: sentence 1 purpose and audience, sentence 2 channel choice (write or call), sentence 3 your pause/proofreading step.",
      placeholder: "Sentence 1… Sentence 2… Sentence 3…",
    },
    {
      prompt:
        "Rewrite this furious draft line into a firm-but-courteous version: “This is the third time. I am DONE explaining.” Keep the boundary, remove the attack.",
      placeholder: "Your rewritten line…",
    },
    {
      prompt:
        "Quote the exact subject line of a recent email of yours. Rewrite it as a headline that names the decision or action, and paste both.",
      placeholder: "Before: … After: …",
    },
    {
      prompt:
        "List your proofreading ritual in order (read aloud, backwards check, details audit…). Which step do you skip most, and what will you change?",
      placeholder: "1… 2… 3… I skip… I will change…",
    },
  ],
  deepDive:
    "Deep-dive practice: audit your sent folder for one week. Tag each message: would a call have been faster? Was the subject line a headline or a placeholder? Did tone survive re-reading cold? OpenLearn's Week 5 email rules — subject as headline, succinct text, proofread always, tone and formality matched, never reply while annoyed — become a personal checklist from this audit. Then plan one report properly before drafting: purpose, audience, structure, evidence, then proofread. Source concepts adapted from OpenLearn, Effective communication in the workplace, The Open University, Week 5.",
  reflectionPrompt:
    "Where could you practise {title} this week, and what evidence — fewer misread replies, calmer threads — would tell you the pause-and-proofread habit is working?",
  keyTakeaway:
    "A useful {title} practice: purpose and audience first, channel chosen deliberately, proofread as its own step — and if you are annoyed, draft, wait, then decide.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall the core email rules before you flip each card.",
      items: [],
      pairs: [
        {
          term: "Subject line as headline",
          definition:
            "Clear, informative, grabs attention like a newspaper headline — and changes when the topic changes.",
        },
        {
          term: "Call instead of a marathon email",
          definition:
            "If explaining context takes a very long email, a phone call is usually quicker and more effective.",
        },
        {
          term: "Proofread as its own step",
          definition:
            "Always check accuracy after drafting; the writer sees what they meant, not what they wrote.",
        },
        {
          term: "The pause rule",
          definition:
            "If a message leaves you annoyed, compile the response if you must — but do not send it straight away.",
        },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea about tone in writing.",
      items: [],
      blankedSentence:
        "Using capital letters adds emphasis, but to the receiver it can appear as if you are ______ at them.",
      answer: "shouting",
      alternates: ["SHOUTING"],
      hint: "OpenLearn's warning is vivid: ALL CAPS in an email reads as raised volume, however neutral you felt while typing.",
      explanation:
        "Tone is invisible in writing until the reader supplies it — capitals supply volume, and usually not the kind you intended.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put the report-writing sequence in order.",
      items: [
        "Decide purpose and audience before drafting",
        "Plan structure and gather evidence",
        "Write the draft",
        "Rest, then proofread as a separate step",
        "Send or submit, then file the record",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt:
        "Sort each habit: does it strengthen written communication or undermine it?",
      items: [],
      buckets: ["Strengthens writing", "Undermines writing"],
      pairs: [
        {
          term: "Subject line updated when the topic changes",
          definition: "Strengthens writing",
        },
        {
          term: "Replying instantly while angry",
          definition: "Undermines writing",
        },
        {
          term: "Reading the draft aloud before sending",
          definition: "Strengthens writing",
        },
        {
          term: "One 900-word email instead of a call",
          definition: "Undermines writing",
        },
        {
          term: "Checking names, dates, and amounts twice",
          definition: "Strengthens writing",
        },
        { term: "ALL CAPS for emphasis", definition: "Undermines writing" },
      ],
      explanation:
        "Strengtheners slow the sender down at the right moments; underminers speed the sender up at the reader's expense.",
    },
    match: {
      kind: "match",
      prompt: "Match each writing situation with the best move.",
      items: [],
      pairs: [
        {
          term: "A very long explanation is needed",
          definition: "Call first, then a short confirming email",
        },
        {
          term: "An email arrived that irritated you",
          definition: "Draft if you must, wait an hour, then decide",
        },
        {
          term: "The topic shifted mid-thread",
          definition: "Change the subject line to match the new topic",
        },
        {
          term: "Several distinct subjects to cover",
          definition: "Send separate succinct emails, one per subject",
        },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement:
        "A long explanatory email is a signal to pick up the phone instead.",
      items: [],
      sentences: [
        "Subject lines are more important than you might think.",
        "If you're having to create a very long email message to explain the context, that could be a good time for a phone call.",
        "Text should be clear and succinct.",
        "Always proofread what you have written.",
      ],
      answer:
        "If you're having to create a very long email message to explain the context, that could be a good time for a phone call.",
      explanation:
        "The sentence gives the exact diagnostic — message length driven by context — and the remedy: a call.",
    },
    spotError: {
      kind: "spotError",
      prompt:
        "One proofreading passage contains an error habit. Tap the sentence with the problem.",
      items: [],
      sentences: [
        "Read the draft aloud so your ear catches what your eye forgives.",
        "Check names, dates, and amounts a second time, slowly.",
        "Proofread while composing each paragraph to save time later.",
        "Rest the draft, then return with fresh eyes before sending.",
      ],
      answer: "Proofread while composing each paragraph to save time later.",
      explanation:
        "Proofreading as its own step — after drafting and resting — catches what composing-mode attention misses. Mixing the modes saves no time; it just hides errors.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt:
        "Compare the rushed send with the paused send, then judge the takeaway.",
      items: [],
      compareLeftTitle: "Sent in haste",
      compareRightTitle: "Draft, pause, decide",
      compareLeft: [
        "Tone carries the annoyance",
        "Receipts exist for the worst version of you",
        "Options narrow to damage control",
      ],
      compareRight: [
        "Tone checked with fresh eyes",
        "Receipts show the considered version",
        "Rewording, advice, or a call all remain open",
      ],
      statement:
        "Pausing before sending converts an impulse into a choice without losing any legitimate content.",
      statementTrue: true,
      explanation:
        "Thinking time lets you reword, seek advice, or talk instead — the content survives, the cost does not.",
    },
    judge: {
      kind: "judge",
      prompt:
        "True or false? Judge this statement about written communication.",
      items: [],
      statement:
        "Because writing removes tone of voice, the sender bears less responsibility for how the message lands.",
      statementTrue: false,
      explanation:
        "The opposite: with no voice or face to repair misunderstandings in the moment, the sender must anticipate the reader's decoding more carefully.",
    },
    cloze: {
      kind: "cloze",
      prompt:
        "Complete the key idea: choose the phrase that belongs in the blank.",
      items: [],
      blankedSentence:
        "Before writing a report, decide your purpose and audience — planning first prevents ______ later.",
      options: [
        "rewriting chaos",
        "longer lunches",
        "more readers",
        "extra meetings",
      ],
      answer: "rewriting chaos",
      explanation:
        "Reports fail at structure, not sentences. Planning purpose, audience, structure, and evidence prevents the expensive rewrite.",
    },
  },
  quiz: [
    {
      prompt:
        "Your draft explanation has grown to 900 words. What is OpenLearn's recommended move?",
      options: [
        "Send it — thoroughness always wins",
        "Consider a phone call instead, then confirm outcomes by email",
        "Add headings to make the wall of text navigable",
        "Send it in five parts across the day",
      ],
      correctOption: 1,
      explanation:
        "A very long context-setting email is the diagnostic signal for a call; writing then records the outcome.",
      optionExplanations: [
        "Not quite — length signals the wrong channel, not virtue.",
        "Correct — dialogue for understanding, email for the record.",
        "Not quite — headings decorate a problem that channel choice solves.",
        "Not quite — five fragments still make the reader do the assembly.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "A colleague's email leaves you annoyed. OpenLearn's top tip is:",
      options: [
        "Reply immediately so they know you are serious",
        "Do not respond immediately — even if you draft it, do not send it yet",
        "Forward it to everyone so they share your view",
        "Reply in ALL CAPS to match your feeling",
      ],
      correctOption: 1,
      explanation:
        "Thinking time may lead you to reword, seek advice, or have a spoken conversation — all better than the impulse send.",
      optionExplanations: [
        "Not quite — speed is the problem, not the solution.",
        "Correct — compile if it helps you think; send only after fresh eyes.",
        "Not quite — escalation multiplies the audience for a private irritation.",
        "Not quite — capitals read as shouting and escalate tone.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt:
        "The topic in an email thread shifts from scheduling to budgets. Best practice?",
      options: [
        "Keep the original subject for thread tidiness",
        "Change the subject line to match the new topic",
        "Bold the budget sentences",
        "Reply-all to increase visibility",
      ],
      correctOption: 1,
      explanation:
        "An accurate subject line like a newspaper headline helps receivers file and find the right message later.",
      optionExplanations: [
        "Not quite — a stale subject actively misleads searching and skimming.",
        "Correct — update the subject when the topic changes.",
        "Not quite — emphasis formatting does not fix mislabelling.",
        "Not quite — wider audience, wrong label: still misfiled.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "Why proofread as a separate step after drafting and resting?",
      options: [
        "Because proofreading while composing catches the intended meaning best",
        "Because the writer tends to see what they meant rather than what they wrote",
        "Because resting improves spelling magically",
        "Because proofreading is only for reports, not emails",
      ],
      correctOption: 1,
      explanation:
        "Fresh eyes — aided by reading aloud or backwards — break the intention illusion that hides errors during composition.",
      optionExplanations: [
        "Not quite — composing mode is exactly where errors hide.",
        "Correct — separation of drafting and checking defeats familiarity blindness.",
        "Not quite — rest helps attention, not orthography directly.",
        "Not quite — emails need proofreading too; brevity is no exemption.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt: "How should formality and emoticons be decided in an email?",
      options: [
        "By your personal preference, consistently everywhere",
        "By considering how formal or informal this particular reader prefers — matched to them",
        "By avoiding them always, in all contexts",
        "By copying the longest email in your inbox",
      ],
      correctOption: 1,
      explanation:
        "Some individuals like informality, others prefer formality; the reader's preference, not the sender's habit, decides.",
      optionExplanations: [
        "Not quite — sender habit is precisely what OpenLearn warns against.",
        "Correct — audience viewpoint governs tone choices.",
        "Not quite — blanket avoidance ignores readers who value warmth markers.",
        "Not quite — length is not a tone guide.",
      ],
      sourceLessonIndex: 6,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 6 — Difficult messages (OpenLearn Week 6)                    */
/* ------------------------------------------------------------------ */

const MODULE_6: ModuleEnhancement = {
  headings: ["Hard messages, handled straight", "Name the facts, then the feeling, then the request", "Prepare your next difficult conversation", "Bad news, delivered with respect", "Practise through a small experiment", "Use the simulation and transfer", "Angry customers and colleagues: de-escalation in practice", "Deep Dive", "Worked Example", "Key Takeaway", "Reflection Prompt"],
  lessonTitles: ["Why difficult messages go wrong", "Managing your emotions before the conversation", "Challenging views without attacking people", "Sharing bad news with structure and respect", "Case study: the angry customer call", "Prepare your next difficult conversation", "Field note: draft it, wait, then decide"],

  sections: [
    `Every professional eventually carries a message they would rather not deliver. This module, **{title}**, follows OpenLearn's Week 6: challenging situations are where communication stops being a soft skill and becomes the whole job. You will learn to manage your own emotions first, then handle opposing views, share bad news clearly, and de-escalate an angry customer or colleague — without surrendering either honesty or relationships.`,
    `Emotions are data before they are problems. A rising temper narrows your channel choices to attack or avoidance; disappointment tempts silence; anxiety rushes you into over-explaining. OpenLearn's Week 6 sequence starts inside: name the emotion, buy thinking time where possible, and choose the response that serves the outcome rather than discharging the feeling. Flexibility — adjusting your approach mid-conversation — is a leader's skill, not a concession.`,
    `Try the naming move in your next tense moment. Silently label what you feel (“annoyed, because I feel blindsided”) before you speak. Labelling recruits thought over reflex, and it usually softens the first sentence you produce. Then lead with the shared goal: “We both want this client kept — here is what I am seeing.” Collaboration framing is not decoration; it changes what the other person defends.`,
    `When a key client shouted at her on the phone, Njeri felt the urge to shout back or hang up. Instead she named her anger silently, lowered her pace, and paraphrased: “You're telling me this delivery failure has cost you a selling day — that's serious. Let me fix what I can now.” The shouting stopped within two minutes. Nothing about the failure changed; everything about the channel did.`,
    `Your experiment: in your next difficult conversation, use the pause-and-name technique once — a silent label, one breath, then a paraphrase of the other person's position before your own. Afterwards, write down what changed in their tone and yours. Evidence, not intention, is what turns emotional management into a durable skill.`,
    `The simulation confronts you with an angry customer, then branches: your first response earns a consequence, and your follow-up decides whether the situation repairs or escalates. There is rarely a perfect option — you are practising sequenced judgement: regulate, acknowledge, act, confirm.`,
    `In practice, {title} looks like preparing bad news with facts ready and feelings acknowledged, disagreeing with positions rather than people, and closing every hard conversation with an agreed next step. It also looks like knowing when to pause a conversation entirely: “I can hear we are both heated; let us take twenty minutes and restart at three.” Timing is a communication choice, not avoidance, when you name the restart.`,
    `Go deeper on sharing bad news. Structure beats sincerity alone: the fact, stated plainly; its impact, acknowledged; what happens next, concretely; who owns what, by when. Burying bad news in good news sandwiches reads as manipulation, and delaying it trades your discomfort for their shock plus distrust. OpenLearn pairs this with managing negative emotions — yours first, then theirs by acknowledgement. Source concepts adapted from OpenLearn, Effective communication in the workplace, The Open University, Week 6.`,
    `Context: a manager must tell a team their project funding is paused. Move: facts first, plainly; pause for reaction; acknowledge disappointment without arguing feelings away; then the concrete next steps and dates. Result: people leave upset but informed — and, crucially, still trusting the next message they receive from her.`,
    `A useful {title} practice: regulate yourself first, acknowledge the other person's position accurately, then deliver facts, impact, and next steps in that order.`,
    `Recall a difficult message you handled well or badly. Which step — regulate, acknowledge, facts, next steps — made the difference, and how will you rehearse it before the next one?`,
  ],
  objectives: [
    "Manage your own emotions in charged moments — name, pause, then choose a response that serves the outcome.",
    "Deliver bad news with structure: fact, acknowledged impact, concrete next steps and owners.",
    "De-escalate angry customers and colleagues by paraphrase and collaboration framing, then confirm the agreed step.",
  ],
  examples: [
    {
      context:
        "A key client shouts about a failed delivery; the urge is to shout back or hang up.",
      move: "Name the anger silently, slow the pace, paraphrase the cost to the client, offer an immediate fix.",
      result:
        "The shouting stops within two minutes; the channel, not the facts, changed.",
    },
    {
      context:
        "A team must be told their project funding is paused — unwelcome, unavoidable news.",
      move: "Facts plainly first, pause for reaction, acknowledge disappointment, then concrete next steps and dates.",
      result:
        "People leave upset but informed — and still trusting the next message.",
    },
  ],
  simulations: [
    {
      prompt:
        "A customer is shouting at you about a failed delivery, right now, at volume. What is your first move?",
      options: [
        "Lower your pace, paraphrase their impact — “This has cost you a selling day, that's serious” — and offer an immediate fix.",
        "Match their volume so they know you are serious too.",
        "Transfer them to someone else without a word.",
      ],
      feedback: [
        "Consequence: accurate paraphrase signals you have heard the stakes, which is what anger is usually demanding. A concrete fix gives the energy somewhere to go.",
        "Consequence: matched volume escalates the exchange. Now there are two angry people and still no delivery plan.",
        "Consequence: silent transfer reads as abandonment and usually produces a angrier call to your manager.",
      ],
      followUps: [
        {
          prompt:
            "They are calmer but still pressing: “So what exactly will you do?”",
          options: [
            "State the fix, the time, and ask them to confirm it works — then confirm back by message.",
            "Promise everything will be perfect from now on.",
          ],
          feedback: [
            "Concrete commitment plus confirmation closes the loop; the written follow-up makes it durable.",
            "Absolute promises in a heated moment become tomorrow's evidence against you. Promise specifically.",
          ],
        },
        null,
        {
          prompt: "Your manager asks what happened. What do you say?",
          options: [
            "Explain the paraphrase, the fix offered, and that you have confirmed by message.",
            "Say the customer was impossible and you had no choice.",
          ],
          feedback: [
            "Your manager hears regulated judgement and a paper trail — exactly what de-escalation should produce.",
            "“No choice” invites the question of training. Own the sequence you chose instead.",
          ],
        },
      ],
    },
    {
      prompt:
        "You must deliver bad news you have been dreading — a cancelled contract — to a colleague you respect. How do you open?",
      options: [
        "With small talk and hints, hoping they work it out.",
        "Plainly: the fact first, a pause, then impact and next steps.",
        "By email, so you do not have to watch their reaction.",
      ],
      feedback: [
        "Consequence: hints make the other person do the emotional labour of guessing, then feel ambushed when they guess right.",
        "Consequence: plain facts plus a pause respect them enough to react honestly, and your structure carries the conversation.",
        "Consequence: email for bad news trades your discomfort for their shock — and removes your chance to respond humanely.",
      ],
      followUps: [
        null,
        {
          prompt: "They go quiet, then angry at the fairness of it. Your move?",
          options: [
            "Acknowledge the feeling without disputing it, separate venting from decisions, then return to next steps.",
            "Defend the decision point by point until they accept it.",
          ],
          feedback: [
            "Acknowledgement first keeps the channel open; decisions can be revisited once feeling is heard.",
            "Point-by-point defence turns delivery into debate. They do not need winning; they need hearing, then clarity.",
          ],
        },
        null,
      ],
    },
  ],
  responseTasks: [
    {
      prompt:
        "Recall a difficult message you handled. Which step — regulate, acknowledge, facts, next steps — made the difference? Quote your opening line.",
      placeholder: "“…” — the step that mattered was…",
    },
    {
      prompt:
        "Write a three-sentence plan for a hard conversation you expect: sentence 1 your regulation move, sentence 2 your acknowledgement opener, sentence 3 your concrete next step.",
      placeholder: "Sentence 1… Sentence 2… Sentence 3…",
    },
    {
      prompt:
        "Rewrite this blunt bad-news opener into a structured one: “Yeah, the contract is cancelled. Sorry.” Include fact, impact acknowledgement, and next step.",
      placeholder: "Your rewritten opener…",
    },
    {
      prompt:
        "Quote the exact sentence from a tense exchange where paraphrasing changed the temperature — yours or theirs. What did it name?",
      placeholder: "“…” — it changed things because…",
    },
    {
      prompt:
        "Write your personal pause script: the exact inner sentence you will say to regulate yourself before the next hard conversation.",
      placeholder: "When it gets tense I will tell myself: “…”",
    },
  ],
  deepDive:
    "Deep-dive practice: rehearse one difficult message out loud before delivering it — facts, impact, next steps — until the opening sentence is calm and plain. OpenLearn's Week 6 sequence is regulation first (manage your emotions), then collaboration (work with, not against, the other person), then structure. Add a timing decision: deliver when the receiver can absorb it, not when your courage peaks. Source concepts adapted from OpenLearn, Effective communication in the workplace, The Open University, Week 6.",
  reflectionPrompt:
    "Where could you practise {title} this week, and what evidence — a completed hard conversation, a repaired exchange — would tell you the sequence is becoming habit?",
  keyTakeaway:
    "A useful {title} practice: regulate yourself first, acknowledge the other person's position accurately, then deliver facts, impact, and next steps in that order.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt:
        "Recall the structure of a well-delivered difficult message before you flip each card.",
      items: [],
      pairs: [
        {
          term: "Regulate first",
          definition:
            "Name your emotion silently and buy thinking time before you speak.",
        },
        {
          term: "Acknowledge accurately",
          definition:
            "Paraphrase the other person's position and feeling before your own.",
        },
        {
          term: "Facts, plainly",
          definition:
            "Bad news stated clearly in the open — no hinting, no burying.",
        },
        {
          term: "Next steps, concrete",
          definition:
            "What happens now, who owns it, by when — confirmed before closing.",
        },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea about emotional regulation.",
      items: [],
      blankedSentence:
        "Before responding in a charged moment, silently ______ the emotion — naming it recruits thought over reflex.",
      answer: "label",
      alternates: ["name"],
      hint: "OpenLearn's emotion management starts inside: identify what you feel before you choose what you say.",
      explanation:
        "Labelling (“I am annoyed because I feel blindsided”) is data, not indulgence — it informs the response you choose next.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put delivering bad news in order.",
      items: [
        "Regulate yourself: name the emotion, pause",
        "State the fact plainly, without hints",
        "Pause for their reaction and acknowledge its impact",
        "Agree concrete next steps, owners, and dates",
        "Confirm the agreed step before closing",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each move: does it de-escalate, or escalate?",
      items: [],
      buckets: ["De-escalates", "Escalates"],
      pairs: [
        {
          term: "“This has cost you a selling day — that's serious.”",
          definition: "De-escalates",
        },
        {
          term: "Matching the caller's volume point for point",
          definition: "Escalates",
        },
        {
          term: "“I can hear we're both heated; let's restart in twenty minutes.”",
          definition: "De-escalates",
        },
        {
          term: "Silent transfer to another department",
          definition: "Escalates",
        },
        {
          term: "Defending every decision while they vent",
          definition: "Escalates",
        },
        {
          term: "Paraphrasing their position before your own",
          definition: "De-escalates",
        },
      ],
      explanation:
        "De-escalation acknowledges stakes and slows pace; escalation mirrors heat or abandons the exchange.",
    },
    match: {
      kind: "match",
      prompt:
        "Match each challenging situation with the first move that fits it.",
      items: [],
      pairs: [
        {
          term: "Angry customer shouting",
          definition: "Lower pace, paraphrase impact, offer immediate fix",
        },
        {
          term: "Sharing bad news",
          definition: "Fact plainly first, pause, acknowledge, then next steps",
        },
        {
          term: "Challenging an opposing view",
          definition: "Disagree with the position, invite their reasoning",
        },
        {
          term: "Your own temper rising",
          definition:
            "Name it silently, one breath, then paraphrase before replying",
        },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement:
        "Better communication can prevent challenging situations, not only resolve them.",
      items: [],
      sentences: [
        "Difficult conversations are an unavoidable part of management.",
        "using communication skills to work collaboratively can help minimise conflict in the first place.",
        "Sharing bad news is always painful for the deliverer.",
        "Leaders and followers sometimes disagree about direction.",
      ],
      answer:
        "using communication skills to work collaboratively can help minimise conflict in the first place.",
      explanation:
        "The supporting sentence states prevention explicitly — collaborative communication reduces conflict before it forms.",
    },
    spotError: {
      kind: "spotError",
      prompt:
        "One habit worsens difficult conversations. Tap the sentence describing the error.",
      items: [],
      sentences: [
        "State bad news plainly, then pause for the reaction.",
        "Hint at bad news and let the other person guess.",
        "Acknowledge disappointment without arguing feelings away.",
        "Close with agreed next steps, owners, and dates.",
      ],
      answer: "Hint at bad news and let the other person guess.",
      explanation:
        "Hinting forces the receiver to do the emotional work of discovery, then feel ambushed — plain facts respect them more.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt:
        "Compare delivering bad news by hint with delivering it plainly, then judge the takeaway.",
      items: [],
      compareLeftTitle: "Hinting",
      compareRightTitle: "Plain and structured",
      compareLeft: [
        "Receiver guesses, then feels ambushed",
        "Sender's discomfort is outsourced",
        "No pause for honest reaction",
      ],
      compareRight: [
        "Fact stated first, disrespectfully only if handled coldly",
        "Pause lets feelings surface safely",
        "Next steps give the conversation somewhere to go",
      ],
      statement:
        "Plain delivery respects the receiver more than hinting does, even when the news is unwelcome.",
      statementTrue: true,
      explanation:
        "Clarity plus acknowledgement treats the receiver as capable of hearing hard facts — hinting protects the sender, not the receiver.",
    },
    judge: {
      kind: "judge",
      prompt:
        "True or false? Judge this statement about challenging conversations.",
      items: [],
      statement:
        "In a heated exchange, the fastest way to be heard is to raise your volume and interrupt.",
      statementTrue: false,
      explanation:
        "Volume and interruption escalate. Regulating your pace and paraphrasing accurately is what earns a hearing.",
    },
    cloze: {
      kind: "cloze",
      prompt:
        "Complete the key idea: choose the phrase that belongs in the blank.",
      items: [],
      blankedSentence:
        "When your emotions run high, the first communication skill to use is managing ______.",
      options: [
        "your own emotions",
        "the agenda",
        "their vocabulary",
        "the seating plan",
      ],
      answer: "your own emotions",
      explanation:
        "Week 6 begins inside: techniques for managing your emotions precede techniques for handling the other person.",
    },
  },
  quiz: [
    {
      prompt: "What is the recommended first step in a heated exchange?",
      options: [
        "State your position firmly and completely",
        "Manage your own emotion — name it, pause, then respond",
        "Match the other person's intensity",
        "Transfer the conversation to email",
      ],
      correctOption: 1,
      explanation:
        "OpenLearn's Week 6 places emotion management before conversation technique: regulated senders choose responses; flooded ones discharge.",
      optionExplanations: [
        "Not quite — position-first while flooded usually widens the conflict.",
        "Correct — name, pause, choose: the sequence that protects every later step.",
        "Not quite — mirroring heat escalates the exchange.",
        "Not quite — channel-switching without regulation just moves the heat into writing.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "Which opening best delivers bad news?",
      options: [
        "“So… about the thing… we may need to talk.”",
        "“The contract is cancelled, effective Friday. I know this hits your team's plans — let's talk through what happens next.”",
        "“Great news and bad news — the bad news is the contract.”",
        "No opening — send the termination letter at 17:00 Friday.",
      ],
      correctOption: 1,
      explanation:
        "Fact plainly, impact acknowledged, next steps offered — structure carries what emotion would otherwise spill.",
      optionExplanations: [
        "Not quite — hinting outsources discovery and breeds ambush feelings.",
        "Correct — plain fact, empathic acknowledgement, forward path.",
        "Not quite — the sandwich reads as manipulation around unwelcome facts.",
        "Not quite — timing plus channel combine arrogance with absence.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt:
        "A customer is shouting. Which response most likely de-escalates?",
      options: [
        "“Calm down — it's not my fault.”",
        "“This has cost you a selling day; that's serious. Here's what I can fix now.”",
        "“Please stop shouting or I will hang up.”",
        "Silence until they finish, then your prepared script.",
      ],
      correctOption: 1,
      explanation:
        "Paraphrasing impact acknowledges stakes — what anger is demanding — and a concrete fix channels the energy.",
      optionExplanations: [
        "Not quite — “calm down” dismisses the feeling and assigns blame.",
        "Correct — acknowledgement plus agency, at a lowered pace.",
        "Not quite — ultimatums escalate; boundaries need a calm delivery.",
        "Not quite — endurance without acknowledgement feels like stonewalling.",
      ],
      sourceLessonIndex: 6,
    },
    {
      prompt: "How should you challenge an opposing view?",
      options: [
        "Attack the person's competence to win the point",
        "Disagree with the position, accurately paraphrase their reasoning, then invite theirs",
        "Stay silent to keep the peace",
        "Escalate to your manager immediately",
      ],
      correctOption: 1,
      explanation:
        "Challenging positions while accurately representing the other side keeps collaboration possible after disagreement.",
      optionExplanations: [
        "Not quite — personal attack converts debate into defence.",
        "Correct — position-focused, paraphrase-first challenge.",
        "Not quite — silence preserves comfort and loses the decision.",
        "Not quite — escalation before direct challenge abdicates the conversation.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt: "When is pausing a heated conversation the right move?",
      options: [
        "Never — pausing is avoidance",
        "When you name the restart time and the reason, rather than storming out",
        "Only after you have had the last word",
        "When the other person is right",
      ],
      correctOption: 1,
      explanation:
        "A named pause (“restart at three”) is timing as a communication choice — different from avoidance because it commits to return.",
      optionExplanations: [
        "Not quite — regulated timing is a Week 6 technique, not evasion.",
        "Correct — named reason plus restart time makes the pause credible.",
        "Not quite — last-word traps entrench positions.",
        "Not quite — pauses regulate emotion regardless of who is right.",
      ],
      sourceLessonIndex: 3,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 7 — Influence with integrity (OpenLearn Weeks 3–4)           */
/* ------------------------------------------------------------------ */

const MODULE_7: ModuleEnhancement = {
  headings: ["Influence without manipulation", "Honest framing: interests, options, evidence", "Make your next pitch checkable", "The persuasive message that stayed honest", "Practise through a small experiment", "Use the simulation and transfer", "Influence at work: meetings, managers, clients", "Deep Dive", "Worked Example", "Key Takeaway", "Reflection Prompt"],
  lessonTitles: ["Influence you can defend", "Interests, options, and honest framing", "Evidence versus pressure", "Building proposals people can check", "Case study: the pitch that stayed honest", "Audit your last attempt at influence", "Field note: make one request fully checkable"],

  sections: [
    `Influence is not volume, rank, or clever wording. This module, **{title}**, follows OpenLearn's Weeks 3 and 4 — verbal and non-verbal communication, meetings, presentations, and networking — and treats influence as earned, voluntary consideration. People grant it when your words, tone, body language, preparation, and conduct point in the same direction, and when the other person's interests are visibly respected. Integrity is not a brake on influence; it is the source of its durability.`,
    `Congruence is the mechanism. A confident claim delivered with hesitant tone, wandering eyes, and a shrinking posture sends two messages, and receivers usually believe the non-verbal one. Meetings add structure: a stated purpose, contributions invited equitably, decisions summarised before closing. Presentations work when one clear message is carried by evidence and a human opening, not by slide volume. Networking, in turn, is influence over time: remember, follow up, and give value before asking for it.`,
    `Try this congruence check before your next meeting or presentation. Write your one-sentence message. Then ask: does my tone say the same thing? Does my posture and pace say the same thing? Have I prepared the evidence my strongest listener would request? If any channel disagrees, fix the channel — rehearse the opening aloud, sit or stand to project steadiness, cut the third supporting point that weakens the first two.`,
    `Peter presented 42 slides to a funding panel, reading the text aloud while the panel checked phones. He rebuilt the talk around one sentence — “This programme keeps 300 girls in school for under KES 40 per girl per week” — one story, two evidence slides, and a direct invitation to respond. Same facts, congruent channels, prepared invitation. The panel's questions changed from polite to commercial within five minutes.`,
    `Your experiment: in your next meeting or presentation, state your one-sentence message in the first minute, deliberately use one congruent non-verbal signal (steady pace, open posture, eye contact across the room), and invite a response before your final point. Afterwards, note which non-verbal signals the room returned to you — nodding, leaning in, questions. That is feedback you can learn from.`,
    `The simulation puts you in two influence tests: a presentation losing its room, and a meeting where a senior voice is closing down your proposal. Notice that neither rewards louder self-assertion. Both reward congruence, evidence, and an invitation the other side can accept without losing face.`,
    `In practice, {title} looks like chairing so decisions are summarised, presenting so one message survives the journey home, and networking so people remember you as useful rather than pushy. It also means ethical restraint: no manufactured urgency, no selective omission of material facts, no borrowed credibility. Influence built on trickery spends trust faster than it earns decisions.`,
    `Go deeper on networking as long-horizon influence. OpenLearn's Week 4 treats networking as communication with a future: short, prepared exchanges; genuine curiosity about the other person's work; a specific follow-up that adds value within days. Integrity in networking is remembering accurately — names, interests, promises — and closing loops you opened. Source concepts adapted from OpenLearn, Effective communication in the workplace, The Open University, Weeks 3 and 4.`,
    `Context: a junior analyst's proposal is waved away by a senior manager in a meeting. Move: she paraphrases his concern (“cost risk in quarter one”), presents one page of evidence on mitigation, and invites the decision criteria he would accept. Result: the proposal is not adopted on the spot, but it is minuted for review — influence as a second hearing, earned without confrontation.`,
    `A useful {title} practice: one clear message, congruent verbal and non-verbal channels, evidence ready, and an invitation the other side can accept with dignity.`,
    `Recall a meeting or presentation where your channels disagreed — words confident, body hesitant, or vice versa. Which signal did the room believe, and what will you align first next time?`,
  ],
  objectives: [
    "Align verbal and non-verbal signals so tone, posture, pace, and words deliver one congruent message.",
    "Run meetings and presentations that invite equitable contribution and end with summarised decisions.",
    "Build influence ethically through preparation, evidence, honest framing, and reliable networking follow-through.",
  ],
  examples: [
    {
      context:
        "A presenter reads 42 dense slides aloud while a funding panel checks phones and waits for the end.",
      move: "Rebuilt around one sentence, one story, two evidence slides, and a direct invitation to respond.",
      result:
        "Questions turn commercial within five minutes; the same facts now carry weight.",
    },
    {
      context:
        "A junior analyst's proposal is waved away in a meeting by a senior manager.",
      move: "She paraphrases his cost concern, shows one page of mitigation evidence, and asks what criteria would earn approval.",
      result:
        "The proposal is minuted for review — a second hearing earned without confrontation.",
    },
  ],
  simulations: [
    {
      prompt:
        "Halfway through your presentation, you notice phones out and eyes glazing. What is your best next move?",
      options: [
        "Pause, name the problem you are solving in one sentence, offer one piece of evidence, and invite a question.",
        "Add more slides and speak faster to finish sooner.",
        "Read the remaining text louder so nobody can miss it.",
      ],
      feedback: [
        "Consequence: a pause resets attention; a single clear message plus invitation converts an audience back into participants.",
        "Consequence: more density deepens disengagement. Speed is not a channel repair.",
        "Consequence: volume repeats the words but not the connection. The room hears a louder monologue, not a message.",
      ],
      followUps: [
        {
          prompt:
            "A panel member asks a hard question you did not prepare. Best response?",
          options: [
            "Acknowledge the question's force, answer with the evidence you have, and commit to a dated follow-up for the rest.",
            "Bluff smoothly and change the subject.",
          ],
          feedback: [
            "Honest limits plus a dated commitment protect credibility — the asset influence spends last and needs longest.",
            "Bluffing trades a small embarrassment now for a large trust loss when the gap surfaces.",
          ],
        },
        null,
        null,
      ],
    },
    {
      prompt:
        "In a meeting, a senior colleague keeps dismissing your proposal. What first move defends it with integrity?",
      options: [
        "Interrupt with your strongest statistic before he finishes.",
        "Withdraw quietly and email him tonight instead.",
        "Paraphrase his concern accurately, present one piece of mitigation evidence, and ask what criteria would convince him.",
      ],
      feedback: [
        "Consequence: interruption wins a sentence and loses the room. Now the contest is about manners, not merit.",
        "Consequence: email after dismissal may work, but the public record still shows the proposal dying unexamined.",
        "Consequence: accurate paraphrase proves you heard the real objection, and asking for criteria turns dismissal into a test you can meet.",
      ],
      followUps: [
        null,
        null,
        {
          prompt:
            "He names a criterion: evidence from one pilot term. Your move?",
          options: [
            "Agree the pilot scope, owner, and review date aloud, and summarise the decision for the minutes.",
            "Say you will “see what you can do” without committing to anything.",
          ],
          feedback: [
            "A summarised, dated commitment converts influence into a shared next step the room can hold you both to.",
            "Vagueness spends the hearing you just earned. Name the scope, owner, and date.",
          ],
        },
      ],
    },
  ],
  responseTasks: [
    {
      prompt:
        "Recall a time your words and body language disagreed. Quote the words; describe the signal the room probably believed.",
      placeholder: "Words: “…” Signal: …",
    },
    {
      prompt:
        "Write your one-sentence message for your next meeting or presentation, plus the evidence you will have ready if challenged.",
      placeholder: "My one sentence is… My evidence is…",
    },
    {
      prompt:
        "Draft a networking follow-up message: one specific value offer from your last conversation, no generic “let's keep in touch”.",
      placeholder: "Write the follow-up you will actually send…",
    },
    {
      prompt:
        "Rewrite this manipulative line honestly: “Everyone else has already agreed — only you are holding us back.” Keep the urgency, remove the pressure and false consensus.",
      placeholder: "Your honest rewrite…",
    },
    {
      prompt:
        "List the non-verbal feedback you will watch for in your next presentation (leaning in, questions, phone use). What will each signal tell you?",
      placeholder: "If I see… it means… I will…",
    },
  ],
  deepDive:
    "Deep-dive practice: record yourself presenting for sixty seconds — phone video is enough. Watch with the sound off first: does posture, pace, and gesture agree with the words? Then listen with the picture off: does tone carry confidence and pauses? Fix one channel only this week. OpenLearn's Weeks 3 and 4 pair verbal/non-verbal congruence with meeting and presentation structure; the recording makes both visible. Source concepts adapted from OpenLearn, Effective communication in the workplace, The Open University, Weeks 3 and 4.",
  reflectionPrompt:
    "Where could you practise {title} this week, and what evidence — questions asked, decisions summarised, follow-ups returned — would tell you congruence is improving?",
  keyTakeaway:
    "A useful {title} practice: one clear message, congruent verbal and non-verbal channels, evidence ready, and an invitation the other side can accept with dignity.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt:
        "Recall the building blocks of congruent influence before you flip each card.",
      items: [],
      pairs: [
        {
          term: "Congruence",
          definition:
            "Words, tone, posture, and pace delivering the same message.",
        },
        {
          term: "One-sentence message",
          definition:
            "The single claim your audience should carry out of the room.",
        },
        {
          term: "Meeting summary",
          definition:
            "Decisions, owners, and dates stated aloud before closing.",
        },
        {
          term: "Networking follow-through",
          definition:
            "A specific, valuable follow-up within days — remembering names, interests, and promises.",
        },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea about congruence.",
      items: [],
      blankedSentence:
        "When words and body language disagree, receivers usually believe the ______ signal.",
      answer: "non-verbal",
      alternates: ["nonverbal"],
      hint: "Confident words with hesitant posture send two messages — the room tends to trust the one it can see.",
      explanation:
        "Congruence is influence's credibility engine: align tone, pace, and posture with the words or the room discounts the words.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put preparing an influential presentation in order.",
      items: [
        "Write the one-sentence message",
        "Gather the evidence your toughest listener would request",
        "Rehearse the opening aloud for tone and pace",
        "Open with the message, then evidence, then invitation",
        "Summarise the decision or next step before closing",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt:
        "Sort each behaviour: does it build ethical influence, or spend it?",
      items: [],
      buckets: ["Builds influence", "Spends influence"],
      pairs: [
        {
          term: "Stating decision criteria and inviting them",
          definition: "Builds influence",
        },
        {
          term: "Manufactured urgency to force a yes",
          definition: "Spends influence",
        },
        {
          term: "Summarising decisions, owners, and dates aloud",
          definition: "Builds influence",
        },
        {
          term: "Reading dense slides aloud, louder",
          definition: "Spends influence",
        },
        {
          term: "Specific networking follow-up within days",
          definition: "Builds influence",
        },
        {
          term: "Interrupting to win the sentence",
          definition: "Spends influence",
        },
      ],
      explanation:
        "Influence compounds through congruence, evidence, and follow-through; pressure and performance spend the trust it needs.",
    },
    match: {
      kind: "match",
      prompt: "Match each setting with the move that fits it.",
      items: [],
      pairs: [
        {
          term: "A presentation losing the room",
          definition: "Pause, restate one message, invite a question",
        },
        {
          term: "A meeting dominated by one voice",
          definition: "Chair summarises and invites quieter contributors",
        },
        {
          term: "A new professional contact",
          definition: "Short prepared exchange, then a specific follow-up",
        },
        {
          term: "A hard question you cannot answer",
          definition: "Answer what you can, commit to a dated follow-up",
        },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement:
        "In meetings, influence depends on structure, not just speaking skill.",
      items: [],
      sentences: [
        "Confident people naturally lead every meeting they attend.",
        "Chairing so decisions are summarised turns contributions into outcomes the room can act on.",
        "Presentations succeed when slides contain complete information.",
        "Networking is mostly about collecting contacts quickly.",
      ],
      answer:
        "Chairing so decisions are summarised turns contributions into outcomes the room can act on.",
      explanation:
        "The supporting sentence locates influence in structure — purpose, invitation, summary — rather than personal volume.",
    },
    spotError: {
      kind: "spotError",
      prompt:
        "One habit breaks congruence. Tap the sentence describing the error.",
      items: [],
      sentences: [
        "Rehearse the opening aloud so tone matches words.",
        "State one clear message, then support it with evidence.",
        "Say “I am completely confident” while avoiding eye contact and rushing.",
        "Close by summarising decisions, owners, and dates.",
      ],
      answer:
        "Say “I am completely confident” while avoiding eye contact and rushing.",
      explanation:
        "The words claim confidence while pace and gaze deny it — receivers believe the non-verbal channel, so congruence must be rehearsed, not announced.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt:
        "Compare pressure-based influence with invitation-based influence, then judge the takeaway.",
      items: [],
      compareLeftTitle: "Pressure",
      compareRightTitle: "Invitation",
      compareLeft: [
        "Manufactured urgency and false consensus",
        "Wins the sentence, loses trust",
        "Decisions unravel after the meeting",
      ],
      compareRight: [
        "Evidence, criteria, and a face-saving route to yes",
        "Wins a hearing that survives scrutiny",
        "Summarised commitments hold afterwards",
      ],
      statement:
        "Invitation-based influence lasts longer because its agreements survive outside the room.",
      statementTrue: true,
      explanation:
        "Decisions people accept with dignity get implemented; pressured yeses get revisited, resisted, or quietly dropped.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about influence.",
      items: [],
      statement:
        "Ethical restraint — no fabricated urgency, no selective omission — weakens influence.",
      statementTrue: false,
      explanation:
        "Restraint is influence's durability: honest framing and disclosed limits make agreements that hold, which is the point of influence.",
    },
    cloze: {
      kind: "cloze",
      prompt:
        "Complete the key idea: choose the phrase that belongs in the blank.",
      items: [],
      blankedSentence:
        "Effective presentations carry one clear message, supported by evidence, rather than ______.",
      options: [
        "slide volume",
        "higher volume",
        "longer agendas",
        "more meetings",
      ],
      answer: "slide volume",
      explanation:
        "A room remembers one sentence plus evidence; forty-two slides deliver information and lose the argument.",
    },
  },
  quiz: [
    {
      prompt:
        "Your words say you are confident, but your pace is rushing and your gaze avoids the room. What will listeners most likely believe?",
      options: [
        "The confident words, because words outrank delivery",
        "The non-verbal signals — rushed pace and avoided gaze",
        "Whichever channel is loudest",
        "Nothing; listeners cannot judge delivery",
      ],
      correctOption: 1,
      explanation:
        "Receivers trust the congruent channel — usually the visible one — so rehearsal must align tone, pace, and posture with words.",
      optionExplanations: [
        "Not quite — delivery is precisely what listeners weight when channels conflict.",
        "Correct — incongruence discounts the words.",
        "Not quite — loudness is not the deciding channel.",
        "Not quite — audiences read non-verbal signals constantly, accurately or not.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "A presentation is losing its room. Best next move?",
      options: [
        "Speak faster to reach the end",
        "Pause, restate the one-sentence message, give one evidence point, invite a question",
        "Add the appendix slides",
        "Apologise profusely and continue",
      ],
      correctOption: 1,
      explanation:
        "A pause plus one clear message and an invitation converts spectators back into participants.",
      optionExplanations: [
        "Not quite — speed deepens the disengagement it responds to.",
        "Correct — structure and invitation repair attention.",
        "Not quite — more density is the disease, not the cure.",
        "Not quite — apology spends attention without restoring a message.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt:
        "How does a chair build influence in a meeting without dominating it?",
      options: [
        "Speaking longest so expertise is visible",
        "Stating purpose, inviting equitable contribution, and summarising decisions with owners and dates",
        "Deferring all structure to the most senior voice",
        "Collecting agreement silently without summary",
      ],
      correctOption: 1,
      explanation:
        "Meeting influence is structural: purpose, invitation, and summary turn talk into owned outcomes.",
      optionExplanations: [
        "Not quite — airtime is not influence, and it starves other evidence.",
        "Correct — the summary is where influence becomes durable.",
        "Not quite — abdication lets hierarchy replace the agenda.",
        "Not quite — silent assumed agreement is how decisions evaporate.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt: "Which networking behaviour is influence with integrity?",
      options: [
        "Collecting many contacts quickly with no follow-up",
        "A specific, valuable follow-up within days, honouring names, interests, and promises",
        "Manufactured urgency to secure a favour",
        "Borrowing a prestigious name-drop in every introduction",
      ],
      correctOption: 1,
      explanation:
        "Networking influence compounds through remembered detail and closed loops — value first, asks later and honestly.",
      optionExplanations: [
        "Not quite — a contact list without follow-through is trivia, not a network.",
        "Correct — follow-through is the ethical engine of networking.",
        "Not quite — pressure spends trust the network has not yet granted.",
        "Not quite — borrowed credibility collapses on first verification.",
      ],
      sourceLessonIndex: 6,
    },
    {
      prompt:
        "A senior colleague dismisses your proposal in a meeting. The integrity-preserving first move is:",
      options: [
        "Interrupt with your best statistic",
        "Paraphrase his concern, present mitigation evidence, and ask what criteria would convince him",
        "Withdraw and complain afterwards",
        "Match his certainty tone for tone",
      ],
      correctOption: 1,
      explanation:
        "Accurate paraphrase plus criteria-seeking converts dismissal into a testable standard — influence without escalation.",
      optionExplanations: [
        "Not quite — interruption makes manners the contest.",
        "Correct — you earn a second hearing by hearing him first.",
        "Not quite — withdrawal forfeits the room's record.",
        "Not quite — competing certainty reads as rivalry, not evidence.",
      ],
      sourceLessonIndex: 5,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 8 — Feedback conversations                                   */
/* ------------------------------------------------------------------ */

const MODULE_8: ModuleEnhancement = {
  headings: ["Feedback is a conversation, not a verdict", "Observe, impact, request, agree", "Give one piece of feedback this week", "Vague feedback, rewritten usable", "Practise through a small experiment", "Use the simulation and transfer", "Receiving feedback so it can land", "Deep Dive", "Worked Example", "Key Takeaway", "Reflection Prompt"],
  lessonTitles: ["Feedback: information, not verdict", "The feedback conversation: observe, impact, request", "Giving feedback people can use", "Receiving feedback without defensiveness", "Case study: turning 'communicate better' into usable feedback", "Plan one feedback conversation", "Field note: deliver one piece of usable feedback"],

  sections: [
    `Feedback is where communication becomes development — or where it becomes damage. This module, **{title}**, treats feedback as a two-way conversation you can structure: a specific observation, its impact, and a clear request; then listening that lets the other person respond, clarify, or disagree. Done well, feedback is neither praise sandwich nor ambush. It is accurate, timely, and usable.`,
    `Vague feedback cannot be acted on. “Be more professional” and “try harder” name no behaviour, so they produce shame without direction. Usable feedback follows a simple sentence shape: in this situation, this behaviour occurred; its impact was this; going forward, I am asking for that. Specificity is kindness — it gives the other person something concrete to change, keep, or contest.`,
    `Timing and privacy carry the rest. Corrective feedback lands best close to the event, in private, when the receiver can still picture the moment. Praise, by contrast, can be public and specific — naming the behaviour and its impact doubles its teaching value. Either way, end by inviting response: “How does that match your view?” Feedback that forbids reply is a verdict, not a conversation.`,
    `Her manager told Brian only, “Your professionalism needs work.” Six weeks later nothing had changed, because nothing had been specified. Rebuilt — “In Tuesday's client call you interrupted your colleague three times; the client then stopped raising concerns. Next time, hold questions to the clarifications round” — the same message took twenty seconds and Brian changed the behaviour that week. The criticism did not soften; the information arrived.`,
    `Your experiment: give one piece of feedback this week using situation–behaviour–impact–request, then stop talking and invite their view. If you are receiving feedback, practise the receiver's sequence instead: listen fully, paraphrase what you heard, ask one clarifying question, then choose your response. Note which felt harder — giving or receiving — and what that teaches you.`,
    `The simulation gives you both seats. First you deliver feedback to a defensive colleague; then you receive vague, unfair-feeling feedback from a manager. In each branch, your choice shows whether the conversation produces change, compliance theatre, or conflict — and the follow-up tests your recovery move.`,
    `In practice, {title} shows up in appraisal meetings, peer reviews, coaching conversations, and the corridor after a client call. The habits are portable: behaviour not personality, impact not intention-guessing, request not wish, invitation to respond. Receiving well is equally skilled: separate the delivery's clumsiness from the data's possible truth, and check the data before defending the delivery.`,
    `Go deeper on receiving. OpenLearn's Week 2 pairs feedback with active listening: paraphrase the giver's point before evaluating it, ask what evidence sits behind a judgement, and thank specifically for the usable part. Defensiveness usually protects identity; paraphrase protects accuracy. You can thank someone for a clumsy message and still dispute its fairness — in that order. Source concepts adapted from OpenLearn, Effective communication in the workplace, The Open University, Week 2.`,
    `Context: a teacher tells a colleague, “Parents complain about you.” Move: the colleague, instead of defending, paraphrases — “You are hearing that my parent communication feels distant?” — and asks for one concrete example. Result: the example is about unreturned messages, not attitude — actionable, and far less personal than feared.`,
    `A useful {title} practice: name the behaviour, state the impact, make the request — then listen. Receiving: paraphrase first, clarify second, decide third.`,
    `Recall feedback you gave or received that changed behaviour — or failed to. Was the behaviour named specifically enough to act on, and did the receiver get to respond?`,
  ],
  objectives: [
    "Deliver feedback as situation, behaviour, impact, and request — specific enough to act on.",
    "Invite response in feedback conversations and listen actively while the other person processes or disputes.",
    "Receive feedback skilfully: paraphrase, clarify the evidence, then decide how to respond.",
  ],
  examples: [
    {
      context:
        "“Your professionalism needs work” is delivered; six weeks later nothing has changed.",
      move: "Rebuilt specifically: the interrupted client call, its impact, and the exact behaviour requested next time.",
      result:
        "Behaviour changes within the week — the criticism did not soften, the information arrived.",
    },
    {
      context:
        "A teacher is told, “Parents complain about you,” and braces for a personality verdict.",
      move: "Paraphrases the concern and asks for one concrete example before responding.",
      result:
        "The issue proves to be unreturned messages — actionable, and far less personal than feared.",
    },
  ],
  simulations: [
    {
      prompt:
        "You must tell a defensive colleague that his interruptions in client calls are causing problems. How do you open?",
      options: [
        "“In Tuesday's call you interrupted your colleague three times; afterwards the client stopped raising concerns. Next call, hold questions to the clarifications round — how does that land?”",
        "“You need to be more professional in meetings.”",
        "Save it for the formal appraisal in three months.",
      ],
      feedback: [
        "Consequence: situation, behaviour, impact, request — and an invitation. He can picture the moment, see the effect, and respond without a personality trial.",
        "Consequence: “professional” names no behaviour, so there is nothing specific to change, keep, or contest. Shame without direction.",
        "Consequence: three months of repeated impact, plus a receiver who cannot picture which moments you mean. Delay is vagueness compounded.",
      ],
      followUps: [
        {
          prompt:
            "He pushes back: “The client was wrong anyway.” Best next move?",
          options: [
            "Hold the behaviour–impact line without arguing about the client: “The interruptions are the issue either way — can we test the clarifications round next call?”",
            "Debate whether the client was right, point by point.",
          ],
          feedback: [
            "You anchored the conversation to observable behaviour and proposed a testable alternative — the feedback survives disagreement about everything else.",
            "Debating the client's correctness abandons the feedback for a trial neither of you can settle. Return to behaviour.",
          ],
        },
        null,
        null,
      ],
    },
    {
      prompt:
        "Your manager tells you, vaguely, “Your attitude in this team needs fixing.” You feel the defensiveness rise. What is your best move?",
      options: [
        "Defend immediately with a list of your achievements.",
        "Paraphrase and clarify: “So you are concerned about how I come across in the team — can you give me one recent example?”",
        "Agree meekly to end the discomfort.",
      ],
      feedback: [
        "Consequence: a defence list answers a charge that was never specified. You win points and learn nothing.",
        "Consequence: paraphrase buys accuracy. The example requested will either reveal usable data or vague discomfort — both are information.",
        "Consequence: meek agreement closes the conversation without learning what, if anything, to change.",
      ],
      followUps: [
        null,
        {
          prompt:
            "The example: you skipped Monday's stand-up without notice. Your best response?",
          options: [
            "Acknowledge that specific behaviour, state what you will do instead, and ask whether anything else sits behind the “attitude” label.",
            "Explain that Monday was chaotic and the label is unfair.",
          ],
          feedback: [
            "You separated the clumsy delivery from the specific, true data — accountability on behaviour, plus a check for anything larger.",
            "Context may be true, but leading with excuse trades the specific fix for a fairness debate. Behaviour first, context second.",
          ],
        },
        null,
      ],
    },
  ],
  responseTasks: [
    {
      prompt:
        "Recall feedback that changed your behaviour. Quote its exact specific line — the situation, behaviour, and impact named.",
      placeholder: "“…” — it worked because…",
    },
    {
      prompt:
        "Write a four-sentence feedback script for a real situation: situation, behaviour, impact, request. Then add the invitation sentence.",
      placeholder: "1… 2… 3… 4… Invitation: …",
    },
    {
      prompt:
        "Rewrite this vague line into usable feedback: “You need to communicate better.” Name the behaviour, impact, and request.",
      placeholder: "Your rewritten feedback…",
    },
    {
      prompt:
        "Quote the exact paraphrase you will use next time you receive feedback you want to reject. Paste it here and rehearse it aloud.",
      placeholder: "“So what you are saying is…”",
    },
    {
      prompt:
        "List where you give feedback too late or too vaguely. Choose one person and write the specific version you will deliver this week.",
      placeholder: "I avoid… This week I will tell…",
    },
  ],
  deepDive:
    "Deep-dive practice: audit your last three feedback attempts — given or received — against four tests: was a behaviour named? was impact stated? was a request made? was response invited? Score each out of four and repair the weakest test first in your next conversation. OpenLearn's Week 2 treats feedback as the closing half of active listening — information returned so both parties can adjust. Source concepts adapted from OpenLearn, Effective communication in the workplace, The Open University, Week 2.",
  reflectionPrompt:
    "Where could you practise {title} this week — giving or receiving — and what evidence, a changed behaviour or a calmer conversation, would tell you it is working?",
  keyTakeaway:
    "A useful {title} practice: name the behaviour, state the impact, make the request — then listen. Receiving: paraphrase first, clarify second, decide third.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall the shape of usable feedback before you flip each card.",
      items: [],
      pairs: [
        {
          term: "Situation",
          definition:
            "The specific moment — “in Tuesday's client call” — so the receiver can picture it.",
        },
        {
          term: "Behaviour",
          definition:
            "What observably happened, not a personality label like “unprofessional”.",
        },
        {
          term: "Impact",
          definition:
            "The effect on work, people, or outcomes that makes the request legitimate.",
        },
        {
          term: "Request + invitation",
          definition:
            "The specific behaviour asked for next, followed by “How does that land?”",
        },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea about why vague feedback fails.",
      items: [],
      blankedSentence:
        "“Be more professional” fails because it names no ______ for the receiver to change.",
      answer: "behaviour",
      alternates: ["behavior"],
      hint: "Usable feedback needs situation, behaviour, impact, request — three of those four are missing from a label.",
      explanation:
        "Labels describe identity; behaviour describes action. Only action can be changed, kept, or contested — so only behaviour gives feedback traction.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put giving feedback in order.",
      items: [
        "Name the situation and the observable behaviour",
        "State the impact plainly",
        "Make the specific request for next time",
        "Invite their response and listen fully",
        "Agree or test the alternative and summarise",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt:
        "Sort each line: is it usable feedback, or a label that blocks action?",
      items: [],
      buckets: ["Usable feedback", "Blocking label"],
      pairs: [
        {
          term: "“You interrupted three times in Tuesday's call; the client then stopped raising concerns.”",
          definition: "Usable feedback",
        },
        { term: "“You need a better attitude.”", definition: "Blocking label" },
        {
          term: "“Next call, hold questions to the clarifications round.”",
          definition: "Usable feedback",
        },
        { term: "“Try harder generally.”", definition: "Blocking label" },
        {
          term: "“The report reached me a day late; reviewers had no time to check figures.”",
          definition: "Usable feedback",
        },
        { term: "“Parents complain about you.”", definition: "Blocking label" },
      ],
      explanation:
        "Usable lines name behaviour and impact a receiver can picture and act on; labels assign identity and invite only defence or shame.",
    },
    match: {
      kind: "match",
      prompt: "Match each feedback moment with the move that fits it.",
      items: [],
      pairs: [
        {
          term: "Corrective feedback",
          definition: "Private, close to the event, behaviour–impact–request",
        },
        {
          term: "Praise worth repeating",
          definition: "Public and specific: behaviour plus impact named",
        },
        {
          term: "Feedback you want to reject",
          definition:
            "Paraphrase first, ask for one concrete example, then decide",
        },
        {
          term: "A defensive receiver",
          definition:
            "Anchor to observable behaviour and propose a testable alternative",
        },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement:
        "Specific feedback changes behaviour where vague criticism does not.",
      items: [],
      sentences: [
        "Her manager told Brian only, “Your professionalism needs work.”",
        "Six weeks later nothing had changed, because nothing had been specified.",
        "Brian is a sensitive employee who dislikes criticism.",
        "The rebuilt message was delivered in a formal appraisal meeting.",
      ],
      answer:
        "Six weeks later nothing had changed, because nothing had been specified.",
      explanation:
        "The sentence states the causal link: unspecified feedback produced no change, which the specific rebuild then reversed.",
    },
    spotError: {
      kind: "spotError",
      prompt:
        "One habit makes feedback unusable. Tap the sentence describing the error.",
      items: [],
      sentences: [
        "Name the situation so the receiver can picture the moment.",
        "State the impact before making the request.",
        "Tell someone to “be more professional” and expect change.",
        "Invite their response, then listen without interrupting.",
      ],
      answer: "Tell someone to “be more professional” and expect change.",
      explanation:
        "A personality label gives the receiver nothing observable to change, keep, or contest — specificity is what makes feedback usable.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt:
        "Compare verdict feedback with conversational feedback, then judge the takeaway.",
      items: [],
      compareLeftTitle: "Verdict feedback",
      compareRightTitle: "Conversational feedback",
      compareLeft: [
        "Labels identity: “attitude”, “professionalism”",
        "No invitation to respond or clarify",
        "Produces defence, shame, or silent compliance",
      ],
      compareRight: [
        "Names behaviour, impact, and request",
        "Invites response and corrects misunderstandings",
        "Produces a testable change both parties can review",
      ],
      statement:
        "Conversational feedback is tougher than verdict feedback, because it demands evidence from the giver too.",
      statementTrue: true,
      explanation:
        "Naming behaviour and impact exposes the giver's claims to checking — that accountability is what makes the receiver's change voluntary and durable.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about receiving feedback.",
      items: [],
      statement:
        "Thanking a giver for clumsy feedback commits you to accepting it as fair.",
      statementTrue: false,
      explanation:
        "You can thank for the usable data, paraphrase accurately, and still dispute fairness — in that order. Gratitude is not surrender.",
    },
    cloze: {
      kind: "cloze",
      prompt:
        "Complete the key idea: choose the phrase that belongs in the blank.",
      items: [],
      blankedSentence:
        "Usable feedback describes ______ and impact, then invites a response — it does not deliver a verdict on personality.",
      options: [
        "observable behaviour",
        "general impressions",
        "fixed traits",
        "team gossip",
      ],
      answer: "observable behaviour",
      explanation:
        "Behaviour can be pictured, changed, or contested; traits can only be defended. Feedback that changes behaviour starts with observation.",
    },
  },
  quiz: [
    {
      prompt: "Which feedback line is most likely to change behaviour?",
      options: [
        "“You need to be more professional.”",
        "“In Tuesday's call you interrupted three times; the client then stopped raising concerns. Next call, hold questions to the clarifications round.”",
        "“Everyone has noticed your attitude lately.”",
        "“Try harder on communication.”",
      ],
      correctOption: 1,
      explanation:
        "Situation, behaviour, impact, request — the receiver can picture, verify, and change exactly what is named.",
      optionExplanations: [
        "Not quite — “professional” is a label with no observable behaviour attached.",
        "Correct — specific, picturable, and actionable.",
        "Not quite — anonymous consensus is pressure, not information.",
        "Not quite — effort exhortation without a target behaviour changes nothing measurable.",
      ],
      sourceLessonIndex: 1,
    },
    {
      prompt: "What should follow the request in conversational feedback?",
      options: [
        "Immediate agreement, extracted before the receiver speaks",
        "An invitation to respond, listened to fully before you decide anything",
        "A summary of the receiver's flaws",
        "Silence until the appraisal meeting",
      ],
      correctOption: 1,
      explanation:
        "Invitation turns a verdict into a conversation; their response may correct your facts or supply the context your request needs.",
      optionExplanations: [
        "Not quite — extracted agreement is compliance theatre.",
        "Correct — “How does that land?” is part of the structure, not politeness.",
        "Not quite — a flaws inventory escalates from behaviour to identity.",
        "Not quite — delay converts feedback into archaeology.",
      ],
      sourceLessonIndex: 3,
    },
    {
      prompt:
        "You receive vague feedback — “Your attitude needs fixing” — and feel defensive. Best first move?",
      options: [
        "Recite your achievements in self-defence",
        "Paraphrase the concern and ask for one concrete recent example",
        "Agree immediately to end the discomfort",
        "Ask who else complained, by name",
      ],
      correctOption: 1,
      explanation:
        "Paraphrase buys accuracy; the requested example either reveals usable data or exposes vagueness — both are progress.",
      optionExplanations: [
        "Not quite — defence answers a charge that was never specified.",
        "Correct — clarify before deciding, paraphrase before evaluating.",
        "Not quite — meek agreement learns nothing at the cost of self-respect.",
        "Not quite — hunting sources replaces examining behaviour.",
      ],
      sourceLessonIndex: 6,
    },
    {
      prompt: "When does corrective feedback land best?",
      options: [
        "In the formal appraisal, months after the event",
        "Publicly, so the whole team learns the standard",
        "Close to the event, in private, while the moment is still picturable",
        "By email, so no response is possible",
      ],
      correctOption: 2,
      explanation:
        "Proximity makes the situation vivid and privacy protects dignity; praise, by contrast, gains from being public and specific.",
      optionExplanations: [
        "Not quite — delay turns specifics into contested memory.",
        "Not quite — public correction trades learning for humiliation.",
        "Correct — timely and private, with behaviour named.",
        "Not quite — no-response channels forbid the invitation feedback needs.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt:
        "A receiver disputes your feedback's fairness. What keeps the conversation productive?",
      options: [
        "Debating whether the original third party was right",
        "Anchoring to observable behaviour and proposing a testable alternative",
        "Escalating to rank immediately",
        "Withdrawing the feedback entirely",
      ],
      correctOption: 1,
      explanation:
        "Behaviour–impact–request survives disagreement about everything else; a small test converts argument into evidence.",
      optionExplanations: [
        "Not quite — the third party is not in the room to settle it.",
        "Correct — return to what was observable and testable.",
        "Not quite — rank settles power, not behaviour.",
        "Not quite — withdrawal teaches that heat deletes standards.",
      ],
      sourceLessonIndex: 2,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 9 — Cross-cultural communication (OpenLearn Week 7)          */
/* ------------------------------------------------------------------ */

const MODULE_9: ModuleEnhancement = {
  headings: ["Same words, different meanings", "Culture, context, and respectful checking", "Adapt one message for a new audience", "An idiom that didn't travel", "Practise through a small experiment", "Use the simulation and transfer", "Inclusive communication at work", "Deep Dive", "Worked Example", "Key Takeaway", "Reflection Prompt"],
  lessonTitles: ["Same words, different meanings", "Culture, context, and communication norms", "Checking understanding across difference", "Inclusive language and accessible messages", "Case study: the idiom that didn't travel", "Audit your messages for a global reader", "Field note: rewrite one message for a new audience"],

  sections: [
    `The same words do not land the same way in every culture, team, generation, or nervous system. This module, **{title}**, follows OpenLearn's Week 7: diversity of culture, disability, generation, and working arrangement changes how messages are decoded — directness, silence, eye contact, hierarchy, time, and channel preference all carry different meanings. The skill is not memorising national stereotypes. It is building messages and meetings that check understanding instead of assuming it.`,
    `Barriers multiply when several differences stack: idioms a second-language speaker must decode literally, a fast speaker without captions, a confident direct style read as rudeness by a more indirect colleague, or a freelancer who misses the corridor context everyone else absorbed. None of these is a defect in a person. Each is a design flaw in the communication when the sender could have anticipated it. Cultural humility — ask, observe the individual, adapt — outperforms cultural trivia every time.`,
    `Make one adaptation before your next mixed-audience message. Replace one idiom (“ballpark”, “circle back”) with plain language. Add a glossary line for necessary jargon. State where decisions will be recorded so nobody depends on corridor access. Offer two ways to respond — spoken and written. These small designs cost minutes and prevent the expensive misunderstandings that look, afterwards, like attitude problems.`,
    `Alya, a Nairobi-based analyst, wrote in a client review: “Interesting draft — perhaps we might revisit the approach.” Her Dutch colleague, Lars, read it as mild concern and proceeded; Alya had meant serious reservation, expressed indirectly to preserve harmony. The misunderstanding surfaced three weeks later as delay. Their fix was procedural, not personal: state concern level explicitly (“major concern”), and confirm critical messages by paraphrase. Directness became a team convention, not a personality contest.`,
    `Your experiment: audit one upcoming meeting or message for inclusion. Check four things — plain language, accessible format (captions, transcript, readable document), a written record of decisions, and at least two routes to contribute. Change one item before the meeting and note who uses the route you opened. Inclusion you can observe beats inclusion you merely intend.`,
    `The simulation tests two cross-cultural moments: feedback decoded at the wrong strength, and a remote freelancer missed by meeting design. In both, the winning move is rarely “try harder to understand them”. It is making the invisible explicit — concern levels, decision records, preferred formats — so understanding stops depending on cultural telepathy.`,
    `In practice, {title} includes disability access as ordinary design: communicate with the person directly, ask their preferred format rather than assuming, caption speech, describe visuals, and share materials in screen-reader-friendly documents. It includes generational humility too: channel preferences vary by individual far more than by birth year, so ask rather than label. Freelancers and remote colleagues need decisions written down because they have no corridor — design for the person who was not in the room.`,
    `Go deeper on non-verbal meaning. Eye contact signals honesty in one setting and challenge in another; silence can mean reflection, disagreement, or respect; punctuality norms turn ten minutes into data about character that was never intended. The corrective habit is the same as Week 2's active listening: treat your first interpretation as a hypothesis, paraphrase, and let the individual — not the stereotype — confirm it. Source concepts adapted from OpenLearn, Effective communication in the workplace, The Open University, Week 7.`,
    `Context: a hybrid team meeting leaves its deaf engineer outside the conversation; decisions form in side chat she cannot hear. Move: live captions on, decisions summarised in the shared document as they are made, and her contributions invited in chat and speech alike. Result: she catches a specification error the audio channel had missed — access improved the decision, not only the fairness.`,
    `A useful {title} practice: make meaning explicit — plain language, accessible formats, written decisions, and two routes to contribute — then confirm the individual's preference instead of assuming it.`,
    `Where in your communication does understanding depend on one culture's defaults — directness, silence, channel, or format? Which single explicit convention would include the person currently decoding hardest?`,
  ],
  objectives: [
    "Explain how culture, disability, generation, and remote or freelance arrangements shape decoding differently.",
    "Make meaning explicit with plain language, accessible formats, and written decision records.",
    "Confirm individual preferences by asking and paraphrasing, rather than applying cultural stereotypes.",
  ],
  examples: [
    {
      context:
        "“Interesting draft — perhaps we might revisit” means serious reservation to its writer, mild concern to its reader.",
      move: "The team adopts explicit concern levels and paraphrase-confirmation for critical messages.",
      result:
        "A three-week misunderstanding is replaced by a convention that survives both styles.",
    },
    {
      context:
        "A hybrid meeting forms decisions in fast speech and side chat that a deaf engineer cannot access.",
      move: "Live captions, decisions written into the shared document as made, contributions invited in speech and chat.",
      result:
        "She catches a specification error the audio channel missed — access improves the decision.",
    },
  ],
  simulations: [
    {
      prompt:
        "You wrote “Interesting draft, perhaps we might revisit the approach” to a colleague, meaning serious concern. She proceeded happily. What now?",
      options: [
        "Assume she understood and let the deadline sort it out.",
        "Clarify directly and kindly: name the concern level, present the specific issue, and invite her view.",
        "Reply-all correcting her enthusiasm in front of the team.",
      ],
      feedback: [
        "Consequence: politeness preserved the words and lost the meaning. The delay now arriving was scheduled by your indirectness.",
        "Consequence: you repair decoding without humiliation — explicit level, specific issue, genuine invitation. The lesson becomes a team convention, not a grudge.",
        "Consequence: public correction teaches the team that caution is punished. Future concerns will arrive even more indirectly, or not at all.",
      ],
      followUps: [
        null,
        {
          prompt:
            "She replies: “In my team, that phrasing would be praise. How direct should we be?”",
          options: [
            "Agree an explicit convention — concern levels stated plainly — and confirm critical messages by paraphrase.",
            "Tell her to simply adapt to your style from now on.",
          ],
          feedback: [
            "A shared convention beats competing defaults. You have turned a cultural mismatch into team infrastructure.",
            "One-way adaptation is hierarchy wearing cultural clothing. Conventions should be negotiated, not imposed.",
          ],
        },
        null,
      ],
    },
    {
      prompt:
        "A remote freelancer missed two decisions made in corridor talk after your hybrid meeting. She has delivered work against the old brief. First move?",
      options: [
        "Call her out in the next meeting for not keeping up.",
        "Send a concise written decision record, acknowledge the design gap, and agree async updates as standard.",
        "Assume freelancers should monitor internal channels themselves.",
      ],
      feedback: [
        "Consequence: public blame for a design flaw teaches concealment. Errors will be hidden longer next time.",
        "Consequence: the record repairs this brief; the async convention prevents the next one. Remote inclusion is a writing habit.",
        "Consequence: corridor knowledge is invisible by definition. Expecting absorption guarantees repeated misalignment.",
      ],
      followUps: [
        null,
        {
          prompt:
            "She replies warmly and asks others to copy her on decision threads. Your move?",
          options: [
            "Confirm the thread protocol with owners and dates, and summarise it in the project document.",
            "Treat it as a personal preference and continue as before.",
          ],
          feedback: [
            "You have converted one person's repair request into a team standard — exactly how inclusive systems grow.",
            "Unstandardised goodwill decays. Write the protocol where the next freelancer will find it.",
          ],
        },
        null,
      ],
    },
  ],
  responseTasks: [
    {
      prompt:
        "Recall a message decoded at the wrong strength. Which default — directness, silence, channel, or format — caused the gap? Quote the exact line.",
      placeholder: "“…” — the default at work was…",
    },
    {
      prompt:
        "Write a three-sentence inclusion plan for your next meeting: plain-language move, accessible-format move, second route to contribute.",
      placeholder: "Sentence 1… Sentence 2… Sentence 3…",
    },
    {
      prompt:
        "Rewrite this idiom-heavy line for an international, screen-reader-using audience: “Let's circle back on the ballpark figures after we touch base.”",
      placeholder: "Your plain-language rewrite…",
    },
    {
      prompt:
        "Quote the exact question you will ask a colleague or client about their preferred format — then paste it here as your reusable script.",
      placeholder: "“What format works best for you…?”",
    },
    {
      prompt:
        "List one decision from the last month that lived only in corridor or call memory. Who was excluded, and what written record would have included them?",
      placeholder: "Decision… Excluded… Record needed…",
    },
  ],
  deepDive:
    "Deep-dive practice: run an inclusion audit on one live project. List every recurring communication — meeting, chat, document, call — and mark who each format silently excludes: no captions, idiom-dense speech, corridor-only decisions, documents a screen reader cannot parse. Fix the single highest-impact item and measure the change in questions or corrections received. OpenLearn's Week 7 frames this as designing for diversity — culture, disability, generation, and freelance arrangements — rather than accommodating exceptions. Source concepts adapted from OpenLearn, Effective communication in the workplace, The Open University, Week 7.",
  reflectionPrompt:
    "Where could you practise {title} this week, and what evidence — a caught misunderstanding, a decision record used — would tell you explicit design is working?",
  keyTakeaway:
    "A useful {title} practice: make meaning explicit — plain language, accessible formats, written decisions, and two routes to contribute — then confirm the individual's preference instead of assuming it.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt: "Recall the inclusion-by-design moves before you flip each card.",
      items: [],
      pairs: [
        {
          term: "Explicit concern level",
          definition:
            "Stating “major concern” plainly instead of encoding strength in tone alone.",
        },
        {
          term: "Accessible format",
          definition:
            "Captions, transcripts, and screen-reader-friendly documents as standard, not favours.",
        },
        {
          term: "Written decision record",
          definition:
            "Decisions, owners, and dates in a shared document — including people outside the room.",
        },
        {
          term: "Two routes to contribute",
          definition:
            "Spoken and written, live and async — so participation is not rationed by format.",
        },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea about cultural humility.",
      items: [],
      blankedSentence:
        "Before assuming silence means agreement, ask about participation ______.",
      answer: "preferences",
      alternates: ["preference"],
      hint: "Harvard-style directness, indirectness, and silence are hypotheses about individuals — the person in front of you is the authority on themselves.",
      explanation:
        "Asking beats stereotyping: the individual's stated preference outranks any generalisation about their culture, generation, or disability.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put building an inclusive meeting in order.",
      items: [
        "Plan plain language and accessible materials in advance",
        "Offer captions, transcript, or readable documents by default",
        "Invite contributions through speech and writing",
        "Record decisions, owners, and dates as they are made",
        "Confirm understanding by paraphrase before closing",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt: "Sort each habit: does it include, or exclude?",
      items: [],
      buckets: ["Includes", "Excludes"],
      pairs: [
        {
          term: "Live captions and a shared decision document",
          definition: "Includes",
        },
        {
          term: "Idiom-dense updates with no glossary",
          definition: "Excludes",
        },
        {
          term: "Asking a colleague their preferred format",
          definition: "Includes",
        },
        {
          term: "Decisions surviving only in corridor talk",
          definition: "Excludes",
        },
        {
          term: "Two contribution routes: speech and writing",
          definition: "Includes",
        },
        {
          term: "Reading a generation's channel preference off their age",
          definition: "Excludes",
        },
      ],
      explanation:
        "Inclusion is designed explicitly; exclusion usually arrives as an unexamined default that only some participants can decode.",
    },
    match: {
      kind: "match",
      prompt: "Match each barrier with the design move that removes it.",
      items: [],
      pairs: [
        {
          term: "Concern strength lost between direct and indirect styles",
          definition: "State concern levels explicitly; paraphrase-confirm",
        },
        {
          term: "A deaf colleague outside fast speech",
          definition: "Live captions plus decisions written as made",
        },
        {
          term: "A freelancer missing corridor decisions",
          definition: "Written decision record and async update protocol",
        },
        {
          term: "Jargon blocking a second-language reader",
          definition: "Plain language plus a one-line glossary",
        },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement:
        "Culture shapes decoding, so key meaning must be made explicit.",
      items: [],
      sentences: [
        "Everyone in a professional team decodes direct feedback identically.",
        "“Interesting draft — perhaps we might revisit” meant serious reservation to its writer, mild concern to its reader.",
        "Silence in a meeting proves agreement with the proposal.",
        "Freelancers naturally absorb corridor decisions.",
      ],
      answer:
        "“Interesting draft — perhaps we might revisit” meant serious reservation to its writer, mild concern to its reader.",
      explanation:
        "The sentence shows identical words decoding at different strengths — the case for stating levels and confirming by paraphrase.",
    },
    spotError: {
      kind: "spotError",
      prompt:
        "One assumption creates exclusion. Tap the sentence describing the error.",
      items: [],
      sentences: [
        "Ask the individual their preferred format and channel.",
        "Treat quietness as proof of agreement.",
        "Share materials screen-reader users can actually parse.",
        "Write decisions where absent colleagues will find them.",
      ],
      answer: "Treat quietness as proof of agreement.",
      explanation:
        "Silence may signal reflection, respect, processing time, or an inaccessible format — treating it as agreement manufactures false consensus.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt:
        "Compare stereotype-led communication with preference-led communication, then judge the takeaway.",
      items: [],
      compareLeftTitle: "Stereotype-led",
      compareRightTitle: "Preference-led",
      compareLeft: [
        "Decodes people by culture, age, or disability label",
        "Guesses format instead of asking",
        "Misunderstandings surface as attitude problems",
      ],
      compareRight: [
        "Asks the individual and observes actual behaviour",
        "Designs formats and records by default",
        "Misunderstandings surface early, as design feedback",
      ],
      statement:
        "Preference-led communication is more reliable than stereotype-led communication, even within one culture.",
      statementTrue: true,
      explanation:
        "Individuals vary inside every group; asking the person in front of you beats applying a generalisation about their category.",
    },
    judge: {
      kind: "judge",
      prompt:
        "True or false? Judge this statement about diversity and communication.",
      items: [],
      statement:
        "Channel preference can be read reliably from a colleague's generation.",
      statementTrue: false,
      explanation:
        "OpenLearn's Week 7 warns against generation labels: preferences vary by individual. Ask, observe, adapt — do not infer from birth year.",
    },
    cloze: {
      kind: "cloze",
      prompt:
        "Complete the key idea: choose the phrase that belongs in the blank.",
      items: [],
      blankedSentence:
        "Accessible formats and written decision records treat inclusion as ______.",
      options: [
        "standard design",
        "a special favour",
        "an afterthought",
        "a legal burden only",
      ],
      answer: "standard design",
      explanation:
        "Captions, transcripts, and decision records help everyone — including the remote freelancer, the second-language reader, and the tired native speaker.",
    },
  },
  quiz: [
    {
      prompt:
        "A colleague's “perhaps we might revisit” meant serious concern to you but mild interest to them. Best fix?",
      options: [
        "Be more indirect next time to soften the blow",
        "State concern levels explicitly and paraphrase-confirm critical messages",
        "Assume directness always equals rudeness",
        "Let deadlines reveal meaning",
      ],
      correctOption: 1,
      explanation:
        "Encoding strength in tone alone fails across styles; explicit levels plus paraphrase make meaning checkable by everyone.",
      optionExplanations: [
        "Not quite — more indirectness widens the decoding gap.",
        "Correct — conventions beat telepathy.",
        "Not quite — directness is a style variable, not a character flaw.",
        "Not quite — deadline discovery is the expensive version of feedback.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt:
        "Which practice best includes a deaf colleague and a remote freelancer in the same meeting?",
      options: [
        "Speak slowly and hope both keep up",
        "Live captions, decisions written into a shared document as made, contributions welcomed in speech and chat",
        "Summarise orally at the end from memory",
        "Send minutes a week later",
      ],
      correctOption: 1,
      explanation:
        "Captions plus concurrent written decisions serve access and absence simultaneously — inclusion as standard design.",
      optionExplanations: [
        "Not quite — effort does not repair an inaccessible channel.",
        "Correct — both barriers fall to the same design.",
        "Not quite — memory summaries lose exactly the detail that mattered.",
        "Not quite — a week-late record cannot steer current work.",
      ],
      sourceLessonIndex: 6,
    },
    {
      prompt:
        "How should you treat a colleague's silence in a cross-cultural meeting?",
      options: [
        "As agreement, and move on",
        "As a hypothesis — invite their view through a second route, spoken or written",
        "As disengagement to be corrected publicly",
        "As a cultural trait to be noted in their file",
      ],
      correctOption: 1,
      explanation:
        "Silence carries different meanings — reflection, respect, disagreement, processing — so paraphrase and offer routes rather than assuming.",
      optionExplanations: [
        "Not quite — manufactured consensus is how decisions quietly die.",
        "Correct — interpret cautiously, invite explicitly.",
        "Not quite — public correction punishes a possibly inaccessible format.",
        "Not quite — filing traits replaces asking the individual.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "What is the culturally humble alternative to stereotyping?",
      options: [
        "Memorise national communication profiles",
        "Ask the individual's preferences, observe their behaviour, and confirm by paraphrase",
        "Treat everyone identically regardless of access needs",
        "Avoid mixed teams where possible",
      ],
      correctOption: 1,
      explanation:
        "Individuals outrank generalisations: stated preference and observed behaviour are the reliable data.",
      optionExplanations: [
        "Not quite — profiles mislead inside every culture's variation.",
        "Correct — humility plus verification.",
        "Not quite — identical treatment ignores real access differences.",
        "Not quite — avoidance abandons the professional reality Week 7 addresses.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt:
        "A freelancer worked from an outdated brief because decisions lived in corridor talk. The systemic fix is:",
      options: [
        "Chiding her attention to internal channels",
        "A written decision record plus an agreed async update protocol",
        "More corridor conversations she can overhear",
        "Requiring her in the office full-time",
      ],
      correctOption: 1,
      explanation:
        "Remote inclusion is a writing habit: decisions, owners, and dates recorded where absent colleagues actually look.",
      optionExplanations: [
        "Not quite — blame for a design flaw teaches concealment.",
        "Correct — repair the record, then standardise it.",
        "Not quite — she cannot overhear what she is not near.",
        "Not quite — presence mandates treat symptoms at maximum cost.",
      ],
      sourceLessonIndex: 6,
    },
  ],
};

/* ------------------------------------------------------------------ */
/* Module 10 — Communication capstone (OpenLearn Week 8 synthesis)     */
/* ------------------------------------------------------------------ */

const MODULE_10: ModuleEnhancement = {
  headings: ["Bring it together: your communication plan", "Audit, choose, practise, review", "Your seven-day communication experiment", "Capstone: a message that worked end-to-end", "Practise through a small experiment", "Use the simulation and transfer", "From this course into your workplace", "Deep Dive", "Worked Example", "Key Takeaway", "Reflection Prompt"],
  lessonTitles: ["Your communication audit", "Choose your growth edge", "Build your personal communication plan", "Practise under realistic pressure", "Case study: one message, end to end", "Review evidence of your progress", "Capstone: your communication showcase"],

  sections: [
    `You now hold the whole loop. This capstone, **{title}**, synthesises nine modules into a personal practice: process awareness, message architecture, active listening, clarity and brevity, written discipline, difficult messages, ethical influence, feedback, and inclusive design — aimed at the working future OpenLearn's Week 8 describes, where remote and immersive channels strip away cues and make explicit communication more necessary, not less.`,
    `Synthesis means evidence, not summary. Your portfolio across this course should contain artefacts, not opinions: one message rebuilt backwards from its outcome; one paraphrase log showing a decoding you corrected; one feedback script delivered; one difficult message planned and sent; one inclusive meeting or record you designed. Each artefact carries the seven Cs, the process loop, and one honest reflection on what the evidence showed.`,
    `Build the portfolio deliberately, in the order the course taught you. Start with your baseline: the message that got sent but not received, with the broken link named. Add the repair. Add one listening artefact — a paraphrase that changed a conversation. Add the feedback artefact and the difficult-message plan. Close with the inclusion artefact and a two-week sprint plan: two behaviours, two metrics, one review date.`,
    `Mara's capstone review opened with her worst sent-but-unreceived email — a rota change decoded three ways — beside its repaired version with confirmation replies. Her manager did not need persuading about her growth; the artefacts narrated it. She closed with a sprint plan: paraphrase once daily in stand-ups, metric = clarifying replies received; target = half within two weeks. That page, more than any module score, is what she now uses at work.`,
    `Your capstone experiment is a fourteen-day sprint. Choose two behaviours from different modules — say, subject-line-as-headline and paraphrase-before-reply. Give each a metric you can count: replies needing clarification, decisions minuted wrongly, corrections requested. Review on day fourteen with the numbers in front of you, and keep only what the evidence keeps.`,
    `The simulation gives you two capstone-grade choices: announcing complexity to a remote team, and defending your growth with evidence in a review. Both test the same truth — technology multiplies channels but never supplies the discipline. Explicit structure, accessible records, and verifiable feedback are your permanent toolkit, whatever the next platform is called.`,
    `In practice, {title} looks like a personal development plan with a review date, kept like OpenLearn's weekly reflections: goal, practice, evidence, adjustment. Remote and VR channels raise the stakes — presence cues thin out, turn-taking needs naming, captions and transcripts become load-bearing, and consent and privacy matter more when interaction is recorded immersively. The communicator who writes decisions down and confirms understanding will thrive in every channel, including ones not yet invented.`,
    `Go deeper on the future-proof principle. Week 8's remote and virtual-reality workplaces change the decoding environment — less body language, more text, recorded everything — which raises the value of every earlier module: channel choice, completeness, feedback you can check, accessible design. Invest in the discipline, not the platform. Source concepts adapted from OpenLearn, Effective communication in the workplace, The Open University, Week 8.`,
    `Context: a distributed team adopts VR meetings and assumes immersion will fix engagement. Move: the team's communicator keeps the older disciplines — agendas in advance, decisions in a shared accessible document, paraphrase-confirmation for critical items, captions on. Result: the novelty fades, the misunderstandings stay low, and the technology gets credit only where it earned it.`,
    `A useful {title} practice: keep artefacts, not impressions — a rebuilt message, a corrected decoding, a delivered feedback script, a designed record — and review two metrics every fortnight.`,
    `Assemble your capstone page now: baseline failure, repair, two artefacts from other modules, and your fourteen-day sprint with metrics. Which artefact proves growth you could not claim with adjectives?`,
  ],
  objectives: [
    "Synthesise the nine modules into a personal communication practice backed by portfolio artefacts.",
    "Run a fourteen-day evidence sprint with two behaviours, countable metrics, and a review date.",
    "Apply explicit, accessible communication disciplines to remote and immersive channels.",
  ],
  examples: [
    {
      context:
        "A learner claims communication growth in a review but can show only module scores.",
      move: "She presents a baseline failure beside its repair, a paraphrase log, and a two-metric sprint plan.",
      result:
        "The artefacts narrate the growth; the review takes minutes, not persuasion.",
    },
    {
      context:
        "A distributed team assumes VR meetings will fix engagement by themselves.",
      move: "Keeps agendas in advance, accessible decision documents, paraphrase-confirmation, and captions on.",
      result:
        "Misunderstandings stay low after the novelty fades; the discipline, not the platform, earns the credit.",
    },
  ],
  simulations: [
    {
      prompt:
        "You must announce a complex restructuring to a remote team you cannot read in person. Best communication design?",
      options: [
        "A long email with everything, sent Friday evening.",
        "A structured live session with captions and Q&A, followed by an accessible written record of decisions and contacts.",
        "A brief emoji reaction poll to gauge mood.",
      ],
      feedback: [
        "Consequence: a Friday data-dump guarantees weekend decoding without recourse. Complexity plus absence of feedback is the known failure formula.",
        "Consequence: live dialogue handles emotion and questions; the written, captioned record handles memory and access. Each channel does its own job.",
        "Consequence: reactions measure mood, not understanding. Restructuring needs decisions people can verify, not vibes.",
      ],
      followUps: [
        null,
        {
          prompt:
            "Questions arrive faster than you can answer live. Your move?",
          options: [
            "Capture every question in the shared document, answer in writing by a stated date, and paraphrase-confirm the critical items.",
            "Stop taking questions and summarise from memory.",
          ],
          feedback: [
            "You have converted overflow into a durable, accessible record — remote discipline at its best.",
            "Memory summaries lose exactly what anxious readers will hunt for at midnight. Write it, date it, confirm it.",
          ],
        },
        null,
      ],
    },
    {
      prompt:
        "In your review, your manager asks what evidence shows your communication has grown. Best answer?",
      options: [
        "“I feel much more confident communicating now.”",
        "Present artefacts: baseline message and repair, a paraphrase log, a feedback script used, and sprint metrics.",
        "“The course certificate proves it.”",
      ],
      feedback: [
        "Consequence: confidence is a claim; your manager needs evidence. Feelings may be true and still be unreviewable.",
        "Consequence: artefacts let the reviewer verify growth in minutes — the same feedback discipline you now practise on others.",
        "Consequence: a certificate states attendance at best. The portfolio states change, which is what reviews reward.",
      ],
      followUps: [
        null,
        {
          prompt:
            "She asks which behaviour your sprint will target next. Best reply?",
          options: [
            "Name two behaviours, their countable metrics, and the review date — then invite her to check the numbers.",
            "Promise to “communicate better generally”.",
          ],
          feedback: [
            "A falsifiable plan invites trust and gives your manager something concrete to support and review.",
            "General promises cannot be reviewed, supported, or celebrated. Metrics can.",
          ],
        },
        null,
      ],
    },
  ],
  responseTasks: [
    {
      prompt:
        "List your portfolio artefacts: rebuilt message, paraphrase log, feedback script, difficult-message plan, inclusive record. Which is missing, and when will you create it?",
      placeholder: "Have… Missing… I will create it by…",
    },
    {
      prompt:
        "Write your fourteen-day sprint: behaviour 1 with metric, behaviour 2 with metric, review date. Keep each behaviour under ten seconds to execute.",
      placeholder: "Behaviour 1… Metric… Behaviour 2… Metric… Review…",
    },
    {
      prompt:
        "Quote your baseline sent-but-unreceived message and name the broken link. Paste the repaired version beneath it.",
      placeholder: "Before: “…” After: … Broken link: …",
    },
    {
      prompt:
        "Rewrite one practice from this course for a remote or immersive channel: state what changes (cues, turn-taking, records, captions) and what discipline stays identical.",
      placeholder: "Changes… Stays the same…",
    },
    {
      prompt:
        "Write your personal development plan closing paragraph: the two behaviours you will keep for a year, and the evidence review that would make you change them.",
      placeholder: "I will keep… I will review… I will change if…",
    },
  ],
  deepDive:
    "Deep-dive practice: complete the personal development plan OpenLearn threads through every week — baseline evidence, two goals, practices, metrics, review cadence — and file it with your artefacts. Include one future-channel paragraph: how your disciplines adapt when cues thin out in remote, recorded, or immersive settings. Weekly reflection, honestly scored against metrics, is the engine; the plan is only its steering wheel. Source concepts adapted from OpenLearn, Effective communication in the workplace, The Open University, Week 8 and the weekly personal development plans.",
  reflectionPrompt:
    "Where could you practise {title} beyond this course — and what artefact, created this month, would prove the practice to a sceptical reviewer?",
  keyTakeaway:
    "A useful {title} practice: keep artefacts, not impressions — a rebuilt message, a corrected decoding, a delivered feedback script, a designed record — and review two metrics every fortnight.",
  exerciseBank: {
    flashcards: {
      kind: "flashcards",
      prompt:
        "Recall the capstone portfolio contents before you flip each card.",
      items: [],
      pairs: [
        {
          term: "Baseline artefact",
          definition:
            "Your sent-but-unreceived message with the broken link named and repaired.",
        },
        {
          term: "Paraphrase log",
          definition:
            "Evidence of a decoding you caught and corrected through listening.",
        },
        {
          term: "Feedback artefact",
          definition:
            "A situation–behaviour–impact–request script actually delivered, with outcome.",
        },
        {
          term: "Fourteen-day sprint",
          definition: "Two behaviours, two countable metrics, one review date.",
        },
      ],
    },
    fillBlank: {
      kind: "fillBlank",
      prompt: "Complete the key idea about capstone evidence.",
      items: [],
      blankedSentence:
        "In a review, artefacts beat adjectives because they let the other person ______ your growth.",
      answer: "verify",
      alternates: ["check", "see"],
      hint: "“I feel confident” asks for trust; a baseline beside its repair lets a reviewer inspect the change in minutes.",
      explanation:
        "Evidence converts claims into shared facts — the same feedback discipline the course practised, now applied to your own record.",
    },
    sequence: {
      kind: "sequence",
      prompt: "Put assembling the capstone portfolio in order.",
      items: [
        "File the baseline failure with its repaired version",
        "Add one paraphrase log entry from listening practice",
        "Add the delivered feedback script and its outcome",
        "Add the inclusive record or difficult-message plan",
        "Close with the fourteen-day sprint and review date",
      ],
    },
    categorize: {
      kind: "categorize",
      prompt:
        "Sort each item: does it belong in an evidence portfolio, or is it an impression?",
      items: [],
      buckets: ["Portfolio evidence", "Impression only"],
      pairs: [
        {
          term: "A rebuilt message with confirmation replies attached",
          definition: "Portfolio evidence",
        },
        {
          term: "“I feel much more confident now”",
          definition: "Impression only",
        },
        {
          term: "Sprint metric: clarifying replies halved in two weeks",
          definition: "Portfolio evidence",
        },
        {
          term: "A course completion certificate alone",
          definition: "Impression only",
        },
        {
          term: "Feedback script plus the behaviour change it produced",
          definition: "Portfolio evidence",
        },
        {
          term: "“Everyone says I communicate better”",
          definition: "Impression only",
        },
      ],
      explanation:
        "Artefacts and metrics can be inspected; feelings and certificates cannot show change. Reviews — and your own planning — run on evidence.",
    },
    match: {
      kind: "match",
      prompt: "Match each capstone component with its purpose.",
      items: [],
      pairs: [
        {
          term: "Baseline and repair",
          definition: "Shows the broken link and your fix, side by side",
        },
        {
          term: "Paraphrase log",
          definition: "Proves listening corrected a real decoding",
        },
        {
          term: "Fourteen-day sprint",
          definition: "Two behaviours, countable metrics, dated review",
        },
        {
          term: "Review date",
          definition: "The appointment where evidence decides what stays",
        },
      ],
    },
    evidenceHunt: {
      kind: "evidenceHunt",
      prompt: "Find the exact sentence that supports the claim.",
      statement:
        "Remote and immersive channels raise the value of explicit disciplines.",
      items: [],
      sentences: [
        "New platforms eventually replace the need for feedback.",
        "Remote and VR channels strip away cues and make explicit communication more necessary, not less.",
        "Written records become less important as video improves.",
        "Confidence is the best predictor of remote communication success.",
      ],
      answer:
        "Remote and VR channels strip away cues and make explicit communication more necessary, not less.",
      explanation:
        "Thinner cues mean meaning must be stated, recorded, and confirmed deliberately — the exact skills this course built.",
    },
    spotError: {
      kind: "spotError",
      prompt:
        "One capstone habit replaces evidence with impression. Tap the sentence describing the error.",
      items: [],
      sentences: [
        "File artefacts beside the reflections they produced.",
        "Give the sprint two behaviours and countable metrics.",
        "Claim growth because the course certificate says so.",
        "Review the numbers on the date you promised.",
      ],
      answer: "Claim growth because the course certificate says so.",
      explanation:
        "A certificate records completion, not change. The portfolio — baseline, repairs, metrics — is what demonstrates growth to any reviewer.",
    },
    compareContrast: {
      kind: "compareContrast",
      prompt:
        "Compare impression-based review with artefact-based review, then judge the takeaway.",
      items: [],
      compareLeftTitle: "Impression-based",
      compareRightTitle: "Artefact-based",
      compareLeft: [
        "“I feel more confident”",
        "Certificate offered as proof",
        "Nothing countable to improve next",
      ],
      compareRight: [
        "Baseline beside repair, metrics attached",
        "Sprint plan a manager can actually support",
        "Review date turns growth into a system",
      ],
      statement:
        "Artefact-based review is kinder than impression-based review because it replaces persuasion with inspection.",
      statementTrue: true,
      explanation:
        "Evidence lets both parties see the same facts quickly — less theatre, faster trust, and a concrete next step.",
    },
    judge: {
      kind: "judge",
      prompt: "True or false? Judge this statement about future channels.",
      items: [],
      statement:
        "Immersive technology will eventually make explicit feedback and written records unnecessary.",
      statementTrue: false,
      explanation:
        "Thinner cues and recorded interaction raise the premium on explicit structure, accessible records, and verifiable feedback — disciplines, not platforms, future-proof you.",
    },
    cloze: {
      kind: "cloze",
      prompt:
        "Complete the key idea: choose the phrase that belongs in the blank.",
      items: [],
      blankedSentence:
        "A fourteen-day sprint keeps growth honest by attaching ______ to two behaviours.",
      options: [
        "countable metrics",
        "good intentions",
        "longer meetings",
        "new software",
      ],
      answer: "countable metrics",
      explanation:
        "Clarifying replies received, decisions minuted wrongly, corrections requested — numbers you can review beat resolutions you cannot.",
    },
  },
  quiz: [
    {
      prompt: "What belongs in a communication capstone portfolio?",
      options: [
        "Module scores and a completion certificate",
        "Artefacts: a repaired message, a paraphrase log, a delivered feedback script, an inclusive record, and a sprint plan",
        "A reflective essay praising the course",
        "Screenshots of badges earned",
      ],
      correctOption: 1,
      explanation:
        "Synthesis means evidence: artefacts a reviewer can inspect in minutes, each tied to a module's discipline.",
      optionExplanations: [
        "Not quite — scores record testing, not changed practice.",
        "Correct — the portfolio narrates growth without adjectives.",
        "Not quite — praise is an impression, not an artefact.",
        "Not quite — badges certify attendance at milestones, not capability.",
      ],
      sourceLessonIndex: 2,
    },
    {
      prompt: "A fourteen-day sprint needs which three elements?",
      options: [
        "Two behaviours, two countable metrics, one review date",
        "A vision statement, a mentor, and a celebration",
        "Longer working hours and fewer emails",
        "New software and a launch announcement",
      ],
      correctOption: 0,
      explanation:
        "Small behaviours plus numbers plus a date: the plan is falsifiable, reviewable, and cheap to run.",
      optionExplanations: [
        "Correct — that trio is what makes the sprint honest.",
        "Not quite — support helps, but without metrics there is nothing to review.",
        "Not quite — hours and inbox rules are not communication behaviours.",
        "Not quite — platforms change; metrics on behaviour endure.",
      ],
      sourceLessonIndex: 4,
    },
    {
      prompt:
        "A complex restructuring must reach a remote team. Which design fits Week 8's lessons?",
      options: [
        "One long email sent Friday evening",
        "Structured live session with captions and Q&A, plus an accessible written record of decisions",
        "Engagement measurement by emoji poll",
        "VR immersion with no written follow-up",
      ],
      correctOption: 1,
      explanation:
        "Dialogue carries emotion and questions; the written, captioned record carries memory and access — channels doing their own jobs.",
      optionExplanations: [
        "Not quite — complexity plus no feedback is the known failure formula.",
        "Correct — live for understanding, written for verification.",
        "Not quite — mood is not comprehension.",
        "Not quite — immersion without records evaporates by morning.",
      ],
      sourceLessonIndex: 6,
    },
    {
      prompt: "In a review, which answer best evidences communication growth?",
      options: [
        "“I feel much more confident now.”",
        "“Here is my baseline message and its repair, my paraphrase log, and sprint metrics showing clarifying replies halved.”",
        "“My course certificate proves it.”",
        "“My colleagues would say so if asked.”",
      ],
      correctOption: 1,
      explanation:
        "Artefacts and metrics let the reviewer verify change in minutes — the feedback discipline applied to yourself.",
      optionExplanations: [
        "Not quite — true feelings are still unreviewable claims.",
        "Correct — inspectable evidence, kindly presented.",
        "Not quite — completion is not change.",
        "Not quite — hearsay delegates your evidence burden to absent witnesses.",
      ],
      sourceLessonIndex: 5,
    },
    {
      prompt:
        "What does the future of remote and immersive work imply for communicators?",
      options: [
        "Body language will matter more than ever, so writing skills decline in value",
        "Thinner cues make explicit structure, accessible records, and verifiable feedback more valuable",
        "Platforms will supply the discipline automatically",
        "Only grounding skills survive, so course content expires",
      ],
      correctOption: 1,
      explanation:
        "When cues strip away, stated meaning, recorded decisions, and confirmed understanding carry the load — this course's core disciplines.",
      optionExplanations: [
        "Not quite — remote channels carry fewer body-language cues, raising writing's value.",
        "Correct — invest in the discipline, not the platform.",
        "Not quite — technology multiplies channels; it never supplies judgement.",
        "Not quite — the process loop and seven Cs transfer to every channel.",
      ],
      sourceLessonIndex: 1,
    },
  ],
};

export const EFFECTIVE_COMMUNICATION_ENHANCEMENTS: readonly ModuleEnhancement[] =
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
 * Apply the enhanced Effective Communication editions to already-built
 * modules, preserving module order, lesson ids/titles, section headings, and
 * generated illustration/visual fields. Only prose, objectives, examples,
 * simulations, response tasks, embedded exercises, and module quizzes are
 * replaced. Quiz questions are remapped to the generated lesson ids/titles.
 */
export function enhanceEffectiveCommunicationModules(
  modules: CourseModule[]
): CourseModule[] {
  return modules.map((module, moduleIndex) => {
    const enhancement = EFFECTIVE_COMMUNICATION_ENHANCEMENTS[moduleIndex];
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
            id: `${EFFECTIVE_COMMUNICATION_SLUG}-${module.id}-q${questionIndex + 1}`,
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
