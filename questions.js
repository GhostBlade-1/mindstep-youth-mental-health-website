/* ============================================================================
   MINDSTEP SURVEY QUESTIONS FILE (v10)
   Preliminary Student Well-Being Questionnaire (25 Questions | Easy English)
   Age groups: 12-14 years, 15-17 years, and 18-22 years

   HOW TO EDIT AFTER PROFESSIONAL REVIEW:
   All questionnaire metadata, Section A items (Q1-Q5), the 0-4 response scale,
   and Section B domain-grouped items (Q6-Q25) live in this single file.
   Update text or options here and reload — the website adjusts automatically.
   ============================================================================ */

window.MINDSTEP_SURVEY = {
  TITLE: "Student Well-Being Questionnaire",
  SUBTITLE: "25 questions | Easy English version",
  IS_PRELIMINARY_DRAFT: true,
  PURPOSE:
    "To understand students' feelings, mood, daily activities, relationships and general well-being.",
  IMPORTANT_NOTICE:
    "This is an early research questionnaire. It is not a medical test and cannot diagnose depression. A qualified mental-health professional should review it before it is used for research or screening.",

  RESEARCH_NOTES: [
    "Ask a psychologist or other qualified mental-health professional to review the questions.",
    "Check that students in all three age groups understand the questions before using the questionnaire.",
    "Try it with a small group from each age group first, then review the feedback.",
    "Taking part should be a choice. For anyone under 18, follow the required parent/guardian consent and student agreement process.",
    "Keep answers private and have a clear plan to connect anyone who feels upset with a trusted adult or qualified professional.",
    "Do not use scores from this questionnaire to diagnose depression or apply score limits from other published questionnaires."
  ],

  AGE_GROUPS: {
    "12-14": {
      label: "Ages 12–14",
      minAge: 12,
      maxAge: 14,
      requiresGuardian: true,
      description: "Middle school — easy English questions with parent or guardian permission."
    },
    "15-17": {
      label: "Ages 15–17",
      minAge: 15,
      maxAge: 17,
      requiresGuardian: true,
      description: "High school and junior college — requires parent or guardian permission."
    },
    "18-22": {
      label: "Ages 18–22",
      minAge: 18,
      maxAge: 22,
      requiresGuardian: false,
      description: "College students and young adults — voluntary, anonymous participation."
    }
  },

  /* Section A: Basic Information (Questions 1 to 5) */
  SECTION_A: {
    title: "Section A: Basic Information",
    subtitle:
      "A few short background questions to help group anonymous responses across age groups. Do not enter your name.",
    questions: [
      {
        id: "q1",
        number: 1,
        text: "How old are you?",
        type: "age",
        required: true,
        placeholder: "Enter your age (12–22)"
      },
      {
        id: "q2",
        number: 2,
        text: "What is your gender?",
        helper: "You may skip this question.",
        type: "choice_optional",
        required: false,
        options: ["Female", "Male", "Non-binary / Other", "Prefer not to say"]
      },
      {
        id: "q3",
        number: 3,
        text: "What class or year are you studying in?",
        helper: "For example: Class 8, 11th Science, FY B.Tech, or SY B.A.",
        type: "text",
        required: true,
        placeholder: "e.g., Class 9 or SY B.Tech"
      },
      {
        id: "q4",
        number: 4,
        text: "Who do you live with?",
        type: "choice",
        required: true,
        options: ["Parents/guardians", "Family", "Hostel", "Other"]
      },
      {
        id: "q5",
        number: 5,
        text: "What best describes you?",
        type: "choice",
        required: true,
        options: ["School student", "College student", "Working", "Other"]
      }
    ]
  },

  /* Section B Response Scale (0 to 4) */
  SCALE_INSTRUCTIONS:
    "Think about the last two weeks. For each question, choose the answer that best matches how often you felt this way. There are no right or wrong answers.",

  SCALE_OPTIONS: [
    { value: 0, label: "Never" },
    { value: 1, label: "Rarely" },
    { value: 2, label: "Sometimes" },
    { value: 3, label: "Often" },
    { value: 4, label: "Almost always" }
  ],

  /* Section B: Feelings and Everyday Life (Questions 6 to 25) grouped into 5 domains */
  SECTION_B_GROUPS: [
    {
      id: "mood",
      title: "Mood and feelings",
      shortTitle: "Mood & feelings",
      description: "How your mood and emotions have felt over the last two weeks.",
      questions: [
        { id: "q6", number: 6, text: "How often have you felt sad or down?" },
        { id: "q7", number: 7, text: "How often have small things made you feel upset or annoyed?" },
        { id: "q8", number: 8, text: "How often have you felt lonely, even when other people were around?" },
        { id: "q9", number: 9, text: "How often has your mood changed suddenly?" },
        { id: "q10", number: 10, text: "How often have you felt that things were not going the way you wanted?" }
      ]
    },
    {
      id: "interest",
      title: "Interest and motivation",
      shortTitle: "Interest & motivation",
      description: "Your energy for hobbies, everyday tasks, and spending time with others.",
      questions: [
        { id: "q11", number: 11, text: "How often have you stopped enjoying things you usually like?" },
        { id: "q12", number: 12, text: "How often has it been hard to get yourself to do everyday tasks?" },
        { id: "q13", number: 13, text: "How often have you stayed away from activities with friends or family?" },
        { id: "q14", number: 14, text: "How often have you felt less excited about things you used to look forward to?" }
      ]
    },
    {
      id: "sleep_energy",
      title: "Sleep, energy and focus",
      shortTitle: "Sleep, energy & focus",
      description: "Changes in sleep routines, daytime energy, concentration, and eating habits.",
      questions: [
        { id: "q15", number: 15, text: "How often have you had trouble falling asleep or keeping a regular sleep routine?" },
        { id: "q16", number: 16, text: "How often have you felt tired or had little energy during the day?" },
        { id: "q17", number: 17, text: "How often has it been hard to focus on your studies, work or daily tasks?" },
        { id: "q18", number: 18, text: "How often have your usual eating habits changed?" }
      ]
    },
    {
      id: "self_others",
      title: "How you feel about yourself and others",
      shortTitle: "Self & relationships",
      description: "Self-talk, comparing yourself with others, and feeling understood.",
      questions: [
        { id: "q19", number: 19, text: "How often have you felt unhappy or disappointed with yourself?" },
        { id: "q20", number: 20, text: "How often have you felt bad about yourself when comparing yourself with others?" },
        { id: "q21", number: 21, text: "How often have you felt that people around you do not understand your feelings?" },
        { id: "q22", number: 22, text: "How often has it been hard to tell someone you trust how you feel?" }
      ]
    },
    {
      id: "daily_life",
      title: "Daily life and handling problems",
      shortTitle: "Daily life & coping",
      description: "How your feelings have affected daily responsibilities and your outlook.",
      questions: [
        { id: "q23", number: 23, text: "How often have your feelings made it harder to study, work or do daily tasks?" },
        { id: "q24", number: 24, text: "How often have everyday tasks or problems felt like too much to handle?" },
        { id: "q25", number: 25, text: "How often has it been hard to feel hopeful about the next few days?", supportTrigger: true }
      ]
    }
  ]
};
