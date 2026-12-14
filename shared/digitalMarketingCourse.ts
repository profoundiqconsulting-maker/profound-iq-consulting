/**
 * Digital Marketing — enhanced edition.
 *
 * Rebuilt around OpenLearn's "Marketing communications in the digital age"
 * (The Open University). The catalog's 11 generated section headings/order
 * per lesson are preserved at the renderer-load-bearing positions; display
 * headings and lesson titles are renamed per module. Only prose, examples,
 * simulations, response tasks, embedded exercises, and module quizzes are
 * replaced. Concepts are adapted under CC BY-NC-SA 4.0 and rewritten.
 *
 * Applied in courseCatalog only when the course slug matches.
 */
import type {
  CourseModule,
  CourseQuizQuestion,
  LessonExercise,
  LessonExerciseKind,
  LessonSimulation,
} from "./courseCatalog";

export const DIGITAL_MARKETING_SLUG =
  "digital-marketing";

export const OPENLEARN_ATTRIBUTION =
  "Concepts adapted from OpenLearn, Marketing communications in the digital age, The Open University (CC BY-NC-SA 4.0).";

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
/* Module 1 — Digital Marketing Foundations                                              */
/* ------------------------------------------------------------------ */
const MODULE_1: ModuleEnhancement = {
  "headings": [
    "Digital changed the media, not the job",
    "DRIP: differentiate, reinforce, inform, persuade",
    "Name your campaign's job before you brief it",
    "Tinned tomatoes: when communications are the difference",
    "Practise through a small experiment",
    "Use the simulation and transfer",
    "One campaign, one primary DRIP job",
    "Deep Dive",
    "Worked Example",
    "Key Takeaway",
    "Reflection Prompt"
  ],
  "lessonTitles": [
    "Digital is not a channel, it is the marketplace",
    "The DRIP model: four jobs of marketing communications",
    "Awareness, conversion, retention: pick your job first",
    "Differentiate when products look identical",
    "Case study: tinned tomatoes and the power of communications",
    "Audit your current communications against DRIP",
    "Field note: assign one job to your next campaign"
  ],
  "sections": [
    "You scroll, tap, buy, complain, and recommend — all before breakfast. This lesson, **{title}**, starts from OpenLearn's opening observation in Marketing communications in the digital age: although digital media now influence almost everything, the principal purpose of marketing communications has not changed drastically. Your job is still to engage target audiences deliberately. By the end of this module you will name that job before you spend a shilling, using models you can audit any campaign against.",
    "OpenLearn organises the purpose of marketing communications around the **DRIP model** (Fill and Turnbull, 2019). Communications can **differentiate** an offering from competitors, **reinforce** the experience of using it, **inform** audiences about it, or **persuade** them toward purchase. Most effective campaigns serve more than one function — but rarely all four equally. Your first professional move is deciding which function leads, because that decision predicts your message, media, and metrics later.",
    "Try this now, not later. Take your most recent post, advert, or email and force a one-line answer: “This exists mainly to ___.” If you cannot finish the sentence, your audience probably cannot either. OpenLearn's version of the same discipline appears in the digital purposes summarised from Hanlon (2019): raising **awareness**, achieving **conversion**, or securing **retention**. Different job, different content, different evidence of success — choose before you create.",
    "Consider tinned tomatoes. OpenLearn uses fast-moving consumer goods such as tinned tomatoes, dried pasta, and cooked meats to make a pointed observation: many supermarket products are essentially the same, so it is often the communications around them that let one stand out. Differentiation is therefore not decoration added after the product is finished. In crowded categories, the message, the brand experience, and the follow-through are part of what the customer is actually choosing.",
    "This section is your laboratory. Pick one small asset you control — a social post, a product page headline, a reminder message — and run it through the DRIP check. Write its primary job (D, R, I, or P), the audience it must reach, and the one behaviour that would prove it worked. Keep the draft you would normally send beside your revised version. The gap between them is your first piece of evidence in this course.",
    "You will now step into a role. You advise a growing retailer whose feed is busy but whose sales are flat, and the team wants “more content.” You must decide where to point the effort first. Work through the scenario that follows as if your budget and reputation depended on it — because in this course, they do. Choose, justify with feedback, then handle the consequence your first choice creates.",
    "In real organisations, communications drift when every asset tries to do every job. A launch post that only persuades leaves people unaware of why you differ; a loyalty email that only informs wastes a warm relationship. OpenLearn's closing point for this section is practical: the most effective communications seek to serve more than one DRIP role, deliberately. Audit your last campaign honestly — which roles did it actually perform, and which did it merely claim?",
    "**Deep Dive.** The DRIP functions deserve precision. **Differentiate**: help an offering stand out, especially where products are near-identical. **Inform**: build awareness and understanding, vital for new launches and complex, high-involvement purchases such as financial services or cars. **Persuade**: move interest to purchase with incentives, offers, and skilled selling. **Reinforce**: support satisfaction after purchase through service, follow-up, loyalty, and reminders. Source concepts adapted from OpenLearn, Marketing communications in the digital age (The Open University, CC BY-NC-SA 4.0), Section 1.",
    "**Worked Example.** A small skincare brand launched with product-only discounts — pure persuasion aimed at cold audiences. Nothing explained the formulation (inform) or why it differed from pharmacy rivals (differentiate). The revised launch led with an ingredient story and a skin-type finder (inform + differentiate), supported new buyers with usage reminders (reinforce), and only then used a first-order offer (persuade). Same budget, sequenced jobs — and a launch people could actually understand.",
    "**Key Takeaway.** Before you write, post, or pay, name the DRIP job: differentiate, reinforce, inform, or persuade. A campaign without an assigned job becomes content looking for a purpose — and metrics chosen afterwards to flatter it.",
    "**Reflection Prompt.** Think of the last thing your organisation published. Which DRIP job did it genuinely perform, which did it neglect, and what evidence would change your mind? Write your verdict in three sentences, then keep it beside you for the audit exercise later in this module."
  ],
  "objectives": [
    "Name the four DRIP functions of marketing communications",
    "Distinguish awareness, conversion and retention purposes",
    "Audit a live campaign against the job it claims to do"
  ],
  "examples": [
    {
      "context": "A grocery brand sells tinned tomatoes that are near-identical to rivals, so shelf presence alone does not explain choice.",
      "move": "Communications emphasise sourcing, taste proof, and a recognisable brand story so the tin stands out before price is compared.",
      "result": "Differentiation gives shoppers a reason to pick this tin in an undifferentiated category."
    },
    {
      "context": "A new insurance product launches to people who have never considered the cover and find the terms complex.",
      "move": "The launch informs first — plain-language explainers and examples — then persuades with a concrete scenario and a simple next step.",
      "result": "High-involvement purchases need understanding before persuasion, so the sequence earns trust instead of pressure."
    }
  ],
  "simulations": [
    {
      "prompt": "A retailer says: “Post more. Sales are flat.” What is your first move?",
      "options": [
        "Ask what job the content must do: differentiate, inform, persuade, or reinforce — and for whom",
        "Post daily for two weeks and judge by likes",
        "Copy a competitor's recent campaign"
      ],
      "feedback": [
        "Correct approach: DRIP first. A job and an audience must precede volume, or activity becomes noise.",
        "Likes measure attention, not the assigned job. Without a defined function you cannot know what the posts achieved.",
        "Copying imports someone else's market position. Their job, audience, and budget are not yours."
      ],
      "followUps": [
        {
          "prompt": "The team insists likes are climbing, so things must be working. You reply:",
          "options": [
            "“Attention is progress only if it serves the assigned job — show me the behaviour it produced.”",
            "“Great, let us do more of the same.”"
          ],
          "feedback": [
            "Correct — you redirect from vanity signals to the job's evidence without dismissing the attention gained.",
            "More of the same scales an unproven habit. The budget deserves a job-based test first."
          ]
        },
        {
          "prompt": "Budget is approved for one campaign. Which brief do you write?",
          "options": [
            "Primary DRIP job, target audience, desired behaviour, and how success will be evidenced",
            "“Create engaging content that grows the brand”"
          ],
          "feedback": [
            "Correct — a brief that names job, audience, behaviour, and evidence can be executed and measured.",
            "“Engaging” defines no job, audience, or evidence, so anyone can claim success afterwards."
          ]
        },
        {
          "prompt": "A rival launches an aggressive discount. Your differentiated brand should:",
          "options": [
            "Hold position with difference-plus-value proof rather than matching price first",
            "Match the discount immediately to protect share"
          ],
          "feedback": [
            "Correct — differentiation is your asset; reinforce it with proof before surrendering margin.",
            "Matching price teaches buyers to wait for discounts and erases the difference you built."
          ]
        }
      ]
    },
    {
      "prompt": "A loyal customer has bought three times. Which communication earns the fourth purchase?",
      "options": [
        "A reinforcement message: thanks, usage tips, and a loyalty reward",
        "A cold-sales blast identical to the one sent to strangers",
        "Silence until they complain"
      ],
      "feedback": [
        "Correct — reinforcement supports satisfaction and invites repeat behaviour from a warm relationship.",
        "Strangers' persuasion wastes a relationship that could be reinforced with recognition and value.",
        "Silence leaves satisfaction to chance; competitors will happily reinforce instead."
      ],
      "followUps": [
        {
          "prompt": "The customer clicks but does not buy. Next step:",
          "options": [
            "One helpful follow-up tied to their last purchase, with an easy reply path",
            "Three escalating discounts in three days",
            "Remove them from the list"
          ],
          "feedback": [
            "Correct — a single relevant follow-up respects attention and keeps the door open.",
            "Escalating discounts train delay and erode margin without adding information.",
            "Removing a warm contact because of one pause destroys a hard-won relationship."
          ]
        },
        {
          "prompt": "They reply asking how to use the product better. You:",
          "options": [
            "Answer helpfully and note the question for future informing content",
            "Send the standard promotion again",
            "Ignore non-sales messages"
          ],
          "feedback": [
            "Correct — answering builds reinforced experience and generates content insight for free.",
            "A promotion answers a question nobody asked and signals you were not listening.",
            "Ignoring help requests converts reinforcement opportunities into frustration."
          ]
        },
        {
          "prompt": "Retention is rising. What do you report?",
          "options": [
            "Repeat behaviour of existing buyers, and what reinforced it",
            "Total followers gained this month",
            "Number of posts published"
          ],
          "feedback": [
            "Correct — retention is evidenced by repeat behaviour, not audience size or output volume.",
            "Followers are awareness stock, not proof that buyers returned.",
            "Output counts effort, not outcomes; the job was retention, not publishing."
          ]
        }
      ]
    }
  ],
  "responseTasks": [
    {
      "prompt": "Recall your organisation's most recent campaign. Which DRIP job did it mainly perform, and what is your evidence?",
      "placeholder": "It mainly ___ because ___ (evidence: …)"
    },
    {
      "prompt": "Rewrite this vague brief into a job-led one: “Create engaging content that grows the brand.”",
      "placeholder": "Primary job: … Audience: … Desired behaviour: … Evidence: …"
    },
    {
      "prompt": "Which sentence from this module supports the claim that differentiation matters most when products look identical? Quote it exactly.",
      "placeholder": "“…” — because …"
    },
    {
      "prompt": "A colleague wants to copy a rival's campaign. Choose your response and justify it in three sentences.",
      "placeholder": "I would … because … The risk otherwise is …"
    },
    {
      "prompt": "Describe your last communication as a buyer would experience it. Where did it inform, persuade, or reinforce — honestly?",
      "placeholder": "As a buyer I … It reinforced me when … Next time I …"
    }
  ],
  "deepDive": "OpenLearn frames the enduring purpose of marketing communications through the DRIP model (Fill and Turnbull, 2019): differentiate an offering in crowded markets, inform audiences — especially for launches and complex purchases — persuade interest into purchase, and reinforce satisfaction afterwards. Digital purposes (Hanlon, 2019) map neatly onto the same jobs: awareness, conversion, and retention. Source concepts adapted from OpenLearn, Marketing communications in the digital age (The Open University, CC BY-NC-SA 4.0), Sections 1 and 6.1.",
  "reflectionPrompt": "Which DRIP function is your organisation strongest at — and which does it habitually skip? What would you start, stop, and measure if you rebalanced them this quarter?",
  "keyTakeaway": "Name the job first: differentiate, reinforce, inform, or persuade. Every later choice — message, media, metric — inherits from that one decision.",
  "exerciseBank": {
    "flashcards": {
      "kind": "flashcards",
      "prompt": "Reveal each card and say its DRIP function aloud before flipping.",
      "items": [],
      "pairs": [
        {
          "term": "Differentiate",
          "definition": "Help an offering stand out from competitors, vital in near-identical categories."
        },
        {
          "term": "Inform",
          "definition": "Build awareness and understanding, especially for launches and complex purchases."
        },
        {
          "term": "Persuade",
          "definition": "Move interest toward purchase with incentives, offers, and skilled selling."
        },
        {
          "term": "Reinforce",
          "definition": "Support satisfaction after purchase through service, follow-up, loyalty, and reminders."
        }
      ]
    },
    "fillBlank": {
      "kind": "fillBlank",
      "prompt": "Complete the key idea: name the job before you create.",
      "items": [],
      "blankedSentence": "In near-identical categories such as tinned tomatoes, ______ is often what lets one offering stand out.",
      "answer": "communications",
      "alternates": [
        "communication"
      ],
      "hint": "It is the surrounding activity around the product, not the tin itself, that OpenLearn says creates the difference.",
      "explanation": "When products are essentially the same, the communications around them allow one to stand out — that is differentiation doing its work."
    },
    "sequence": {
      "kind": "sequence",
      "prompt": "Put a DRIP-led campaign build in order.",
      "items": [
        "Assign the primary DRIP job and target audience",
        "Choose the message and appeal that perform that job",
        "Select media that reach the audience fitfully and measurably",
        "Collect feedback and judge whether the job was done"
      ]
    },
    "categorize": {
      "kind": "categorize",
      "prompt": "Sort each activity: is it mainly Inform, or mainly Reinforce?",
      "items": [],
      "buckets": [
        "Inform",
        "Reinforce"
      ],
      "pairs": [
        {
          "term": "A launch explainer for a brand-new service",
          "definition": "Inform"
        },
        {
          "term": "Usage tips sent after a first purchase",
          "definition": "Reinforce"
        },
        {
          "term": "A plain-language guide to insurance terms",
          "definition": "Inform"
        },
        {
          "term": "A loyalty reward for repeat buyers",
          "definition": "Reinforce"
        },
        {
          "term": "A press release announcing a new product",
          "definition": "Inform"
        },
        {
          "term": "A follow-up reminder that affirms a good purchase",
          "definition": "Reinforce"
        }
      ],
      "explanation": "Inform builds understanding before or at introduction; reinforce supports satisfaction and repeat behaviour afterwards."
    },
    "match": {
      "kind": "match",
      "prompt": "Match each DRIP function with what it does.",
      "items": [],
      "pairs": [
        {
          "term": "Differentiate",
          "definition": "Make the offering stand out from near-identical rivals"
        },
        {
          "term": "Inform",
          "definition": "Create awareness and understanding for launch or complex offers"
        },
        {
          "term": "Persuade",
          "definition": "Convert interest into purchase behaviour"
        },
        {
          "term": "Reinforce",
          "definition": "Affirm satisfaction and encourage repeat purchase"
        }
      ]
    },
    "evidenceHunt": {
      "kind": "evidenceHunt",
      "prompt": "Find the exact sentence that supports the claim about undifferentiated products.",
      "statement": "Where products are essentially identical, communications create the difference.",
      "items": [],
      "sentences": [
        "Marketing communications has not changed drastically despite digital media.",
        "Many supermarket goods are essentially the same product, so communications allow them to stand out.",
        "The most effective communications serve more than one DRIP role.",
        "Persuasion seeks to move customers from interest to purchase."
      ],
      "answer": "Many supermarket goods are essentially the same product, so communications allow them to stand out.",
      "explanation": "This sentence pairs near-identical products with communications as the differentiator — exactly the claim tested."
    },
    "spotError": {
      "kind": "spotError",
      "prompt": "One sentence misuses a DRIP term. Tap the sentence containing the error.",
      "items": [],
      "sentences": [
        "Inform communications build awareness for a new launch.",
        "Reinforce communications remind buyers their purchase was a good one.",
        "Persuade communications exist mainly to say thank-you after purchase.",
        "Differentiate communications help an offering stand out from rivals."
      ],
      "answer": "Persuade communications exist mainly to say thank-you after purchase.",
      "hint": "Thanking and affirming buyers is the reinforce job — persuasion aims at the purchase itself.",
      "explanation": "Persuade moves interest to purchase; post-purchase affirmation belongs to Reinforce."
    },
    "compareContrast": {
      "kind": "compareContrast",
      "prompt": "Judge the claim about inform versus persuade at launch.",
      "items": [],
      "compareLeftTitle": "Inform at launch",
      "compareRightTitle": "Persuade at launch",
      "compareLeft": [
        "Builds awareness of a new offering",
        "Explains complex choices in detail",
        "Earns understanding before commitment"
      ],
      "compareRight": [
        "Converts interest into purchase",
        "Uses incentives and offers",
        "Needs an already-aware audience"
      ],
      "statement": "For a complex new purchase, persuasion alone usually suffices without informing first.",
      "statementTrue": false,
      "explanation": "High-involvement and complex offers need informing first; persuasion works once understanding exists."
    },
    "judge": {
      "kind": "judge",
      "prompt": "True or false: effective communications should serve exactly one DRIP function and never overlap.",
      "items": [],
      "statement": "Effective marketing communications will usually serve more than one DRIP role at once.",
      "statementTrue": true,
      "explanation": "OpenLearn notes the most effective communications seek to serve more than one role — sequenced deliberately, not accidentally."
    },
    "cloze": {
      "kind": "cloze",
      "prompt": "Choose the word that completes the DRIP definition.",
      "items": [],
      "blankedSentence": "Marketing communications can help ______ an offering from competitors in the marketplace.",
      "options": [
        "differentiate",
        "reinforce",
        "inform",
        "publish"
      ],
      "answer": "differentiate",
      "explanation": "Differentiate is the DRIP function concerned with standing out from competitors."
    }
  },
  "quiz": [
    {
      "prompt": "Which set completes the DRIP model of marketing communications?",
      "options": [
        "Differentiate, reinforce, inform, persuade",
        "Design, reach, interact, profit",
        "Discover, retain, influence, promote",
        "Define, research, implement, publish"
      ],
      "correctOption": 0,
      "explanation": "DRIP names the four enduring functions: differentiate, reinforce, inform, persuade.",
      "optionExplanations": [
        "Correct — DRIP is differentiate, reinforce, inform, persuade (Fill and Turnbull, 2019).",
        "Not quite — that sequence invents functions; DRIP is about the jobs communications perform.",
        "Not quite — those words describe a funnel, not the DRIP functions.",
        "Not quite — that is a planning workflow, not the DRIP model."
      ],
      "sourceLessonIndex": 1
    },
    {
      "prompt": "In an undifferentiated category like tinned tomatoes, what mainly creates difference?",
      "options": [
        "The lowest price in the category",
        "The communications around the offering",
        "The largest pack size",
        "The newest factory"
      ],
      "correctOption": 1,
      "explanation": "Near-identical products are separated largely by their communications.",
      "optionExplanations": [
        "Not quite — price matters, but OpenLearn's point is that communications help near-identical goods stand out.",
        "Correct — where products are essentially the same, communications allow one to stand out.",
        "Not quite — pack size is a product choice, not the communications differentiator described.",
        "Not quite — production capacity does not communicate difference to buyers."
      ],
      "sourceLessonIndex": 3
    },
    {
      "prompt": "A complex new financial service launches. Which DRIP job must lead?",
      "options": [
        "Reinforce",
        "Persuade only",
        "Inform",
        "Differentiate only"
      ],
      "correctOption": 2,
      "explanation": "Complex, high-involvement offers need informing before persuasion can work.",
      "optionExplanations": [
        "Not quite — reinforcement follows purchase; nobody needs reinforcing yet.",
        "Not quite — persuasion without understanding asks for blind commitment.",
        "Correct — informing builds the awareness and understanding complex purchases require.",
        "Not quite — difference helps, but comprehension is the launch bottleneck here."
      ],
      "sourceLessonIndex": 2
    },
    {
      "prompt": "Hanlon's digital purposes include all except:",
      "options": [
        "Raising awareness",
        "Achieving conversion",
        "Retention of existing buyers",
        "Guaranteeing viral spread"
      ],
      "correctOption": 3,
      "explanation": "Awareness, conversion and retention are purposes; virality is an occasional outcome, not a purpose you can assign.",
      "optionExplanations": [
        "Not quite — raising awareness is a named digital purpose (Hanlon, 2019).",
        "Not quite — conversion is a named purpose: click-through to a desired action.",
        "Not quite — retention is a named purpose driven by satisfaction and repeat contact.",
        "Correct — virality cannot be guaranteed or assigned as a purpose; it is earned, sometimes."
      ],
      "sourceLessonIndex": 2
    },
    {
      "prompt": "After-sales service and loyalty reminders mainly perform which function?",
      "options": [
        "Inform",
        "Differentiate",
        "Persuade",
        "Reinforce"
      ],
      "correctOption": 3,
      "explanation": "Post-purchase support and follow-up are reinforcement communications.",
      "optionExplanations": [
        "Not quite — informing introduces and explains; after-sales care comes later.",
        "Not quite — differentiation separates rivals; loyalty care mostly affirms existing buyers.",
        "Not quite — persuasion targets the purchase decision itself.",
        "Correct — service, follow-up incentives and reminders reinforce the experience."
      ],
      "sourceLessonIndex": 1
    }
  ]
};

