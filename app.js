/**
 * MindStep — Youth Mental Health Awareness Application Logic
 * Pure client-side JavaScript: private, anonymous, zero tracking.
 */

(function () {
  const HELPLINES = [
    {
      name: "Tele-MANAS (Govt. of India)",
      number: "14416",
      displayNumber: "14416 / 1-800-891-4416",
      hours: "24/7 • Toll-Free",
      languages: "English, Hindi, Marathi & 20+ languages",
      description: "Free, confidential mental health counselling by trained professionals across India.",
      category: "helpline"
    },
    {
      name: "Connecting Trust (Pune)",
      number: "+919922001122",
      displayNumber: "+91 99220 01122 / 99220 04305",
      hours: "12:00 PM – 8:00 PM Daily",
      languages: "English, Hindi, Marathi",
      description: "Pune-based emotional support helpline offering non-judgmental, compassionate listening.",
      category: "helpline"
    },
    {
      name: "iCall (TISS Helpline)",
      number: "+919152987821",
      displayNumber: "9152987821",
      hours: "Mon – Sat • 10:00 AM – 8:00 PM",
      languages: "English, Hindi, Marathi",
      description: "Free telephone and email psychosocial counselling by trained mental health professionals.",
      category: "helpline"
    },
    {
      name: "KIRAN National Mental Health Helpline",
      number: "18005990019",
      displayNumber: "1800-599-0019",
      hours: "24/7 • Toll-Free",
      languages: "13 Indian languages",
      description: "National support helpline for anxiety, low mood, stress, and early mental health guidance.",
      category: "helpline"
    }
  ];

  const EXTRA_RESOURCES = [
    {
      title: "5-4-3-2-1 Grounding Technique",
      category: "selfcare",
      tag: "Everyday Self-Care",
      body: "When anxious thoughts spiral, name 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, and 1 you can taste."
    },
    {
      title: "Protect Your Sleep Rhythm",
      category: "selfcare",
      tag: "Everyday Self-Care",
      body: "Poor sleep amplifies low mood. Try putting screens away 30 minutes before bed, keeping a steady wake time, and getting 10 minutes of morning sunlight."
    },
    {
      title: "Brain Dump Journaling",
      category: "selfcare",
      tag: "Everyday Self-Care",
      body: "Spend 5 minutes writing down everything stressing you out without editing. Seeing worries on paper helps separate facts from harsh self-criticism."
    },
    {
      title: "Talking to a Parent, Teacher, or Counsellor",
      category: "talking",
      tag: "Reaching Out",
      body: "If saying it out loud feels hard, try texting or writing a short note: 'I've been feeling really low lately and I could use some support.'"
    },
    {
      title: "How to Support a Friend Who Seems Down",
      category: "talking",
      tag: "Helping a Friend",
      body: "Listen without rushing to fix it. Say 'I'm glad you told me.' If they mention feeling unsafe, help them connect with a trusted adult or Tele-MANAS (14416)."
    },
    {
      title: "Campus & School Counselling Cells",
      category: "talking",
      tag: "Student Support",
      body: "Most schools and colleges have a student counsellor or mentor cell. Speaking with them early is confidential and completely normal."
    }
  ];

  // Application State
  const state = {
    selectedAge: null,
    currentIndex: 0,
    answers: {} // { questionId: score }
  };

  // DOM References
  const views = {
    home: document.getElementById("view-home"),
    setup: document.getElementById("view-setup"),
    quiz: document.getElementById("view-quiz"),
    results: document.getElementById("view-results"),
    resources: document.getElementById("view-resources"),
    learn: document.getElementById("view-learn")
  };

  const navLinks = document.querySelectorAll(".nav-link");
  const ageCards = document.querySelectorAll(".age-card");
  const voluntaryConsent = document.getElementById("voluntaryConsent");
  const guardianConsentBox = document.getElementById("guardianConsentBox");
  const guardianConsent = document.getElementById("guardianConsent");
  const setupError = document.getElementById("setupError");
  const beginQuestionsBtn = document.getElementById("beginQuestionsBtn");

  // Quiz Elements
  const placeholderBanner = document.getElementById("placeholderBanner");
  const quizAgeLabel = document.getElementById("quizAgeLabel");
  const quizCounter = document.getElementById("quizCounter");
  const quizProgressFill = document.getElementById("quizProgressFill");
  const quizDomainTag = document.getElementById("quizDomainTag");
  const quizPrefix = document.getElementById("quizPrefix");
  const quizQuestionText = document.getElementById("quizQuestionText");
  const quizOptions = document.getElementById("quizOptions");
  const prevQuestionBtn = document.getElementById("prevQuestionBtn");
  const nextQuestionBtn = document.getElementById("nextQuestionBtn");

  // Modal Elements
  const helplineModal = document.getElementById("helplineModal");
  const modalHelplineList = document.getElementById("modalHelplineList");

  // ==================== VIEW ROUTING ====================
  function showView(viewName) {
    Object.keys(views).forEach((key) => {
      views[key].classList.toggle("active", key === viewName);
    });

    navLinks.forEach((btn) => {
      const target = btn.getAttribute("data-view");
      const isMatch =
        target === viewName ||
        (target === "setup" && (viewName === "quiz" || viewName === "results"));
      btn.classList.toggle("active", isMatch);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  navLinks.forEach((btn) => {
    btn.addEventListener("click", () => {
      showView(btn.getAttribute("data-view"));
    });
  });

  document.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => {
      showView(btn.getAttribute("data-goto"));
    });
  });

  document.getElementById("brandHomeBtn").addEventListener("click", (e) => {
    e.preventDefault();
    showView("home");
  });

  document.getElementById("startCheckinHero").addEventListener("click", () => {
    showView("setup");
  });

  // ==================== HELPLINE MODAL ====================
  function openModal() {
    helplineModal.classList.remove("hidden");
  }

  function closeModal() {
    helplineModal.classList.add("hidden");
  }

  document.getElementById("openHelplineModal").addEventListener("click", openModal);
  document.getElementById("homeHelplineBtn").addEventListener("click", openModal);
  document.getElementById("footerHelplineBtn").addEventListener("click", openModal);
  document.getElementById("closeHelplineModal").addEventListener("click", closeModal);

  helplineModal.addEventListener("click", (e) => {
    if (e.target === helplineModal) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  function renderHelplineCard(item) {
    return `
      <div class="helpline-card">
        <div>
          <h4>${item.name}</h4>
          <p class="helpline-meta">${item.hours} • ${item.languages}</p>
          <p class="helpline-meta" style="margin-top:6px;">${item.description}</p>
        </div>
        <a class="helpline-call" href="tel:${item.number}">📞 Call ${item.displayNumber}</a>
      </div>
    `;
  }

  modalHelplineList.innerHTML = HELPLINES.map(renderHelplineCard).join("");

  // ==================== SETUP & CONSENT ====================
  ageCards.forEach((card) => {
    card.addEventListener("click", () => {
      ageCards.forEach((c) => c.classList.remove("selected"));
      card.classList.add("selected");
      state.selectedAge = card.getAttribute("data-age");

      const isMinor = state.selectedAge === "12-14" || state.selectedAge === "15-17";
      guardianConsentBox.classList.toggle("hidden", !isMinor);
      if (!isMinor) guardianConsent.checked = false;
      setupError.classList.add("hidden");
    });
  });

  beginQuestionsBtn.addEventListener("click", () => {
    if (!state.selectedAge) {
      showSetupError("Please select your age group to continue.");
      return;
    }
    if (!voluntaryConsent.checked) {
      showSetupError("Please confirm that you understand this is a voluntary awareness check-in.");
      return;
    }
    const isMinor = state.selectedAge === "12-14" || state.selectedAge === "15-17";
    if (isMinor && !guardianConsent.checked) {
      showSetupError("Because you are under 18, please confirm parent/guardian permission before starting.");
      return;
    }

    setupError.classList.add("hidden");
    state.currentIndex = 0;
    state.answers = {};
    renderQuestion();
    showView("quiz");
  });

  function showSetupError(msg) {
    setupError.textContent = msg;
    setupError.classList.remove("hidden");
  }

  // ==================== QUESTIONNAIRE ENGINE ====================
  function getActiveGroup() {
    return window.MINDSTEP_CONFIG.ageGroups[state.selectedAge];
  }

  function getActiveScale() {
    return window.MINDSTEP_CONFIG.answerScales[state.selectedAge];
  }

  function renderQuestion() {
    const config = window.MINDSTEP_CONFIG;
    const group = getActiveGroup();
    const scale = getActiveScale();
    const q = group.questions[state.currentIndex];
    const total = group.questions.length;

    placeholderBanner.classList.toggle("hidden", !config.SHOW_PLACEHOLDER_NOTICE);
    quizAgeLabel.textContent = group.label;
    quizCounter.textContent = `Question ${state.currentIndex + 1} of ${total}`;
    quizProgressFill.style.width = `${Math.round(((state.currentIndex + 1) / total) * 100)}%`;
    quizDomainTag.textContent = q.domain || "Wellness Check-In";
    quizPrefix.textContent = group.promptPrefix;
    quizQuestionText.textContent = q.text;

    const currentAnswer = state.answers[q.id];
    quizOptions.innerHTML = "";

    scale.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn" + (currentAnswer === opt.score ? " selected" : "");
      btn.innerHTML = `
        <span>${opt.label}</span>
        <span class="option-radio" aria-hidden="true"></span>
      `;
      btn.addEventListener("click", () => {
        state.answers[q.id] = opt.score;
        renderQuestion();
      });
      quizOptions.appendChild(btn);
    });

    prevQuestionBtn.style.visibility = state.currentIndex === 0 ? "hidden" : "visible";
    nextQuestionBtn.disabled = currentAnswer === undefined;
    nextQuestionBtn.textContent =
      state.currentIndex === total - 1 ? "See My Private Summary →" : "Next Question →";
  }

  prevQuestionBtn.addEventListener("click", () => {
    if (state.currentIndex > 0) {
      state.currentIndex -= 1;
      renderQuestion();
    }
  });

  nextQuestionBtn.addEventListener("click", () => {
    const total = getActiveGroup().questions.length;
    if (state.currentIndex < total - 1) {
      state.currentIndex += 1;
      renderQuestion();
    } else {
      renderResults();
      showView("results");
    }
  });

  document.getElementById("exitQuizBtn").addEventListener("click", () => {
    resetSession();
    showView("home");
  });

  document.getElementById("retakeQuizBtn").addEventListener("click", () => {
    resetSession();
    showView("setup");
  });

  function resetSession() {
    state.currentIndex = 0;
    state.answers = {};
    voluntaryConsent.checked = false;
    guardianConsent.checked = false;
  }

  // ==================== SORTING & RESULTS ENGINE ====================
  function renderResults() {
    const group = getActiveGroup();
    const scale = getActiveScale();
    const maxPerQuestion = Math.max(...scale.map((s) => s.score));
    const maxTotal = group.questions.length * maxPerQuestion;

    let totalScore = 0;
    let safetyTriggered = false;
    const domainTotals = {};

    group.questions.forEach((q) => {
      const score = state.answers[q.id] || 0;
      totalScore += score;

      if (q.isSafetyItem && score >= 1) {
        safetyTriggered = true;
      }

      const d = q.domain || "General Well-Being";
      if (!domainTotals[d]) domainTotals[d] = { score: 0, max: 0 };
      domainTotals[d].score += score;
      domainTotals[d].max += maxPerQuestion;
    });

    const percent = maxTotal > 0 ? Math.round((totalScore / maxTotal) * 100) : 0;

    // Sort student into one of 4 supportive bands
    let tierKey = "low";
    if (safetyTriggered || percent >= 75) {
      tierKey = "elevated";
    } else if (percent >= 50) {
      tierKey = "moderate";
    } else if (percent >= 25) {
      tierKey = "mild";
    }

    const tierDetails = getTierContent(tierKey, state.selectedAge);

    // Populate UI
    const crisisBanner = document.getElementById("crisisBanner");
    crisisBanner.classList.toggle("hidden", tierKey !== "elevated");

    const badge = document.getElementById("resultTierBadge");
    badge.className = `result-tier-badge tier-${tierKey}`;
    badge.textContent = tierDetails.badge;

    document.getElementById("resultAgeBadge").textContent = group.label;
    document.getElementById("resultTitle").textContent = tierDetails.title;
    document.getElementById("resultDescription").textContent = tierDetails.summary;
    document.getElementById("resultMeterFill").style.width = `${Math.max(percent, 8)}%`;

    // Domain Breakdown
    const domainList = document.getElementById("domainBreakdownList");
    domainList.innerHTML = Object.entries(domainTotals)
      .map(([name, val]) => {
        const pct = Math.round((val.score / val.max) * 100);
        const levelText =
          pct >= 67 ? "Needs extra care" : pct >= 34 ? "Worth watching" : "Looking steady";
        return `
          <div class="domain-row">
            <div class="domain-row-head">
              <span>${name}</span>
              <span class="muted">${levelText}</span>
            </div>
            <div class="domain-bar-bg">
              <div class="domain-bar-fill" style="width:${Math.max(pct, 6)}%"></div>
            </div>
          </div>
        `;
      })
      .join("");

    // Recommended Steps
    const recGrid = document.getElementById("recommendedStepsGrid");
    recGrid.innerHTML = tierDetails.steps
      .map(
        (step) => `
          <div class="rec-card">
            <h4>${step.title}</h4>
            <p>${step.text}</p>
          </div>
        `
      )
      .join("");

    // Helplines
    document.getElementById("resultHelplines").innerHTML = HELPLINES.map(renderHelplineCard).join("");
  }

  function getTierContent(tier, ageGroup) {
    const trustedPerson =
      ageGroup === "12-14"
        ? "a parent, school counsellor, or favourite teacher"
        : ageGroup === "15-17"
        ? "a parent, school/college counsellor, mentor, or trusted older sibling"
        : "your college counselling cell, a close friend, family member, or professional therapist";

    const plans = {
      low: {
        badge: "Zone 1 • Steady & Balanced",
        title: "Your Check-In Looks Relatively Steady",
        summary:
          "Your answers suggest low signs of ongoing emotional strain right now. That is a great place to be—and checking in regularly helps you keep it that way.",
        steps: [
          {
            title: "Keep Your Anchors Strong",
            text: "Protect your sleep schedule, movement, and time with people who make you feel safe and understood."
          },
          {
            title: "Check In Monthly",
            text: "Mood shifts often happen around exams or big life changes. Come back anytime you want a quiet reflection."
          },
          {
            title: "Be a Safe Friend",
            text: "When you are doing okay, checking in on classmates who seem quiet can make a huge difference."
          },
          {
            title: "Know Where Support Lives",
            text: "Bookmark our Resources tab so you or a friend always have free, trusted helplines within reach."
          }
        ]
      },
      mild: {
        badge: "Zone 2 • Mild Strain",
        title: "You May Be Carrying Some Everyday Stress",
        summary:
          "Your answers point to mild signs of emotional tiredness or stress. This is very common for students, and taking small steps now can stop it from piling up.",
        steps: [
          {
            title: "Share a Little With Someone You Trust",
            text: `You do not need a big speech—telling ${trustedPerson} that you have been feeling a bit stretched lately helps lighten the load.`
          },
          {
            title: "Reset One Daily Habit",
            text: "Pick just one small anchor this week: a consistent bedtime, a 15-minute walk without your phone, or short study breaks."
          },
          {
            title: "Try 1-Minute Grounding",
            text: "Use the guided breathing circle on our Resources page whenever school or social stress spikes."
          },
          {
            title: "Watch for Patterns",
            text: "If these feelings stick around for more than two weeks or get heavier, consider speaking with a counsellor."
          }
        ]
      },
      moderate: {
        badge: "Zone 3 • Moderate Support Recommended",
        title: "Things Have Been Feeling Heavy Lately",
        summary:
          "Your answers suggest noticeable emotional strain that deserves real care—not just pushing through alone. Reaching out early is one of the smartest things you can do.",
        steps: [
          {
            title: "Talk to Someone Soon",
            text: `Please consider opening up this week to ${trustedPerson}. Letting someone in makes the next step much easier.`
          },
          {
            title: "Speak With a Free Counsellor",
            text: "Calling Tele-MANAS (14416) or Connecting Trust Pune is free, confidential, and does not require you to be in a crisis."
          },
          {
            title: "Lower the Pressure Temporarily",
            text: "Focus on essentials: eating regularly, resting, and breaking tasks into tiny 10-minute steps instead of expecting perfection."
          },
          {
            title: "Avoid Isolating Yourself",
            text: "Even sitting near family or sending one honest message to a friend helps interrupt the feeling of being alone."
          }
        ]
      },
      elevated: {
        badge: "Zone 4 • Priority Support",
        title: "You Deserve Immediate Care & Support",
        summary:
          "Your answers show signs of significant distress right now. Please remember that feeling this way is treatable and temporary—and you do not have to handle it by yourself.",
        steps: [
          {
            title: "Reach Out Today",
            text: `Please tell ${trustedPerson} how hard things have been feeling today, or call Tele-MANAS at 14416 (24/7, free, confidential).`
          },
          {
            title: "Connect With a Professional",
            text: "A qualified doctor, psychologist, or counsellor can help you build a gentle plan to start feeling better safely."
          },
          {
            title: "Stay Around Safe People",
            text: "If tonight feels heavy, try not to stay completely alone—sit with family, a roommate, or stay on a call with someone kind."
          },
          {
            title: "Take It One Hour at a Time",
            text: "You do not have to solve the whole semester or year today. Just focus on staying safe and getting through the next hour."
          }
        ]
      }
    };

    return plans[tier];
  }

  // ==================== RESOURCES DIRECTORY ====================
  const resourceGrid = document.getElementById("resourceDirectoryGrid");
  const filterPills = document.querySelectorAll(".filter-pill");

  function renderDirectory(filter) {
    const items = [];

    if (filter === "all" || filter === "helpline") {
      HELPLINES.forEach((h) => {
        items.push(`
          <article class="info-card">
            <span class="edu-tag">Free Helpline</span>
            <h3>${h.name}</h3>
            <p>${h.description}</p>
            <p class="helpline-meta" style="margin:8px 0 14px;">${h.hours} • ${h.languages}</p>
            <a class="helpline-call" href="tel:${h.number}">📞 Call ${h.displayNumber}</a>
          </article>
        `);
      });
    }

    EXTRA_RESOURCES.forEach((r) => {
      if (filter === "all" || filter === r.category) {
        items.push(`
          <article class="info-card">
            <span class="edu-tag">${r.tag}</span>
            <h3>${r.title}</h3>
            <p>${r.body}</p>
          </article>
        `);
      }
    });

    resourceGrid.innerHTML = items.join("");
  }

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      filterPills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      renderDirectory(pill.getAttribute("data-filter"));
    });
  });

  renderDirectory("all");

  // ==================== GUIDED BREATHING TIMER ====================
  const breathToggleBtn = document.getElementById("breathToggleBtn");
  const breathCircle = document.getElementById("breathCircle");
  const breathLabel = document.getElementById("breathLabel");
  const breathInstruction = document.getElementById("breathInstruction");

  let breathRunning = false;
  let breathTimeout = null;

  const breathPhases = [
    { label: "Inhale", instruction: "Breathe in gently through your nose (4s)...", expand: true, ms: 4000 },
    { label: "Hold", instruction: "Hold softly (4s)...", expand: true, ms: 4000 },
    { label: "Exhale", instruction: "Let the air out slowly (4s)...", expand: false, ms: 4000 }
  ];

  function runBreathPhase(idx) {
    if (!breathRunning) return;
    const phase = breathPhases[idx];
    breathLabel.textContent = phase.label;
    breathInstruction.textContent = phase.instruction;
    breathCircle.classList.toggle("expand", phase.expand);

    breathTimeout = setTimeout(() => {
      runBreathPhase((idx + 1) % breathPhases.length);
    }, phase.ms);
  }

  breathToggleBtn.addEventListener("click", () => {
    breathRunning = !breathRunning;
    if (breathRunning) {
      breathToggleBtn.textContent = "Pause Exercise";
      runBreathPhase(0);
    } else {
      clearTimeout(breathTimeout);
      breathToggleBtn.textContent = "Start Breathing Exercise";
      breathLabel.textContent = "Breathe";
      breathInstruction.textContent = "Paused — take your time";
      breathCircle.classList.remove("expand");
    }
  });
})();
