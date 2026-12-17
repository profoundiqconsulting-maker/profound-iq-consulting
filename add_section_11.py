import re

path = r"C:\Users\Administrator\Desktop\Profound IQ Claude\profound-iq-consulting/shared/careerResilienceCourse.ts"
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# Section 11 content keyed by (module_index, lesson_index)
section_11_content = {}

# MODULE 1
section_11_content[(1, 0)] = "Reflect: What is your personal definition of career resilience? Think of a recent workplace disruption and how you responded. That response is your starting point. What is one small improvement you will make to your response the next time a similar disruption occurs?"
section_11_content[(1, 1)] = "Reflect: Think of a recent workplace challenge. Was your response driven more by personal resilience or career resilience? How can you strengthen your career resilience specifically for that type of challenge?"
section_11_content[(1, 2)] = "Reflect: List your top three current work stress factors. For each one, identify whether it is within your control or outside your control. For the ones within your control, what is one action you will take this week?"
section_11_content[(1, 3)] = "Reflect: Think of a recent market shift, technology change, or restructure that affected your work. How did you respond? What would you do differently next time?"
section_11_content[(1, 4)] = "Reflect: Your role or industry is changing. What is one specific way your working environment has shifted beneath you recently? What deliberate response will you choose rather than reacting automatically?"
section_11_content[(1, 5)] = "Reflect: Think of a recent trigger at work — an email, a comment, an event. What interpretation did you form? What emotion did it trigger? What behaviour followed? What alternative interpretation could you choose next time?"
section_11_content[(1, 6)] = "Reflect: Your personal development and career resilience reinforce each other. What is one skill you are developing that will make you more resilient at work? How will you practise it this week?"
section_11_content[(1, 7)] = "Reflect: Consolidate Module 1. What is one small action you will take next week to strengthen your career resilience? Make it specific, observable, and achievable."

# MODULE 2
section_11_content[(2, 0)] = "Reflect: Think of someone you consider resilient. What specific behaviours do they show when things go wrong? Which of those behaviours can you start practising this week?"
section_11_content[(2, 1)] = "Reflect: Your genes may shape your starting point, but your habits, environment, and choices shape your resilience outcomes. What is one habit you will change this week to build your resilience?"
section_11_content[(2, 2)] = "Reflect: Resilience is learned through repeated effort, feedback, and reflection. What is one manageable challenge you will expose yourself to this week? How will you reflect on it afterward?"
section_11_content[(2, 3)] = "Reflect: Your resilience capacity can grow through small experiments, reframing, skill-building, and recovery routines. Which one will you focus on this week? What is your first experiment?"
section_11_content[(2, 4)] = "Reflect: Map your resilience journey across your lifespan. What setback felt overwhelming at an earlier age that you could handle now? What resources did you build that made the difference?"
section_11_content[(2, 5)] = "Reflect: Think of a real resilience story — someone who navigated a major career setback and rebuilt. What specific choices, supports, and mindset shifts made the difference? Which one will you apply to your own career?"
section_11_content[(2, 6)] = "Reflect: Your genes may shape your starting point, but they do not determine your destination. What is one belief you hold about your own resilience that might be fixed mindset? How will you reframe it as growth mindset?"
section_11_content[(2, 7)] = "Reflect: Consolidate Module 2. What is one small resilience experiment you will run this week? Plan it now: what will you do, when, and how will you reflect on it?"