/* ------------------------------------------------------------------ */
/* Module 2 — Customer And Market Insight                                              */
/* ------------------------------------------------------------------ */
const MODULE_2: ModuleEnhancement = {
  "headings": [
    "Messages travel — audiences decide",
    "The macro-model: ten elements, one feedback loop",
    "Trace one real message through the model",
    "Decoded differently than you intended",
    "Practise through a small experiment",
    "Use the simulation and transfer",
    "Process management in a live campaign",
    "Deep Dive",
    "Worked Example",
    "Key Takeaway",
    "Reflection Prompt"
  ],
  "lessonTitles": [
    "Every message travels a ten-element journey",
    "Sender, encoding, channel, receiver, feedback, noise",
    "Managing the communications process step by step",
    "Barriers: where good campaigns quietly fail",
    "Case study: the message that was decoded wrong",
    "Map your audience's journey before you spend",
    "Field note: find one barrier in a live campaign"
  ],
  "sections": [
    "Your campaign does not fail when you press send. It fails somewhere along a journey — in encoding, in the channel, in decoding, or in the feedback you never waited for. This lesson, **{title}**, introduces OpenLearn's macro-model of communication so you can trace that journey deliberately instead of discovering its failures in the sales report. Name the elements, and you can finally manage them.",
    "OpenLearn's macro-model describes an idea moving from a sender through encoding into a message, transmitted via a channel, then decoded by a receiver — with a feedback loop returning the receiver's response (OpenLearn, Section 2.1). Ten elements in total, and **noise** sits across the journey: disruptions from competing senders, clutter, and misinterpretation during transmission or decoding. Every element is a place your campaign can gain or lose meaning.",
    "Do this with a real message today. Take one post or email you sent recently and label each element: Who was the sender, really? How was it encoded? Which channel carried it? How was it likely decoded — and by whom, on what device, in what mood? Where is the feedback, and what noise competed with it? You will find at least one link you never consciously chose. That link is now yours to manage.",
    "Picture a promotion decoded as a warning. The sender meant urgency; tired parents at midnight decoded intrusion. Same words, different receiver, different context, different meaning. This is why managing the process matters more than polishing the sentence: OpenLearn stresses that communication is managed — objectives set, audiences chosen, messages and media selected, feedback evaluated — not simply emitted and hoped over.",
    "Your experiment: choose one upcoming message and pre-write its feedback. Before sending, decide exactly what response would prove decoding matched intent — a reply paraphrase, a correct action, a question that reveals understanding. Then compare what arrives. If the feedback surprises you, you have found a barrier worth fixing; if it never arrives, the missing feedback is itself the finding.",
    "The scenario ahead puts you in charge of a launch email that “flopped.” The team blames the subject line. You suspect the journey, not the sentence. As you choose, notice how each option protects a different element of the model — encoding, channel, decoding, or feedback — and how the consequences compound downstream.",
    "In live campaigns, barriers rarely announce themselves. Selective attention filters your audience before decoding begins; noise from rival senders competes at transmission; jargon breaks decoding; silence breaks feedback. OpenLearn's barriers discussion (Section 2.3) is best read as a checklist for failure-hunting: for any weak result, ask which element underperformed before blaming creativity or budget.",
    "**Deep Dive.** The macro-model (OpenLearn, Section 2.1) tracks a message from sender and encoding, through a channel, to receiver decoding, with feedback looping back — and noise disrupting transmission and interpretation throughout. Managing the process (Section 2.2) means setting objectives, defining the audience, crafting the message, selecting media, and evaluating feedback. Barriers (Section 2.3) explain most gaps between intended and received meaning. Source concepts adapted from OpenLearn, Marketing communications in the digital age (The Open University, CC BY-NC-SA 4.0), Section 2.",
    "**Worked Example.** A training provider sent a cheerful discount email (encoding: playful). Parents decoded it as “they are desperate” because the sender brand promised rigour (source mismatch), the email landed at 23:40 (channel timing), and nobody asked for a reply (no feedback). The fix was systemic: sender voice aligned to brand, send time tested, one clear question inviting a reply — decoding and feedback repaired, not just wording.",
    "**Key Takeaway.** Trace the whole journey — sender, encoding, channel, receiver, decoding, feedback, noise — before you blame the copy. Campaigns fail at links, not just lines.",
    "**Reflection Prompt.** Recall a message that was decoded differently than you intended. Which element of the macro-model failed first, and what feedback would have warned you in time?"
  ],
  "objectives": [
    "Trace a message through the macro-model elements",
    "Explain noise and feedback in the communication journey",
    "Diagnose a failed campaign by its weakest element"
  ],
  "examples": [
    {
      "context": "A playful discount email from a premium training brand is decoded by parents as desperation rather than value.",
      "move": "The team aligns sender voice with the rigorous brand, tests send timing, and adds one inviting question to reopen feedback.",
      "result": "Decoding shifts because source, channel, and feedback are repaired together, not just the wording."
    },
    {
      "context": "A launch announcement reaches inboxes but produces confused replies asking basic questions.",
      "move": "The sender adds a decoding check — a one-line summary and a reply prompt — before the next send.",
      "result": "Feedback now reveals understanding gaps while they are still cheap to fix."
    }
  ],
  "simulations": [
    {
      "prompt": "Your launch email “flopped.” The team blames the subject line. Your first diagnostic move:",
      "options": [
        "Trace the journey: sender fit, encoding, channel timing, likely decoding, and missing feedback",
        "Rewrite the subject line and resend to everyone",
        "Increase the discount"
      ],
      "feedback": [
        "Correct — diagnose the weakest element before editing words; flopping is usually systemic.",
        "A new subject may help, but resending blind repeats every other broken link.",
        "Discounting a misunderstood message trains price expectations without fixing meaning."
      ],
      "followUps": [
        {
          "prompt": "Feedback shows readers decoded “urgent” as “desperate.” You:",
          "options": [
            "Re-encode with proof of value and a calmer sender voice, then test on a small group",
            "Send a louder version to correct the impression",
            "Ignore it — complaints mean attention"
          ],
          "feedback": [
            "Correct — re-encoding plus a small test repairs decoding before scale.",
            "Louder usually deepens the wrong decoding; volume is not clarity.",
            "Complaints are feedback, but treating damage as success wastes the lesson."
          ]
        },
        {
          "prompt": "Noise is high: three rivals launch the same week. You:",
          "options": [
            "Tighten audience targeting and timing so your message is decoded in context",
            "Outspend everyone until your message is the loudest",
            "Pause all communication for a month"
          ],
          "feedback": [
            "Correct — in noise, fit and timing beat volume for being understood.",
            "Outspending noise is expensive and often still misdecoded.",
            "Silence cedes interpretation to rivals; manage the journey instead."
          ]
        },
        {
          "prompt": "No replies arrive at all. The model tells you:",
          "options": [
            "Feedback is missing — the loop is open, so understanding is guesswork",
            "The message definitely failed",
            "The audience hated you"
          ],
          "feedback": [
            "Correct — absent feedback means you cannot judge decoding; design a response invitation next time.",
            "Silence might mean many things; without feedback you simply do not know.",
            "Attributing motive without feedback is guessing — the model warns against exactly that."
          ]
        }
      ]
    },
    {
      "prompt": "A barrier hunt: replies show customers misunderstood the offer terms. The failed element is most likely:",
      "options": [
        "Decoding — the receiver interpreted differently than encoded",
        "The sender's existence",
        "The alphabet"
      ],
      "feedback": [
        "Correct — mismatched interpretation is a decoding barrier, fixable by re-encoding and feedback checks.",
        "The sender clearly exists; messages arrived, so other elements carried them.",
        "Amusement aside, encoding clarity — not the alphabet — is the professional variable."
      ],
      "followUps": [
        {
          "prompt": "You re-encode with examples and a summary line. Next:",
          "options": [
            "Send to a small test group and read their paraphrases before scaling",
            "Roll out to the full list immediately",
            "Add more terms to sound thorough"
          ],
          "feedback": [
            "Correct — paraphrase feedback verifies decoding on a small scale first.",
            "Full rollout repeats the original error at higher cost.",
            "More terms usually worsen decoding for non-experts."
          ]
        },
        {
          "prompt": "Paraphrases now match intent. You gain:",
          "options": [
            "Evidence the loop is closed and meaning travelled intact",
            "Proof the campaign will definitely sell",
            "A reason to stop measuring"
          ],
          "feedback": [
            "Correct — matched paraphrase is feedback evidence that decoding worked.",
            "Understanding enables action but never guarantees it; keep measuring outcomes.",
            "Closed-loop evidence is exactly when measurement discipline matters most."
          ]
        },
        {
          "prompt": "A competitor's louder ad runs in the same feed. Your defence:",
          "options": [
            "Stronger sender–audience fit and timing, verified by feedback",
            "Matching their volume",
            "Complaining to the platform"
          ],
          "feedback": [
            "Correct — fit and timing help your message be decoded as intended despite noise.",
            "Volume wars rarely fix decoding and always cost more.",
            "Platforms rarely arbitrate loudness; managing your journey is your job."
          ]
        }
      ]
    }
  ],
  "responseTasks": [
    {
      "prompt": "Take a recent message and label its macro-model elements. Which link was weakest, and how do you know?",
      "placeholder": "Sender… Encoding… Channel… Decoding… Feedback… Weakest link: … because …"
    },
    {
      "prompt": "Rewrite one confusing sentence from a real campaign so a tired, distracted receiver decodes it correctly.",
      "placeholder": "Original: … Rewrite: …"
    },
    {
      "prompt": "Quote the exact feedback (or its absence) that told you whether a message landed as intended.",
      "placeholder": "Feedback received (or missing): “…”. It told me …"
    },
    {
      "prompt": "A colleague blames copywriting for every flop. Draft your three-sentence correction using the macro-model.",
      "placeholder": "Campaigns fail at links, not just lines. First check … Then …"
    },
    {
      "prompt": "Describe a time noise from a rival sender changed how your message was received. What would you do differently?",
      "placeholder": "Noise arrived when … I decoded/adapted by … Next time …"
    }
  ],
  "deepDive": "OpenLearn's macro-model of communication (Section 2.1) follows a message from sender through encoding and channel to receiver decoding, returns feedback to the sender, and treats noise as disruption across transmission and interpretation. Managing the communications process (2.2) turns that model into objectives, audience, message, media and evaluation choices; barriers to effective communications (2.3) name the predictable failure points. Source concepts adapted from OpenLearn, Marketing communications in the digital age (The Open University, CC BY-NC-SA 4.0), Section 2.",
  "reflectionPrompt": "Which element of the communication journey do you habitually neglect — encoding, channel choice, decoding checks, or feedback? What is one habit that would strengthen it this week?",
  "keyTakeaway": "Diagnose by element before editing by instinct: sender, encoding, channel, decoding, feedback, and the noise between them.",
  "exerciseBank": {
    "flashcards": {
      "kind": "flashcards",
      "prompt": "Flip each card and name where this element sits in a campaign journey.",
      "items": [],
      "pairs": [
        {
          "term": "Encoding",
          "definition": "Creating the message content — choosing words and form the receiver can decode."
        },
        {
          "term": "Channel",
          "definition": "The media path carrying the message from sender to receiver."
        },
        {
          "term": "Decoding",
          "definition": "How the receiver hears, views, and (mis)understands the message."
        },
        {
          "term": "Noise",
          "definition": "Disruptions from competing senders and clutter during transmission or interpretation."
        }
      ]
    },
    "fillBlank": {
      "kind": "fillBlank",
      "prompt": "Complete the key idea: feedback closes the loop.",
      "items": [],
      "blankedSentence": "The ______ loop returns the receiver's response so the sender can judge whether decoding matched intent.",
      "answer": "feedback",
      "alternates": [
        "feedback"
      ],
      "hint": "It flows backwards, from receiver to sender — the return arrow in the macro-model diagram.",
      "explanation": "Without the feedback loop the sender is guessing; responses reveal whether the message was understood as intended."
    },
    "sequence": {
      "kind": "sequence",
      "prompt": "Put the managed communications process in order.",
      "items": [
        "Set objectives and define the target audience",
        "Encode the message for that audience",
        "Select and transmit through channels",
        "Decode with the receiver and collect feedback",
        "Evaluate and adjust the next cycle"
      ]
    },
    "categorize": {
      "kind": "categorize",
      "prompt": "Sort each failure: is it a Barrier in transmission/decoding, or an Enabler that protects meaning?",
      "items": [],
      "buckets": [
        "Barrier",
        "Enabler"
      ],
      "pairs": [
        {
          "term": "Three rival launches flooding the same feed",
          "definition": "Barrier"
        },
        {
          "term": "Asking readers to paraphrase the offer back",
          "definition": "Enabler"
        },
        {
          "term": "Jargon the audience cannot decode",
          "definition": "Barrier"
        },
        {
          "term": "Testing send time against audience routine",
          "definition": "Enabler"
        },
        {
          "term": "No reply path on an important announcement",
          "definition": "Barrier"
        },
        {
          "term": "Small-group test before full rollout",
          "definition": "Enabler"
        }
      ],
      "explanation": "Barriers inject noise or break decoding/feedback; enablers make interpretation observable and correctable."
    },
    "match": {
      "kind": "match",
      "prompt": "Match each macro-model element with its role.",
      "items": [],
      "pairs": [
        {
          "term": "Sender",
          "definition": "The marketer or organisation originating the message"
        },
        {
          "term": "Encoding",
          "definition": "Turning the idea into words, images, and form"
        },
        {
          "term": "Receiver",
          "definition": "The potential customer who decodes the message"
        },
        {
          "term": "Feedback",
          "definition": "The receiver's response returning to the sender"
        }
      ]
    },
    "evidenceHunt": {
      "kind": "evidenceHunt",
      "prompt": "Find the exact sentence that supports the claim about noise.",
      "statement": "Noise disrupts both transmission and interpretation of a message.",
      "items": [],
      "sentences": [
        "The model includes a feedback loop from receiver to sender.",
        "Noise refers to disruptions generated during transmission or interpretation processes.",
        "Decoding is how the receiver understands the message.",
        "Channels carry messages from senders to receivers."
      ],
      "answer": "Noise refers to disruptions generated during transmission or interpretation processes.",
      "explanation": "This sentence names both disruption points — transmission and interpretation — matching the claim directly."
    },
    "spotError": {
      "kind": "spotError",
      "prompt": "One sentence misuses a macro-model term. Tap the sentence containing the error.",
      "items": [],
      "sentences": [
        "Encoding is the creation of message content by the sender.",
        "Decoding is performed by the receiver when interpreting a message.",
        "Feedback is the sender's original intention before encoding.",
        "Noise can come from competing senders in the same channel."
      ],
      "answer": "Feedback is the sender's original intention before encoding.",
      "hint": "Feedback travels backwards from receiver to sender — it cannot precede encoding.",
      "explanation": "Feedback is the receiver's response after decoding; the sender's intention exists before encoding, but that is not feedback."
    },
    "compareContrast": {
      "kind": "compareContrast",
      "prompt": "Judge the claim about managing versus merely sending.",
      "items": [],
      "compareLeftTitle": "Managing the process",
      "compareRightTitle": "Merely sending",
      "compareLeft": [
        "Sets objectives and audience first",
        "Builds in feedback and evaluation",
        "Diagnoses failures by element"
      ],
      "compareRight": [
        "Starts with content production",
        "Treats sending as success",
        "Blames copy for systemic failures"
      ],
      "statement": "If a message is sent through a channel, effective communication has automatically occurred.",
      "statementTrue": false,
      "explanation": "Sending only transmits; communication succeeds when decoding matches intent, evidenced by feedback."
    },
    "judge": {
      "kind": "judge",
      "prompt": "True or false: noise only happens inside the message text itself.",
      "items": [],
      "statement": "Noise includes interference from other senders competing during transmission and interpretation.",
      "statementTrue": true,
      "explanation": "OpenLearn defines noise broadly — disruptions from other senders or receivers during transmission or interpretation."
    },
    "cloze": {
      "kind": "cloze",
      "prompt": "Choose the word that completes the model definition.",
      "items": [],
      "blankedSentence": "In the macro-model, the message is ______ by the receiver through a channel from the sender.",
      "options": [
        "decoded",
        "encoded",
        "ignored",
        "invoiced"
      ],
      "answer": "decoded",
      "explanation": "Receivers decode messages; senders encode them. The direction matters."
    }
  },
  "quiz": [
    {
      "prompt": "In the macro-model, noise refers to:",
      "options": [
        "Loud background music in adverts only",
        "Disruptions during transmission or interpretation, including from other senders",
        "Typographical errors only",
        "The sender's accent"
      ],
      "correctOption": 1,
      "explanation": "Noise covers disruption across transmission and interpretation, not just surface defects.",
      "optionExplanations": [
        "Not quite — sound is one possible noise, but the model means interference broadly.",
        "Correct — noise is disruption generated during transmission or interpretation, including rival senders.",
        "Not quite — errors are encoding faults; noise is a journey-wide concept.",
        "Not quite — accent may affect decoding, but it is not the model's definition of noise."
      ],
      "sourceLessonIndex": 1
    },
    {
      "prompt": "What does the feedback loop let the sender do?",
      "options": [
        "Skip audience research",
        "Judge whether the message was understood as intended",
        "Replace the channel",
        "Guarantee persuasion"
      ],
      "correctOption": 1,
      "explanation": "Feedback returns evidence of decoding so intent can be compared with reception.",
      "optionExplanations": [
        "Not quite — feedback complements research; it does not replace knowing your audience.",
        "Correct — receiver response tells the sender whether decoding matched encoding.",
        "Not quite — feedback informs channel choices but does not replace them.",
        "Not quite — feedback evidences understanding, which enables but never guarantees persuasion."
      ],
      "sourceLessonIndex": 1
    },
    {
      "prompt": "Competitor launches flood the same feed as yours. In the model, this is:",
      "options": [
        "Encoding failure",
        "Channel failure only",
        "Noise from other senders",
        "Feedback failure"
      ],
      "correctOption": 2,
      "explanation": "Rival senders competing during transmission are the textbook noise source.",
      "optionExplanations": [
        "Not quite — your encoding may be fine; the environment is crowded.",
        "Not quite — the channel still carries your message; senders compete within it.",
        "Correct — disruptions from other senders during transmission define noise.",
        "Not quite — feedback comes after decoding; you have a transmission-stage problem."
      ],
      "sourceLessonIndex": 2
    },
    {
      "prompt": "Managing the communications process begins with:",
      "options": [
        "Designing the logo",
        "Setting objectives and defining the audience",
        "Buying media",
        "Writing the press release"
      ],
      "correctOption": 1,
      "explanation": "Objectives and audience precede message and media decisions in the managed process.",
      "optionExplanations": [
        "Not quite — identity assets serve the process; they do not start it.",
        "Correct — the managed process starts with objectives and audience definition.",
        "Not quite — media buying follows message and audience decisions.",
        "Not quite — writing comes after objectives, audience, and message strategy."
      ],
      "sourceLessonIndex": 2
    },
    {
      "prompt": "Readers decode your “urgent” offer as “desperate.” First fix:",
      "options": [
        "Send it louder to more people",
        "Re-encode with proof of value and test decoding on a small group",
        "Add more exclamation marks",
        "Blame the channel"
      ],
      "correctOption": 1,
      "explanation": "Decoding mismatch is repaired by re-encoding and verified feedback, tested small.",
      "optionExplanations": [
        "Not quite — volume amplifies the wrong decoding at greater cost.",
        "Correct — re-encode with value proof, then verify decoding before scaling.",
        "Not quite — punctuation intensifies tone; it does not change the decoded meaning.",
        "Not quite — channels carry; interpretation is where this failure lives."
      ],
      "sourceLessonIndex": 4
    }
  ]
};

