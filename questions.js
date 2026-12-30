/**
 * MINDSTEP SURVEY QUESTIONS FILE (v9)
 *
 * When your team finishes the final questions, you only need to edit this file.
 *
 * 1. Change SHOW_PLACEHOLDER_NOTICE to false once your final questions are added.
 * 2. Replace the items inside ageGroups["12-14"], ["15-17"], and ["18-22"].
 * 3. You can add any number of questions -- the site adjusts scoring automatically.
 * 4. For any question checking severe distress or self-harm thoughts, set:
 *    isSafetyItem: true
 */

window.MINDSTEP_CONFIG = {
  SHOW_PLACEHOLDER_NOTICE: true,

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

  ageGroups: {
    "12-14": {
      label: "Ages 12–14",
      promptPrefix: "Think about the last 2 weeks. How often did this happen?",
      questions: [
        {
          id: "q1",
          domain: "Mood",
          text: "I felt sad, down, or easily annoyed for most of the day."
        },
        {
          id: "q2",
          domain: "Interest and enjoyment",
          text: "Things I usually enjoy, like hobbies, games, or sports, did not feel fun anymore."
        },
        {
          id: "q3",
          domain: "Sleep and energy",
          text: "I had trouble sleeping, woke up tired, or felt low on energy."
        },
        {
          id: "q4",
          domain: "School and focus",
          text: "It felt hard to pay attention in class or finish homework."
        },
        {
          id: "q5",
          domain: "Friends and family",
          text: "I wanted to stay alone and avoid talking to friends or family."
        },
        {
          id: "q6",
          domain: "Hope and safety",
          text: "I felt hopeless or felt like things would never get better.",
          isSafetyItem: true
        }
      ]
    },

    "15-17": {
      label: "Ages 15–17",
      promptPrefix: "Over the past 2 weeks, how often have you noticed the following?",
      questions: [
        {
          id: "q1",
          domain: "Mood",
          text: "Feeling low, flat, or unusually irritable even during ordinary days."
        },
        {
          id: "q2",
          domain: "Interest and motivation",
          text: "Losing interest or enjoyment in hobbies, routines, or goals that usually matter to you."
        },
        {
          id: "q3",
          domain: "Sleep and energy",
          text: "Having trouble falling asleep, sleeping much more than usual, or feeling drained."
        },
        {
          id: "q4",
          domain: "Focus and study pressure",
          text: "Finding it difficult to focus on studies or feeling weighed down by expectations."
        },
        {
          id: "q5",
          domain: "Social connection",
          text: "Pulling away from friends, avoiding messages, or feeling distant around people."
        },
        {
          id: "q6",
          domain: "Hope and safety",
          text: "Feeling hopeless about the future or feeling like you are a burden to others.",
          isSafetyItem: true
        }
      ]
    },

    "18-22": {
      label: "Ages 18–22",
      promptPrefix: "Over the past 2 weeks, how often have you experienced the following?",
      questions: [
        {
          id: "q1",
          domain: "Mood",
          text: "Ongoing feelings of sadness, numbness, or emotional heaviness."
        },
        {
          id: "q2",
          domain: "Interest and purpose",
          text: "Little interest or satisfaction in classes, hobbies, or activities you normally look forward to."
        },
        {
          id: "q3",
          domain: "Sleep and energy",
          text: "Disrupted sleep, persistent fatigue, or noticeable shifts in appetite."
        },
        {
          id: "q4",
          domain: "Focus and pressure",
          text: "Difficulty concentrating, making decisions, or keeping up with academic and life stress."
        },
        {
          id: "q5",
          domain: "Social connection",
          text: "Withdrawing from friends or peers and keeping struggles to yourself."
        },
        {
          id: "q6",
          domain: "Hope and safety",
          text: "Feeling hopeless, trapped, or having thoughts that life is not worth carrying on.",
          isSafetyItem: true
        }
      ]
    }
  }
};