# MODULE 3
section_11_content[(3, 0)] = "Reflect: Take stock of your current resilience — where are you strong? Where are you vulnerable? What patterns repeat across your career? Write down your top three strengths and top three gaps."
section_11_content[(3, 1)] = "Reflect: Which resilience model resonates most with you — protective factors, risk factors, or resilience balance? How will you use that language to describe your own resilience profile?"
section_11_content[(3, 2)] = "Reflect: Think of one resilience quiz or assessment you have taken (or could take). What pattern did it reveal? What is one area you want to explore further based on that result?"
section_11_content[(3, 3)] = "Reflect: Clarify your core career values. Security, creativity, autonomy, service, status — which three matter most to you? How do they guide your career decisions when faced with a threat?"
section_11_content[(3, 4)] = "Reflect: Who is one colleague, manager, or mentor from whom you will request feedback this week? What specific question will you ask them about your resilience?"
section_11_content[(3, 5)] = "Reflect: Think of a recent job application or interview. What evidence of recovery, adaptation, and learning could you highlight? How would you tell that story?"
section_11_content[(3, 6)] = "Reflect: Think of a recent rejection — a job application, a promotion, a project idea. Separate rejection of the proposal from rejection of your worth. What is one thing you will do differently next time?"
section_11_content[(3, 7)] = "Reflect: Consolidate your resilience profile from this week. What are your top two strengths? What are your two priority development areas? Write them down."

# MODULE 4
section_11_content[(4, 0)] = "Reflect: List three external trends — global, technological, political, or demographic — affecting your industry in the next five years. Which one concerns you most?"
section_11_content[(4, 1)] = "Reflect: Is your industry exposed to climate change disruption? What green roles or skills are emerging in your sector? What is one skill you could start building?"
section_11_content[(4, 2)] = "Reflect: What catastrophic event could disrupt your career — pandemic, natural disaster, economic crash? What is one financial buffer, portable skill, or network connection you could build this month?"
section_11_content[(4, 3)] = "Reflect: What political decision or policy change could affect your industry? What signal should you watch? What adjustment could you make to your plans?"
section_11_content[(4, 4)] = "Reflect: How are workplace demographics shifting in your industry — longer working lives, multigenerational teams, migration? What opportunity does this create for you?"
section_11_content[(4, 5)] = "Reflect: How are technology and AI transforming your role? Which parts of your work could be automated? What complementary human skill — judgement, empathy, complex communication — will you build?"
section_11_content[(4, 6)] = "Reflect: How is flexible working changing your career? Remote, hybrid, portfolio, gig — how will you maintain visibility, relationships, and progression when not always in the same room as colleagues?"
section_11_content[(4, 7)] = "Reflect: Consolidate Module 4. Which external trend matters most to your career? Name one concrete preparation step you will take this month."

# MODULE 5 — Employer Changes and Team Resilience
section_11_content[(5, 0)] = "Reflect: Employer decisions — restructures, redundancies, mergers, leadership changes — can reshape your career overnight. How do you typically respond? What is one constructive response you will practise next time?"
section_11_content[(5, 1)] = "Reflect: Redundancy is about a role ending, not personal failure. If you were made redundant tomorrow, what are your rights? What is one step you would take to prepare your finances?"
section_11_content[(5, 2)] = "Reflect: Staffing changes — new managers, departing colleagues, team merges — alter your workflow. How will you stay engaged and useful during the next personnel transition?"
section_11_content[(5, 3)] = "Reflect: Team resilience is collective. What is one behaviour you will adopt to support your team's resilience during change — communication, trust, or shared purpose?"
section_11_content[(5, 4)] = "Reflect: Supportive team cultures are built through psychological safety, reliable behaviour, and mutual support. What is one specific behaviour you will practise with your team this week?"
section_11_content[(5, 5)] = "Reflect: Organisational change is constant. Your influence over the change itself may be limited, but your response is yours to choose. What is one strategy you will use to navigate change while protecting your wellbeing?"
section_11_content[(5, 6)] = "Reflect: Uncertainty at work drains resilience. What is one uncertainty you are facing? What is one small action you can take despite not having full clarity?"
section_11_content[(5, 7)] = "Reflect: Consolidate Module 5. What is one behaviour you will adopt to support your team's resilience during change? How will you practise it this week?"