/* ------------------------------------------------------------------ */
/* Module 3 — Positioning And Messaging                                              */
/* ------------------------------------------------------------------ */
const MODULE_3: ModuleEnhancement = {
  "headings": [
    "The messenger is part of the message",
    "TEARS: trust, expertise, attractiveness, respect, similarity",
    "Score a source before you hire it",
    "When the celebrity becomes the story",
    "Practise through a small experiment",
    "Use the simulation and transfer",
    "Positioning that survives the media plan",
    "Deep Dive",
    "Worked Example",
    "Key Takeaway",
    "Reflection Prompt"
  ],
  "lessonTitles": [
    "Who speaks decides whether anyone listens",
    "Source credibility and the TEARS model",
    "Celebrity endorsement: borrowed attention, real risk",
    "Message balance: facts for big decisions, feelings for small ones",
    "Case study: the endorser who outshone the brand",
    "Score your next source with TEARS",
    "Field note: rewrite one claim for balance"
  ],
  "sections": [
    "Two identical claims — “clinically tested” — land completely differently when a doctor says them versus a comedian does. This lesson, **{title}**, treats the source as a structural choice, not decoration. OpenLearn's messages section (Section 3) puts source first among the elements you must decide: source, balance, and appeal. Choose the messenger as carefully as the message.",
    "Credibility is the test. OpenLearn breaks it into the **TEARS model** (Shimp, 2010): **Trustworthiness** (honest, believable, dependable), **Expertise** (skills and knowledge about the endorsed offering), **Attractiveness** (aligned with the group's idea of attractiveness), **Respect** (admired for qualities and accomplishments), and **Similarity** (matching the audience on relevant characteristics). Score any source — expert, celebrity, or everyday user — against all five before signing anything.",
    "Try TEARS on a real endorser you have seen this week. For each letter, demand evidence, not vibes: Is this person trusted by this audience? Expert here, or merely famous nearby? Attractive to them — in their terms? Respected for relevant accomplishments? Similar enough to feel like “one of us”? A source strong on one letter and weak on trust will still damage you slowly.",
    "Celebrities tempt marketers because attention transfers: people notice them, earned media follows, and hoped-for status association rubs off on the brand (OpenLearn, Section 3.1.2). One in four US adverts and one in five UK adverts feature celebrities (De Pelsmacker et al., 2017). But the same visibility magnifies risk: cost, overexposure suspicion, scandal by association, and being caught not using the product. Borrowed attention is rented — reputation is the deposit.",
    "Your experiment: pick two candidate sources for a product you know. Score both on TEARS with a one-line evidence note per letter, then choose. Notice how often the cheaper, less famous expert beats the celebrity once Trustworthiness and Similarity are evidenced rather than assumed. Bring both scorecards to the scenario — you will spend real budget there.",
    "You are casting a campaign for a mid-priced skincare launch in a crowded market. The celebrity option is expensive and beloved; the dermatologist option is credible and niche; your own customers, filmed honestly, are cheapest and most similar. There is no free choice — each path carries a consequence the scenario will make you live with. Choose as if the brand's trust were your own money.",
    "Positioning survives contact with media only when source, balance, and appeal agree. A respected expert delivering a hype claim breaks Trustworthiness; a try-at-home detergent ad buried in specification tables breaks balance. OpenLearn's structure (Section 3) is a coherence check: messenger, message balance, and appeal must pull toward the same position or audiences decode the contradiction — usually as distrust.",
    "**Deep Dive.** Message construction rests on three decisions (OpenLearn, Section 3): **source**, judged by credibility and the TEARS criteria (Shimp, 2010) — trustworthiness, expertise, attractiveness, respect, similarity; **balance**, the informational–emotional mix matched to involvement; and **appeal**, rational or symbolic in tone. Celebrity endorsement (Section 3.1.2) buys notice, earned media, and status transfer, at the price of cost, overexposure, scandal, and incongruence risk. Source concepts adapted from OpenLearn, Marketing communications in the digital age (The Open University, CC BY-NC-SA 4.0), Section 3.",
    "**Worked Example.** A sports shoe brand hired a sprint star to front a home-internet offer because “speed” felt clever. Expertise and Similarity scored near zero for broadband buyers, and audiences decoded celebrity-for-hire. (OpenLearn discusses a real case of exactly this mismatch.) The repair: reassign the athlete to running shoes where Expertise and Respect hold, and let a trusted household voice explain the broadband claim.",
    "**Key Takeaway.** Score the source with TEARS before you book the slot: trustworthiness, expertise, attractiveness, respect, similarity. Fame is one attribute, never the whole argument.",
    "**Reflection Prompt.** Which endorser has influenced your last purchase — and which TEARS letter did the work? Write the evidence, then note which letters were merely assumed."
  ],
  "objectives": [
    "Score message sources against the TEARS credibility criteria",
    "Weigh celebrity endorsement benefits against its risks",
    "Match informational–emotional balance to involvement level"
  ],
  "examples": [
    {
      "context": "A sprint celebrity fronts a home broadband offer because both involve “speed.”",
      "move": "The brand moves the athlete to running shoes, where expertise and respect hold, and uses a trusted everyday voice for broadband.",
      "result": "Source–product fit restores credibility that a clever metaphor could not."
    },
    {
      "context": "A footballer endorses many unrelated products and wears rival brands publicly.",
      "move": "Audiences discount the endorsements; the brand reviews exclusivity and congruence before renewing.",
      "result": "Overexposure and not-using-the-product quietly tax Trustworthiness, however famous the source."
    }
  ],
  "simulations": [
    {
      "prompt": "Casting a skincare launch: celebrity (beloved, costly), dermatologist (credible, niche), or real customers on film. You choose:",
      "options": [
        "The dermatologist — Expertise and Trustworthiness carry a health-adjacent claim",
        "The celebrity — attention is everything in beauty",
        "Customers only — authenticity always wins"
      ],
      "feedback": [
        "Correct — for a skin claim, expertise and trust outweigh borrowed fame; reserve celebrity for pure awareness plays.",
        "Attention without credibility buys notice for the wrong reason and rents it at celebrity prices.",
        "Customers bring Similarity, but efficacy claims still need Expertise before regulators or audiences believe them."
      ],
      "followUps": [
        {
          "prompt": "The celebrity's agent raises the fee mid-negotiation. You:",
          "options": [
            "Walk to your scored second choice without panic",
            "Pay — attention now matters more than fit",
            "Hire both and split the difference"
          ],
          "feedback": [
            "Correct — having scored alternatives means the campaign survives a price shock.",
            "Paying premiums for fit you already judged second-best compounds the error.",
            "Splitting doubles cost and muddies which source the audience should believe."
          ]
        },
        {
          "prompt": "Launch week: the celebrity posts an unrelated rival-adjacent product. You:",
          "options": [
            "Invoke the exclusivity clause and pause the pairing",
            "Laugh it off publicly",
            "Drop the dermatologist plan too"
          ],
          "feedback": [
            "Correct — contractually managed congruence protects Trustworthiness you paid for.",
            "Public shrugs teach audiences the endorsement was mercenary.",
            "Punishing your credible source for someone else's breach destroys your best asset."
          ]
        },
        {
          "prompt": "Results: dermatologist content converts modestly; celebrity content would have spiked views. Report:",
          "options": [
            "Conversion per credible source, with TEARS scores attached",
            "Views only — attention won",
            "Hide the comparison"
          ],
          "feedback": [
            "Correct — judge sources by the job (conversion) and show the credibility reasoning.",
            "Views without the assigned job repeat the original casting error.",
            "Hiding evidence prevents the next, better casting decision."
          ]
        }
      ]
    },
    {
      "prompt": "A low-involvement detergent needs a message. Balance says:",
      "options": [
        "Lead with image and feeling; keep facts light and sensory",
        "Lead with a specification table",
        "Match the insurance advert's tone"
      ],
      "feedback": [
        "Correct — low involvement favours imagery and emotional response over attribute lists.",
        "Tables suit high-involvement decisions; detergent choice is made in seconds, sensorially.",
        "Borrowing a high-involvement tone signals the wrong decision type entirely."
      ],
      "followUps": [
        {
          "prompt": "For a laptop (high involvement), you flip to:",
          "options": [
            "Factual, attribute-and-benefit-led content with proof",
            "Pure lifestyle imagery, no specifications",
            "Celebrity humour only"
          ],
          "feedback": [
            "Correct — high involvement demands information content: key attributes and associated benefits.",
            "Imagery alone leaves a considered purchase under-evidenced.",
            "Humour may season, but cannot substitute for the evidence a big decision needs."
          ]
        },
        {
          "prompt": "Your balance choice must also fit the source. An expert + factual pairing:",
          "options": [
            "Reinforces Trustworthiness and Expertise together",
            "Undermines both",
            "Matters not at all"
          ],
          "feedback": [
            "Correct — congruence between source and balance compounds credibility.",
            "Incongruence would be the problem; matched pairs strengthen each other.",
            "Audiences decode pairings; mismatch reads as sponsorship, not belief."
          ]
        },
        {
          "prompt": "A follower calls the claim “just an ad.” Best evidence-led reply:",
          "options": [
            "Point to the comparable specification evidence, calmly",
            "Delete the comment",
            "Buy more reach"
          ],
          "feedback": [
            "Correct — evidence answers scepticism in the register the claim was made.",
            "Deleting breeds suspicion and wastes a credibility-repair moment.",
            "Reach amplifies the same unanswered doubt to more people."
          ]
        }
      ]
    }
  ],
  "responseTasks": [
    {
      "prompt": "Score a real endorser you have seen recently on all five TEARS criteria, with one evidence note each.",
      "placeholder": "Trustworthiness: … Expertise: … Attractiveness: … Respect: … Similarity: …"
    },
    {
      "prompt": "Rewrite one celebrity-style claim (“everyone loves it”) into a balanced, evidence-led version.",
      "placeholder": "Before: … After: …"
    },
    {
      "prompt": "Quote the exact sentence in this module that defines the Trustworthiness criterion.",
      "placeholder": "“…”"
    },
    {
      "prompt": "A client wants a famous influencer for a technical product. Draft your three-sentence TEARS objection.",
      "placeholder": "TEARS check: … The risk is … I recommend …"
    },
    {
      "prompt": "Recall a purchase influenced by an endorser. Which TEARS letter did the work — and was it evidence or assumption?",
      "placeholder": "The endorser was … It worked via … Evidence: …"
    }
  ],
  "deepDive": "OpenLearn (Section 3) structures message decisions as source, balance, and appeal. Source credibility is assessed through Shimp's (2010) TEARS model — trustworthiness, expertise, attractiveness, respect, similarity. Celebrity endorsement (De Pelsmacker et al., 2017, cited in OpenLearn) buys notice and status transfer while risking cost, overexposure, and scandal. Balance matches informational versus emotional weight to involvement level (Fill and Turnbull, 2019). Source concepts adapted from OpenLearn, Marketing communications in the digital age (The Open University, CC BY-NC-SA 4.0), Section 3.",
  "reflectionPrompt": "Where has fame substituted for fit in campaigns you have seen — or run? Which TEARS letter was missing, and what did it cost?",
  "keyTakeaway": "Book the source second, after the TEARS score: trustworthiness, expertise, attractiveness, respect, similarity — evidenced, not assumed.",
  "exerciseBank": {
    "flashcards": {
      "kind": "flashcards",
      "prompt": "Flip each card and name the TEARS letter before revealing.",
      "items": [],
      "pairs": [
        {
          "term": "Trustworthiness",
          "definition": "Perceived as honest, believable, and dependable — trusted even without expertise."
        },
        {
          "term": "Expertise",
          "definition": "Skills, knowledge, or abilities relevant to the endorsed offering."
        },
        {
          "term": "Attractiveness",
          "definition": "Matches the audience group's concept of attractiveness, physical or otherwise."
        },
        {
          "term": "Similarity",
          "definition": "The extent the source matches the audience on endorsement-relevant characteristics."
        }
      ]
    },
    "fillBlank": {
      "kind": "fillBlank",
      "prompt": "Complete the key idea: TEARS starts with trust.",
      "items": [],
      "blankedSentence": "In the TEARS model, ______ means being perceived as honest, believable, and dependable.",
      "answer": "Trustworthiness",
      "alternates": [
        "trustworthiness"
      ],
      "hint": "It is the T — the first letter of TEARS, and the criterion fame alone cannot supply.",
      "explanation": "Trustworthiness is perceived honesty and dependability; a source can be famous and expert yet still fail here."
    },
    "sequence": {
      "kind": "sequence",
      "prompt": "Put source selection in order.",
      "items": [
        "Define the campaign objective and target audience",
        "Shortlist candidate personas (expert, celebrity, everyday)",
        "Score each source against TEARS with evidence",
        "Book the best-fitting source and brief congruence terms"
      ]
    },
    "categorize": {
      "kind": "categorize",
      "prompt": "Sort each celebrity-endorsement effect: Benefit or Risk?",
      "items": [],
      "buckets": [
        "Benefit",
        "Risk"
      ],
      "pairs": [
        {
          "term": "Message cuts through clutter and gets noticed",
          "definition": "Benefit"
        },
        {
          "term": "Scandal by association damages the brand",
          "definition": "Risk"
        },
        {
          "term": "Earned media coverage follows the celebrity",
          "definition": "Benefit"
        },
        {
          "term": "Endorser caught using a rival product",
          "definition": "Risk"
        },
        {
          "term": "Status transfer helps an aspirational product",
          "definition": "Benefit"
        },
        {
          "term": "Overexposure makes audiences discount every claim",
          "definition": "Risk"
        }
      ],
      "explanation": "Notice, earned media, and status transfer are the benefits; cost, congruence, overexposure, and scandal are the standing risks."
    },
    "match": {
      "kind": "match",
      "prompt": "Match each TEARS attribute with its meaning.",
      "items": [],
      "pairs": [
        {
          "term": "Expertise",
          "definition": "Relevant skills and knowledge about the offering"
        },
        {
          "term": "Respect",
          "definition": "Admiration for personal qualities and accomplishments"
        },
        {
          "term": "Attractiveness",
          "definition": "Fit with the audience's concept of attractiveness"
        },
        {
          "term": "Trustworthiness",
          "definition": "Honest, believable, dependable"
        }
      ]
    },
    "evidenceHunt": {
      "kind": "evidenceHunt",
      "prompt": "Find the exact sentence that supports the claim about celebrity frequency.",
      "statement": "Celebrity endorsement is commonplace in UK and US advertising.",
      "items": [],
      "sentences": [
        "One in four US adverts and one in five UK adverts feature celebrities.",
        "Celebrities are noticed more readily than other sources.",
        "Status transfer can help aspirational products.",
        "Overexposure can erode endorsement credibility."
      ],
      "answer": "One in four US adverts and one in five UK adverts feature celebrities.",
      "explanation": "The sentence quantifies prevalence in both markets, directly supporting the claim."
    },
    "spotError": {
      "kind": "spotError",
      "prompt": "One sentence misuses a TEARS term. Tap the sentence containing the error.",
      "items": [],
      "sentences": [
        "Trustworthiness means the source is perceived as honest and dependable.",
        "Expertise means the source has relevant skills or knowledge.",
        "Similarity means the endorser must be physically identical to the audience.",
        "Respect means being admired for qualities and accomplishments."
      ],
      "answer": "Similarity means the endorser must be physically identical to the audience.",
      "hint": "Similarity is about matching on relevant characteristics — perceived likeness, not identical twins.",
      "explanation": "Similarity is the extent the source matches the audience on endorsement-relevant characteristics, not physical identity."
    },
    "compareContrast": {
      "kind": "compareContrast",
      "prompt": "Judge the claim about high- versus low-involvement balance.",
      "items": [],
      "compareLeftTitle": "High involvement",
      "compareRightTitle": "Low involvement",
      "compareLeft": [
        "Factual, attribute-and-benefit-led",
        "Detailed information content",
        "Suits considered purchases"
      ],
      "compareRight": [
        "Image-led and sensory",
        "Emotional response focus",
        "Suits quick, habitual choices"
      ],
      "statement": "A washing detergent and a laptop should receive the same informational–emotional balance.",
      "statementTrue": false,
      "explanation": "Balance follows involvement: factual for high-involvement decisions, imagery-led emotion for low-involvement ones."
    },
    "judge": {
      "kind": "judge",
      "prompt": "True or false: a celebrity's fame automatically supplies Expertise for any product.",
      "items": [],
      "statement": "Celebrity attention can transfer status, but expertise must still be evidenced for the specific offering.",
      "statementTrue": true,
      "explanation": "Fame buys notice; TEARS requires expertise relevant to the endorsed brand, which fame alone does not guarantee."
    },
    "cloze": {
      "kind": "cloze",
      "prompt": "Choose the word that completes the TEARS definition.",
      "items": [],
      "blankedSentence": "______ is the extent to which a source matches an audience in characteristics relevant to the endorsement.",
      "options": [
        "Similarity",
        "Attractiveness",
        "Respect",
        "Expertise"
      ],
      "answer": "Similarity",
      "explanation": "Similarity is defined by matching the audience on endorsement-relevant characteristics."
    }
  },
  "quiz": [
    {
      "prompt": "The TEARS model (Shimp, 2010) stands for:",
      "options": [
        "Target, exposure, action, reach, sales",
        "Trustworthiness, expertise, attractiveness, respect, similarity",
        "Timing, emotion, authority, redundancy, source",
        "Trust, engagement, authority, reach, sentiment"
      ],
      "correctOption": 1,
      "explanation": "TEARS breaks source credibility into five criteria used by OpenLearn.",
      "optionExplanations": [
        "Not quite — that reads like a funnel mnemonic, not the credibility model.",
        "Correct — trustworthiness, expertise, attractiveness, respect, similarity.",
        "Not quite — only some words overlap; TEARS is the credibility five.",
        "Not quite — engagement and sentiment are outcomes, not TEARS criteria."
      ],
      "sourceLessonIndex": 1
    },
    {
      "prompt": "A sprint star fronts home broadband because both mean “speed.” The weakest TEARS letters are:",
      "options": [
        "Trustworthiness and Respect",
        "Expertise and Similarity",
        "Attractiveness only",
        "None — congruence is perfect"
      ],
      "correctOption": 1,
      "explanation": "Speed metaphors do not supply product expertise or audience similarity for broadband.",
      "optionExplanations": [
        "Not quite — the athlete may be trusted and respected; the failure is topical fit.",
        "Correct — expertise in broadband and similarity to broadband buyers are missing.",
        "Not quite — attractiveness is not the documented failure/mismatch here.",
        "Not quite — OpenLearn uses this mismatch to teach congruence risk."
      ],
      "sourceLessonIndex": 3
    },
    {
      "prompt": "A high-involvement laptop purchase needs message balance that is:",
      "options": [
        "Pure lifestyle imagery",
        "Factual and product-oriented: attributes plus benefits",
        "Celebrity humour only",
        "Emotion only, no specifications"
      ],
      "correctOption": 1,
      "explanation": "High involvement emphasises information content — key attributes and associated benefits (Fill and Turnbull).",
      "optionExplanations": [
        "Not quite — imagery suits low-involvement choices; a considered purchase needs evidence.",
        "Correct — factual, attribute-and-benefit content fits high-involvement decisions.",
        "Not quite — humour can season but cannot substitute for purchase evidence.",
        "Not quite — emotion-only starves a decision buyers want to justify rationally."
      ],
      "sourceLessonIndex": 3
    },
    {
      "prompt": "Which is a documented celebrity-endorsement risk?",
      "options": [
        "Earned media coverage",
        "Status transfer to the brand",
        "Being caught not using the endorsed product",
        "Higher recall among fans"
      ],
      "correctOption": 2,
      "explanation": "Incongruent use exposed publicly is a standing celebrity risk in OpenLearn's account.",
      "optionExplanations": [
        "Not quite — earned coverage is listed as a benefit of celebrity visibility.",
        "Not quite — status transfer is the hoped-for benefit mechanism.",
        "Correct — endorsers caught using rivals lose credibility, a named risk.",
        "Not quite — recall gains are a benefit, not a risk."
      ],
      "sourceLessonIndex": 2
    },
    {
      "prompt": "Similarity in TEARS means the source:",
      "options": [
        "Must look identical to the audience",
        "Matches the audience on characteristics relevant to the endorsement",
        "Has the same birthday as buyers",
        "Is cheaper than rivals"
      ],
      "correctOption": 1,
      "explanation": "Similarity is perceived matching on endorsement-relevant characteristics.",
      "optionExplanations": [
        "Not quite — identity is neither required nor the definition.",
        "Correct — matching on relevant characteristics is the TEARS criterion.",
        "Not quite — demographics trivia is not the criterion as defined.",
        "Not quite — price is a booking consideration, not similarity."
      ],
      "sourceLessonIndex": 1
    }
  ]
};

/* ------------------------------------------------------------------ */
/* Module 4 — Content Strategy                                              */
/* ------------------------------------------------------------------ */
const MODULE_4: ModuleEnhancement = {
  "headings": [
    "Appeal first, asset second",
    "Four informational appeals that still work",
    "Match the appeal to involvement and evidence",
    "Samsung vs Apple: comparative with humour",
    "Practise through a small experiment",
    "Use the simulation and transfer",
    "Content appeals across the lifecycle",
    "Deep Dive",
    "Worked Example",
    "Key Takeaway",
    "Reflection Prompt"
  ],
  "lessonTitles": [
    "First choose the appeal, then build the content",
    "Factual appeals: the hard sell, done honestly",
    "Slice of life: your product inside real routines",
    "Demonstration: show the problem being solved",
    "Comparative appeals: positioning against rivals",
    "Emotional appeals: fear, humour, nostalgia — and their limits",
    "Field note: rebuild one asset in a new appeal"
  ],
  "sections": [
    "Most content fails before a single word is written, because nobody chose the appeal. This lesson, **{title}**, puts that choice first. OpenLearn (Section 4) structures informational appeals into four types — factual, slice of life, demonstration, and comparative — each built to prove value differently. Name the appeal you need, and the format, evidence, and media choices start to make themselves.",
    "OpenLearn's four informational appeals (Section 4.1) each answer a different buyer question. A **factual appeal** — the hard sell — presents product information and attributes directly. **Slice of life** places the product inside a recognisable everyday scene so buyers see themselves using it. **Demonstration** shows the problem being solved, step by step. **Comparative** positions the offering openly against a named rival. Same product, four different proofs — choose by the doubt you must remove.",
    "Match the appeal to involvement and to evidence you actually hold. Factual appeals carry complex, high-involvement purchases where buyers compare attribute and benefit — insurance, cars, industrial equipment. OpenLearn illustrates this with a pump manufacturer whose factual case had to survive engineers and procurement teams, not impulse. If your evidence is thin, a factual appeal exposes you; strengthen the proof first, or choose an appeal your evidence can sustain.",
    "Comparative appeals deserve care because they borrow a rival's attention. OpenLearn's example of Samsung positioning against Apple works because the comparison is specific, humorous enough to share, and anchored in features buyers can verify. A vague “better than the rest” invites ridicule and legal risk. Name the rival, name the_attribute, show the proof — or do not run the comparison at all.",
    "Your experiment: take one live asset — a landing page paragraph, a product video script, a social post — and rebuild it twice using different appeals. Keep the offer identical; change only the proof structure. A factual version leads with attributes and benefits. A demonstration version narrates the problem being solved. Compare which version earns clearer, more confident replies from your actual audience, not from your team.",
    "The scenario ahead forces the appeal decision under pressure. A client brief arrives asking for “something viral” with no agreed doubt to remove. You must choose whether to prove with facts, dramatise a routine, demonstrate the fix, or position against a rival — and defend the cost of each. Work through the consequences as each choice creates the next decision.",
    "In a full lifecycle, appeals rotate with the buyer's stage. Cold audiences often need slice of life or demonstration to imagine use; warm audiences need factual proof to justify switching; loyal audiences respond to comparative reassurance that they chose well. Emotional appeals — fear, guilt, sex, humour, nostalgia in OpenLearn's treatment — can season any stage, but they cannot substitute for proof when involvement is high. Plan the rotation, do not improvise it.",
    "**Deep Dive.** Informational appeals (OpenLearn, Section 4) divide into factual (hard sell), slice of life, demonstration, and comparative (4.1). Factual suits complex, high-involvement decisions and B2B scrutiny; slice of life embeds the product in a recognisable routine; demonstration shows the problem solved; comparative positions against a rival on verifiable attributes, as in Samsung versus Apple. Emotional appeals (Section 5) complement rather than replace this proof logic. Source concepts adapted from OpenLearn, Marketing communications in the digital age (The Open University, CC BY-NC-SA 4.0), Sections 4 and 4.1.",
    "**Worked Example.** A home appliance brand promoted a vacuum with feature lists nobody finished reading. The rebuild kept the same claims but changed the appeal: a 30-second demonstration showed the same attachment failing on one mess and succeeding on the next, ending on the factual payoff line. Identical evidence, now sequenced as proof the eye could follow — comprehension and confidence rose without adding a single new claim.",
    "**Key Takeaway.** Choose the appeal before the asset: factual for considered decisions, slice of life for imagined routines, demonstration for visible proof, comparative for verified rival positioning.",
    "**Reflection Prompt.** Look at your last three assets. Which appeal did each actually use — and which appeal did the buyer's real doubt require? Where did you mismatch proof to involvement?"
  ],
  "objectives": [
    "Name the four informational appeal types and their buyer questions",
    "Match appeals to involvement level and available evidence",
    "Rebuild one asset in a different appeal and compare response"
  ],
  "examples": [
    {
      "context": "An industrial pump maker sells to engineers and procurement teams who compare duty curves and total cost of ownership.",
      "move": "Communications lead with a factual appeal: tested performance data, installation evidence, and service guarantees, presented for scrutiny.",
      "result": "High-involvement B2B buyers get the attribute-and-benefit proof their decision process demands."
    },
    {
      "context": "A meal-kit brand needs busy parents to picture weeknight cooking relief, not study ingredient lists.",
      "move": "A slice-of-life film follows one ordinary family evening from doorbell to done, with the kit quietly removing the friction.",
      "result": "Buyers recognise their own routine and imagine the product inside it — the scene does the persuading."
    }
  ],
  "simulations": [
    {
      "prompt": "A client demands “something viral” for a complex insurance product, with no research on buyer doubts. Your first move:",
      "options": [
        "Ask what doubt the appeal must remove, then shortlist factual or demonstration proof you can evidence",
        "Promise virality and start with a humorous slice-of-life film",
        "Copy a rival's shocking emotional advert"
      ],
      "feedback": [
        "Correct — appeal choice follows the buyer's doubt and the evidence you hold, especially in high-involvement decisions.",
        "Humour may earn shares, but an uninsured buyer still needs factual understanding before committing.",
        "Shock borrows attention for someone else's positioning and proves nothing about your cover."
      ],
      "followUps": [
        {
          "prompt": "Evidence is thin: no tests, no customer proof, only adjectives. You:",
          "options": [
            "Build or borrow proof first, or pick the emotional appeal the evidence can honestly sustain",
            "Write the factual claims anyway — confidence sells",
            "Delay the launch until legal approves adjectives"
          ],
          "feedback": [
            "Correct — an appeal must be sustainable by evidence; strengthen proof or change appeal.",
            "Unevidenced factual claims unravel under scrutiny and invite complaints.",
            "Legal can pass adjectives; the audience is the stricter judge."
          ]
        },
        {
          "prompt": "The brief insists on comparing against the market leader by name. You:",
          "options": [
            "Compare on one verifiable attribute with proof, in a tone buyers will share",
            "Claim “better in every way” without naming anything",
            "Avoid comparison entirely and hide your rival awareness"
          ],
          "feedback": [
            "Correct — specific, verifiable, good-humoured comparison positions without bluffing.",
            "Total-superiority claims without attributes read as bluff and attract challenge.",
            "Buyers already compare; refusing to participate leaves the rival's framing unanswered."
          ]
        },
        {
          "prompt": "You copied the rival's shock format; your own audience turns on it. Next:",
          "options": [
            "Pull the execution, apologise specifically, and return to evidenced proof",
            "Double down — outrage is engagement"
          ],
          "feedback": [
            "Correct — borrowed shock without fit spends trust; evidenced proof rebuilds it.",
            "Outrage engagement that hates the brand is a liability dressed as reach."
          ]
        }
      ]
    },
    {
      "prompt": "Your vacuum page buries its proof in a feature table. The fastest honest fix:",
      "options": [
        "Restage the same claims as a demonstration showing the problem solved step by step",
        "Add more rows to the table",
        "Replace proof with lifestyle imagery only"
      ],
      "feedback": [
        "Correct — demonstration lets buyers watch the benefit happen, carrying the same evidence further.",
        "More rows deepen the reading burden that caused the failure.",
        "Imagery without proof asks a considered buyer to trust atmosphere over evidence."
      ],
      "followUps": [
        {
          "prompt": "A rival launches a louder comparative advert against you. You:",
          "options": [
            "Answer on the same verifiable attribute with your own demonstration",
            "Match their tone with a vague superiority claim",
            "Litigate the humour"
          ],
          "feedback": [
            "Correct — comparative questions deserve comparative evidence, calmly shown.",
            "Vague counter-claims confirm the rival's framing that you have nothing specific.",
            "Humour is rarely actionable, and escalation usually amplifies their advert."
          ]
        },
        {
          "prompt": "Analytics show demonstration viewers convert at twice the table readers. You:",
          "options": [
            "Make demonstration the lead appeal and keep the table as supporting proof",
            "Drop facts entirely — emotion is winning",
            "Spend the budget repeating the same video everywhere"
          ],
          "feedback": [
            "Correct — lead with the winning proof structure, retain facts for buyers who want depth.",
            "Conversion came from shown proof, not from abandoning evidence.",
            "Repetition without audience fit wastes reach; winning appeals still need targeting."
          ]
        },
        {
          "prompt": "The imagery-only page converts worse than the feature table did. You:",
          "options": [
            "Restore demonstration-led proof with imagery in support, not replacement",
            "Add still more lifestyle imagery"
          ],
          "feedback": [
            "Correct — the demonstration carried the proof; imagery should season it, not replace it.",
            "More atmosphere cannot answer a considered buyer's evidence questions."
          ]
        }
      ]
    }
  ],
  "responseTasks": [
    {
      "prompt": "List your last three assets and name the appeal each actually used. Which doubt did each fail to remove?",
      "placeholder": "Asset: … Appeal used: … Doubt left: …"
    },
    {
      "prompt": "Rewrite one factual claim from your marketing as a demonstration script: problem, action, visible result.",
      "placeholder": "Problem: … Demonstration: … Visible result: …"
    },
    {
      "prompt": "Quote the exact sentence in this module that lists the four informational appeal types.",
      "placeholder": "“…”"
    },
    {
      "prompt": "A colleague wants a comparative advert naming your biggest rival. Draft your three-sentence response.",
      "placeholder": "Comparison needs … The risk is … I recommend …"
    },
    {
      "prompt": "Recall a purchase where a demonstration convinced you. What did watching change that reading could not?",
      "placeholder": "I watched … It changed … because …"
    }
  ],
  "deepDive": "OpenLearn (Section 4.1) distinguishes four informational appeals: factual or hard sell, presenting attributes and benefits directly; slice of life, embedding the product in a recognisable routine; demonstration, showing the problem being solved; and comparative, positioning against a rival. Factual appeals dominate complex, high-involvement and business-to-business decisions where buyers scrutinise evidence, while comparative appeals — Samsung against Apple is the module's example — work when the compared attribute is specific and verifiable. Source concepts adapted from OpenLearn, Marketing communications in the digital age (The Open University, CC BY-NC-SA 4.0), Sections 4 and 4.1.",
  "reflectionPrompt": "Where has your organisation defaulted to one favourite appeal regardless of the buyer's doubt? What would change if every brief had to name its appeal and its evidence first?",
  "keyTakeaway": "Appeal follows doubt: factual proves, slice of life rehearses, demonstration shows, comparative positions — pick by involvement and evidence.",
  "exerciseBank": {
    "flashcards": {
      "kind": "flashcards",
      "prompt": "Reveal each card and name the buyer question this appeal answers.",
      "items": [],
      "pairs": [
        {
          "term": "Factual appeal",
          "definition": "The hard sell: attributes and benefits presented directly for considered decisions."
        },
        {
          "term": "Slice of life",
          "definition": "The product placed inside a recognisable everyday routine buyers can imagine."
        },
        {
          "term": "Demonstration appeal",
          "definition": "The problem shown being solved, step by step, before the buyer's eyes."
        },
        {
          "term": "Comparative appeal",
          "definition": "Open positioning against a named rival on a verifiable attribute."
        }
      ]
    },
    "fillBlank": {
      "kind": "fillBlank",
      "prompt": "Complete the key idea: proof must match involvement.",
      "items": [],
      "blankedSentence": "For complex, high-involvement purchases, a ______ appeal presenting attributes and benefits carries the decision.",
      "answer": "factual",
      "alternates": [
        "hard-sell",
        "hard sell"
      ],
      "hint": "It is the first of OpenLearn's four informational appeals — the hard sell.",
      "explanation": "Buyers facing considered, complex decisions need factual attribute-and-benefit proof, not atmosphere alone."
    },
    "sequence": {
      "kind": "sequence",
      "prompt": "Put appeal-led content building in order.",
      "items": [
        "Identify the buyer's main doubt",
        "Choose the appeal that removes that doubt",
        "Gather evidence the appeal can honestly sustain",
        "Build the asset and test its proof with the audience"
      ]
    },
    "categorize": {
      "kind": "categorize",
      "prompt": "Sort each execution: is it an Informational appeal or an Emotional appeal?",
      "items": [],
      "buckets": [
        "Informational",
        "Emotional"
      ],
      "pairs": [
        {
          "term": "Tested performance data for an industrial pump",
          "definition": "Informational"
        },
        {
          "term": "A nostalgic film about childhood summers",
          "definition": "Emotional"
        },
        {
          "term": "Side-by-side attribute comparison with a rival",
          "definition": "Informational"
        },
        {
          "term": "Humorous timing built for sharing",
          "definition": "Emotional"
        },
        {
          "term": "Step-by-step demonstration of a vacuum attachment",
          "definition": "Informational"
        },
        {
          "term": "A fear-based warning about uncovered risk",
          "definition": "Emotional"
        }
      ],
      "explanation": "Informational appeals prove with attributes, scenes, demonstrations, or comparisons; emotional appeals move through feelings such as fear, humour, or nostalgia."
    },
    "match": {
      "kind": "match",
      "prompt": "Match each appeal with what it does best.",
      "items": [],
      "pairs": [
        {
          "term": "Factual",
          "definition": "Presents attributes and benefits for scrutinised decisions"
        },
        {
          "term": "Slice of life",
          "definition": "Embeds the product in a familiar daily routine"
        },
        {
          "term": "Demonstration",
          "definition": "Shows the problem being solved visibly"
        },
        {
          "term": "Comparative",
          "definition": "Positions openly against a named rival"
        }
      ]
    },
    "evidenceHunt": {
      "kind": "evidenceHunt",
      "prompt": "Find the exact sentence that supports the claim about involving complex purchases.",
      "statement": "Factual appeals suit complex, high-involvement decisions.",
      "items": [],
      "sentences": [
        "Factual appeals carry complex, high-involvement purchases where buyers compare attribute and benefit.",
        "Slice of life places the product inside a recognisable everyday scene.",
        "Demonstration shows the problem being solved, step by step.",
        "Comparative positioning names a rival and a verifiable attribute."
      ],
      "answer": "Factual appeals carry complex, high-involvement purchases where buyers compare attribute and benefit.",
      "explanation": "The sentence explicitly ties factual appeals to complex, high-involvement attribute-and-benefit comparison."
    },
    "spotError": {
      "kind": "spotError",
      "prompt": "One sentence misuses an appeal type. Tap the sentence containing the error.",
      "items": [],
      "sentences": [
        "A factual appeal presents attributes and benefits directly.",
        "Slice of life embeds the product in a recognisable routine.",
        "Demonstration appeals hide the product until the final frame.",
        "Comparative appeals position against a named rival on evidence."
      ],
      "answer": "Demonstration appeals hide the product until the final frame.",
      "hint": "Demonstration means showing the problem being solved — the product at work is the point.",
      "explanation": "Demonstration makes the solution visible step by step; hiding the product defeats the appeal entirely."
    },
    "compareContrast": {
      "kind": "compareContrast",
      "prompt": "Judge the claim about informational versus emotional appeals.",
      "items": [],
      "compareLeftTitle": "Informational appeals",
      "compareRightTitle": "Emotional appeals",
      "compareLeft": [
        "Prove with attributes and benefits",
        "Show scenes or demonstrations",
        "Position against rivals on evidence"
      ],
      "compareRight": [
        "Move through fear, guilt, or humour",
        "Build nostalgia and identification",
        "Season proof rather than replace it"
      ],
      "statement": "For a high-involvement purchase, emotional appeal alone can replace factual proof.",
      "statementTrue": false,
      "explanation": "High-involvement decisions demand informational proof; emotion can support but not substitute for evidence."
    },
    "judge": {
      "kind": "judge",
      "prompt": "True or false: a comparative appeal must name a specific, verifiable attribute to work.",
      "items": [],
      "statement": "Comparative appeals work when the compared attribute is specific and verifiable by buyers.",
      "statementTrue": true,
      "explanation": "Specific, provable comparison positions credibly; vague superiority claims invite ridicule and challenge."
    },
    "cloze": {
      "kind": "cloze",
      "prompt": "Choose the word that completes the appeal definition.",
      "items": [],
      "blankedSentence": "A ______ appeal embeds the product inside a recognisable everyday routine the buyer can imagine.",
      "options": [
        "slice-of-life",
        "factual",
        "comparative",
        "demonstration"
      ],
      "answer": "slice-of-life",
      "explanation": "Slice of life dramatises ordinary routines with the product inside them, letting buyers rehearse use."
    }
  },
  "quiz": [
    {
      "prompt": "Which list gives OpenLearn's four informational appeals?",
      "options": [
        "Factual, slice of life, demonstration, comparative",
        "Fear, guilt, sex, humour",
        "Reach, frequency, cost, conversion",
        "Source, message, channel, feedback"
      ],
      "correctOption": 0,
      "explanation": "OpenLearn (Section 4.1) names factual, slice of life, demonstration and comparative informational appeals.",
      "optionExplanations": [
        "Correct — factual, slice of life, demonstration and comparative are the four informational appeals.",
        "Not quite — fear, guilt, sex and humour belong to emotional appeals, not this informational set.",
        "Not quite — those are media-planning measures, not appeal types.",
        "Not quite — source, message, channel and feedback are macro-model elements."
      ],
      "sourceLessonIndex": 1
    },
    {
      "prompt": "An engineer-led B2B purchase needs which lead appeal, and why does it fit?",
      "options": [
        "Pure humour, because engineers share funny content",
        "Sexualised imagery, because attention converts",
        "Factual, because considered buyers scrutinise attributes and benefits",
        "Nostalgia, because familiarity lowers price sensitivity"
      ],
      "correctOption": 2,
      "explanation": "Complex, high-involvement B2B decisions require factual attribute-and-benefit proof.",
      "optionExplanations": [
        "Not quite — humour may attract attention but cannot carry a scrutinised purchase decision.",
        "Not quite — gratuitous imagery damages credibility with professional buyers.",
        "Correct — factual appeals suit complex decisions where buyers compare evidence in detail.",
        "Not quite — nostalgia fits consumable memory plays, not engineered specifications."
      ],
      "sourceLessonIndex": 2
    },
    {
      "prompt": "A meal-kit advert follows a family's busy evening from arrival to dinner. This appeal is:",
      "options": [
        "Comparative",
        "Slice of life",
        "Factual hard sell",
        "Demonstration"
      ],
      "correctOption": 1,
      "explanation": "Embedding the product in a recognisable routine is the slice-of-life appeal.",
      "optionExplanations": [
        "Not quite — no rival is named or compared in this execution.",
        "Correct — the family routine lets buyers picture the kit inside their own evening.",
        "Not quite — no attribute list is presented; the scene carries the proof.",
        "Not quite — a demonstration would stage the problem-and-solution steps explicitly."
      ],
      "sourceLessonIndex": 3
    },
    {
      "prompt": "Samsung positioning openly against Apple works best when the comparison is:",
      "options": [
        "Vague superiority with no attribute named",
        "Specific, humorous, and anchored in verifiable features",
        "Aimed only at Apple's customers in secret",
        "Copied from Apple's own advert"
      ],
      "correctOption": 1,
      "explanation": "Comparative appeals succeed on specific, verifiable attributes with a shareable tone.",
      "optionExplanations": [
        "Not quite — unnamed superiority is bluff buyers cannot verify.",
        "Correct — named rival, named attribute, visible proof: that is credible comparison.",
        "Not quite — the rival's customers must see it for positioning to register.",
        "Not quite — imitation surrenders your own positioning entirely."
      ],
      "sourceLessonIndex": 4
    },
    {
      "prompt": "A demonstration advert for a vacuum most likely:",
      "options": [
        "Hides the product until a celebrity appears",
        "Shows the same mess handled badly, then solved step by step",
        "Lists twenty attachments in text only",
        "Compares prices with three rivals"
      ],
      "correctOption": 1,
      "explanation": "Demonstration stages the problem being solved so buyers can watch the benefit happen.",
      "optionExplanations": [
        "Not quite — celebrity concealment is the opposite of visible proof.",
        "Correct — problem, action, visible result: the demonstration structure buyers can follow.",
        "Not quite — text lists are factual appeals, not demonstrations.",
        "Not quite — rival price comparison is a comparative appeal, not a demonstration."
      ],
      "sourceLessonIndex": 4
    }
  ]
};

