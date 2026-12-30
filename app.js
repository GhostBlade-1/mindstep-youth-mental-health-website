/**
 * MindStep — Client-side application logic
 * Anonymous, private, no external tracking.
 */

(function () {
  const HELPLINES = [
    {
      name: "Tele-MANAS (Government of India)",
      number: "14416",
      displayNumber: "14416 / 1-800-891-4416",
      hours: "24/7, toll-free",
      languages: "English, Hindi, Marathi, and 20+ regional languages",
      description: "Free, confidential counselling from trained mental health professionals across India."
    },
    {
      name: "Connecting Trust (Pune)",
      number: "+919922001122",
      displayNumber: "+91 99220 01122",
      hours: "12:00 PM to 8:00 PM daily",
      languages: "English, Hindi, Marathi",
      description: "Pune-based emotional support helpline offering private, non-judgmental listening."
    },
    {
      name: "iCall (TISS)",
      number: "+919152987821",
      displayNumber: "9152987821",
      hours: "Mon to Sat, 10:00 AM to 8:00 PM",
      languages: "English, Hindi, Marathi",
      description: "Free telephone and email psychosocial counselling by trained professionals."
    },
    {
      name: "KIRAN National Helpline",
      number: "18005990019",
      displayNumber: "1800-599-0019",
      hours: "24/7, toll-free",
      languages: "13 Indian languages",
      description: "National support helpline for anxiety, low mood, and early mental health guidance."
    }
  ];

  const EXTRA_RESOURCES = [
    {
      title: "5-4-3-2-1 grounding check",
      category: "selfcare",
      tag: "Self-care",
      body: "When anxious thoughts build up, quietly name 5 things you can see, 4 you can feel, 3 you can hear, 2 you can smell, and 1 you can taste."
    },
    {
      title: "Keep a steady sleep anchor",
      category: "selfcare",
      tag: "Self-care",
      body: "Short sleep makes low mood heavier. Try putting screens down 30 minutes before sleep and waking up at roughly the same time."
    },
    {
      title: "Five-minute paper unload",
      category: "selfcare",
      tag: "Self-care",
      body: "Write down everything on your mind on scrap paper without editing. Getting worries out of your head makes them easier to sort."
    },
    {
      title: "Opening up to a trusted adult",
      category: "talking",
      tag: "Talking to others",
      body: "If saying it face to face feels difficult, send a brief message to a parent, teacher, or counsellor: 'I have been feeling low lately and could use support.'"
    },
    {
      title: "Supporting a friend who seems withdrawn",
      category: "talking",
      tag: "Talking to others",
      body: "Listen without rushing to give advice. If they mention feeling unsafe or hopeless, help them reach a trusted adult or Tele-MANAS at 14416."
    },
    {
      title: "School and college counselling cells",
      category: "talking",
      tag: "Talking to others",
      body: "Most schools and colleges have a student counsellor or mentor cell. Speaking with them early is confidential and routine."
    }
  ];

  const state = {
    selectedAge: null,
    currentIndex: 0,
    answers: {}
  };

  const views = {
    home: document.getElementById("view-home"),
    setup: document.getElementById("view-setup"),
    quiz: document.getElementById("view-quiz"),
    results: document.getElementById("view-results"),
    resources: document.getElementById("view-resources"),
    learn: document.getElementById("view-learn")
  };

  const navLinks = document.querySelectorAll(".nav-link");
  const ageOptions = document.querySelectorAll(".age-option");
  const voluntaryConsent = document.getElementById("voluntaryConsent");
  const guardianConsentBox = document.getElementById("guardianConsentBox");
  const guardianConsent = document.getElementById("guardianConsent");
  const setupError = document.getElementById("setupError");
  const beginQuestionsBtn = document.getElementById("beginQuestionsBtn");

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

  const helplineModal = document.getElementById("helplineModal");
  const modalHelplineList = document.getElementById("modalHelplineList");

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
    btn.addEventListener("click", () => showView(btn.getAttribute("data-view")));
  });

  document.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => showView(btn.getAttribute("data-goto")));
  });

  document.getElementById("brandHomeBtn").addEventListener("click", (e) => {
    e.preventDefault();
    showView("home");
  });

  document.getElementById("startSurveyHero").addEventListener("click", () => {
    showView("setup");
  });

  // Helpline Dialog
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

  function renderHelplineRow(item) {
    return `
      <div class="helpline-row">
        <div>
          <h4>${item.name}</h4>
          <p class="helpline-meta">${item.hours} &middot; ${item.languages}</p>
        </div>
        <a class="helpline-phone" href="tel:${item.number}">${item.displayNumber}</a>
      </div>
    `;
  }

  modalHelplineList.innerHTML = HELPLINES.map(renderHelplineRow).join("");

  // Setup & Consent
  ageOptions.forEach((option) => {
    option.addEventListener("click", () => {
      ageOptions.forEach((el) => el.classList.remove("selected"));
      option.classList.add("selected");
      state.selectedAge = option.getAttribute("data-age");

      const isMinor = state.selectedAge === "12-14" || state.selectedAge === "15-17";
      guardianConsentBox.classList.toggle("hidden", !isMinor);
      if (!isMinor) guardianConsent.checked = false;
      setupError.classList.add("hidden");
    });
  });

  beginQuestionsBtn.addEventListener("click", () => {
    if (!state.selectedAge) {
      showSetupError("Please choose your age group to continue.");
      return;
    }
    if (!voluntaryConsent.checked) {
      showSetupError("Please confirm that you understand this is an anonymous awareness survey.");
      return;
    }
    const isMinor = state.selectedAge === "12-14" || state.selectedAge === "15-17";
    if (isMinor && !guardianConsent.checked) {
      showSetupError("Please confirm parent or guardian permission before starting.");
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

  // Questionnaire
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
    quizCounter.textContent = `${state.currentIndex + 1} of ${total}`;
    quizProgressFill.style.width = `${Math.round(((state.currentIndex + 1) / total) * 100)}%`;
    quizDomainTag.textContent = q.domain || "Survey";
    quizPrefix.textContent = group.promptPrefix;
    quizQuestionText.textContent = q.text;

    const currentAnswer = state.answers[q.id];
    quizOptions.innerHTML = "";

    scale.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-row" + (currentAnswer === opt.score ? " selected" : "");
      btn.innerHTML = `
        <span>${opt.label}</span>
        <span class="radio-dot" aria-hidden="true"></span>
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
      state.currentIndex === total - 1 ? "See summary" : "Next";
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

  // Results & Sorting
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

      const d = q.domain || "General";
      if (!domainTotals[d]) domainTotals[d] = { score: 0, max: 0 };
      domainTotals[d].score += score;
      domainTotals[d].max += maxPerQuestion;
    });

    const percent = maxTotal > 0 ? Math.round((totalScore / maxTotal) * 100) : 0;

    let tierKey = "low";
    if (safetyTriggered || percent >= 75) {
      tierKey = "elevated";
    } else if (percent >= 50) {
      tierKey = "moderate";
    } else if (percent >= 25) {
      tierKey = "mild";
    }

    const tierDetails = getTierContent(tierKey, state.selectedAge);

    document.getElementById("crisisBanner").classList.toggle("hidden", tierKey !== "elevated");

    const badge = document.getElementById("resultTierBadge");
    badge.className = `tier-label tier-${tierKey}`;
    badge.textContent = tierDetails.badge;

    document.getElementById("resultAgeBadge").textContent = group.label;
    document.getElementById("resultTitle").textContent = tierDetails.title;
    document.getElementById("resultDescription").textContent = tierDetails.summary;
    document.getElementById("resultMeterFill").style.width = `${Math.max(percent, 6)}%`;

    const domainList = document.getElementById("domainBreakdownList");
    domainList.innerHTML = Object.entries(domainTotals)
      .map(([name, val]) => {
        const pct = Math.round((val.score / val.max) * 100);
        const levelText =
          pct >= 67 ? "Needs attention" : pct >= 34 ? "Some strain" : "Steady";
        return `
          <div class="domain-row">
            <div class="domain-row-head">
              <span class="domain-row-name">${name}</span>
              <span class="muted">${levelText}</span>
            </div>
            <div class="domain-bar-bg">
              <div class="domain-bar-fill" style="width:${Math.max(pct, 4)}%"></div>
            </div>
          </div>
        `;
      })
      .join("");

    document.getElementById("recommendedStepsGrid").innerHTML = tierDetails.steps
      .map(
        (step) => `
          <div class="rec-item">
            <h4>${step.title}</h4>
            <p>${step.text}</p>
          </div>
        `
      )
      .join("");

    document.getElementById("resultHelplines").innerHTML = HELPLINES.map(renderHelplineRow).join("");
  }

  function getTierContent(tier, ageGroup) {
    const trustedPerson =
      ageGroup === "12-14"
        ? "a parent, school counsellor, or trusted teacher"
        : ageGroup === "15-17"
        ? "a parent, school or college counsellor, mentor, or older sibling"
        : "your college counselling cell, a close friend, family member, or professional therapist";

    const plans = {
      low: {
        badge: "Low strain",
        title: "Things look fairly steady right now",
        summary:
          "Your responses point to low signs of ongoing emotional strain at the moment. Keeping simple daily habits in place helps protect that balance.",
        steps: [
          {
            title: "Protect your basics",
            text: "Regular sleep, time outdoors, and staying connected with friends make a real difference during busy weeks."
          },
          {
            title: "Retake the survey during heavy weeks",
            text: "Mood can shift around exams or personal changes. You can retake this survey whenever you want."
          },
          {
            title: "Look out for friends",
            text: "When you are feeling steady, reaching out to classmates who have gone quiet can mean a lot."
          },
          {
            title: "Keep support numbers handy",
            text: "The Resources page lists free India and Pune helplines you can save for yourself or share if needed."
          }
        ]
      },
      mild: {
        badge: "Mild strain",
        title: "You may be carrying some everyday stress",
        summary:
          "Your answers suggest mild signs of tiredness or stress. That is common for students, and addressing it early keeps it from building up.",
        steps: [
          {
            title: "Mention it to someone you trust",
            text: `Letting ${trustedPerson} know that things have felt a bit stretched lately takes pressure off.`
          },
          {
            title: "Adjust one routine",
            text: "Pick one small anchor this week: an earlier bedtime, a short walk without your phone, or planned study breaks."
          },
          {
            title: "Use a quick reset",
            text: "Try the paced breathing exercise on the Resources page when stress spikes."
          },
          {
            title: "Notice if it lingers",
            text: "If these feelings stay around for more than two weeks or get heavier, speaking with a counsellor is a good next step."
          }
        ]
      },
      moderate: {
        badge: "Moderate support recommended",
        title: "Things have been feeling heavy lately",
        summary:
          "Your answers show noticeable emotional strain. You do not have to push through this alone—talking to someone early makes it much easier to manage.",
        steps: [
          {
            title: "Talk to someone this week",
            text: `Consider opening up to ${trustedPerson} about how you have been feeling over the past couple of weeks.`
          },
          {
            title: "Try a free helpline",
            text: "Tele-MANAS (14416) and Connecting Trust Pune are free, confidential, and open even if you just want to talk things through."
          },
          {
            title: "Simplify your week",
            text: "Focus on eating regularly, resting, and breaking assignments into small 10-minute pieces."
          },
          {
            title: "Stay connected",
            text: "Spending time around family or sending one honest message to a friend helps counter isolation."
          }
        ]
      },
      elevated: {
        badge: "Priority support",
        title: "You deserve direct support right now",
        summary:
          "Your responses point to significant distress at the moment. Feeling this way is treatable and does not have to be permanent—please reach out today.",
        steps: [
          {
            title: "Reach out today",
            text: `Tell ${trustedPerson} how difficult things have been feeling, or call Tele-MANAS at 14416 (24/7, free, confidential).`
          },
          {
            title: "Speak with a professional",
            text: "A doctor, psychologist, or trained counsellor can help you build a clear, safe plan to feel better."
          },
          {
            title: "Do not stay completely alone",
            text: "If today feels overwhelming, sit near family, a roommate, or stay on a call with someone you trust."
          },
          {
            title: "Take one hour at a time",
            text: "You do not need to solve everything this week. Focus first on staying safe and getting support today."
          }
        ]
      }
    };

    return plans[tier];
  }

  // Resources Directory
  const resourceGrid = document.getElementById("resourceDirectoryGrid");
  const filterTabs = document.querySelectorAll(".filter-tab");

  function renderDirectory(filter) {
    const items = [];

    if (filter === "all" || filter === "helpline") {
      HELPLINES.forEach((h) => {
        items.push(`
          <article class="resource-card">
            <div>
              <span class="item-cat">Helpline</span>
              <h3>${h.name}</h3>
              <p>${h.description}</p>
              <p class="helpline-meta" style="margin-top:8px;">${h.hours} &middot; ${h.languages}</p>
            </div>
            <div>
              <a class="helpline-phone" href="tel:${h.number}">Call ${h.displayNumber}</a>
            </div>
          </article>
        `);
      });
    }

    EXTRA_RESOURCES.forEach((r) => {
      if (filter === "all" || filter === r.category) {
        items.push(`
          <article class="resource-card">
            <div>
              <span class="item-cat">${r.tag}</span>
              <h3>${r.title}</h3>
              <p>${r.body}</p>
            </div>
          </article>
        `);
      }
    });

    resourceGrid.innerHTML = items.join("");
  }

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      filterTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      renderDirectory(tab.getAttribute("data-filter"));
    });
  });

  renderDirectory("all");

  // Breathing Exercise
  const breathToggleBtn = document.getElementById("breathToggleBtn");
  const breathCircle = document.getElementById("breathCircle");
  const breathLabel = document.getElementById("breathLabel");
  const breathInstruction = document.getElementById("breathInstruction");

  let breathRunning = false;
  let breathTimeout = null;

  const breathPhases = [
    { label: "Inhale", instruction: "Breathe in slowly (4 seconds)", expand: true, ms: 4000 },
    { label: "Hold", instruction: "Hold gently (4 seconds)", expand: true, ms: 4000 },
    { label: "Exhale", instruction: "Breathe out slowly (4 seconds)", expand: false, ms: 4000 }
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
      breathToggleBtn.textContent = "Pause";
      runBreathPhase(0);
    } else {
      clearTimeout(breathTimeout);
      breathToggleBtn.textContent = "Start breathing";
      breathLabel.textContent = "Breathe";
      breathInstruction.textContent = "Paused";
      breathCircle.classList.remove("expand");
    }
  });

  // Full-Screen Auto-Sliding Rectangle Image Carousel
  const sliderTrack = document.getElementById("sliderTrack");
  const sliderDots = document.getElementById("sliderDots");
  const heroPrevBtn = document.getElementById("heroPrevBtn");
  const heroNextBtn = document.getElementById("heroNextBtn");
  const heroSlider = document.getElementById("heroSlider");

  const originalSlides = Array.from(sliderTrack.children);
  const slideCount = originalSlides.length;

  // Clone first slide at the end for seamless infinite forward sliding
  const firstClone = originalSlides[0].cloneNode(true);
  firstClone.setAttribute("aria-hidden", "true");
  sliderTrack.appendChild(firstClone);

  sliderDots.innerHTML = originalSlides
    .map(
      (_, idx) =>
        `<button type="button" class="slider-dot${idx === 0 ? " active" : ""}" data-slide="${idx}" aria-label="Slide ${idx + 1}"></button>`
    )
    .join("");

  const dotButtons = Array.from(sliderDots.querySelectorAll(".slider-dot"));
  let currentSlide = 0;
  let autoSlideTimer = null;
  let isTransitioning = false;

  function updateDots() {
    const activeIdx = ((currentSlide % slideCount) + slideCount) % slideCount;
    dotButtons.forEach((dot, idx) => {
      dot.classList.toggle("active", idx === activeIdx);
    });
  }

  function applyTrackTransform(animate) {
    sliderTrack.classList.toggle("no-transition", !animate);
    sliderTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
    if (!animate) {
      void sliderTrack.offsetWidth;
      sliderTrack.classList.remove("no-transition");
    }
    updateDots();
  }

  function nextSlide() {
    if (isTransitioning) return;
    isTransitioning = true;
    currentSlide += 1;
    applyTrackTransform(true);
  }

  function prevSlide() {
    if (isTransitioning) return;
    if (currentSlide === 0) {
      currentSlide = slideCount;
      applyTrackTransform(false);
    }
    isTransitioning = true;
    currentSlide -= 1;
    applyTrackTransform(true);
  }

  function goToSlide(idx) {
    if (isTransitioning) return;
    currentSlide = idx;
    applyTrackTransform(true);
    startAutoSlide();
  }

  sliderTrack.addEventListener("transitionend", () => {
    isTransitioning = false;
    if (currentSlide >= slideCount) {
      currentSlide = 0;
      applyTrackTransform(false);
    }
  });

  function startAutoSlide() {
    clearInterval(autoSlideTimer);
    autoSlideTimer = setInterval(() => {
      if (!document.hidden && views.home.classList.contains("active")) {
        nextSlide();
      }
    }, 4500);
  }

  heroNextBtn.addEventListener("click", () => {
    nextSlide();
    startAutoSlide();
  });

  heroPrevBtn.addEventListener("click", () => {
    prevSlide();
    startAutoSlide();
  });

  dotButtons.forEach((dot) => {
    dot.addEventListener("click", () => {
      goToSlide(Number(dot.getAttribute("data-slide")));
    });
  });

  heroSlider.addEventListener("mouseenter", () => clearInterval(autoSlideTimer));
  heroSlider.addEventListener("mouseleave", startAutoSlide);

  startAutoSlide();
})();