# MODULE 6 — Self-Belief, Goals and Career Narrative
section_11_content[(6, 0)] = "Reflect: Your self-esteem sustains you through setbacks; your self-efficacy drives you to try. Which one needs more attention right now? What is one action to strengthen it?"
section_11_content[(6, 1)] = "Reflect: Self-efficacy is built through mastery experiences — small wins that prove you can do what you set out to do. What is one small win you will create this week to build your confidence for a bigger challenge?"
section_11_content[(6, 2)] = "Reflect: Set one meaningful career goal. What is one setback you might face? How will you respond without losing momentum?"
section_11_content[(6, 3)] = "Reflect: Think of a recent setback. What happened? What did you control? What did you not control? What is one lesson you extracted without self-blame?"
section_11_content[(6, 4)] = "Reflect: Apply the GROW model to one career goal. What is your Goal? What is your Reality? What are your Options? What is your Will — what will you do?"
section_11_content[(6, 5)] = "Reflect: Draft the opening paragraph of your career narrative — who you are professionally and what drives you. How does it highlight resilience and growth?"
section_11_content[(6, 6)] = "Reflect: Successful career narratives integrate setbacks, learning, and redirection. What is one setback in your story? What did you learn? How did it redirect you?"
section_11_content[(6, 7)] = "Reflect: Consolidate Module 6. Plan how you will tell your career story — one that owns both your successes and your setbacks. Write one sentence now."

# MODULE 7 — Reframing and Cognitive Flexibility
section_11_content[(7, 0)] = "Reflect: Think of a recent setback. What was your automatic thought? Write it down. Now write a more balanced alternative interpretation."
section_11_content[(7, 1)] = "Reflect: Notice one automatic thought you had this week. Write it down. Now test it against evidence — is it actually true? What is a more accurate interpretation?"
section_11_content[(7, 2)] = "Reflect: Think of a situation where your thinking was rigid. What was an alternative perspective you did not consider? How would that change your response?"
section_11_content[(7, 3)] = "Reflect: Think of a recent failure, rejection, or closed door. How can you reframe it as redirection rather than defeat? Ask: where is this redirecting me, and what can I do next?"
section_11_content[(7, 4)] = "Reflect: What is one resilient thinking habit you will practise daily this week — thought records, perspective shifts, or evidence-checking? When will you do it?"
section_11_content[(7, 5)] = "Reflect: Spot one catastrophic thought you had recently. What was the worst-case scenario you imagined? What actually happened? What is the realistic probability?"
section_11_content[(7, 6)] = "Reflect: Audit your thinking patterns. What is one recurring unhelpful thought in your career challenges? What is one reframe you will practise this week?"
section_11_content[(7, 7)] = "Reflect: Consolidate Module 7. What is one reframe you will practise this week when unhelpful thoughts arise? Write it down now."

# MODULE 8 — Sources of Support: Internal
section_11_content[(8, 0)] = "Reflect: Career resilience does not happen in a vacuum. Your physical health, emotional wellbeing, and financial stability are internal resources that determine how you respond to work pressure. Invest in these foundations so they are there when you need them."
section_11_content[(8, 1)] = "Reflect: Sleep, movement, and nutrition affect your mood, focus, and ability to handle pressure. Which one will you protect this week? What is one specific action?"
section_11_content[(8, 2)] = "Reflect: Build self-esteem through keeping promises to yourself, recognising strengths, and acting in line with your values. What is one promise you will keep to yourself this week?"
section_11_content[(8, 3)] = "Reflect: Motivation fluctuates. What is one small reward you will design for yourself this week to sustain effort when motivation dips?"
section_11_content[(8, 4)] = "Reflect: Energy, not time, is your limiting resource. When are your energy peaks? When are your dips? How will you match demanding work to your peaks?"
section_11_content[(8, 5)] = "Reflect: Sleep and nutrition are career foundations, not luxuries. Poor sleep impairs judgement and emotional regulation; poor nutrition affects energy and mood. Which one will you prioritise this week? What is one specific change?"
section_11_content[(8, 6)] = "Reflect: Emotional wellbeing practices — naming emotions, regulating reactions, seeking support. What is one emotion you often feel at work? What is one healthy response?"
section_11_content[(8, 7)] = "Reflect: Consolidate Module 8. What is one internal resource you have been neglecting? What is one change you will make this week?"