/* ------------------------------------------------------------------ */
/* Module 5 — Email And Lifecycle Journeys                                              */
/* ------------------------------------------------------------------ */
const MODULE_5: ModuleEnhancement = {
  "headings": [
    "Your inbox is a relationship channel",
    "Direct marketing: named, permissioned, personal",
    "Map welcome-to-win-back this week",
    "The reminder that reinforced, not nagged",
    "Practise through a small experiment",
    "Use the simulation and transfer",
    "Email journeys that retain",
    "Deep Dive",
    "Worked Example",
    "Key Takeaway",
    "Reflection Prompt"
  ],
  "lessonTitles": [
    "Email is targeted conversation, not bulk mail",
    "Direct marketing: named person, personalised message",
    "Welcome, nurture, win-back: the lifecycle rhythm",
    "Reinforce after the purchase",
    "Case study: the reminder that earned a repeat sale",
    "Map one lifecycle journey end to end",
    "Field note: rewrite one subject line"
  ],
  "sections": [
    "Your inbox is not a billboard; it is a conversation with a named person who can delete you in one tap. This lesson, **{title}**, treats email as direct marketing with manners. OpenLearn places direct marketing inside the digital mix because it can address one identified customer, personalise the content, and invite a direct reply — three powers bulk shouting never had.",
    "Direct marketing means communicating with a named individual using personal data to tailor the message, then measuring the response and inviting a reply (OpenLearn, Section 6). That definition carries obligations: permission to send, accuracy in the data, relevance in the tailoring, and a reply path that works. Break any one, and the channel that rewards relevance starts punishing you with deletes, complaints, and silence.",
    "Map the lifecycle rhythm before writing anything. **Welcome** after signup: thanks, expectations, one useful first step. **Nurture**: helpful content tied to stated interests while trust builds. **Win-back**: a respectful check-in when behaviour lapses, with an easy exit. Each stage has a different DRIP job — welcome informs and reinforces, nurture informs and persuades gently, win-back reinforces first and persuades second. Sequence beats volume every time.",
    "Reinforcement is email's quiet superpower. After a purchase, a message that thanks the buyer, helps them succeed with what they bought, and reminds them why they chose well performs the reinforce function OpenLearn describes — and sets up the next purchase without a discount war. Post-purchase automation is not admin; it is retention marketing wearing a service uniform. A reminder tied to the buyer’s actual booking earned replies a generic blast never could.",
    "Your experiment is a subject-line audit. Take the last five subject lines you sent and decode them as a tired stranger would: What job do they promise? What name, benefit, or curiosity earns the open? Rewrite the weakest two with one specific promise each — then send one revised subject to a small segment and compare honest opens and replies, not hopes.",
    "The scenario ahead puts you behind the send button when the team wants “one more blast.” Legal wants permission tightened; sales wants volume now; customers want relevance. You must sequence permission, personalisation, and frequency so the journey survives contact with real inboxes. Choose as if unsubscribe rates were printed on your report — because they will be.",
    "In mature programmes, email journeys that retain share a design: consent captured cleanly at signup, welcome inside the hour, nurture tied to behaviour rather than calendar filler, post-purchase reinforcement, and a win-back that thanks people for leaving the list if they go. Frequency is earned by relevance at each step. The list is an asset you borrow from your subscribers' attention, renewed with every send.",
    "**Deep Dive.** Direct marketing (OpenLearn, Section 6) communicates with named individuals using personal data, inviting measurable response; email is its everyday digital form. Mapped onto DRIP, welcome and nurture messages inform, service and reminder messages reinforce, and well-timed offers persuade only after relevance is proven. Hanlon's retention purpose (Section 6.1) gives the journey its commercial logic: satisfied, recognised customers return more cheaply than strangers are acquired. Source concepts adapted from OpenLearn, Marketing communications in the digital age (The Open University, CC BY-NC-SA 4.0), Sections 6 and 6.1.",
    "**Worked Example.** A retailer sent identical weekly promotions to buyers and to browsing strangers alike. The rebuild split the list by behaviour: buyers received usage tips and a genuine thank-you (reinforce), browsers received a nurture guide tied to what they had viewed (inform), and lapsed buyers received one respectful win-back with an easy opt-out. Same sender, three jobs — replies and repeat purchases replaced complaint mail.",
    "**Key Takeaway.** Email is permissioned conversation: named person, relevant tailoring, working reply path. Earn frequency with relevance, stage by stage.",
    "**Reflection Prompt.** Audit your last five sends. Which lifecycle stage did each belong to, what permission covered it, and how would a subscriber decode your subject line at midnight?"
  ],
  "objectives": [
    "Define direct marketing by its named, personalised, reply-inviting features",
    "Sequence welcome, nurture, and win-back messages by DRIP job",
    "Rewrite subject lines so busy receivers decode a clear promise"
  ],
  "examples": [
    {
      "context": "A new subscriber joins a learning platform and receives nothing for nine days, then a generic discount blast.",
      "move": "A welcome message arrives within the hour: thanks, what to expect, and one guided first step, with a reply invitation.",
      "result": "Early reinforcement sets expectations and opens a two-way thread before competitors fill the silence."
    },
    {
      "context": "Past buyers are treated like strangers with cold-sales blasts, and complaints climb.",
      "move": "Buyers receive a post-purchase reminder tied to their actual booking, plus help for using it well.",
      "result": "Help decodes as reinforcement, and repeat purchase follows the conversation instead of the discount."
    }
  ],
  "simulations": [
    {
      "prompt": "Sales demands one more promotional blast to the whole list this week. Your first move:",
      "options": [
        "Check permission and lifecycle stage per segment; send only where relevance and consent support it",
        "Send to everyone — the list is paid for",
        "Buy a bigger list to replace complainers"
      ],
      "feedback": [
        "Correct — direct marketing requires permission, relevance, and a working reply path per segment.",
        "Blasting whole lists spends trust you may not have permission or relevance to spend.",
        "Bought lists lack consent and usually punish the sender with the worst complaint rates."
      ],
      "followUps": [
        {
          "prompt": "A segment has no recent behaviour and unclear consent records. You:",
          "options": [
            "Pause and repair consent evidence before sending anything",
            "Send anyway and rely on the unsubscribe link",
            "Send from a new domain to dodge filters"
          ],
          "feedback": [
            "Correct — unprovable consent is not a sending asset; repair the record first.",
            "An unsubscribe link does not cure sending without permission.",
            "Domain rotation to evade filters signals exactly the behaviour filters exist to stop."
          ]
        },
        {
          "prompt": "Subject lines are getting 8 percent opens. Your diagnostic:",
          "options": [
            "Decode them as receivers would and rewrite for one specific promise each",
            "Add more capitals and exclamation marks",
            "Send more often to average out opens"
          ],
          "feedback": [
            "Correct — the subject line is an encoding decision; make the promise specific and decodable.",
            "Shouting encodes desperation, not value, and usually depresses opens further.",
            "Volume multiplies a broken promise; fix encoding before frequency."
          ]
        },
        {
          "prompt": "The bought list bounces hard and complaint mail spikes. You:",
          "options": [
            "Stop sending, purge bought addresses, and rebuild a consented list",
            "Send once more to amortise the purchase"
          ],
          "feedback": [
            "Correct — bought strangers are not a permissioned asset; rebuild consent honestly.",
            "Amortising a bad list multiplies complaints and sender damage."
          ]
        }
      ]
    },
    {
      "prompt": "A loyal buyer lapses for two months. The retention-first message is:",
      "options": [
        "A respectful win-back: thanks, what changed, one easy return step, easy exit",
        "Three escalating discounts in a week",
        "A cold welcome series as if new"
      ],
      "feedback": [
        "Correct — win-back reinforces the relationship first, then invites a return step.",
        "Escalating discounts train waiting and erode the margin you hoped to win back.",
        "Resetting a known relationship to stranger status wastes everything you learned about them."
      ],
      "followUps": [
        {
          "prompt": "They reply: “Your reminders helped me last time.” You:",
          "options": [
            "Answer personally and note it as reinforcement evidence worth repeating",
            "Send the standard promotion immediately",
            "Remove them — engagement is unpredictable"
          ],
          "feedback": [
            "Correct — the reply is feedback; reinforce what worked and record it.",
            "Promotions ignore the stated reason they value you.",
            "Punishing engagement destroys a warm, consenting relationship."
          ]
        },
        {
          "prompt": "No reply to the win-back. Next step:",
          "options": [
            "One final graceful check-in over time, or honour the silence and stop",
            "Daily nudges until they respond",
            "Sell their address to a partner list"
          ],
          "feedback": [
            "Correct — retention respects silence; a spaced final touch leaves the door dignified.",
            "Daily nudges convert lapse into resentment and complaints.",
            "Selling addresses breaches the permission the relationship was built on."
          ]
        },
        {
          "prompt": "The reset welcome series confuses a buyer of two years' standing. You:",
          "options": [
            "Restore recognition: skip onboarding, acknowledge their history, thank them",
            "Explain that the system reset everyone"
          ],
          "feedback": [
            "Correct — known relationships must never be rewound to stranger status.",
            "System explanations ask customers to absorb your process failure."
          ]
        }
      ]
    }
  ],
  "responseTasks": [
    {
      "prompt": "List your last five sends by lifecycle stage. Which stage is missing, and what does that cost?",
      "placeholder": "Send: … Stage: … Missing: … Cost: …"
    },
    {
      "prompt": "Rewrite one weak subject line with a specific, decodable promise for a named reader.",
      "placeholder": "Before: … After: … Promise: …"
    },
    {
      "prompt": "Quote the exact sentence in this module that defines direct marketing's reply invitation.",
      "placeholder": "“…”"
    },
    {
      "prompt": "Sales wants a whole-list blast. Draft your three-sentence, permission-first objection.",
      "placeholder": "Permission … Relevance … I recommend …"
    },
    {
      "prompt": "Describe the last email that made you feel recognised as a buyer. What tailoring earned your attention?",
      "placeholder": "It felt personal when … because …"
    }
  ],
  "deepDive": "OpenLearn (Section 6) presents direct marketing as communication with a named individual using customer data to personalise content and invite measurable response. Email operationalises this through lifecycle journeys: welcome sequences inform and set expectations, nurture content builds relevance, post-purchase service messages reinforce satisfaction, and win-back attempts respectfully reopen lapsed relationships. In Hanlon's digital purposes, this machinery exists to secure retention — repeat, profitable relationships rather than one-off conversions. Source concepts adapted from OpenLearn, Marketing communications in the digital age (The Open University, CC BY-NC-SA 4.0), Sections 6 and 6.1.",
  "reflectionPrompt": "Where does your organisation send before permission and relevance are proven? which single journey — welcome, nurture, reinforce, or win-back — would repay repair first?",
  "keyTakeaway": "Named person, permissioned send, relevant tailoring, working reply path: email earns frequency only when relevance funds it.",
  "exerciseBank": {
    "flashcards": {
      "kind": "flashcards",
      "prompt": "Flip each card and say which lifecycle stage this message belongs to.",
      "items": [],
      "pairs": [
        {
          "term": "Welcome message",
          "definition": "Sent after signup: thanks, expectations, and one useful first step."
        },
        {
          "term": "Nurture message",
          "definition": "Helpful content tied to stated interests while trust builds."
        },
        {
          "term": "Reinforcement reminder",
          "definition": "Post-purchase help that affirms the choice and supports success."
        },
        {
          "term": "Win-back message",
          "definition": "A respectful re-opening when behaviour lapses, with an easy exit."
        }
      ]
    },
    "fillBlank": {
      "kind": "fillBlank",
      "prompt": "Complete the key idea: permission before volume.",
      "items": [],
      "blankedSentence": "Direct marketing works when a ______ message reaches a named person who has consented to hear it.",
      "answer": "personalised",
      "alternates": [
        "personalized",
        "tailored"
      ],
      "hint": "Named, permissioned, and tailored — that combination is what makes direct marketing direct.",
      "explanation": "Personalisation to a named, consenting individual is the defining feature that separates direct marketing from bulk shouting."
    },
    "sequence": {
      "kind": "sequence",
      "prompt": "Put a healthy email lifecycle in order.",
      "items": [
        "Capture clear consent at signup",
        "Send a welcome with expectations and a first step",
        "Nurture with behaviour-tied helpful content",
        "Reinforce after purchase with service and thanks",
        "Win back lapses respectfully, or honour the exit"
      ]
    },
    "categorize": {
      "kind": "categorize",
      "prompt": "Sort each send: is it mainly Welcome/Nurture, or mainly Reinforce/Win-back?",
      "items": [],
      "buckets": [
        "Welcome/Nurture",
        "Reinforce/Win-back"
      ],
      "pairs": [
        {
          "term": "Thanks and first-step guide after signup",
          "definition": "Welcome/Nurture"
        },
        {
          "term": "Usage tips after a first purchase",
          "definition": "Reinforce/Win-back"
        },
        {
          "term": "A guide tied to viewed-but-not-bought items",
          "definition": "Welcome/Nurture"
        },
        {
          "term": "A respectful check-in after two silent months",
          "definition": "Reinforce/Win-back"
        },
        {
          "term": "What to expect from this list, sent within the hour",
          "definition": "Welcome/Nurture"
        },
        {
          "term": "A thank-you with help for using what they bought",
          "definition": "Reinforce/Win-back"
        }
      ],
      "explanation": "Welcome and nurture build a new relationship; reinforcement and win-back protect and reopen an existing one."
    },
    "match": {
      "kind": "match",
      "prompt": "Match each journey stage with its main job.",
      "items": [],
      "pairs": [
        {
          "term": "Welcome",
          "definition": "Inform and set expectations after signup"
        },
        {
          "term": "Nurture",
          "definition": "Build relevance through helpful, behavioural content"
        },
        {
          "term": "Reinforce",
          "definition": "Support satisfaction after purchase"
        },
        {
          "term": "Win-back",
          "definition": "Respectfully reopen a lapsed relationship"
        }
      ]
    },
    "evidenceHunt": {
      "kind": "evidenceHunt",
      "prompt": "Find the exact sentence that supports the claim about named individuals.",
      "statement": "Direct marketing addresses a named individual and invites a reply.",
      "items": [],
      "sentences": [
        "Direct marketing means communicating with a named individual using personal data to tailor the message.",
        "Bulk advertising addresses anonymous audiences at scale.",
        "Welcome messages arrive after signup with expectations.",
        "Win-back messages honour an easy exit for lapsed buyers."
      ],
      "answer": "Direct marketing means communicating with a named individual using personal data to tailor the message.",
      "explanation": "The sentence names the individual, the personal data, and the tailored message — the core definition tested."
    },
    "spotError": {
      "kind": "spotError",
      "prompt": "One sentence misuses direct marketing. Tap the sentence containing the error.",
      "items": [],
      "sentences": [
        "Direct marketing addresses a named person with tailored content.",
        "Permission supports sending to a consenting list.",
        "Direct marketing means buying addresses and blasting strangers.",
        "A working reply path invites measurable response."
      ],
      "answer": "Direct marketing means buying addresses and blasting strangers.",
      "hint": "Consent is the foundation — purchased strangers are the opposite of direct marketing.",
      "explanation": "Direct marketing requires a named, consenting individual; bought bulk lists breach that foundation."
    },
    "compareContrast": {
      "kind": "compareContrast",
      "prompt": "Judge the claim about permissioned journeys versus whole-list blasts.",
      "items": [],
      "compareLeftTitle": "Permissioned journey",
      "compareRightTitle": "Whole-list blast",
      "compareLeft": [
        "Sends by consent and lifecycle stage",
        "Tailors content to behaviour",
        "Invites and reads replies"
      ],
      "compareRight": [
        "Sends to everyone regardless",
        "Repeats one promotion to all",
        "Treats volume as strategy"
      ],
      "statement": "Sending to the whole list more often will fix low opens caused by vague subject lines.",
      "statementTrue": false,
      "explanation": "Low opens are an encoding-and-relevance problem; volume multiplies the broken promise."
    },
    "judge": {
      "kind": "judge",
      "prompt": "True or false: post-purchase service messages are retention marketing, not just admin.",
      "items": [],
      "statement": "Post-purchase reinforcement messages support satisfaction and set up repeat purchase.",
      "statementTrue": true,
      "explanation": "Reinforcement after purchase affirms the choice, helps buyers succeed, and makes returning more likely."
    },
    "cloze": {
      "kind": "cloze",
      "prompt": "Choose the word that completes the direct-marketing definition.",
      "items": [],
      "blankedSentence": "A win-back message should respectfully reopen a ______ relationship, with an easy exit.",
      "options": [
        "lapsed",
        "brand-new",
        "paid",
        "anonymous"
      ],
      "answer": "lapsed",
      "explanation": "Win-back exists for relationships that have gone quiet; it reinforces first and invites return."
    }
  },
  "quiz": [
    {
      "prompt": "Direct marketing, in OpenLearn's account, is best defined as:",
      "options": [
        "Buying media placements on television",
        "Communicating with a named individual, tailored by data, inviting response",
        "Posting content hoping it spreads virally",
        "Sponsoring events for brand exposure"
      ],
      "correctOption": 1,
      "explanation": "Named individual, personalised content, measurable invited response — that defines direct marketing.",
      "optionExplanations": [
        "Not quite — broadcast placement addresses anonymous audiences, not named individuals.",
        "Correct — direct marketing tailors to a named person and invites measurable reply.",
        "Not quite — hoped-for spread is earned media logic, not direct address.",
        "Not quite — sponsorship buys exposure, not a personalised conversation."
      ],
      "sourceLessonIndex": 1
    },
    {
      "prompt": "Which sequence describes a healthy email lifecycle?",
      "options": [
        "Blast, blast, discount blast",
        "Buy list, send, buy bigger list",
        "Consent, welcome, nurture, reinforce, win-back",
        "Subject line, logo, invoice"
      ],
      "correctOption": 2,
      "explanation": "Consent first, then staged jobs from welcome through reinforcement to respectful win-back.",
      "optionExplanations": [
        "Not quite — repetition without stages spends attention without earning it.",
        "Not quite — bought lists breach consent and collapse response quality.",
        "Correct — consent, welcome, nurture, reinforce, then win-back is the lifecycle rhythm.",
        "Not quite — those artefacts serve a journey; they do not sequence one."
      ],
      "sourceLessonIndex": 2
    },
    {
      "prompt": "A usage reminder tied to the buyer's actual booking mainly performs which DRIP job?",
      "options": [
        "Differentiate",
        "Inform",
        "Reinforce",
        "Persuade only"
      ],
      "correctOption": 2,
      "explanation": "Help after purchase affirms the choice and supports success: reinforcement.",
      "optionExplanations": [
        "Not quite — the buyer already chose; nothing here separates you from rivals.",
        "Not quite — informing introduces; this message supports ongoing use.",
        "Correct — post-purchase reminders reinforce satisfaction and invite return.",
        "Not quite — gentle relevance may follow, but the lead job is reinforcement."
      ],
      "sourceLessonIndex": 3
    },
    {
      "prompt": "Opens are low and subject lines are vague. The first professional fix is:",
      "options": [
        "Send twice as often",
        "Decode subject lines as receivers would and rewrite one specific promise",
        "Add more exclamation marks",
        "Purchase a larger list"
      ],
      "correctOption": 1,
      "explanation": "Subject lines are encoding decisions; specific promises earn opens that volume cannot.",
      "optionExplanations": [
        "Not quite — volume multiplies an unclear promise and trains deletion.",
        "Correct — rewrite for a specific, decodable promise, then test on a segment.",
        "Not quite — shouting signals desperation and depresses opens further.",
        "Not quite — new strangers worsen relevance and consent problems."
      ],
      "sourceLessonIndex": 5
    },
    {
      "prompt": "Hanlon's retention purpose is served by email journeys because:",
      "options": [
        "Satisfied, recognised customers return more cheaply than strangers convert",
        "Email is free, so retention costs nothing",
        "Subject lines guarantee purchases",
        "Lists never need consent"
      ],
      "correctOption": 0,
      "explanation": "Retention economics favour recognised, satisfied relationships over repeated cold acquisition.",
      "optionExplanations": [
        "Correct — reinforcement and relevance make repeat behaviour cheaper than new conversion.",
        "Not quite — sending is cheap; earning attention and trust is the real cost.",
        "Not quite — no subject line guarantees behaviour; relevance earns consideration.",
        "Not quite — consent is the legal and ethical foundation of the list."
      ],
      "sourceLessonIndex": 6
    }
  ]
};

