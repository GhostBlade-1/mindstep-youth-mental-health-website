/**
 * =========================================================================
 * MINDSTEP QUESTIONNAIRE FILE (EASY TO EDIT!)
 * =========================================================================
 * When your team finishes the final questions, you ONLY need to edit this file.
 *
 * HOW TO UPDATE LATER:
 * 1. Change SHOW_PLACEHOLDER_NOTICE to false once your final questions are in.
 * 2. Replace the items inside ageGroups["12-14"], ["15-17"], and ["18-22"].
 * 3. You can add as many questions as you want (5, 12, 20, etc.) — the website
 *    automatically calculates the percentage score and sorts students!
 * 4. If a question checks for severe distress/self-harm thoughts, set:
 *    isSafetyItem: true
 *    When answered at level 1 or higher, the site immediately highlights
 *    urgent free helplines at the top of the results page.
 * =========================================================================
 */

window.MINDSTEP_CONFIG = {
  // Set this to false once you replace the sample questions with your team's final questions
  SHOW_PLACEHOLDER_NOTICE: true,

  // Answer choices shown for each age group (score goes from 0 = lowest to 3 = highest)
  answerScales: {
    "12-14": [
      { label: "Not at all", score: 0 },
      { label: "A few days", score: 1 },
      { label: "More than half the days", score: 2 },
      { label: "Almost every day", score: 3 }
    ],
    "15-17": [
      { label: "Not at all", score: 0 },
      { label: "Several days", score: 1 },
      { label: "More than half the days", score: 2 },
      { label: "Nearly every day", score: 3 }
    ],
    "18-22": [
      { label: "Not at all", score: 0 },
      { label: "Several days", score: 1 },
      { label: "More than half the days", score: 2 },
      { label: "Nearly every day", score: 3 }
    ]
  },

  // Placeholder questions grouped by the 3 age groups
  ageGroups: {
    "12-14": {
      label: "Ages 12–14 (Middle School)",
      promptPrefix: "Think about the last 2 weeks. How often did this happen?",
      questions: [
        {
          id: "q1",
          domain: "Mood & Feelings",
          text: "I felt sad, down, or easily annoyed for most of the day."
        },
        {
          id: "q2",
          domain: "Interest & Fun",
          text: "Things I usually enjoy (games, hobbies, sports, or hanging out) didn't feel fun anymore."
        },
        {
          id: "q3",
          domain: "Sleep & Energy",
          text: "I had trouble sleeping, woke up very tired, or felt low on energy."
        },
        {
          id: "q4",
          domain: "School & Focus",
          text: "It felt really hard to concentrate in class or finish homework."
        },
        {
          id: "q5",
          domain: "Friends & Connection",
          text: "I wanted to stay alone and avoid talking to friends or family."
        },
        {
          id: "q6",
          domain: "Self-Worth & Safety",
          text: "I felt hopeless or felt like things would never get better.",
          isSafetyItem: true
        }
      ]
    },

    "15-17": {
      label: "Ages 15–17 (High School / Jr. College)",
      promptPrefix: "Over the past 2 weeks, how often have you noticed the following?",
      questions: [
        {
          id: "q1",
          domain: "Mood & Emotions",
          text: "Feeling low, empty, or unusually irritable even during ordinary days."
        },
        {
          id: "q2",
          domain: "Interest & Motivation",
          text: "Losing interest or pleasure in activities, hobbies, or goals that used to matter to you."
        },
        {
          id: "q3",
          domain: "Sleep & Energy",
          text: "Struggling to fall asleep, sleeping way too much, or feeling drained most of the day."
        },
        {
          id: "q4",
          domain: "Academic & Focus",
          text: "Finding it difficult to focus on studies or feeling overwhelmed by exam and family expectations."
        },
        {
          id: "q5",
          domain: "Social Connection",
          text: "Pulling away from friends, avoiding messages, or feeling disconnected even around people."
        },
        {
          id: "q6",
          domain: "Self-Worth & Safety",
          text: "Feeling hopeless about your future or feeling like you are a burden to others.",
          isSafetyItem: true
        }
      ]
    },

    "18-22": {
      label: "Ages 18–22 (College / Young Adult)",
      promptPrefix: "Over the past 2 weeks, how often have you experienced the following?",
      questions: [
        {
          id: "q1",
          domain: "Mood & Emotions",
          text: "Persistent feelings of sadness, numbness, or emotional heaviness."
        },
        {
          id: "q2",
          domain: "Interest & Purpose",
          text: "Little interest or satisfaction in classes, hobbies, or things you normally look forward to."
        },
        {
          id: "q3",
          domain: "Sleep & Energy",
          text: "Disrupted sleep patterns, constant fatigue, or noticeable changes in appetite."
        },
        {
          id: "q4",
          domain: "Focus & Pressure",
          text: "Difficulty concentrating, making decisions, or coping with academic and career stress."
        },
        {
          id: "q5",
          domain: "Social Connection",
          text: "Withdrawing from friends, peers, or support circles and keeping struggles hidden."
        },
        {
          id: "q6",
          domain: "Self-Worth & Safety",
          text: "Feeling hopeless, trapped, or having thoughts that life is not worth carrying on.",
          isSafetyItem: true
        }
      ]
    }
  }
};