# MODULE 9 — Sources of Support: External and Professional
section_11_content[(9, 0)] = "Reflect: External support — money, employers, networks, coaches, counsellors — is scaffolding around your internal resilience. Identify the external resources available to you and build relationships before you need them."
section_11_content[(9, 1)] = "Reflect: Financial resilience gives you options when your career is disrupted. What is one step you will take this month to build your financial buffer?"
section_11_content[(9, 2)] = "Reflect: Your employer may offer training, employee assistance programmes, internal mobility, mentoring. Which one have you not used? How will you access it?"
section_11_content[(9, 3)] = "Reflect: Professional networks provide information, advice, referrals, and emotional support throughout your career. Who is one person in your field you will reach out to this month?"
section_11_content[(9, 4)] = "Reflect: Coaching and careers advice help you see your situation more clearly and plan next steps. If you could work with a coach or careers adviser, what would you ask them?"
section_11_content[(9, 5)] = "Reflect: Counselling and professional support are for mental health and emotional challenges affecting your work. If you needed therapeutic help, where would you go?"
section_11_content[(9, 6)] = "Reflect: Map your support ecosystem. Who do you turn to for advice? For emotional support? For practical help? Where is the biggest gap?"
section_11_content[(9, 7)] = "Reflect: Consolidate Module 9. What is one external support you have not yet used? What is one step to access it this month?"

# MODULE 10 — Skills, Agency and Your Resilience Plan
section_11_content[(10, 0)] = "Reflect: Audit your employability skills — communication, problem solving, teamwork, digital literacy, self-management. Which one is your strongest? Which one needs development?"
section_11_content[(10, 1)] = "Reflect: Create a career contingency plan. If your role changed tomorrow, what would you do in the first week? Write down step one."
section_11_content[(10, 2)] = "Reflect: Effective communication is a resilience multiplier. What is one conversation you need to have? How will you communicate clearly and purposefully?"
section_11_content[(10, 3)] = "Reflect: Problem solving is resilience in action. What is one problem you are facing? What is the first step in defining it clearly?"
section_11_content[(10, 4)] = "Reflect: Rate yourself on the four Cs — concern, control, curiosity, confidence — from 1 to 10. Which one is your lowest? How will you build it?"
section_11_content[(10, 5)] = "Reflect: Control is about distinguishing what you can influence from what you cannot. What is one work concern you are worrying about that you cannot control? What will you let go of?"
section_11_content[(10, 6)] = "Reflect: Employability is not static. What is one skill you will keep current? What is one piece of evidence of achievement you will document this month?"
section_11_content[(10, 7)] = "Reflect: Create your personal career resilience plan — goals, support, skills, actions. What is your first review date? Put it in your calendar now."

# Section headings at indices 8, 9, 10 for each module
section_8_headings = {
    1: "Week One Insight, Put to Use",
    2: "Week Two Insight, Take It Forward",
    3: "Week Three Insight, Take It Forward",
    4: "Week Four Insight, Take It Forward",
    5: "Week Five Insight, Take It Forward",
    6: "Week Six Insight, Take It Forward",
    7: "Week Seven Insight, Take It Forward",
    8: "Week Eight Insight, Take It Forward",
    9: "Week Nine Insight, Take It Forward",
    10: "Week Ten Insight, Take It Forward",
}

section_9_headings = {
    1: "Deep Dive Near, Lessons Clear",
    2: "Deep Dive Near, Lessons Clear",
    3: "Deep Dive Near, Lessons Clear",
    4: "Deep Dive Near, Lessons Clear",
    5: "Deep Dive Near, Lessons Clear",
    6: "Deep Dive Near, Lessons Clear",
    7: "Deep Dive Near, Lessons Clear",
    8: "Deep Dive Near, Lessons Clear",
    9: "Deep Dive Near, Lessons Clear",
    10: "Deep Dive Near, Lessons Clear",
}