/* ------------------------------------------------------------------ */
/* Module 6 — Paid Media Fundamentals                                              */
/* ------------------------------------------------------------------ */
const MODULE_6: ModuleEnhancement = {
  "headings": [
    "Paid media buys attention — aim it well",
    "Media selection: audience, objective, budget",
    "Plan reach, frequency, and cost per outcome",
    "The display ad that acted like a salesperson",
    "Practise through a small experiment",
    "Use the simulation and transfer",
    "Paid media in an integrated mix",
    "Deep Dive",
    "Worked Example",
    "Key Takeaway",
    "Reflection Prompt"
  ],
  "lessonTitles": [
    "Advertising creates awareness — and can close the sale online",
    "Choose media by audience, objective, and cost",
    "Digital advertising: targeted, measurable, interruptive",
    "Mobile promotion: immediacy in the customer's pocket",
    "Case study: the pop-up that blurred into a sale",
    "Build a simple media plan",
    "Field note: cost one campaign three ways"
  ],
  "sections": [
    "Paid media is rented attention with a job attached. This lesson, **{title}**, returns advertising to its classic definition and then follows it online. OpenLearn defines advertising as paid, non-personal communication through media by an identified sponsor — and notes that digital versions can do what broadcast never could: target narrowly, measure precisely, and sometimes invite the purchase immediately.",
    "Media selection is a three-way fit: **audience** (who must see it, where they actually are), **objective** (the DRIP job the exposure must perform), and **cost** (what each meaningful outcome costs, not just each impression). Choose by audience habits and objective first, then let cost discipline the plan. A cheap impression delivered to the wrong audience is the most expensive line in the budget.",
    "Plan with three working numbers. **Reach**: how many different people see it. **Frequency**: how often the average person sees it — enough to register, not so much they resent it. **Cost per outcome**: spend divided by the behaviour you assigned, whether enquiry, signup, or sale. Digital buying adds targeting and measurability, but the pop-up lesson stands: interruptive formats earn attention at the price of goodwill if relevance fails.",
    "Mobile promotion sharpens immediacy. The customer's pocket is both channel and checkout, so a well-timed local offer can move from awareness to action in minutes. OpenLearn flags mobile promotion as a distinct digital force precisely because context — location, moment, device — travels with the message. Immediacy rewards good targeting and punishes sloppy timing with unusual speed. The exit-intent pop-up matched to the hunted product decoded as assistance; the same format aimed irrelevantly decodes as harassment — fit, not format, decides.",
    "Your experiment: cost one small campaign three ways before spending. Price the same objective as reach in audience A, reach in audience B, and a narrower high-intent segment. Compare cost per meaningful outcome — qualified enquiry, signup, sale — not cost per thousand impressions. The cheapest plan on impressions is frequently the dearest on outcomes; now you will know before the invoice arrives.",
    "The scenario ahead hands you a fixed budget and three competing media sellers, each fluent in their own metrics. You must translate reach, frequency, and cost per outcome into one plan that serves a single DRIP job. Choose as a buyer of outcomes, not as audience to sales decks — then handle the follow-up when the cheapest option underdelivers.",
    "Integrated mixes use paid media for what it does uniquely: predictable reach on a schedule, precision targeting, and testable response. Search captures expressed intent; display and social create and retarget awareness; mobile closes the distance to action. OpenLearn's digital-mix discussion (Section 6) warns against judging any tool alone — advertising creates awareness at scale, and in digital contexts can also convert, so attribution humility (Module 8) begins here.",
    "**Deep Dive.** Advertising (OpenLearn, Section 6) is paid, identified, non-personal media communication; digitally it gains targeting, measurability, and immediacy, including mobile promotion carried in the customer's pocket. Media selection weighs audience, objective, and cost, planned through reach, frequency, and cost per outcome. Display and pop-up formats show both powers: a relevant interruption can act like a salesperson at the moment of intent, an irrelevant one merely annoys. Source concepts adapted from OpenLearn, Marketing communications in the digital age (The Open University, CC BY-NC-SA 4.0), Section 6.",
    "**Worked Example.** A local services firm bought cheap broad display because its cost per thousand looked efficient. Enquiries stayed near zero. The rebuild narrowed to high-intent search plus location-timed mobile offers, costing more per impression and far less per booked job. Same objective, repriced honestly: cost per outcome replaced cost per crowd as the deciding number.",
    "**Key Takeaway.** Buy outcomes, not crowds: audience fit first, objective explicit, reach and frequency planned, cost judged per meaningful result.",
    "**Reflection Prompt.** Recall a media buy your organisation celebrated for cheap impressions. What did one meaningful outcome actually cost — and what would cost-per-outcome honesty change?"
  ],
  "objectives": [
    "Define advertising and state what digital adds to it",
    "Select media by audience, objective, and cost together",
    "Plan reach, frequency, and cost per outcome before spending"
  ],
  "examples": [
    {
      "context": "A services firm buys broad cheap display ads and celebrates low cost per thousand while enquiries stay flat.",
      "move": "The plan shifts to high-intent search and location-timed mobile offers, judged on cost per booked job.",
      "result": "Fewer, pricier impressions produce cheaper outcomes because audience fit replaces crowd size."
    },
    {
      "context": "An exit-intent pop-up matches the exact product a visitor was hunting as they prepare to leave.",
      "move": "The offer arrives at the moment of intent with the relevant product and a one-step action.",
      "result": "Interruption decodes as assistance, and the pop-up earns the sale instead of an instant close."
    }
  ],
  "simulations": [
    {
      "prompt": "Three sellers pitch the same budget. The broad display seller is cheapest per thousand. You choose by:",
      "options": [
        "Cost per meaningful outcome for your assigned job, per audience segment",
        "Lowest cost per thousand impressions overall",
        "The seller with the longest deck"
      ],
      "feedback": [
        "Correct — media selection fits audience, objective, and cost measured on outcomes.",
        "Impressions are inputs; the job's behaviour is the outcome you are buying.",
        "Deck length sells sellers, not outcomes; demand the outcome arithmetic."
      ],
      "followUps": [
        {
          "prompt": "The cheap broad buy delivers reach but no enquiries. You:",
          "options": [
            "Reprice the plan on cost per enquiry and shift budget to high-intent segments",
            "Buy more of the same — frequency will fix it eventually",
            "Blame the landing page only"
          ],
          "feedback": [
            "Correct — outcome pricing exposes crowd-buying; move money to intent-fit media.",
            "Frequency against the wrong audience magnifies waste, not relevance.",
            "Landing pages matter, but they cannot rescue systematically wrong audiences."
          ]
        },
        {
          "prompt": "Frequency reports show some users saw the ad fourteen times. You:",
          "options": [
            "Cap frequency and reallocate to fresh reach in the right audience",
            "Increase caps — repetition surely persuades",
            "Ignore it; platforms manage that"
          ],
          "feedback": [
            "Correct — planned frequency registers a message; fourteen exposures manufacture resentment.",
            "Repetition past registration decays goodwill faster than it builds memory.",
            "Frequency is your planning responsibility, delegated or not."
          ]
        },
        {
          "prompt": "The glossiest deck delivers reach and no enquiries. You:",
          "options": [
            "Reprice on cost per enquiry and shift budget to intent-fit media",
            "Buy the sequel deck promised for next quarter"
          ],
          "feedback": [
            "Correct — outcome pricing exposes crowd-buying faster than any deck can hide it.",
            "Sequels to failed plans fund presentation, not outcomes."
          ]
        }
      ]
    },
    {
      "prompt": "A mobile offer can reach nearby customers at the moment they are deciding. Your guardrail:",
      "options": [
        "Target tightly by place, moment, and relevance, with an easy dismissal",
        "Blast every phone in the city hourly",
        "Hide the price until the landing page"
      ],
      "feedback": [
        "Correct — immediacy in the pocket rewards precise fit and respects attention.",
        "Hourly citywide blasts convert immediacy into intrusion at scale.",
        "Hidden prices break the continuity the instant demanded."
      ],
      "followUps": [
        {
          "prompt": "Clicks arrive but conversions do not. The model points first to:",
          "options": [
            "Continuity — message promise versus mobile landing experience",
            "The colour of the button",
            "Audience existence"
          ],
          "feedback": [
            "Correct — paid immediacy dies at a mismatched landing page; audit the handover.",
            "Colour tweaks are polishing; broken promise matching is structural.",
            "Clicks prove an audience exists and was interested enough to act."
          ]
        },
        {
          "prompt": "Complaints say offers feel like surveillance. You:",
          "options": [
            "Narrow targeting, explain the relevance basis, and restore easy opt-outs",
            "Add more targeting data to be more relevant",
            "Move the same blasts to SMS"
          ],
          "feedback": [
            "Correct — trust is a media-planning input; transparency protects the channel.",
            "More invisible data deepens the surveillance feeling.",
            "Changing channel without changing consent logic repeats the offence."
          ]
        },
        {
          "prompt": "Clicks collapse because the concealed price reads as a trap. You:",
          "options": [
            "State the price logic in the mobile offer itself",
            "Conceal it one click later instead"
          ],
          "feedback": [
            "Correct — immediacy requires continuity, and hidden price breaks it.",
            "Delaying disclosure by one tap retains the trap with extra steps."
          ]
        }
      ]
    }
  ],
  "responseTasks": [
    {
      "prompt": "Take a past media buy and reprice it: what did one meaningful outcome actually cost?",
      "placeholder": "Spend: … Outcomes: … Cost per outcome: …"
    },
    {
      "prompt": "Rewrite a media brief that only names impressions into one that names audience, job, reach, frequency, and outcome cost.",
      "placeholder": "Audience: … Job: … Reach/Frequency: … Outcome cost: …"
    },
    {
      "prompt": "Quote the exact sentence in this module that defines cost per outcome planning.",
      "placeholder": "“…”"
    },
    {
      "prompt": "A seller pitches cheapest impressions. Draft your three-sentence outcome-based reply.",
      "placeholder": "I buy … measured as … Show me …"
    },
    {
      "prompt": "Recall an ad that felt like help rather than interruption. What fit made it welcome?",
      "placeholder": "It helped because timing/audience/message …"
    }
  ],
  "deepDive": "OpenLearn (Section 6) treats advertising as paid, identified-sponsor, non-personal communication, extended digitally by targeting, measurability, and immediacy — including mobile promotion and formats such as display and pop-ups that can approach personal selling at the moment of intent. Sound selection weighs audience, objective, and cost together, planned through reach (how many), frequency (how often), and cost per outcome (what the assigned behaviour costs). In the integrated mix, paid media buys scheduled, testable attention while other tools reinforce and retain. Source concepts adapted from OpenLearn, Marketing communications in the digital age (The Open University, CC BY-NC-SA 4.0), Section 6.",
  "reflectionPrompt": "Which seller's favourite metric does your organisation currently buy — impressions, clicks, or outcomes? What would your last campaign look like repriced per meaningful result?",
  "keyTakeaway": "Audience, objective, cost — in that reasoning order. Reach and frequency serve the job; cost per outcome judges the buy.",
  "exerciseBank": {
    "flashcards": {
      "kind": "flashcards",
      "prompt": "Flip each card and name which planning number it represents.",
      "items": [],
      "pairs": [
        {
          "term": "Reach",
          "definition": "How many different people the campaign exposes."
        },
        {
          "term": "Frequency",
          "definition": "How often the average exposed person sees the message."
        },
        {
          "term": "Cost per outcome",
          "definition": "Spend divided by the meaningful behaviour assigned to the campaign."
        },
        {
          "term": "Immediacy",
          "definition": "Acting in the customer's live moment, especially on mobile."
        }
      ]
    },
    "fillBlank": {
      "kind": "fillBlank",
      "prompt": "Complete the key idea: buy outcomes, not crowds.",
      "items": [],
      "blankedSentence": "Media selection weighs audience, objective, and ______ together before any plan is priced.",
      "answer": "cost",
      "alternates": [
        "costs"
      ],
      "hint": "The third partner in OpenLearn's selection triad — judged per outcome, not per impression.",
      "explanation": "Audience fit and the assigned objective come first; cost then disciplines the plan per meaningful outcome."
    },
    "sequence": {
      "kind": "sequence",
      "prompt": "Put a sound media plan in order.",
      "items": [
        "Define the audience and the assigned DRIP job",
        "Set reach and frequency targets for that audience",
        "Price the plan as cost per meaningful outcome",
        "Buy, measure outcomes, and reallocate to what worked"
      ]
    },
    "categorize": {
      "kind": "categorize",
      "prompt": "Sort each judgement: is it Audience/Objective fit, or Outcome cost?",
      "items": [],
      "buckets": [
        "Fit",
        "Outcome cost"
      ],
      "pairs": [
        {
          "term": "Buyers search on phones near our store",
          "definition": "Fit"
        },
        {
          "term": "Spend divided by booked jobs",
          "definition": "Outcome cost"
        },
        {
          "term": "The job is awareness among new parents",
          "definition": "Fit"
        },
        {
          "term": "Cost per qualified enquiry across three plans",
          "definition": "Outcome cost"
        },
        {
          "term": "Relevant offer at the exit-intent moment",
          "definition": "Fit"
        },
        {
          "term": "Cheapest plan per signup, repriced honestly",
          "definition": "Outcome cost"
        }
      ],
      "explanation": "Fit asks who, where, and to what job; outcome cost asks what each meaningful behaviour cost."
    },
    "match": {
      "kind": "match",
      "prompt": "Match each planning term with its meaning.",
      "items": [],
      "pairs": [
        {
          "term": "Reach",
          "definition": "Number of different people exposed"
        },
        {
          "term": "Frequency",
          "definition": "Average exposures per exposed person"
        },
        {
          "term": "Cost per outcome",
          "definition": "Spend per assigned behaviour achieved"
        },
        {
          "term": "Mobile promotion",
          "definition": "Immediacy delivered to the customer's pocket"
        }
      ]
    },
    "evidenceHunt": {
      "kind": "evidenceHunt",
      "prompt": "Find the exact sentence that supports the claim about planning numbers.",
      "statement": "Reach, frequency, and cost per outcome are the working planning numbers.",
      "items": [],
      "sentences": [
        "Reach asks how many different people see it.",
        "Frequency asks how often the average person sees it.",
        "Cost per outcome divides spend by the behaviour you assigned.",
        "Impressions count inputs, not achieved outcomes."
      ],
      "answer": "Cost per outcome divides spend by the behaviour you assigned.",
      "explanation": "The sentence states the outcome-cost calculation that anchors the three planning numbers."
    },
    "spotError": {
      "kind": "spotError",
      "prompt": "One sentence misprices media. Tap the sentence containing the error.",
      "items": [],
      "sentences": [
        "Reach counts different people exposed.",
        "Frequency should register the message without manufacturing resentment.",
        "The cheapest impressions always give the cheapest outcomes.",
        "Cost per outcome judges a buy by assigned behaviour."
      ],
      "answer": "The cheapest impressions always give the cheapest outcomes.",
      "hint": "Crowd-cheap impressions to the wrong audience are the dearest outcomes of all.",
      "explanation": "Outcome cost depends on audience fit; cheap impressions to the wrong people routinely produce the priciest results."
    },
    "compareContrast": {
      "kind": "compareContrast",
      "prompt": "Judge the claim about impression pricing versus outcome pricing.",
      "items": [],
      "compareLeftTitle": "Impression pricing",
      "compareRightTitle": "Outcome pricing",
      "compareLeft": [
        "Celebrates low cost per thousand",
        "Counts inputs delivered",
        "Rewards crowd size"
      ],
      "compareRight": [
        "Prices the assigned behaviour",
        "Counts meaningful results",
        "Rewards audience fit"
      ],
      "statement": "A low cost per thousand proves a media buy was efficient.",
      "statementTrue": false,
      "explanation": "Efficiency is cost per meaningful outcome; cheap impressions to wrong audiences are expensive failures."
    },
    "judge": {
      "kind": "judge",
      "prompt": "True or false: digital advertising can create awareness and also close sales online.",
      "items": [],
      "statement": "Digital advertising can build awareness and, with immediacy, invite immediate purchase.",
      "statementTrue": true,
      "explanation": "OpenLearn notes digital formats target, measure, and can act at the moment of intent, unlike broadcast-only models."
    },
    "cloze": {
      "kind": "cloze",
      "prompt": "Choose the word that completes the media-selection rule.",
      "items": [],
      "blankedSentence": "Buy outcomes, not crowds: audience fit first, objective explicit, cost judged per _______.",
      "options": [
        "outcome",
        "impression",
        "placement",
        "channel"
      ],
      "answer": "outcome",
      "explanation": "Cost per outcome is the honest price of a media plan; impressions merely count exposure inputs."
    }
  },
  "quiz": [
    {
      "prompt": "In OpenLearn's classic definition, advertising is:",
      "options": [
        "Unpaid publicity written by journalists",
        "Paid, non-personal communication by an identified sponsor",
        "Private conversation between friends",
        "Free content posted for followers"
      ],
      "correctOption": 1,
      "explanation": "Paid, identified sponsor, non-personal: the advertising definition OpenLearn starts from.",
      "optionExplanations": [
        "Not quite — journalist-written publicity is earned/PR territory, not paid advertising.",
        "Correct — paid, non-personal, identified sponsor defines advertising.",
        "Not quite — private conversation is personal selling territory.",
        "Not quite — unpaid follower content is owned/earned activity."
      ],
      "sourceLessonIndex": 0
    },
    {
      "prompt": "Sound media selection weighs, together:",
      "options": [
        "Audience, objective, and cost",
        "Logo size, colour, and slogan",
        "Reach only, then frequency only",
        "Seller discounts and deck length"
      ],
      "correctOption": 0,
      "explanation": "Who must see it, what job it must do, and what outcomes cost — selected together.",
      "optionExplanations": [
        "Correct — audience, objective, and cost form the selection triad.",
        "Not quite — creative assets serve the plan; they do not select media.",
        "Not quite — reach and frequency are planning numbers inside the selection.",
        "Not quite — seller enthusiasm is not audience or objective fit."
      ],
      "sourceLessonIndex": 1
    },
    {
      "prompt": "A plan reaches 80,000 people averaging five exposures, producing 400 signups for KES 800,000. Cost per outcome is:",
      "options": [
        "KES 10 per reached person",
        "KES 2,000 per signup",
        "KES 160 per exposure",
        "KES 800,000 per signup"
      ],
      "correctOption": 1,
      "explanation": "KES 800,000 divided by 400 signups equals KES 2,000 per signup outcome.",
      "optionExplanations": [
        "Not quite — that divides spend by reach, pricing exposure, not outcomes.",
        "Correct — spend per assigned behaviour: 800,000 divided by 400 signups.",
        "Not quite — that prices each exposure input, not each achieved outcome.",
        "Not quite — total spend is the budget, not the per-outcome cost."
      ],
      "sourceLessonIndex": 2
    },
    {
      "prompt": "Why does mobile promotion matter distinctly in digital planning?",
      "options": [
        "Phones have smaller screens",
        "Context and immediacy travel with the customer into the moment of decision",
        "Mobile ads are always free",
        "Email cannot be read on phones"
      ],
      "correctOption": 1,
      "explanation": "Location, moment, and device make mobile offers actionable in real time.",
      "optionExplanations": [
        "Not quite — screen size is a design constraint, not the strategic force.",
        "Correct — carried context enables immediate, situated action.",
        "Not quite — mobile media is bought like other media; immediacy is its edge.",
        "Not quite — email reads natively on phones; the point is situated immediacy."
      ],
      "sourceLessonIndex": 3
    },
    {
      "prompt": "An exit-intent pop-up matched to the hunted product earns a sale. The lesson is:",
      "options": [
        "Pop-ups always work",
        "Format quality matters more than fit",
        "Relevant interruption decodes as assistance; irrelevant interruption decodes as harassment",
        "Exit intent should always be blocked"
      ],
      "correctOption": 2,
      "explanation": "Same format, opposite decodings — fit decides whether interruption helps or annoys.",
      "optionExplanations": [
        "Not quite — irrelevant pop-ups routinely damage goodwill.",
        "Not quite — production polish cannot rescue wrong-audience interruption.",
        "Correct — relevance at the moment of intent turns interruption into help.",
        "Not quite — matched exit offers can serve visitors planning to leave anyway."
      ],
      "sourceLessonIndex": 4
    }
  ]
};

/* ------------------------------------------------------------------ */
/* Module 7 — Conversion Experience                                              */
/* ------------------------------------------------------------------ */
const MODULE_7: ModuleEnhancement = {
  "headings": [
    "Clicks are intentions — honour them",
    "Continuity from ad to landing to checkout",
    "Remove friction, keep honesty",
    "High intent, broken promise",
    "Practise through a small experiment",
    "Use the simulation and transfer",
    "Conversion experience across devices",
    "Deep Dive",
    "Worked Example",
    "Key Takeaway",
    "Reflection Prompt"
  ],
  "lessonTitles": [
    "Conversion is a promise kept at the click",
    "Continuity: message, landing page, next step",
    "Immediacy done honestly",
    "Two-way tools: chat, calls, and human help",
    "Case study: the high-intent visitor who bounced",
    "Audit one conversion path",
    "Field note: fix the leakiest step"
  ],
  "sections": [
    "A click is a person saying “show me” — not “sell me anything.” This lesson, **{title}**, treats conversion as promise-keeping. OpenLearn's digital mix (Section 6) shows how targeted, measurable formats can move from awareness toward purchase in one flow; the flow only works when each step honours the intention the previous step created. Break the promise at the landing page and the click curdles into a bounce.",
    "Continuity is the mechanism. The advert encodes a promise; the landing page must decode it identically — same product, same price logic, same next step, amplified rather than replaced. In macro-model terms (Module 2), a mismatch at decoding turns your best traffic into your fastest exits. Message match from ad headline to page headline is not cosmetic; it is the cheapest conversion lift most teams never bank.",
    "Remove friction, keep honesty. Friction is every unnecessary field, forced account creation, hidden fee, and ten-second mobile load between intention and completion. Honesty is the boundary: urgency you invent, prices you conceal, and subscriptions disguised as purchases may lift this week's conversions while taxing trust, refunds, and regulators. Immediacy done honestly means the fastest truthful path, not the fastest trick.",
    "Picture the high-intent visitor who bounced. They searched with urgency, clicked a precise advert, met a generic homepage asking them to start over, and left for a rival whose page answered in one screen. Nothing was wrong with the targeting; everything was wrong with the handover. High intent is perishable — continuity is how you spend it before it spoils.",
    "Your experiment: audit one conversion path end to end. Click your own advert as a stranger on a phone. Time each step, note every field and surprise fee, and mark the exact screen where your intention would waver. Fix only the leakiest step first — one change, measured honestly — because changing everything teaches you nothing.",
    "The scenario ahead makes you the conversion owner when marketing blames traffic and sales blames the page. You must trace intention from click to completion, decide where help belongs, and defend honest immediacy against pressure for tricks. Choose as if every bounce were a customer telling you — in behaviour — exactly where the promise broke.",
    "Across devices, conversion experience is one promise kept three ways. Desktop tolerates depth; mobile demands speed and thumb-friendly steps; assisted formats — chat, call-back, human reply — restore the two-way immediacy of personal selling for considered purchases. OpenLearn's purchase-stage discussion rewards immediacy paired with dialogue: people convert when the next step is obvious and a human is reachable when doubt spikes.",
    "**Deep Dive.** Conversion (OpenLearn, Section 6) exploits digital immediacy: targeted formats can invite action at the moment of intent, and two-way tools approximate personal selling's dialogue. The governing discipline is continuity — advert, landing page, and checkout encoding the same promise so decoding never breaks — combined with friction removed honestly. Hanlon's conversion purpose (Section 6.1) is won or lost at these handovers, not in the media buy that preceded them. Source concepts adapted from OpenLearn, Marketing communications in the digital age (The Open University, CC BY-NC-SA 4.0), Sections 5, 6 and 6.1.",
    "**Worked Example.** A course provider's ads promised a specific certificate programme; clicks landed on a generic catalogue homepage. Bounce rates told the story. The rebuild matched advert headline to page headline, kept the named programme above the fold with fees stated plainly, and cut enrolment fields by half. Same traffic, same spend — continuity and honesty converted what targeting alone never could.",
    "**Key Takeaway.** Conversion is continuity under time pressure: same promise, fewer honest steps, human help reachable at the moment of doubt.",
    "**Reflection Prompt.** Walk your own best advert's path on your phone. Where does the promise change, where does friction spike, and where would a doubtful buyer find a human?"
  ],
  "objectives": [
    "Explain continuity from advert promise to completed action",
    "Distinguish honest friction removal from deceptive urgency",
    "Place two-way help where doubt peaks in a conversion path"
  ],
  "examples": [
    {
      "context": "Adverts promise one named programme but land visitors on a generic catalogue homepage.",
      "move": "Headline, programme, and fees are matched on the landing page, and enrolment fields are halved.",
      "result": "High-intent clicks convert because the promise they clicked is the page they received."
    },
    {
      "context": "Mobile visitors abandon a long desktop form that asks for account creation before purchase.",
      "move": "Guest checkout, fewer fields, and visible total price shorten the honest path to completion.",
      "result": "Friction falls without hidden traps, so immediacy survives contact with the checkout."
    }
  ],
  "simulations": [
    {
      "prompt": "Traffic is strong, conversions are weak, and the team blames “low-quality clicks.” Your first audit:",
      "options": [
        "Trace continuity from advert promise through landing page to checkout, step by step on a phone",
        "Buy cheaper traffic to average out quality",
        "Add a countdown timer to create urgency"
      ],
      "feedback": [
        "Correct — broken continuity, not traffic character, is the usual conversion leak.",
        "Cheaper traffic multiplies the same broken handover at larger scale.",
        "Invented urgency buys conversions with trust you will repay in refunds."
      ],
      "followUps": [
        {
          "prompt": "The landing page drops the advert's named price until step three. You:",
          "options": [
            "State the price logic up front on the matched landing page",
            "Keep it hidden — curiosity drives completion",
            "Blame finance for pricing"
          ],
          "feedback": [
            "Correct — hidden prices break honesty and continuity at the decisive moment.",
            "Curiosity motivated by concealment decodes as a trap, not interest.",
            "Price placement is a conversion-experience decision you can fix today."
          ]
        },
        {
          "prompt": "Doubt peaks at payment; no help is reachable. You:",
          "options": [
            "Add reachable two-way help — chat or call-back — at that exact step",
            "Add FAQs nobody reads at the top",
            "Slow the page down to force careful reading"
          ],
          "feedback": [
            "Correct — personal-selling immediacy belongs where doubt spikes.",
            "Top-of-page FAQs help browsers, not buyers hesitating at payment.",
            "Manufactured slowness punishes everyone and helps no decision."
          ]
        },
        {
          "prompt": "The invented timer lifts signups — and refunds rise with them. You:",
          "options": [
            "Remove invented urgency; keep only genuine deadlines",
            "Keep the timer and add refund friction"
          ],
          "feedback": [
            "Correct — deceptive speed converts today and refunds tomorrow.",
            "Refund friction punishes the deceived and compounds the offence."
          ]
        }
      ]
    },
    {
      "prompt": "Marketing wants a forced-account checkout to “own the data sooner.” You respond:",
      "options": [
        "Offer guest completion with optional account creation after value is received",
        "Force accounts — data first, experience second",
        "Remove checkout entirely and take phone orders only"
      ],
      "feedback": [
        "Correct — sequencing consent and value earns data without taxing the conversion.",
        "Forced accounts spend intention on administration before any value arrives.",
        "Phone-only ordering abandons the immediacy digital buyers expect."
      ],
      "followUps": [
        {
          "prompt": "Finance reports refunds rising after a surge. Your conversion lens checks:",
          "options": [
            "Whether honest clarity — price, terms, next step — survived the speed push",
            "Whether the surge traffic was ‘bad’",
            "Whether refunds seasonally rise anyway"
          ],
          "feedback": [
            "Correct — deceptive speed converts today and refunds tomorrow.",
            "Surge traffic usually paid for a promise the experience broke.",
            "Seasonality rarely explains a surge-locked refund spike."
          ]
        },
        {
          "prompt": "One fix only, this week. You choose:",
          "options": [
            "Restoring message match between advert and landing headline",
            "A new logo on the checkout button",
            "Doubling the media budget"
          ],
          "feedback": [
            "Correct — continuity is the highest-leverage single repair in most paths.",
            "Cosmetic changes polish a structurally broken handover.",
            "Budget amplifies whichever experience exists, broken or fixed."
          ]
        },
        {
          "prompt": "Phone queues overflow while mobile buyers abandon silently. You:",
          "options": [
            "Restore digital checkout with phone help as the backstop, not the gate",
            "Hire phone staff and keep phone-only ordering"
          ],
          "feedback": [
            "Correct — immediacy means the fastest honest digital path, help included.",
            "Staffing a bottleneck you created preserves the abandonment."
          ]
        }
      ]
    }
  ],
  "responseTasks": [
    {
      "prompt": "Audit one live path advert-to-checkout on a phone. Mark the leakiest step and its evidence.",
      "placeholder": "Step: … Leak: … Evidence: …"
    },
    {
      "prompt": "Rewrite one landing headline so it matches its advert's promise exactly, price logic included.",
      "placeholder": "Advert promise: … Landing headline: …"
    },
    {
      "prompt": "Quote the exact sentence in this module that defines continuity's job.",
      "placeholder": "“…”"
    },
    {
      "prompt": "A colleague wants invented urgency timers. Draft your three-sentence honesty objection.",
      "placeholder": "Urgency must … The risk is … Instead …"
    },
    {
      "prompt": "Recall the last time you abandoned a purchase online. Which step broke the promise for you?",
      "placeholder": "I abandoned at … because …"
    }
  ],
  "deepDive": "OpenLearn (Section 6) shows digital formats compressing the path from awareness to purchase through targeting, measurability, and immediacy — including two-way tools that echo personal selling at the purchase stage. Conversion therefore depends on continuity: the advert's encoded promise decoded identically by landing page and checkout, with friction removed honestly and human help reachable when doubt peaks. Hanlon's conversion purpose is achieved at these handovers; media buys merely deliver the intention that experience must honour. Source concepts adapted from OpenLearn, Marketing communications in the digital age (The Open University, CC BY-NC-SA 4.0), Sections 5, 6 and 6.1.",
  "reflectionPrompt": "Where in your current path does the promise change between click and completion? Which single honest repair would convert the intention you already pay for?",
  "keyTakeaway": "Keep the promise identical across click, page, and checkout; remove friction honestly; put human help where doubt peaks.",
  "exerciseBank": {
    "flashcards": {
      "kind": "flashcards",
      "prompt": "Flip each card and name the conversion principle it describes.",
      "items": [],
      "pairs": [
        {
          "term": "Continuity",
          "definition": "Advert, landing page, and checkout encoding the same promise."
        },
        {
          "term": "Friction",
          "definition": "Every unnecessary step between intention and completion."
        },
        {
          "term": "Immediacy",
          "definition": "Action invited at the live moment of intent, honestly framed."
        },
        {
          "term": "Two-way help",
          "definition": "Chat, calls, or replies that restore dialogue at doubt's peak."
        }
      ]
    },
    "fillBlank": {
      "kind": "fillBlank",
      "prompt": "Complete the key idea: match the promise.",
      "items": [],
      "blankedSentence": "Conversion depends on ______ between the advert's promise and the landing page the click delivers.",
      "answer": "continuity",
      "alternates": [
        "message match",
        "matching"
      ],
      "hint": "Same headline, same offer, same price logic — the handover where clicks become customers.",
      "explanation": "Continuity keeps decoding intact across the click; a changed promise at the landing page manufactures bounces."
    },
    "sequence": {
      "kind": "sequence",
      "prompt": "Put a conversion path in order.",
      "items": [
        "Advert encodes a specific promise",
        "Landing page matches that promise visibly",
        "Checkout continues it with minimal honest steps",
        "Help is reachable at the moment of doubt"
      ]
    },
    "categorize": {
      "kind": "categorize",
      "prompt": "Sort each practice: Honest conversion, or Deceptive conversion?",
      "items": [],
      "buckets": [
        "Honest",
        "Deceptive"
      ],
      "pairs": [
        {
          "term": "Price logic stated on the landing page",
          "definition": "Honest"
        },
        {
          "term": "Countdown timer that resets daily",
          "definition": "Deceptive"
        },
        {
          "term": "Guest checkout with optional account later",
          "definition": "Honest"
        },
        {
          "term": "Subscription hidden behind a free trial button",
          "definition": "Deceptive"
        },
        {
          "term": "Chat help offered at the payment step",
          "definition": "Honest"
        },
        {
          "term": "Fake low-stock warnings on every product",
          "definition": "Deceptive"
        }
      ],
      "explanation": "Honest practice removes friction truthfully; deceptive practice manufactures pressure or conceals the real bargain."
    },
    "match": {
      "kind": "match",
      "prompt": "Match each defect with its conversion cost.",
      "items": [],
      "pairs": [
        {
          "term": "Generic homepage landing",
          "definition": "Promise broken — high-intent visitors bounce"
        },
        {
          "term": "Hidden fees at step three",
          "definition": "Trust broken — abandonment and refunds"
        },
        {
          "term": "Forced account before purchase",
          "definition": "Friction spiked before any value arrives"
        },
        {
          "term": "No help at payment",
          "definition": "Doubt peaks with nowhere to go"
        }
      ]
    },
    "evidenceHunt": {
      "kind": "evidenceHunt",
      "prompt": "Find the exact sentence that supports the claim about continuity.",
      "statement": "Media delivers intention; the experience must honour it to convert.",
      "items": [],
      "sentences": [
        "Message match from ad headline to page headline is the cheapest conversion lift most teams never bank.",
        "High intent is perishable before it spoils.",
        "Continuity keeps decoding intact across the click.",
        "Media buys deliver the intention that experience must honour."
      ],
      "answer": "Media buys deliver the intention that experience must honour.",
      "explanation": "The sentence assigns conversion success to the experience honouring delivered intention — the module's core claim."
    },
    "spotError": {
      "kind": "spotError",
      "prompt": "One sentence endorses a trap. Tap the sentence containing the error.",
      "items": [],
      "sentences": [
        "Continuity keeps advert and landing promises identical.",
        "Honest immediacy is the fastest truthful path.",
        "Invented urgency lifts conversions without costing trust.",
        "Reachable help belongs where doubt peaks."
      ],
      "answer": "Invented urgency lifts conversions without costing trust.",
      "hint": "Manufactured pressure is repaid in refunds, complaints, and regulators.",
      "explanation": "Deceptive urgency taxes trust immediately; honest conversion removes friction without inventing pressure."
    },
    "compareContrast": {
      "kind": "compareContrast",
      "prompt": "Judge the claim about traffic quality versus handover quality.",
      "items": [],
      "compareLeftTitle": "Blaming traffic",
      "compareRightTitle": "Auditing continuity",
      "compareLeft": [
        "Buys cheaper clicks",
        "Averages out the same leak",
        "Copies rivals' adverts"
      ],
      "compareRight": [
        "Traces promise handovers",
        "Fixes the leakiest step",
        "Measures one honest change"
      ],
      "statement": "Weak conversions usually prove the traffic was low quality.",
      "statementTrue": false,
      "explanation": "More often the handover broke continuity; cheap traffic into a broken page loses faster, not better."
    },
    "judge": {
      "kind": "judge",
      "prompt": "True or false: forced account creation before purchase is harmless friction.",
      "items": [],
      "statement": "Forced accounts spend buyer intention on administration before value arrives.",
      "statementTrue": true,
      "explanation": "Sequencing value before account creation earns both conversion and data without taxing intention."
    },
    "cloze": {
      "kind": "cloze",
      "prompt": "Choose the word that completes the continuity rule.",
      "items": [],
      "blankedSentence": "The landing page must decode the advert's promise ______ — same offer, same price logic.",
      "options": [
        "identically",
        "eventually",
        "creatively",
        "quietly"
      ],
      "answer": "identically",
      "explanation": "Identical decoding across click and page is continuity; creative reinterpretation breaks the promise."
    }
  },
  "quiz": [
    {
      "prompt": "Continuity in conversion means:",
      "options": [
        "The same branding colours everywhere",
        "Advert, landing page, and checkout encode the same promise",
        "Visitors never leave the site",
        "Every page links to every other page"
      ],
      "correctOption": 1,
      "explanation": "Same promise, same price logic, same next step across the handover.",
      "optionExplanations": [
        "Not quite — visual branding is surface; promise matching is structural.",
        "Correct — continuity is one promise decoded identically at each step.",
        "Not quite — retention mechanics do not guarantee promise continuity.",
        "Not quite — navigation density does not keep offers consistent."
      ],
      "sourceLessonIndex": 1
    },
    {
      "prompt": "A precise advert lands high-intent searchers on a generic homepage. Most likely result:",
      "options": [
        "Higher conversion from exploration",
        "Bounce, because the clicked promise was replaced",
        "More time on site converting later",
        "Increased trust in the brand"
      ],
      "correctOption": 1,
      "explanation": "Replacing the clicked promise with a catalogue restart spends perishable intent.",
      "optionExplanations": [
        "Not quite — forced restarting frustrates directed intent rather than inviting exploration.",
        "Correct — broken continuity at decoding manufactures exits.",
        "Not quite — intent this specific rarely converts after a restart.",
        "Not quite — mismatch reads as carelessness, not credibility."
      ],
      "sourceLessonIndex": 4
    },
    {
      "prompt": "Which practice is honest friction removal?",
      "options": [
        "Countdown timer resetting every day",
        "Hidden fees revealed at payment",
        "Guest checkout with fees stated up front",
        "Forced account before seeing the price"
      ],
      "correctOption": 2,
      "explanation": "Fewer steps and stated terms remove friction without deception.",
      "optionExplanations": [
        "Not quite — invented deadlines manufacture pressure dishonestly.",
        "Not quite — concealed fees break continuity at the decisive step.",
        "Correct — guest completion plus upfront pricing is fast and truthful.",
        "Not quite — withholding price behind registration taxes intention."
      ],
      "sourceLessonIndex": 2
    },
    {
      "prompt": "Two-way chat converts best when placed:",
      "options": [
        "Only on the homepage",
        "Where doubt peaks, such as the payment step",
        "In the footer",
        "After purchase confirmation only"
      ],
      "correctOption": 1,
      "explanation": "Dialogue at the moment of hesitation replicates personal selling's immediacy.",
      "optionExplanations": [
        "Not quite — homepage browsing doubt differs from payment doubt.",
        "Correct — reachable help at peak doubt rescues intended purchases.",
        "Not quite — footers are where help goes to be missed.",
        "Not quite — post-purchase chat cannot rescue an abandoned checkout."
      ],
      "sourceLessonIndex": 3
    },
    {
      "prompt": "Conversion path audit, first move:",
      "options": [
        "Click your own advert on a phone and mark where intention wavers",
        "Interview the creative team",
        "Increase media spend for a cleaner read",
        "Survey lapsed customers next quarter"
      ],
      "correctOption": 0,
      "explanation": "Experiencing the handover as a stranger locates the leak behaviourally.",
      "optionExplanations": [
        "Correct — the stranger walkthrough reveals promise breaks and friction spikes.",
        "Not quite — intentions do not tell you where the page broke them.",
        "Not quite — spend amplifies the existing experience, leak included.",
        "Not quite — delayed surveys lose the step-level evidence you need now."
      ],
      "sourceLessonIndex": 5
    }
  ]
};