# Process line by line - find each lesson's sections array and add sections at indices 8, 9, 10
# Each lesson's sections array looks like:
#   sections: [
#     `body text` ,
#   ],
#
# We need to add sections at indices 8, 9, 10 to each lesson's sections array.
# Since the sections array currently has 1 element (index 0), adding at index 8,
# 9, 10 creates a sparse array where .map() iterates over indices 0, 8, 9, 10
# (empty slots are skipped by .map()).
#
# At sectionIndex = 8: enhancement.sections[8] is undefined, so lesson.sections[8] is used
# At sectionIndex = 9: enhancement.sections[9] is undefined, so lesson.sections[9] is used
# At sectionIndex = 10: enhancement.sections[10] is undefined, so lesson.sections[10] is used

new_lines = []
i = 0
lines = content.split('\n')
total_lines = len(lines)

# State tracking
current_module = None
current_lesson_idx = -1
in_lessons = False
in_lesson = False
in_sections = False
sections_brace_depth = 0

while i < len(lines):
    line = lines[i]
    stripped = line.strip()
    
    # Detect module start
    module_match = re.match(r'const MODULE_(\d+): ModuleEnhancement = \{', line)
    if module_match:
        current_module = int(module_match.group(1))
        lesson_count_in_module = 0
        result_lines.append(line)
        i += 1
        continue
    
    # Check if we're entering lessons array
    if current_module is not None and not in_lessons:
        if stripped == 'lessons: [':
            in_lessons = True
            result_lines.append(line)
            i += 1
            continue
    
    # Check if we're entering a lesson object
    if in_lessons and stripped == '{':
        current_lesson_idx += 1
        lesson_count_in_module += 1
        in_lesson = True
        result_lines.append(line)
        i += 1
        continue
    
    # Check if we're entering sections array within a lesson
    if in_lesson and stripped == 'sections: [':
        in_sections = True
        sections_brace_depth = 1
        result_lines.append(line)
        i += 1
        continue
    
    # If we're in sections array, track brace depth and look for closing ],
    if in_sections:
        result_lines.append(line)
        
        # Track brace depth within sections array
        for ch in line:
            if ch == '{':
                sections_brace_depth += 1
            elif ch == '}':
                sections_brace_depth -= 1
        
        # Check if sections array is closing
        if sections_brace_depth == 0 and stripped.rstrip().endswith('],'):
            # We're at the end of the sections array
            # Insert new sections at indices 8, 9, 10 before the closing ],
            
            # Find the indentation of this line
            indent = len(line) - len(line.lstrip())
            
            # Get lesson index within module (0-based)
            lesson_idx = current_lesson_idx - 1
            
            # Get section 10 content for this lesson
            section_10_text = section_11_content.get((current_module, lesson_idx), f"Reflect: Consolidate {current_module}. What is one action you will take?")
            
            # Build the new sections to insert
            # section 8 heading
            section_8_title = section_8_headings.get(current_module, f"Week {current_module} Insight")
            section_8_body = f"Reflect: {section_8_headings.get(current_module, '')}. What is one action you will take this week based on this lesson?"
            
            # section 9 content
            section_9_text = section_9_headings.get(current_module, "Deep Dive Near, Lessons Clear")
            section_9_body = f"Reflect: Deep dive into {current_module}. What is one key insight you will take forward from this lesson?"
            
            # Insert new sections before the current line (which is `],`)
            indent = len(line) - len(line.lstrip())
            
            new_section_8 = f'{indent}`{section_8_body}` ,'
            new_section_9 = f'{indent}`{section_9_body}` ,'
            new_section_10 = f'{indent}`{section_10_text}` ,'
            
            result_lines.append(new_section_8)
            result_lines.append(new_section_9)
            result_lines.append(new_section_10)
            
            i += 1
            continue
    
    result_lines.append(line)
    i += 1

# Write the modified content
with open(path, 'w', encoding='utf-8') as f:
    f.write('\n'.join(result_lines))

print(f"Processing complete. Processed {lesson_count_in_module} lessons in module {current_module}.")