/* ------------------------------------------------------------------ */
/* Module 8 — Measurement And Attribution                                              */
/* ------------------------------------------------------------------ */
const MODULE_8: ModuleEnhancement = {
  "headings": [
    "If you cannot see feedback, you are guessing",
    "Measure the job you assigned",
    "Pick metrics before launch, not after",
    "Everyone claimed the sale",
    "Practise through a small experiment",
    "Use the simulation and transfer",
    "Attribution humility in practice",
    "Deep Dive",
    "Worked Example",
    "Key Takeaway",
    "Reflection Prompt"
  ],
  "lessonTitles": [
    "No feedback, no learning: closing the loop",
    "Measure what the DRIP job predicts",
    "Awareness metrics are not revenue metrics",
    "Attribution: many touches, one outcome",
    "Case study: the campaign credited three times",
    "Build your one-page measurement plan",
    "Field note: define one metric before launch"
  ],
  "sections": [
    "You cannot improve a journey you refuse to observe. This lesson, **{title}**, closes the loop Module 2 opened: feedback is how senders learn whether decoding matched intent — and in digital marketing it is measurable at almost every step. Without pre-chosen feedback, reports become autobiography: every team credits itself, and nobody learns.",
    "Measure what the DRIP job predicts. An inform campaign predicts understanding behaviours — qualified questions, correct paraphrases, guide completions. A persuade campaign predicts conversion behaviours. A reinforce campaign predicts repeat purchase and satisfaction signals. Metrics chosen after launch to flatter the result are not measurement; they are marketing about marketing. Assign the job, then derive its evidence before spend begins.",
    "Awareness metrics are not revenue metrics. Reach, impressions, and followers describe exposure stock; they cannot prove persuasion happened. Confusing the two lets a famous-but-unbought campaign outrank a quiet one that pays. OpenLearn's managing-process discussion insists on evaluating feedback against objectives — which means naming, in advance, which numbers would make you stop, change, or scale.",
    "Attribution is where honesty gets hard. Real purchase journeys touch adverts, recommendations, emails, search, and shop visits; last-click credit hands the whole outcome to whoever shouted last. Many touches, one outcome: any single-touch rule is a polite fiction. Mature teams report contribution ranges, protect experiments that isolate cause, and refuse dashboards that pretend certainty they do not possess. The triple-credit case — display, email, and search each claiming one sale — shows why definitions must precede reporting.",
    "Your experiment fits on one page. Before your next launch, write: the DRIP job, the target audience, the one primary metric that would prove the job, two diagnostic metrics that explain movement, and the threshold that triggers stop, tweak, or scale. Sign it before spend. Afterwards, the page — not memory — judges the campaign.",
    "The scenario ahead drops you into triple-credit week, with three teams presenting the same sale as their triumph and a budget meeting in an hour. You must impose one outcome definition and honest contribution language without starting a war. Choose as the person who would rather be approximately right in public than precisely wrong in three decks.",
    "Attribution humility in practice looks boring and saves money. Pre-register metrics and windows. Report ranges with stated rules. Keep at least one clean test — a holdout, a geo-split, a staged rollout — whose result no dashboard can argue with. Revisit the macro-model's lesson: feedback closes the loop only when someone agreed beforehand what arriving feedback would mean.",
    "**Deep Dive.** In the macro-model (OpenLearn, Section 2.2), managing communications means setting objectives, defining audiences, and evaluating feedback against them; barriers (2.3) include absent or unread feedback. Applied digitally, each DRIP job predicts distinct evidence, awareness metrics must never impersonate revenue, and multi-touch journeys defeat single-touch attribution rules. Pre-commitment — job, metric, threshold, window, written before launch — converts measurement from reporting theatre into the feedback loop the model demands. Source concepts adapted from OpenLearn, Marketing communications in the digital age (The Open University, CC BY-NC-SA 4.0), Sections 2.2 and 2.3.",
    "**Worked Example.** A retailer judged a launch by reach because reach looked heroic. The one-page rebuild assigned inform as the primary job with guide-completion and correct-paraphrase replies as primary metrics, persuasion metrics demoted to diagnostics. Two weeks later the team could say honestly what understanding had been earned — and which advert variant earned none — before a shilling chased revenue claims.",
    "**Key Takeaway.** Job first, metric pre-committed, credit shared humbly: feedback you defined before launch is learning; feedback chosen afterwards is theatre.",
    "**Reflection Prompt.** Inspect your last report. Which metrics were chosen before launch, which were discovered afterwards to look good — and who benefited from the theatre?"
  ],
  "objectives": [
    "Derive primary metrics from the assigned DRIP job",
    "Separate awareness evidence from revenue evidence",
    "Report multi-touch contribution without single-touch fiction"
  ],
  "examples": [
    {
      "context": "An awareness campaign's report leads with impressions while sales quietly stay flat.",
      "move": "The team restates the job, demotes impressions to diagnostics, and judges understanding behaviours defined before launch.",
      "result": "The honest verdict arrives early enough to fix the message instead of defending the reach."
    },
    {
      "context": "Display, email, and search each claim full credit for the same purchase in separate reports.",
      "move": "One outcome definition, one agreed window, and contribution ranges replace three conquest claims.",
      "result": "Finance and marketing finally sum to one sale — and budget follows contribution, not volume of voice."
    }
  ],
  "simulations": [
    {
      "prompt": "Budget meeting in one hour: three teams claim the same sale. Your opening move:",
      "options": [
        "Impose one shared outcome definition and window; report touches as contributions",
        "Let the loudest team keep the credit",
        "Average the three claims into a compromise number"
      ],
      "feedback": [
        "Correct — pre-agreed definitions turn triple-credit theatre into contribution reporting.",
        "Loudest-voice attribution funds whoever presents best, not whoever contributed most.",
        "Averaged fiction is still fiction; definitions beat diplomacy here."
      ],
      "followUps": [
        {
          "prompt": "Last-click advocates want the final email credited entirely. You:",
          "options": [
            "Show the earlier touches that created the intent the email harvested",
            "Surrender — last click is industry standard",
            "Credit email double for closing"
          ],
          "feedback": [
            "Correct — harvesting intent and creating intent are different contributions; report both.",
            "Convention is not evidence; the journey had earlier causal steps.",
            "Double credit solves politics by breaking arithmetic."
          ]
        },
        {
          "prompt": "The meeting demands one number for the board. You offer:",
          "options": [
            "A contribution range with the rule stated, plus one clean test result",
            "A single precise credit figure with no caveats",
            "Three precise figures, one per team"
          ],
          "feedback": [
            "Correct — ranges with stated rules are honest numbers boards can decide with.",
            "False precision will be quoted back as certainty you never had.",
            "Three certainties summing past reality is the original problem restated."
          ]
        },
        {
          "prompt": "Finance rejects your averaged compromise number in the meeting. You:",
          "options": [
            "Return with one outcome definition, one window, and contribution ranges",
            "Average again with more decimal places"
          ],
          "feedback": [
            "Correct — definitions beat diplomacy when arithmetic is audited.",
            "Precision theatre decorates the same fiction."
          ]
        }
      ]
    },
    {
      "prompt": "Your inform-led launch celebrates record reach. A colleague asks what was understood. You:",
      "options": [
        "Admit reach is awareness stock and check the pre-committed understanding metrics",
        "Report impressions louder",
        "Say understanding cannot be measured"
      ],
      "feedback": [
        "Correct — awareness metrics must not impersonate the assigned job's evidence.",
        "Volume of exposure says nothing about comprehension achieved.",
        "Guide completions and paraphrase replies measure understanding directly."
      ],
      "followUps": [
        {
          "prompt": "Understanding metrics are flat despite reach. Decision:",
          "options": [
            "Change the encoding or audience fit before buying more reach",
            "Buy reach until understanding follows by force",
            "Switch the report to impressions permanently"
          ],
          "feedback": [
            "Correct — feedback against the assigned job points at message or fit repairs.",
            "Repetition of the ununderstood exposes more people to confusion.",
            "Renaming failure as success institutionalises the leak."
          ]
        },
        {
          "prompt": "Next launch, you insist on:",
          "options": [
            "A signed one-page plan: job, audience, primary metric, thresholds",
            "A bigger dashboard",
            "Post-launch metric selection by committee"
          ],
          "feedback": [
            "Correct — pre-commitment is what makes later feedback binding.",
            "Dashboards display; they do not decide what evidence counts.",
            "Committee-chosen-after metrics are theatre with more authors."
          ]
        },
        {
          "prompt": "The board asks what was actually understood. You:",
          "options": [
            "Measure paraphrase replies and guide completions in the next cycle",
            "Report reach again, louder"
          ],
          "feedback": [
            "Correct — understanding is measurable behaviour; instrument it before launch.",
            "Exposure stock remains the wrong evidence however often repeated."
          ]
        }
      ]
    }
  ],
  "responseTasks": [
    {
      "prompt": "Write your one-page measurement plan for one live campaign: job, audience, primary metric, thresholds.",
      "placeholder": "Job: … Metric: … Stop/Tweak/Scale: …"
    },
    {
      "prompt": "Reprice one famous awareness report: what revenue evidence, if any, did it actually contain?",
      "placeholder": "Claimed: … Evidence for revenue: … Verdict: …"
    },
    {
      "prompt": "Quote the exact sentence in this module that assigns measurement to the pre-committed job.",
      "placeholder": "“…”"
    },
    {
      "prompt": "Three teams claim one sale. Draft your three-sentence, definition-first ruling.",
      "placeholder": "One outcome means … Credit is reported as … Next test …"
    },
    {
      "prompt": "Recall a report that felt like theatre. Which after-chosen metric flattered it most?",
      "placeholder": "It flattered itself with … because …"
    }
  ],
  "deepDive": "OpenLearn's managed communications process (Section 2.2) requires objectives, audience definition, and feedback evaluation; its barriers discussion (2.3) warns where decoding and feedback fail. Digitally, this discipline means deriving metrics from the assigned DRIP job — understanding evidence for inform, conversion evidence for persuade, repeat behaviour for reinforce — never letting awareness stock impersonate revenue. Multi-touch journeys make single-touch attribution a fiction; pre-committed windows, contribution ranges, and at least one clean test keep the feedback loop honest. Source concepts adapted from OpenLearn, Marketing communications in the digital age (The Open University, CC BY-NC-SA 4.0), Sections 2.2 and 2.3.",
  "reflectionPrompt": "Which number in your current reporting was chosen before launch — and which were adopted afterwards because they looked good? What would pre-commitment change this quarter?",
  "keyTakeaway": "Define the job, pre-commit its metric and threshold, share credit as contribution: measurement agreed in advance is learning.",
  "exerciseBank": {
    "flashcards": {
      "kind": "flashcards",
      "prompt": "Flip each card and name which job's evidence it represents.",
      "items": [],
      "pairs": [
        {
          "term": "Guide completion",
          "definition": "Understanding behaviour evidencing an inform job done well."
        },
        {
          "term": "Qualified signup rate",
          "definition": "Conversion behaviour evidencing a persuade job done well."
        },
        {
          "term": "Repeat purchase rate",
          "definition": "Return behaviour evidencing a reinforce job done well."
        },
        {
          "term": "Contribution range",
          "definition": "Honest multi-touch credit stated with its rule and window."
        }
      ]
    },
    "fillBlank": {
      "kind": "fillBlank",
      "prompt": "Complete the key idea: define evidence before spend.",
      "items": [],
      "blankedSentence": "Metrics chosen after launch to flatter results are not measurement; they are ______ about marketing.",
      "answer": "marketing",
      "alternates": [
        "theatre"
      ],
      "hint": "Theatre — reporting performed to please, rather than feedback used to learn.",
      "explanation": "Pre-committed metrics bind judgement; after-chosen flattering metrics convert feedback into theatre."
    },
    "sequence": {
      "kind": "sequence",
      "prompt": "Put honest measurement in order.",
      "items": [
        "Assign the DRIP job and audience",
        "Pre-commit the primary metric and thresholds",
        "Run with one shared outcome definition",
        "Judge against the page, then stop, tweak, or scale"
      ]
    },
    "categorize": {
      "kind": "categorize",
      "prompt": "Sort each metric: Awareness evidence, or Revenue evidence?",
      "items": [],
      "buckets": [
        "Awareness",
        "Revenue"
      ],
      "pairs": [
        {
          "term": "Impressions delivered",
          "definition": "Awareness"
        },
        {
          "term": "Completed purchases",
          "definition": "Revenue"
        },
        {
          "term": "Followers gained",
          "definition": "Awareness"
        },
        {
          "term": "Paid enrolments",
          "definition": "Revenue"
        },
        {
          "term": "Reach within target audience",
          "definition": "Awareness"
        },
        {
          "term": "Repeat orders from existing buyers",
          "definition": "Revenue"
        }
      ],
      "explanation": "Awareness metrics describe exposure stock; revenue metrics count money behaviours, never the reverse."
    },
    "match": {
      "kind": "match",
      "prompt": "Match each job with its predicted evidence.",
      "items": [],
      "pairs": [
        {
          "term": "Inform",
          "definition": "Understanding: completions and correct paraphrases"
        },
        {
          "term": "Persuade",
          "definition": "Conversion: signups and purchases"
        },
        {
          "term": "Reinforce",
          "definition": "Return: repeat behaviour and satisfaction signals"
        },
        {
          "term": "Differentiate",
          "definition": "Choice shift toward the offering over rivals"
        }
      ]
    },
    "evidenceHunt": {
      "kind": "evidenceHunt",
      "prompt": "Find the exact sentence that supports the claim about awareness metrics.",
      "statement": "Awareness metrics must not be treated as revenue proof.",
      "items": [],
      "sentences": [
        "Reach, impressions, and followers describe exposure stock.",
        "Awareness metrics are not revenue metrics.",
        "Attribution rules must be agreed in advance.",
        "Feedback closes the loop only when meaning was pre-agreed."
      ],
      "answer": "Awareness metrics are not revenue metrics.",
      "explanation": "The sentence directly separates awareness evidence from revenue evidence, as claimed."
    },
    "spotError": {
      "kind": "spotError",
      "prompt": "One sentence licenses theatre. Tap the sentence containing the error.",
      "items": [],
      "sentences": [
        "Assign the job before deriving its metric.",
        "Pre-commit thresholds before spend begins.",
        "Choose flattering metrics after launch to protect the team.",
        "Report multi-touch credit as stated contributions."
      ],
      "answer": "Choose flattering metrics after launch to protect the team.",
      "hint": "After-chosen metrics are theatre; pre-commitment is what binds judgement.",
      "explanation": "Selecting metrics post hoc to flatter results destroys the feedback loop measurement exists to close."
    },
    "compareContrast": {
      "kind": "compareContrast",
      "prompt": "Judge the claim about pre-commitment versus post-hoc reporting.",
      "items": [],
      "compareLeftTitle": "Pre-committed measurement",
      "compareRightTitle": "Post-hoc reporting",
      "compareLeft": [
        "Job and metric fixed before launch",
        "Thresholds trigger stop or scale",
        "Journeys judged against the page"
      ],
      "compareRight": [
        "Metrics drift to flattering numbers",
        "Every team claims full credit",
        "Reports defend rather than learn"
      ],
      "statement": "Selecting metrics after seeing results still counts as honest measurement.",
      "statementTrue": false,
      "explanation": "Post-hoc selection converts feedback into theatre; honesty requires evidence defined before outcomes are known."
    },
    "judge": {
      "kind": "judge",
      "prompt": "True or false: last-click credit fairly represents a multi-touch journey.",
      "items": [],
      "statement": "Multi-touch journeys make single-touch attribution a polite fiction.",
      "statementTrue": true,
      "explanation": "Earlier touches create intent that later touches harvest; honest reporting shares contribution with stated rules."
    },
    "cloze": {
      "kind": "cloze",
      "prompt": "Choose the word that completes the attribution rule.",
      "items": [],
      "blankedSentence": "Report multi-touch outcomes as shared ______ with the rule and window stated.",
      "options": [
        "contribution",
        "ownership",
        "conquest",
        "certainty"
      ],
      "answer": "contribution",
      "explanation": "Contribution ranges with stated rules replace single-touch fiction with decidable honesty."
    }
  },
  "quiz": [
    {
      "prompt": "An inform-led campaign should primarily be judged by:",
      "options": [
        "Impressions delivered",
        "Understanding behaviours defined before launch",
        "Revenue in week one",
        "Follower growth"
      ],
      "correctOption": 1,
      "explanation": "Each DRIP job predicts its own evidence; inform predicts understanding.",
      "optionExplanations": [
        "Not quite — impressions are awareness stock, not comprehension evidence.",
        "Correct — completions and paraphrases evidence the inform job.",
        "Not quite — a launch informing first may honestly precede revenue.",
        "Not quite — audience size grew; understanding remains unproven."
      ],
      "sourceLessonIndex": 1
    },
    {
      "prompt": "Record reach with flat sales most safely indicates:",
      "options": [
        "Guaranteed future revenue",
        "Awareness achieved; persuasion evidence still missing",
        "The sales team failed",
        "Attribution is complete"
      ],
      "correctOption": 1,
      "explanation": "Exposure stock cannot impersonate revenue behaviour.",
      "optionExplanations": [
        "Not quite — reach predicts nothing about revenue without conversion evidence.",
        "Correct — awareness metrics are not revenue metrics, by definition.",
        "Not quite — the measurement category error precedes any team verdict.",
        "Not quite — reach says nothing about which touches caused outcomes."
      ],
      "sourceLessonIndex": 2
    },
    {
      "prompt": "Three tools each claim one sale fully. The honest repair is:",
      "options": [
        "Give credit to the loudest presenter",
        "Average the claims",
        "One outcome definition, one window, contribution reporting",
        "Ban two of the tools"
      ],
      "correctOption": 2,
      "explanation": "Shared definitions convert triple credit into stated contributions summing to reality.",
      "optionExplanations": [
        "Not quite — volume of voice is not journey evidence.",
        "Not quite — averaged fiction still exceeds the one real sale.",
        "Correct — define once, window once, report contributions honestly.",
        "Not quite — touches can all contribute; credit rules, not bans, fix reporting."
      ],
      "sourceLessonIndex": 4
    },
    {
      "prompt": "A one-page measurement plan contains, before launch:",
      "options": [
        "Job, audience, primary metric, and stop/tweak/scale thresholds",
        "Colour palette and logo variants",
        "Post-launch metric candidates",
        "Each team's preferred credit rule"
      ],
      "correctOption": 0,
      "explanation": "Pre-commitment binds later judgement; everything else is decoration or dispute.",
      "optionExplanations": [
        "Correct — job, evidence, and thresholds signed before spend.",
        "Not quite — identity assets serve the campaign; they do not judge it.",
        "Not quite — candidates chosen later revert to theatre.",
        "Not quite — one shared definition replaces competing rules."
      ],
      "sourceLessonIndex": 5
    },
    {
      "prompt": "Why keep at least one clean test (holdout or geo-split)?",
      "options": [
        "Dashboards need decoration",
        "It isolates cause no attribution argument can overturn",
        "Finance requires files",
        "Platforms mandate holdouts"
      ],
      "correctOption": 1,
      "explanation": "Controllled comparison produces causal evidence contribution ranges cannot.",
      "optionExplanations": [
        "Not quite — decoration is precisely what measurement must escape.",
        "Correct — isolated tests anchor budget decisions in caused outcomes.",
        "Not quite — filing needs do not create causal knowledge.",
        "Not quite — mandates vary; the epistemic reason stands alone."
      ],
      "sourceLessonIndex": 6
    }
  ]
};

/* ------------------------------------------------------------------ */
/* Module 9 — Optimisation And Experimentation                                              */
/* ------------------------------------------------------------------ */
const MODULE_9: ModuleEnhancement = {
  "headings": [
    "Earned attention beats rented attention",
    "PR, social, and word of mouth done deliberately",
    "One improvement, measured honestly",
    "The viral plan with no audience",
    "Practise through a small experiment",
    "Use the simulation and transfer",
    "Experimentation as a weekly habit",
    "Deep Dive",
    "Worked Example",
    "Key Takeaway",
    "Reflection Prompt"
  ],
  "lessonTitles": [
    "PR is reputation managed in public",
    "Social media: conversation, not billboard",
    "Word of mouth you can earn but not own",
    "Viral hopes versus reliable reach",
    "Case study: the post nobody came to",
    "Run one honest experiment",
    "Field note: improve one asset with evidence"
  ],
  "sections": [
    "Paid media rents attention; earned media must be deserved. This lesson, **{title}**, completes the digital mix with the tools audiences control: public relations, social conversation, and word of mouth. OpenLearn (Section 6) treats online PR and social media as reputation managed in public — where credibility is granted by journalists, creators, and customers, never purchased outright.",
    "PR is reputation managed in public. Online PR earns coverage, expert citation, and search-visible endorsement when journalists and communities find your story worth repeating. The discipline is newsworthiness plus accessibility: a verifiable claim, a reachable spokesperson, assets ready before the moment passes. Because third parties vouch, earned belief carries weight paid claims rent — and vanishes the moment the story proves hollow.",
    "Social media is conversation, not billboard. Its marketing power in OpenLearn's account is two-way: audiences answer, remix, complain, and advocate in public, closing the feedback loop at conversational speed. Brands that broadcast without listening harvest noise; brands that reply, adapt, and credit contributors convert follower counts into relationship stock. The channel rewards participation and punishes performance theatre.",
    "Word of mouth you can earn but not own. Satisfied or delighted receivers redistribute voluntarily — the viral mechanism — because the content serves their identity or genuinely helps their network. You can engineer shareability (clarity, emotion, utility, timing) and reward advocacy, but the sharing decision stays with audiences. Budget buys initial exposure; only value buys redistribution. The viral film seeded to empty rooms died unshared: no earned pitch, no community participation, no owned hand-off — hope is not a distribution strategy.",
    "Your experiment: improve one asset with evidence this week. Pick the post or page your audience already found useful, change exactly one element its feedback indicts — headline clarity, demonstration order, reply prompt — and measure against last cycle's honest baseline. One variable, one metric pre-committed (Module 8), one verdict. Iteration beats reinvention theatre.",
    "The scenario ahead hands you a beloved post with zero traffic behind it and a director demanding virality by Friday. You must sequence earned, owned, and paid support honestly without promising what audiences alone decide. Choose as if your reputation for straight answers were itself an earned asset — because it is.",
    "Experimentation as a weekly habit turns the mix into a learning system. Each loop — hypothesise from feedback, change one variable, pre-commit the metric, judge, keep or revert — compounds small honest gains. OpenLearn's process logic (manage, transmit, evaluate feedback, adjust) scales from single messages to whole programmes: the organisations that win digitally are not luckier; their loops close faster.",
    "**Deep Dive.** In the digital mix (OpenLearn, Section 6), online PR manages reputation through earned coverage, social media operates two-way conversation closing the feedback loop in public, and word of mouth spreads voluntarily when receivers find value worth redistributing — virality being amplification you can encourage, never schedule. Earned attention beats rented attention on credibility, which is why integrated plans prime with paid reach, earn with PR and participation, and capture into owned channels. Source concepts adapted from OpenLearn, Marketing communications in the digital age (The Open University, CC BY-NC-SA 4.0), Section 6.",
    "**Worked Example.** A community training provider posted expert explainers to silence. The rebuild pitched one data-backed finding to local journalists (PR pickup), answered every comment within the day (conversation), and ended each post with one-step enrolment capture (owned hand-off). Reach became reliable because each tool did its own job in sequence — earned, conversed, captured — instead of demanding virality from a single post.",
    "**Key Takeaway.** Earn what you cannot rent: newsworthy substance for PR, genuine two-way participation for social, shareable value for word of mouth — then capture into owned channels.",
    "**Reflection Prompt.** Which of your channels do audiences actually control, and what have you lately given them that was worth repeating? Where is hope currently standing in for distribution?"
  ],
  "objectives": [
    "Distinguish PR, social conversation, and word of mouth by who controls them",
    "Sequence paid priming, earned pickup, and owned capture honestly",
    "Run single-variable experiments judged by pre-committed metrics"
  ],
  "examples": [
    {
      "context": "A provider posts expert explainers to an empty feed and calls the silence a reach problem.",
      "move": "One data-backed finding is pitched to journalists, comments are answered same-day, and posts end with owned capture.",
      "result": "Earned coverage plus conversation plus capture produces reliable reach no single viral hope could schedule."
    },
    {
      "context": "A heartfelt customer story film is shared voluntarily by buyers who feel recognised in it.",
      "move": "The brand credits contributors, replies to remixes, and invites the next story instead of buying more copies of this one.",
      "result": "Voluntary redistribution compounds because audiences own the sharing decision and exercise it gladly."
    }
  ],
  "simulations": [
    {
      "prompt": "Your director demands a viral post by Friday with no budget or partner pickup. Your honest reply:",
      "options": [
        "Virality cannot be scheduled; propose priming, PR pitch, community participation, and owned capture instead",
        "Promise the film and hope the algorithm obliges",
        "Copy a rival's viral format exactly"
      ],
      "feedback": [
        "Correct — sequence reliable reach first; voluntary spread is earned on top, never guaranteed.",
        "Hope is not a distribution plan, however confident the deadline sounds.",
        "Copied formats arrive without your audience, substance, or story rights to their effect."
      ],
      "followUps": [
        {
          "prompt": "The film lands: 40 views, zero shares. Diagnosis first:",
          "options": [
            "No earned or owned hand-off existed — distribution was the missing plan",
            "The font was wrong",
            "Audiences hate video"
          ],
          "feedback": [
            "Correct — unseeded content with no capture path dies regardless of craft.",
            "Typography polishes; nobody can share what nobody was shown.",
            "Audiences share plenty of video when value and reach meet."
          ]
        },
        {
          "prompt": "One repair this week, before any repost:",
          "options": [
            "Pitch the underlying finding to journalists and participate where the audience already gathers",
            "Repost at a luckier hour only",
            "Delete the evidence and try next month"
          ],
          "feedback": [
            "Correct — borrow earned audiences honestly, then capture interest owned.",
            "Timing tweaks cannot substitute for absent distribution.",
            "Deleting removes the baseline your next honest test needs."
          ]
        },
        {
          "prompt": "Your copy of the rival's viral format flops where theirs soared. You:",
          "options": [
            "Study why theirs earned sharing, then rebuild for your audience's value",
            "Copy harder with a bigger budget"
          ],
          "feedback": [
            "Correct — formats travel poorly without the audience and substance behind them.",
            "Budget amplifies imitation; it cannot import their earned context."
          ]
        }
      ]
    },
    {
      "prompt": "A post is being remixed warmly by customers beyond your plan. You:",
      "options": [
        "Join the conversation, credit creators, and capture interest into owned channels",
        "Issue a correction about brand voice",
        "Buy ads against the remix"
      ],
      "feedback": [
        "Correct — voluntary advocacy is earned fruit; participate and harvest relationship, not control.",
        "Policing delighted remixes converts advocates into critics.",
        "Paid suppression of organic praise spends money against your best asset."
      ],
      "followUps": [
        {
          "prompt": "A remix twists your claim into something false but flattering. You:",
          "options": [
            "Correct the record kindly and publicly with the source evidence",
            "Let flattery stand — all reach is good reach",
            "Ignore all remixes forever after"
          ],
          "feedback": [
            "Correct — earned credibility requires the same honesty paid claims do.",
            "Flattering falsehoods compound into corrections or scandals later.",
            "Abandoning conversation surrenders the feedback loop entirely."
          ]
        },
        {
          "prompt": "Advocates ask how to help. You:",
          "options": [
            "Give them shareable assets and a simple story to tell, then thank them visibly",
            "Ask for follower purchases instead",
            "Say nothing — real advocacy needs no help"
          ],
          "feedback": [
            "Correct — tooling advocates multiplies voluntary redistribution lawfully.",
            "Purchased crowds simulate advocacy while audiences read the forgery.",
            "Unguided goodwill dissipates; equipped advocacy compounds."
          ]
        },
        {
          "prompt": "Paid ads placed against the remix only make it famous. You:",
          "options": [
            "Join the conversation, credit the creators, and correct kindly if needed",
            "Buy more suppression placements"
          ],
          "feedback": [
            "Correct — organic advocacy is the asset; participate rather than fight it.",
            "Suppressing praise spends money against your best earned media."
          ]
        }
      ]
    }
  ],
  "responseTasks": [
    {
      "prompt": "Separate your last campaign's reach by control: paid, earned, owned. Which did you merely hope for?",
      "placeholder": "Paid: … Earned: … Owned: … Hoped: …"
    },
    {
      "prompt": "Rewrite one broadcast-style post as a two-way invitation ending with an owned capture step.",
      "placeholder": "Before: … Conversation version: … Capture: …"
    },
    {
      "prompt": "Quote the exact sentence in this module that assigns the sharing decision to audiences.",
      "placeholder": "“…”"
    },
    {
      "prompt": "A director demands scheduled virality. Draft your three-sentence honest sequence.",
      "placeholder": "Virality … Reliable reach comes from … I propose …"
    },
    {
      "prompt": "Describe word of mouth you personally spread recently. What value made you the distributor?",
      "placeholder": "I shared … because it …"
    }
  ],
  "deepDive": "OpenLearn (Section 6) places online PR (reputation managed through earned coverage), social media (two-way conversation closing feedback loops in public), and word-of-mouth/viral redistribution (voluntary audience sharing) inside the integrated digital mix. Their shared trait is audience control: credibility and spread are granted, not bought, though value, clarity, timing, and participation can be engineered. Mature programmes prime with paid reach, earn pickup and conversation, capture interest into owned channels, and iterate single-variable experiments against pre-committed metrics. Source concepts adapted from OpenLearn, Marketing communications in the digital age (The Open University, CC BY-NC-SA 4.0), Section 6.",
  "reflectionPrompt": "Where is your plan currently renting what must be earned, or hoping for what audiences alone decide? Which single honest experiment would close one loop this week?",
  "keyTakeaway": "PR earns belief, social earns dialogue, word of mouth earns redistribution — engineer the value, respect the audience's decision, capture what arrives.",
  "exerciseBank": {
    "flashcards": {
      "kind": "flashcards",
      "prompt": "Flip each card and name who controls this tool's reach.",
      "items": [],
      "pairs": [
        {
          "term": "Online PR",
          "definition": "Reputation managed in public through earned coverage and citation."
        },
        {
          "term": "Social conversation",
          "definition": "Two-way audience dialogue that closes feedback loops publicly."
        },
        {
          "term": "Word of mouth",
          "definition": "Voluntary redistribution by receivers who value the content."
        },
        {
          "term": "Owned capture",
          "definition": "Moving earned attention into channels you control, like email lists."
        }
      ]
    },
    "fillBlank": {
      "kind": "fillBlank",
      "prompt": "Complete the key idea: audiences decide spread.",
      "items": [],
      "blankedSentence": "Budget buys initial exposure, but only ______ value earns voluntary redistribution by audiences.",
      "answer": "shareable",
      "alternates": [
        "genuine",
        "earned"
      ],
      "hint": "Shareable — worth passing on, because it serves the sharer's network or identity.",
      "explanation": "Virality is receivers choosing to redistribute; engineered value earns that choice, spend alone cannot compel it."
    },
    "sequence": {
      "kind": "sequence",
      "prompt": "Put reliable reach in order.",
      "items": [
        "Prime with targeted paid exposure",
        "Earn PR pickup and social participation",
        "Capture interest into owned channels",
        "Invite and equip voluntary sharing"
      ]
    },
    "categorize": {
      "kind": "categorize",
      "prompt": "Sort each asset: Earned distribution, or Rented distribution?",
      "items": [],
      "buckets": [
        "Earned",
        "Rented"
      ],
      "pairs": [
        {
          "term": "Journalist writes up your data finding",
          "definition": "Earned"
        },
        {
          "term": "Paid display impressions bought this week",
          "definition": "Rented"
        },
        {
          "term": "Customers remix your post unprompted",
          "definition": "Earned"
        },
        {
          "term": "Sponsored placement in a feed",
          "definition": "Rented"
        },
        {
          "term": "Expert citation with backlink",
          "definition": "Earned"
        },
        {
          "term": "Pre-roll advert viewers cannot skip",
          "definition": "Rented"
        }
      ],
      "explanation": "Earned reach is granted by audiences and intermediaries; rented reach is bought exposure on schedule."
    },
    "match": {
      "kind": "match",
      "prompt": "Match each tool with what audiences grant it.",
      "items": [],
      "pairs": [
        {
          "term": "PR",
          "definition": "Credibility through third-party coverage"
        },
        {
          "term": "Social media",
          "definition": "Dialogue and public feedback"
        },
        {
          "term": "Word of mouth",
          "definition": "Voluntary redistribution to networks"
        },
        {
          "term": "Owned channels",
          "definition": "Durable permissioned follow-up"
        }
      ]
    },
    "evidenceHunt": {
      "kind": "evidenceHunt",
      "prompt": "Find the exact sentence that supports the claim about voluntary redistribution.",
      "statement": "Viral spread is voluntary audience redistribution, not a schedulable output.",
      "items": [],
      "sentences": [
        "Budget buys initial exposure; only value buys redistribution. The viral film seeded to empty rooms died unshared: no earned pitch, no community participation, no owned hand-off — hope is not a distribution strategy.",
        "Satisfied receivers redistribute voluntarily when content earns it.",
        "Paid reach can be scheduled reliably.",
        "Owned capture converts attention into follow-up permission."
      ],
      "answer": "Budget buys initial exposure; only value buys redistribution. The viral film seeded to empty rooms died unshared: no earned pitch, no community participation, no owned hand-off — hope is not a distribution strategy.",
      "explanation": "The sentence separates bought exposure from earned redistribution, matching the claim directly."
    },
    "spotError": {
      "kind": "spotError",
      "prompt": "One sentence schedules the unschedulable. Tap the sentence containing the error.",
      "items": [],
      "sentences": [
        "PR earns belief through third-party coverage.",
        "Social dialogue closes feedback loops in public.",
        "Virality can be guaranteed by Friday with enough spend.",
        "Owned capture preserves earned attention as permission."
      ],
      "answer": "Virality can be guaranteed by Friday with enough spend.",
      "hint": "Audiences own the sharing decision; spend primes, it never compels redistribution.",
      "explanation": "Voluntary spread cannot be scheduled or purchased into existence; value engineering only earns the chance."
    },
    "compareContrast": {
      "kind": "compareContrast",
      "prompt": "Judge the claim about earned versus rented attention.",
      "items": [],
      "compareLeftTitle": "Earned attention",
      "compareRightTitle": "Rented attention",
      "compareLeft": [
        "Granted through credibility and value",
        "Carries third-party belief",
        "Compounds through redistribution"
      ],
      "compareRight": [
        "Bought on a schedule",
        "Ends when spend ends",
        "Guarantees exposure, not belief"
      ],
      "statement": "Paid reach and earned reach differ only in price.",
      "statementTrue": false,
      "explanation": "They differ in control and credibility: audiences grant earned attention, sellers rent exposure."
    },
    "judge": {
      "kind": "judge",
      "prompt": "True or false: word of mouth can be encouraged but not owned or scheduled.",
      "items": [],
      "statement": "Audiences keep the sharing decision; brands engineer value and equip advocates.",
      "statementTrue": true,
      "explanation": "Voluntary redistribution stays with receivers, which is precisely why earned advocacy is credible."
    },
    "cloze": {
      "kind": "cloze",
      "prompt": "Choose the word that completes the earned-media rule.",
      "items": [],
      "blankedSentence": "Sequence paid priming, earned pickup, and ______ capture so attention survives the news cycle.",
      "options": [
        "owned",
        "paid",
        "borrowed",
        "random"
      ],
      "answer": "owned",
      "explanation": "Owned channels preserve permissioned follow-up after earned moments fade."
    }
  },
  "quiz": [
    {
      "prompt": "Online PR in the digital mix is best described as:",
      "options": [
        "Paid advertising by another name",
        "Reputation managed in public through earned coverage",
        "Posting without any story",
        "Buying followers for credibility"
      ],
      "correctOption": 1,
      "explanation": "Third-party coverage grants belief no placement can purchase.",
      "optionExplanations": [
        "Not quite — payment to media is advertising, a different tool.",
        "Correct — PR earns coverage and citation through newsworthiness.",
        "Not quite — story-less posting earns no intermediary's attention.",
        "Not quite — purchased crowds simulate credibility audiences detect."
      ],
      "sourceLessonIndex": 0
    },
    {
      "prompt": "Social media's distinctive marketing power, in OpenLearn's treatment, is:",
      "options": [
        "One-way broadcasting at scale",
        "Two-way conversation closing feedback loops in public",
        "Guaranteed viral reach",
        "Cheaper television"
      ],
      "correctOption": 1,
      "explanation": "Audiences answer and adapt in public; dialogue, not broadcast, is the asset.",
      "optionExplanations": [
        "Not quite — broadcast ignores the channel's defining two-way property.",
        "Correct — conversation converts followers into relationship stock.",
        "Not quite — sharing remains voluntary whatever the platform.",
        "Not quite — social mechanics differ categorically from broadcast buys."
      ],
      "sourceLessonIndex": 1
    },
    {
      "prompt": "Viral communication is best understood as:",
      "options": [
        "Guaranteed by enough budget",
        "Voluntary redistribution when content earns sharing",
        "A paid channel like display",
        "Anything posted on social media"
      ],
      "correctOption": 1,
      "explanation": "Receivers redistribute what serves them; spend cannot compel the decision.",
      "optionExplanations": [
        "Not quite — budget primes exposure, never the sharing choice.",
        "Correct — advocacy travels when satisfied receivers pass value onward.",
        "Not quite — paid boosting rents exposures, not redistribution.",
        "Not quite — most posts are shared by almost nobody."
      ],
      "sourceLessonIndex": 3
    },
    {
      "prompt": "A beloved post with no traffic behind it most likely lacked:",
      "options": [
        "A better font",
        "Earned pickup and an owned hand-off",
        "More adjectives",
        "A longer runtime"
      ],
      "correctOption": 1,
      "explanation": "Distribution and capture, not craft polish, were the missing sequence steps.",
      "optionExplanations": [
        "Not quite — typography cannot distribute unseen content.",
        "Correct — priming, pickup, participation, and capture make reach reliable.",
        "Not quite — description does not create audiences.",
        "Not quite — length tweaks do not substitute for hand-offs."
      ],
      "sourceLessonIndex": 4
    },
    {
      "prompt": "An honest weekly experiment changes:",
      "options": [
        "Everything at once for a bold relaunch",
        "One variable, judged by a pre-committed metric",
        "Whichever metric improved most",
        "The audience until results improve"
      ],
      "correctOption": 1,
      "explanation": "Single-variable change with pre-committed judgement produces attributable learning.",
      "optionExplanations": [
        "Not quite — simultaneous changes teach nothing assignable.",
        "Correct — one variable, one metric, one verdict compounds learning.",
        "Not quite — post-hoc metric shopping is theatre (Module 8).",
        "Not quite — audience drift hides behind moving baselines."
      ],
      "sourceLessonIndex": 6
    }
  ]
};

/* ------------------------------------------------------------------ */
/* Module 10 — Digital Marketing Capstone                                              */
/* ------------------------------------------------------------------ */
const MODULE_10: ModuleEnhancement = {
  "headings": [
    "Ethics is part of effectiveness",
    "Claims, images, promotions, privacy: the four checks",
    "Write your campaign's ethics checklist",
    "Pulled after launch: the avoidable failure",
    "Practise through a small experiment",
    "Use the simulation and transfer",
    "Your integrated, ethical campaign plan",
    "Deep Dive",
    "Worked Example",
    "Key Takeaway",
    "Reflection Prompt"
  ],
  "lessonTitles": [
    "Ethics is a targeting decision too",
    "Advertising ethics: society, images, claims",
    "Sales promotion and direct marketing ethics",
    "Online ethics: privacy, consent, personalisation",
    "Case study: the campaign pulled after launch",
    "Assemble your integrated campaign plan",
    "Capstone: present your plan and measures of success"
  ],
  "sections": [
    "Ethics is not the brake on effectiveness; practiced early, it is part of the steering. This capstone lesson, **{title}**, treats ethical review as targeting's fourth question — after audience, objective, and cost: who might this harm, mislead, or exclude? OpenLearn's closing sections examine advertising's ethics toward society, promotions, direct marketing, and online personalisation; you will convert each into a working checklist.",
    "Advertising ethics begins with claims and images. Claims must be true, provable, and complete enough not to mislead by omission — especially for high-involvement promises. Images must not degrade, stereotype, or exploit, and social-responsibility appeals must not borrow virtue the product does not practise. OpenLearn's advertising-ethics discussion (Section 7) frames these as effectiveness issues too: decoded dishonesty destroys the credibility TEARS spent modules building.",
    "Sales promotions and direct marketing carry their own traps. Promotions must state terms plainly — genuine deadlines, real stock, honest odds — without bait structures or pressure mechanics aimed at the vulnerable. Direct marketing must honour consent, accuracy, and easy refusal: named-person communication (Module 5) is a privilege renewed by respecting the named person. A promotion that wins complaints has not persuaded; it has merely harvested attention it cannot keep.",
    "Online ethics multiplies the stakes because personalisation runs on data. Privacy, consent, and transparency govern collection; targeting must avoid exploiting vulnerability or excluding protected groups in ways buyers would protest if stated aloud. The test is deceptively simple: could you defend this targeting, claim, and data use in the receiver's own words, in public? If not, the plan is not finished — it is merely unpunished so far. The pulled campaign — fear imagery, hidden subscription terms, unconsented personalisation — failed every check an afternoon’s review would have caught.",
    "Your capstone experiment is assembly under audit. Draft your integrated campaign plan now: DRIP job, macro-model journey, TEARS-scored source, chosen appeal, media and mix, lifecycle emails, conversion path, one-page measurement plan — then run the four ethics checks in writing against every element. Where a check fails, redesign that element before any deadline pressure argues otherwise.",
    "The scenario ahead is launch-minus-one-day when legal, a creator, and a community moderator each flag a different element — a claim, an image, a targeting rule. You must decide what changes tonight, what evidence settles each flag, and how the plan survives its own success. Choose as the accountable owner, not the deadline's hostage.",
    "The finished plan integrates everything this course built. Foundations assign the DRIP job; the macro-model traces its journey; TEARS and appeal logic shape message and source; paid, earned, owned, and direct tools execute in sequence; conversion continuity honours clicks; pre-committed metrics judge honestly; ethics checks guard every claim, image, promotion, and data use. Present it that way — objective to evidence — and measures of success cease to be decoration.",
    "**Deep Dive.** OpenLearn closes by subjecting each communications tool to ethical scrutiny (Section 7): advertising's effects on society, images and claims; sales promotion's terms and pressures; direct marketing's consent and privacy obligations; and online personalisation's data responsibilities. The capstone integrates these checks with the course's full toolkit — DRIP purposes, the macro-model process, TEARS source credibility, informational and emotional appeals, the digital mix, conversion continuity, and pre-committed measurement — into one defensible campaign plan. Source concepts adapted from OpenLearn, Marketing communications in the digital age (The Open University, CC BY-NC-SA 4.0), Sections 6 and 7.",
    "**Worked Example.** A youth-education brand's launch plan failed its privacy check: personalisation used browsing data collected under a vague policy. The redesign kept the DRIP job and media plan intact, rebuilt consent at signup in plain language, removed fear imagery from the appeal, and published promotion terms fully. Launch proceeded a week later smaller and honest — and its pre-committed retention metric outperformed the pulled competitor campaign it replaced.",
    "**Key Takeaway.** Run four checks before launch — claim, image, promotion terms, privacy basis — because ethics reviewed early is effectiveness preserved, not sacrificed.",
    "**Reflection Prompt.** Which element of your current plan would fail if defended aloud in the receiver's words? What redesign makes it defensible without surrendering the job?"
  ],
  "objectives": [
    "Apply claim, image, promotion, and privacy checks to a live plan",
    "Recognise consent and vulnerability risks in online personalisation",
    "Assemble an integrated campaign from job to measures of success"
  ],
  "examples": [
    {
      "context": "A fashion retailer targets anxious teenagers with body-image fear appeals and hidden subscription terms.",
      "move": "Four pre-launch checks — claim, image, promotion, privacy — flag every element for redesign before spend.",
      "result": "The avoidable pull-back becomes an afternoon of fixes instead of a quarter of apologies."
    },
    {
      "context": "An education brand's personalisation relies on browsing data gathered under a vague policy.",
      "move": "Consent is rebuilt in plain language at signup while the campaign's job, media, and metrics stay intact.",
      "result": "The plan launches defensibly, and honest retention outperforms the louder pulled campaign."
    }
  ],
  "simulations": [
    {
      "prompt": "Launch is tomorrow. The claim on your hero asset cannot be evidenced as written. You:",
      "options": [
        "Rewrite the claim to what proof supports before launch",
        "Launch and hope nobody checks",
        "Add smaller print contradicting the headline"
      ],
      "feedback": [
        "Correct — claims must be true and provable; the checklist exists for exactly this night.",
        "Hope is not a compliance strategy, and screenshots are forever.",
        "Contradictory fine print is the omission deception regulators punish."
      ],
      "followUps": [
        {
          "prompt": "Legal flags the image as stereotyping the audience it targets. You:",
          "options": [
            "Recast or redesign the image with the represented audience's dignity intact",
            "Argue offence is subjective and ship it",
            "Blame the photographer"
          ],
          "feedback": [
            "Correct — images that degrade or stereotype fail the ethics check and the effectiveness test together.",
            "Subjectivity does not survive public decoding by the people depicted.",
            "Accountability stays with the sender who chose to publish."
          ]
        },
        {
          "prompt": "Marketing protests the delay. Your reply:",
          "options": [
            "One afternoon of redesign versus a pulled campaign and apology cycle",
            "Launch, then apologise bigger for reach",
            "Run the claim only at night"
          ],
          "feedback": [
            "Correct — early ethics review is cheaper than post-launch claims court.",
            "Apology-as-strategy spends trust the plan needs to convert.",
            "Timing tricks change nothing about the claim's truth."
          ]
        },
        {
          "prompt": "Screenshots and a regulator inquiry arrive anyway. You:",
          "options": [
            "Pull the asset, rewrite the claim to evidenced truth, and apologise specifically",
            "Add even smaller print to the next version"
          ],
          "feedback": [
            "Correct — the checklist exists for this moment; honest redesign is the only durable reply.",
            "Deeper concealment converts an error into a pattern."
          ]
        }
      ]
    },
    {
      "prompt": "Your targeting excludes older buyers from a job-relevant offer and harvests browsing data under vague consent. Fix order:",
      "options": [
        "Repair consent basis and publish targeting rationale; exclude only on defensible relevance",
        "Keep both — competitors do worse",
        "Ask legal to word the policy longer"
      ],
      "feedback": [
        "Correct — privacy basis and exclusion rationale are launch gates, not footnotes.",
        "Competitor practice sets no ethical floor worth standing on.",
        "Lengthier vagueness is still vagueness; clarity is the repair."
      ],
      "followUps": [
        {
          "prompt": "A promotion's deadline resets weekly. Your ruling:",
          "options": [
            "State a genuine deadline or remove the countdown",
            "Keep resetting — urgency converts",
            "Hide the terms one click deeper"
          ],
          "feedback": [
            "Correct — promotion terms must be plainly true, including time pressure.",
            "Manufactured urgency is the deceptive practice Module 7 named.",
            "Deeper hiding compounds the deception it conceals."
          ]
        },
        {
          "prompt": "Direct mail test results glow, but refusal handling is broken. You:",
          "options": [
            "Fix opt-out and suppression before scaling the winner",
            "Scale first; fix refusals next quarter",
            "Remove the reply path to raise response"
          ],
          "feedback": [
            "Correct — consent includes easy refusal; a winner that cannot be refused is a liability.",
            "Scaling multiplies people who cannot say no, exactly backwards.",
            "Blocking refusal converts direct marketing into intrusion."
          ]
        },
        {
          "prompt": "A longer, vaguer policy changes nothing receivers actually understand. You:",
          "options": [
            "Rewrite consent in plain language and state the targeting rationale openly",
            "Lengthen the policy once more for safety"
          ],
          "feedback": [
            "Correct — clarity, not length, is what consent requires.",
            "Verbose vagueness remains vagueness at greater length."
          ]
        }
      ]
    }
  ],
  "responseTasks": [
    {
      "prompt": "Run the four ethics checks on one live asset. Record pass/fail with evidence for each.",
      "placeholder": "Claim: … Image: … Terms: … Privacy: …"
    },
    {
      "prompt": "Rewrite one indefensible claim into a provable, complete version your evidence supports.",
      "placeholder": "Before: … After: … Proof: …"
    },
    {
      "prompt": "Quote the exact sentence in this module that states the four launch checks.",
      "placeholder": "“…”"
    },
    {
      "prompt": "Assemble your capstone plan outline: job, journey, source, appeal, mix, metrics, ethics verdicts.",
      "placeholder": "Job: … Journey: … Source/Appeal: … Mix: … Metrics: … Ethics: …"
    },
    {
      "prompt": "Describe a campaign you saw pulled or punished. Which check would have caught it earliest?",
      "placeholder": "It failed at … because … Earliest check: …"
    }
  ],
  "deepDive": "OpenLearn's ethics sections (Section 7) interrogate advertising's societal effects, imagery and claims; sales promotion's terms and pressures; direct marketing's consent duties; and online personalisation's privacy responsibilities. This capstone integrates those four checks with every prior tool — DRIP job assignment, macro-model process management, TEARS credibility, appeal selection, the digital mix, lifecycle journeys, conversion continuity, and pre-committed measurement — into a single campaign plan that can be defended aloud to its audiences. Source concepts adapted from OpenLearn, Marketing communications in the digital age (The Open University, CC BY-NC-SA 4.0), Sections 6 and 7.",
  "reflectionPrompt": "Present your plan to an imaginary receiver who reads every term. Which element could you not defend in their words — and what redesign makes the whole plan defensible?",
  "keyTakeaway": "Claim, image, promotion terms, privacy basis — checked before launch, in writing. Ethics early is effectiveness preserved.",
  "exerciseBank": {
    "flashcards": {
      "kind": "flashcards",
      "prompt": "Flip each card and name the ethics check it belongs to.",
      "items": [],
      "pairs": [
        {
          "term": "Claim check",
          "definition": "Is every promise true, provable, and complete without misleading omission?"
        },
        {
          "term": "Image check",
          "definition": "Do visuals avoid degradation, stereotyping, and exploitation?"
        },
        {
          "term": "Promotion check",
          "definition": "Are terms, deadlines, stock, and odds stated plainly and truly?"
        },
        {
          "term": "Privacy check",
          "definition": "Is data use consented, transparent, and defensible in public?"
        }
      ]
    },
    "fillBlank": {
      "kind": "fillBlank",
      "prompt": "Complete the key idea: checks before launch.",
      "items": [],
      "blankedSentence": "Run four checks before launch — claim, image, promotion terms, and ______ basis.",
      "answer": "privacy",
      "alternates": [
        "consent",
        "data"
      ],
      "hint": "The fourth check governs personalisation's raw material: consented, transparent data use.",
      "explanation": "Claim, image, promotion, and privacy checks catch avoidable failures while redesign is still cheap."
    },
    "sequence": {
      "kind": "sequence",
      "prompt": "Put capstone assembly in order.",
      "items": [
        "Assign the DRIP job, audience, and journey",
        "Score the source and choose the appeal",
        "Plan mix, lifecycle, conversion, and metrics",
        "Run the four ethics checks and redesign failures"
      ]
    },
    "categorize": {
      "kind": "categorize",
      "prompt": "Sort each practice: Passes the check, or Fails the check?",
      "items": [],
      "buckets": [
        "Passes",
        "Fails"
      ],
      "pairs": [
        {
          "term": "Provable claim with proof linked",
          "definition": "Passes"
        },
        {
          "term": "Exploitative body-image fear appeal to teens",
          "definition": "Fails"
        },
        {
          "term": "Genuine deadline with terms stated plainly",
          "definition": "Passes"
        },
        {
          "term": "Browsing data used under vague consent",
          "definition": "Fails"
        },
        {
          "term": "Image dignifying the represented audience",
          "definition": "Passes"
        },
        {
          "term": "Weekly-resetting countdown timer",
          "definition": "Fails"
        }
      ],
      "explanation": "Passing practices are true, dignified, plainly termed, and consented; failing ones deceive, exploit, or harvest without basis."
    },
    "match": {
      "kind": "match",
      "prompt": "Match each ethical duty with its tool.",
      "items": [],
      "pairs": [
        {
          "term": "Advertising",
          "definition": "Truthful claims and non-degrading images"
        },
        {
          "term": "Sales promotion",
          "definition": "Plainly true terms, deadlines, and odds"
        },
        {
          "term": "Direct marketing",
          "definition": "Consent, accuracy, and easy refusal"
        },
        {
          "term": "Online personalisation",
          "definition": "Transparent, consented data use"
        }
      ]
    },
    "evidenceHunt": {
      "kind": "evidenceHunt",
      "prompt": "Find the exact sentence that supports the claim about early ethics review.",
      "statement": "Ethics reviewed early preserves effectiveness rather than sacrificing it.",
      "items": [],
      "sentences": [
        "Ethics is not the brake on effectiveness; practiced early, it is part of the steering.",
        "Four checks catch failures while redesign is still cheap.",
        "Claims must be true, provable, and complete.",
        "Consent makes personalisation defensible in public."
      ],
      "answer": "Ethics is not the brake on effectiveness; practiced early, it is part of the steering.",
      "explanation": "The sentence frames early ethics as steering for effectiveness — the module's governing claim."
    },
    "spotError": {
      "kind": "spotError",
      "prompt": "One sentence licenses harm. Tap the sentence containing the error.",
      "items": [],
      "sentences": [
        "Claims must remain provable under scrutiny.",
        "Images must not degrade the people depicted.",
        "Vague consent is fine if personalisation converts.",
        "Refusal must stay easy in direct marketing."
      ],
      "answer": "Vague consent is fine if personalisation converts.",
      "hint": "Conversion bought with unclear consent fails the privacy check and the trust test together.",
      "explanation": "Online personalisation requires transparent, consented data use regardless of performance."
    },
    "compareContrast": {
      "kind": "compareContrast",
      "prompt": "Judge the claim about launch-now versus check-first ethics.",
      "items": [],
      "compareLeftTitle": "Check before launch",
      "compareRightTitle": "Launch and apologise",
      "compareLeft": [
        "Fixes cost an afternoon",
        "Preserves credibility capital",
        "Defensible in public"
      ],
      "compareRight": [
        "Fixes cost a pulled campaign",
        "Spends trust on apologies",
        "Screenshots outlive corrections"
      ],
      "statement": "Ethics review always reduces campaign effectiveness.",
      "statementTrue": false,
      "explanation": "Early checks preserve the credibility effectiveness depends on; pulled campaigns are the costly path."
    },
    "judge": {
      "kind": "judge",
      "prompt": "True or false: targeting that cannot be defended aloud to its receivers is unfinished planning.",
      "items": [],
      "statement": "If you cannot defend targeting and data use in public, the plan needs redesign.",
      "statementTrue": true,
      "explanation": "The defend-aloud test operationalises online ethics for privacy, consent, and exclusion decisions."
    },
    "cloze": {
      "kind": "cloze",
      "prompt": "Choose the word that completes the promotion-ethics rule.",
      "items": [],
      "blankedSentence": "Promotion terms — deadlines, stock, odds — must be stated ______ and truly.",
      "options": [
        "plainly",
        "loudly",
        "briefly",
        "creatively"
      ],
      "answer": "plainly",
      "explanation": "Plain statement of genuine terms is the promotion check; pressure mechanics without truth fail it."
    }
  },
  "quiz": [
    {
      "prompt": "The capstone's four pre-launch ethics checks are:",
      "options": [
        "Colour, logo, font, slogan",
        "Claim, image, promotion terms, privacy basis",
        "Reach, frequency, cost, clicks",
        "Welcome, nurture, reinforce, win-back"
      ],
      "correctOption": 1,
      "explanation": "Truth of claim, dignity of image, plainness of terms, basis of data use.",
      "optionExplanations": [
        "Not quite — identity assets are creative choices, not ethical gates.",
        "Correct — claim, image, promotion terms and privacy basis are the four checks.",
        "Not quite — those are media-planning numbers from Module 6.",
        "Not quite — those are email lifecycle stages from Module 5."
      ],
      "sourceLessonIndex": 1
    },
    {
      "prompt": "A headline claim your evidence cannot support should be:",
      "options": [
        "Launched and defended later",
        "Rewritten to what proof supports before launch",
        "Buried under contradictory fine print",
        "Moved to a smaller font"
      ],
      "correctOption": 1,
      "explanation": "Claims must be true, provable, and non-misleading by omission.",
      "optionExplanations": [
        "Not quite — screenshots and regulators outlive launch-day hope.",
        "Correct — redesign the claim to evidenced truth before spend.",
        "Not quite — contradiction in small print is punished deception.",
        "Not quite — size games do not cure unsupported promises."
      ],
      "sourceLessonIndex": 1
    },
    {
      "prompt": "A weekly-resetting countdown timer fails which check?",
      "options": [
        "Privacy basis",
        "Claim truth",
        "Promotion terms plainly and truly stated",
        "Image dignity"
      ],
      "correctOption": 2,
      "explanation": "Manufactured deadlines deceive about promotion terms.",
      "optionExplanations": [
        "Not quite — no data issue is described in the timer itself.",
        "Not quite — the product claim may stand; the terms lie.",
        "Correct — deadlines must be genuine and plainly stated.",
        "Not quite — imagery is not the element described."
      ],
      "sourceLessonIndex": 2
    },
    {
      "prompt": "Online personalisation is defensible when:",
      "options": [
        "Consent was vague but engagement rose",
        "Data use is consented, transparent, and explainable in public",
        "The policy document is very long",
        "Competitors personalise more aggressively"
      ],
      "correctOption": 1,
      "explanation": "The defend-aloud test governs privacy and targeting decisions.",
      "optionExplanations": [
        "Not quite — engagement built on unclear consent is the failure mode.",
        "Correct — consent basis plus public defensibility passes the check.",
        "Not quite — length without clarity still misleads.",
        "Not quite — competitor practice sets no ethical standard."
      ],
      "sourceLessonIndex": 3
    },
    {
      "prompt": "An integrated campaign plan presents, in order:",
      "options": [
        "Logo, slogan, media invoice",
        "Job, journey, source and appeal, mix, metrics, ethics verdicts",
        "Metrics discovered after launch",
        "Whatever each team prefers to report"
      ],
      "correctOption": 1,
      "explanation": "The capstone sequence runs from assigned job through execution to judged, checked evidence.",
      "optionExplanations": [
        "Not quite — identity artefacts neither assign jobs nor judge outcomes.",
        "Correct — objective to evidence, with ethics gates throughout.",
        "Not quite — Module 8 forbids post-hoc metric theatre.",
        "Not quite — one shared definition replaces team preferences."
      ],
      "sourceLessonIndex": 6
    }
  ]
};

export const DIGITAL_MARKETING_ENHANCEMENTS: readonly ModuleEnhancement[] = [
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
export function enhanceDigitalMarketingModules(
  modules: CourseModule[]
): CourseModule[] {
  return modules.map((module, moduleIndex) => {
    const enhancement = DIGITAL_MARKETING_ENHANCEMENTS[moduleIndex];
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
            id: `${DIGITAL_MARKETING_SLUG}-${module.id}-q${questionIndex + 1}`,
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
