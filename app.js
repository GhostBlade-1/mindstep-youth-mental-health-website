/* ============================================================================
   MindStep — Application Logic
   Powers navigation, consent flow, 6-step grouped 25-question survey,
   non-diagnostic 5-domain reflection summary, CSV pilot export, breathing tool,
   helpline modal, and full-screen rectangle hero slider.
   ============================================================================ */

(function () {
  "use strict";

  const SURVEY = window.MINDSTEP_SURVEY;

  // Verified India & Pune Free Mental Health Helplines
  const HELPLINES = [
    {
      name: "Tele-MANAS (Govt. of India)",
      phoneDisplay: "14416",
      phoneHref: "tel:14416",
      meta: "24/7 · Toll-free · English, Hindi, Marathi & 20+ languages (Alt: 1-800-891-4416)",
      desc: "Free, confidential 24/7 national mental health helpline offering trained counsellors and guidance across India."
    },
    {
      name: "Connecting Trust (Pune)",
      phoneDisplay: "9922001122",
      phoneHref: "tel:+919922001122",
      meta: "Daily 12:00 PM – 8:00 PM · Pune · English, Hindi & Marathi (Alt: 9922004305)",
      desc: "Pune-based emotional support helpline staffed by trained listeners offering non-judgmental, anonymous support."
    },
    {
      name: "iCall (TISS Mumbai)",
      phoneDisplay: "9152987821",
      phoneHref: "tel:+919152987821",
      meta: "Mon–Sat · Professional counselling · English, Hindi & Marathi",
      desc: "Psychosocial helpline run by Tata Institute of Social Sciences offering free counselling for students and young adults."
    },
    {
      name: "KIRAN (National Helpline)",
      phoneDisplay: "1800-599-0019",
      phoneHref: "tel:18005990019",
      meta: "24/7 · Toll-free · Multilingual national support",
      desc: "Ministry of Social Justice and Empowerment helpline providing early support for stress, anxiety, and low mood."
    }
  ];

  // Resource Hub Directory Items
  const RESOURCE_ITEMS = [
    ...HELPLINES.map((h) => ({
      category: "helpline",
      catLabel: "Free Helpline",
      title: h.name,
      desc: `${h.desc} (${h.meta})`,
      actionLabel: `Call ${h.phoneDisplay}`,
      actionHref: h.phoneHref
    })),
    {
      category: "selfcare",
      catLabel: "Everyday self-care",
      title: "Protect a steady sleep window",
      desc: "Going to bed and waking up within the same 45-minute window—even on weekends—helps steady mood, daytime energy, and focus."
    },
    {
      category: "selfcare",
      catLabel: "Everyday self-care",
      title: "Break heavy tasks into 10-minute starts",
      desc: "When motivation is low, commit to just 10 minutes on one small step rather than trying to finish an entire assignment at once."
    },
    {
      category: "selfcare",
      catLabel: "Everyday self-care",
      title: "Step away from comparison loops",
      desc: "If social media or exam rankings leave you feeling disappointed with yourself, take a short break and reconnect with one offline activity you enjoy."
    },
    {
      category: "talking",
      catLabel: "Talking to others",
      title: "Pick one safe person to tell",
      desc: "You do not have to explain everything at once. Starting with a parent, older sibling, school counsellor, or close friend makes the load lighter."
    },
    {
      category: "talking",
      catLabel: "Talking to others",
      title: "Write it down if speaking feels hard",
      desc: "Sending a short text message or handing over a written note is a completely valid way to tell a trusted adult how the last two weeks have felt."
    },
    {
      category: "talking",
      catLabel: "Talking to others",
      title: "Reach out to a school or college counsellor",
      desc: "Most schools and colleges in Pune have a student counsellor or faculty mentor who can guide you confidentially toward local support."
    }
  ];

  // Domain-specific supportive guidance
  const DOMAIN_TIPS = {
    mood: {
      title: "Caring for heavy or shifting moods",
      text: "Notice when sadness, annoyance, or loneliness shows up most during your day. Talking openly with someone you trust—even without expecting an instant fix—helps keep heavy feelings from building up."
    },
    interest: {
      title: "Rebuilding small moments of motivation",
      text: "When things you normally enjoy feel flat, start tiny: a 10-minute walk, listening to a favorite song, or sitting with a friend without pressure to be upbeat."
    },
    sleep_energy: {
      title: "Resetting sleep, energy, and focus",
      text: "Try dimming screens 30 minutes before bed, eating regular meals, and splitting study blocks into short 20-minute sessions with real breaks."
    },
    self_others: {
      title: "Softening harsh self-talk",
      text: "Comparing yourself with others can make hard weeks feel heavier. Practice speaking to yourself the way you would reassure a close friend going through the same week."
    },
    daily_life: {
      title: "Lightening an overwhelming workload",
      text: "When everyday tasks feel like too much to handle, write down just the top one or two priorities for today and ask a parent, teacher, or mentor for help easing the load."
    }
  };

  // Age-specific supportive guidance
  const AGE_TIPS = {
    "12-14": {
      title: "Loop in a parent, guardian, or trusted teacher",
      text: "At ages 12–14, you should never have to figure out tough weeks alone. Let a parent, guardian, school counsellor, or favorite teacher know how you have been feeling."
    },
    "15-17": {
      title: "Balance board or junior college pressure",
      text: "Academic expectations can feel intense right now. Talk to a trusted adult or call Tele-MANAS (14416) if exam stress is affecting your sleep, mood, or hope for the week ahead."
    },
    "18-22": {
      title: "Use campus and confidential young-adult support",
      text: "Managing college, hostel life, or early work independence is a big transition. Reach out to your college counselling cell, iCall (9152987821), or Tele-MANAS (14416) whenever strain sticks around."
    }
  };

  // Build ordered 6 survey steps: Step 0 = Section A, Steps 1..5 = Section B domains
  const SURVEY_STEPS = [
    {
      kind: "sectionA",
      sectionTag: "Section A · Q1–Q5",
      pillLabel: "1. Basic Info",
      title: SURVEY.SECTION_A.title,
      subtitle: SURVEY.SECTION_A.subtitle,
      questions: SURVEY.SECTION_A.questions
    },
    ...SURVEY.SECTION_B_GROUPS.map((group, idx) => {
      const firstNum = group.questions[0].number;
      const lastNum = group.questions[group.questions.length - 1].number;
      return {
        kind: "sectionB",
        domainId: group.id,
        sectionTag: `Section B · Q${firstNum}–Q${lastNum}`,
        pillLabel: `${idx + 2}. ${group.shortTitle}`,
        title: group.title,
        subtitle: group.description,
        questions: group.questions
      };
    })
  ];

  // Application State (kept strictly in browser memory)
  const state = {
    ageGroup: null,
    currentStepIndex: 0,
    sectionA: {
      q1: "",
      q2: "",
      q3: "",
      q4: "",
      q5: ""
    },
    sectionB: {} // maps "q6".."q25" -> 0..4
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
  const ageOptions = document.querySelectorAll(".age-option");
  const voluntaryConsent = document.getElementById("voluntaryConsent");
  const guardianConsentBox = document.getElementById("guardianConsentBox");
  const guardianConsent = document.getElementById("guardianConsent");
  const setupError = document.getElementById("setupError");
  const beginQuestionsBtn = document.getElementById("beginQuestionsBtn");

  // Survey DOM
  const surveySectionTag = document.getElementById("surveySectionTag");
  const quizAgeLabel = document.getElementById("quizAgeLabel");
  const quizCounter = document.getElementById("quizCounter");
  const quizProgressFill = document.getElementById("quizProgressFill");
  const surveyStepPills = document.getElementById("surveyStepPills");
  const surveyStepHeading = document.getElementById("surveyStepHeading");
  const surveyStepSubtitle = document.getElementById("surveyStepSubtitle");
  const scaleLegend = document.getElementById("scaleLegend");
  const scaleLegendPrompt = document.getElementById("scaleLegendPrompt");
  const scaleLegendItems = document.getElementById("scaleLegendItems");
  const surveyQuestionsContainer = document.getElementById("surveyQuestionsContainer");
  const surveyStepError = document.getElementById("surveyStepError");
  const prevStepBtn = document.getElementById("prevStepBtn");
  const nextStepBtn = document.getElementById("nextStepBtn");

  // Results DOM
  const crisisBanner = document.getElementById("crisisBanner");
  const resultTierBadge = document.getElementById("resultTierBadge");
  const resultAgeBadge = document.getElementById("resultAgeBadge");
  const resultTitle = document.getElementById("resultTitle");
  const resultDescription = document.getElementById("resultDescription");
  const resultMeterFill = document.getElementById("resultMeterFill");
  const resultMeterCaption = document.getElementById("resultMeterCaption");
  const domainBreakdownList = document.getElementById("domainBreakdownList");
  const recommendedStepsGrid = document.getElementById("recommendedStepsGrid");
  const resultHelplines = document.getElementById("resultHelplines");
  const exportCsvBtn = document.getElementById("exportCsvBtn");

  // Modal & Resources DOM
  const helplineModal = document.getElementById("helplineModal");
  const modalHelplineList = document.getElementById("modalHelplineList");
  const resourceDirectoryGrid = document.getElementById("resourceDirectoryGrid");
  const filterTabs = document.querySelectorAll(".filter-tab");

  // Populate static research notes & scale legend
  function populateStaticContent() {
    const notesHtml = SURVEY.RESEARCH_NOTES.map((note) => `<li>${escapeHtml(note)}</li>`).join("");
    document.getElementById("setupResearchNotes").innerHTML = notesHtml;
    document.getElementById("resultResearchNotes").innerHTML = notesHtml;

    scaleLegendPrompt.textContent = SURVEY.SCALE_INSTRUCTIONS;
    scaleLegendItems.innerHTML = SURVEY.SCALE_OPTIONS.map(
      (opt) => `<span class="scale-chip"><strong>${opt.value}</strong>${escapeHtml(opt.label)}</span>`
    ).join("");

    modalHelplineList.innerHTML = HELPLINES.map(renderHelplineRow).join("");
    resultHelplines.innerHTML = HELPLINES.map(renderHelplineRow).join("");
    renderResourceDirectory("all");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderHelplineRow(h) {
    return `
      <div class="helpline-row">
        <div>
          <h4>${escapeHtml(h.name)}</h4>
          <p class="helpline-meta">${escapeHtml(h.meta)}</p>
        </div>
        <a href="${h.phoneHref}" class="helpline-phone">Call ${escapeHtml(h.phoneDisplay)}</a>
      </div>
    `;
  }

  // ==================== VIEW NAVIGATION ====================
  function showView(viewName) {
    Object.keys(views).forEach((key) => {
      views[key].classList.toggle("active", key === viewName);
    });

    navLinks.forEach((btn) => {
      const target = btn.getAttribute("data-view");
      const isSurveyActive = (viewName === "setup" || viewName === "quiz" || viewName === "results") && target === "setup";
      btn.classList.toggle("active", target === viewName || isSurveyActive);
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

  document.getElementById("startSurveyHero").addEventListener("click", () => {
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
  document.getElementById("midSurveyHelplineBtn").addEventListener("click", openModal);
  document.getElementById("closeHelplineModal").addEventListener("click", closeModal);

  helplineModal.addEventListener("click", (e) => {
    if (e.target === helplineModal) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !helplineModal.classList.contains("hidden")) {
      closeModal();
    }
  });

  // ==================== SETUP & CONSENT ====================
  ageOptions.forEach((btn) => {
    btn.addEventListener("click", () => {
      ageOptions.forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      state.ageGroup = btn.getAttribute("data-age");

      const cfg = SURVEY.AGE_GROUPS[state.ageGroup];
      guardianConsentBox.classList.toggle("hidden", !cfg.requiresGuardian);
      if (!cfg.requiresGuardian) {
        guardianConsent.checked = false;
      }
      setupError.classList.add("hidden");
    });
  });

  beginQuestionsBtn.addEventListener("click", () => {
    if (!state.ageGroup) {
      showSetupError("Please select your age group before continuing.");
      return;
    }
    if (!voluntaryConsent.checked) {
      showSetupError("Please confirm that you understand this is a voluntary, anonymous awareness survey.");
      return;
    }
    const cfg = SURVEY.AGE_GROUPS[state.ageGroup];
    if (cfg.requiresGuardian && !guardianConsent.checked) {
      showSetupError("Because you are under 18, please confirm parent or guardian consent before starting.");
      return;
    }

    setupError.classList.add("hidden");
    state.currentStepIndex = 0;
    renderSurveyStep();
    showView("quiz");
  });

  function showSetupError(msg) {
    setupError.textContent = msg;
    setupError.classList.remove("hidden");
  }

  // ==================== 6-STEP GROUPED SURVEY ENGINE ====================
  function renderStepPills() {
    surveyStepPills.innerHTML = SURVEY_STEPS.map((step, idx) => {
      let cls = "step-pill";
      if (idx === state.currentStepIndex) cls += " current";
      else if (idx < state.currentStepIndex) cls += " done";
      return `<span class="${cls}">${escapeHtml(step.pillLabel)}</span>`;
    }).join("");
  }

  function renderSurveyStep() {
    const step = SURVEY_STEPS[state.currentStepIndex];
    const totalSteps = SURVEY_STEPS.length;
    const ageCfg = SURVEY.AGE_GROUPS[state.ageGroup];

    surveySectionTag.textContent = step.sectionTag;
    quizAgeLabel.textContent = ageCfg ? ageCfg.label : "";
    quizCounter.textContent = `Step ${state.currentStepIndex + 1} of ${totalSteps}`;
    quizProgressFill.style.width = `${Math.round(((state.currentStepIndex + 1) / totalSteps) * 100)}%`;

    renderStepPills();

    surveyStepHeading.textContent = step.title;
    surveyStepSubtitle.textContent = step.subtitle;
    scaleLegend.classList.toggle("hidden", step.kind !== "sectionB");
    surveyStepError.classList.add("hidden");

    if (step.kind === "sectionA") {
      renderSectionAQuestions(step.questions);
    } else {
      renderSectionBQuestions(step.questions);
    }

    prevStepBtn.textContent = state.currentStepIndex === 0 ? "Back to Setup" : "Previous section";
    nextStepBtn.textContent =
      state.currentStepIndex === totalSteps - 1 ? "View my reflection summary" : "Next section";
  }

  function renderSectionAQuestions(questions) {
    const ageCfg = SURVEY.AGE_GROUPS[state.ageGroup];

    surveyQuestionsContainer.innerHTML = questions
      .map((q) => {
        const val = state.sectionA[q.id] || "";
        const isAnswered = val !== "";

        let controlHtml = "";
        if (q.type === "age") {
          controlHtml = `
            <input
              type="number"
              id="input-${q.id}"
              class="text-input"
              min="${ageCfg.minAge}"
              max="${ageCfg.maxAge}"
              value="${escapeHtml(val)}"
              placeholder="Enter age (${ageCfg.minAge}–${ageCfg.maxAge})"
              data-qid="${q.id}"
            />
          `;
        } else if (q.type === "text") {
          controlHtml = `
            <input
              type="text"
              id="input-${q.id}"
              class="text-input"
              maxlength="60"
              value="${escapeHtml(val)}"
              placeholder="${escapeHtml(q.placeholder || "")}"
              data-qid="${q.id}"
            />
          `;
        } else if (q.type === "choice" || q.type === "choice_optional") {
          controlHtml = `
            <div class="choice-pills" role="radiogroup" aria-label="${escapeHtml(q.text)}">
              ${q.options
                .map(
                  (opt) => `
                  <button
                    type="button"
                    class="choice-pill${val === opt ? " selected" : ""}"
                    data-qid="${q.id}"
                    data-value="${escapeHtml(opt)}"
                    aria-pressed="${val === opt ? "true" : "false"}"
                  >${escapeHtml(opt)}</button>
                `
                )
                .join("")}
            </div>
          `;
        }

        const helperText =
          q.type === "age"
            ? `Matched to your selected group (${ageCfg.label}).`
            : q.helper || "";

        return `
          <div class="question-card${isAnswered ? " answered" : ""}" id="card-${q.id}">
            <div class="q-header-row">
              <span class="q-num">Q${q.number}</span>
              <span class="q-text">${escapeHtml(q.text)}</span>
            </div>
            ${helperText ? `<p class="q-helper">${escapeHtml(helperText)}</p>` : ""}
            ${controlHtml}
          </div>
        `;
      })
      .join("");

    // Bind text/number inputs
    surveyQuestionsContainer.querySelectorAll(".text-input").forEach((input) => {
      input.addEventListener("input", () => {
        const qid = input.getAttribute("data-qid");
        state.sectionA[qid] = input.value.trim();
        const card = document.getElementById(`card-${qid}`);
        card.classList.remove("missing");
        card.classList.toggle("answered", state.sectionA[qid] !== "");
        surveyStepError.classList.add("hidden");
      });
    });

    // Bind choice pills
    surveyQuestionsContainer.querySelectorAll(".choice-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qid = btn.getAttribute("data-qid");
        const val = btn.getAttribute("data-value");
        const qDef = questions.find((item) => item.id === qid);

        // Allow toggling off if optional (Q2 Gender)
        if (qDef && !qDef.required && state.sectionA[qid] === val) {
          state.sectionA[qid] = "";
        } else {
          state.sectionA[qid] = val;
        }

        const groupButtons = surveyQuestionsContainer.querySelectorAll(`.choice-pill[data-qid="${qid}"]`);
        groupButtons.forEach((b) => {
          const isSel = b.getAttribute("data-value") === state.sectionA[qid];
          b.classList.toggle("selected", isSel);
          b.setAttribute("aria-pressed", isSel ? "true" : "false");
        });

        const card = document.getElementById(`card-${qid}`);
        card.classList.remove("missing");
        card.classList.toggle("answered", state.sectionA[qid] !== "");
        surveyStepError.classList.add("hidden");
      });
    });
  }

  function renderSectionBQuestions(questions) {
    surveyQuestionsContainer.innerHTML = questions
      .map((q) => {
        const currentVal = state.sectionB[q.id];
        const hasVal = typeof currentVal === "number";

        const optionsHtml = SURVEY.SCALE_OPTIONS.map(
          (opt) => `
            <button
              type="button"
              class="likert-btn${hasVal && currentVal === opt.value ? " selected" : ""}"
              data-qid="${q.id}"
              data-score="${opt.value}"
              aria-pressed="${hasVal && currentVal === opt.value ? "true" : "false"}"
            >
              <span class="likert-num">${opt.value}</span>
              <span class="likert-label">${escapeHtml(opt.label)}</span>
            </button>
          `
        ).join("");

        return `
          <div class="question-card${hasVal ? " answered" : ""}" id="card-${q.id}">
            <div class="q-header-row">
              <span class="q-num">Q${q.number}</span>
              <span class="q-text">${escapeHtml(q.text)}</span>
            </div>
            <div class="likert-grid" role="radiogroup" aria-label="${escapeHtml(q.text)}">
              ${optionsHtml}
            </div>
          </div>
        `;
      })
      .join("");

    surveyQuestionsContainer.querySelectorAll(".likert-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qid = btn.getAttribute("data-qid");
        const score = Number(btn.getAttribute("data-score"));
        state.sectionB[qid] = score;

        const siblings = surveyQuestionsContainer.querySelectorAll(`.likert-btn[data-qid="${qid}"]`);
        siblings.forEach((s) => {
          const sel = Number(s.getAttribute("data-score")) === score;
          s.classList.toggle("selected", sel);
          s.setAttribute("aria-pressed", sel ? "true" : "false");
        });

        const card = document.getElementById(`card-${qid}`);
        card.classList.remove("missing");
        card.classList.add("answered");
        surveyStepError.classList.add("hidden");
      });
    });
  }

  function validateCurrentStep() {
    const step = SURVEY_STEPS[state.currentStepIndex];
    const missingIds = [];

    if (step.kind === "sectionA") {
      const ageCfg = SURVEY.AGE_GROUPS[state.ageGroup];
      step.questions.forEach((q) => {
        const val = (state.sectionA[q.id] || "").trim();
        if (q.type === "age") {
          const num = Number(val);
          if (!val || Number.isNaN(num) || num < ageCfg.minAge || num > ageCfg.maxAge) {
            missingIds.push({
              id: q.id,
              reason: `Please enter an age between ${ageCfg.minAge} and ${ageCfg.maxAge} matching your selected group.`
            });
          }
        } else if (q.required && !val) {
          missingIds.push({ id: q.id, reason: null });
        }
      });
    } else {
      step.questions.forEach((q) => {
        if (typeof state.sectionB[q.id] !== "number") {
          missingIds.push({ id: q.id, reason: null });
        }
      });
    }

    if (missingIds.length > 0) {
      missingIds.forEach((m) => {
        const card = document.getElementById(`card-${m.id}`);
        if (card) card.classList.add("missing");
      });

      const customMsg = missingIds.find((m) => m.reason);
      surveyStepError.textContent = customMsg
        ? customMsg.reason
        : "Please answer the highlighted question(s) before continuing.";
      surveyStepError.classList.remove("hidden");

      const firstCard = document.getElementById(`card-${missingIds[0].id}`);
      if (firstCard) firstCard.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }

    surveyStepError.classList.add("hidden");
    return true;
  }

  prevStepBtn.addEventListener("click", () => {
    if (state.currentStepIndex === 0) {
      showView("setup");
    } else {
      state.currentStepIndex -= 1;
      renderSurveyStep();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });

  nextStepBtn.addEventListener("click", () => {
    if (!validateCurrentStep()) return;

    if (state.currentStepIndex < SURVEY_STEPS.length - 1) {
      state.currentStepIndex += 1;
      renderSurveyStep();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      renderResults();
      showView("results");
    }
  });

  function resetAllAnswers() {
    state.currentStepIndex = 0;
    state.sectionA = { q1: "", q2: "", q3: "", q4: "", q5: "" };
    state.sectionB = {};
    voluntaryConsent.checked = false;
    guardianConsent.checked = false;
    ageOptions.forEach((b) => b.classList.remove("selected"));
    state.ageGroup = null;
    guardianConsentBox.classList.add("hidden");
    setupError.classList.add("hidden");
  }

  document.getElementById("exitQuizBtn").addEventListener("click", () => {
    resetAllAnswers();
    showView("home");
  });

  document.getElementById("retakeQuizBtn").addEventListener("click", () => {
    resetAllAnswers();
    showView("setup");
  });

  // ==================== NON-DIAGNOSTIC 5-DOMAIN RESULTS ====================
  function describeAverage(avg) {
    if (avg < 1.0) return "Mostly never / rarely";
    if (avg < 2.0) return "Rarely to sometimes";
    if (avg < 2.8) return "Sometimes to often";
    return "Often to almost always";
  }

  function renderResults() {
    const domainStats = SURVEY.SECTION_B_GROUPS.map((group) => {
      const scores = group.questions.map((q) => Number(state.sectionB[q.id] || 0));
      const sum = scores.reduce((a, b) => a + b, 0);
      const max = group.questions.length * 4;
      const avg = sum / group.questions.length;
      const pct = Math.round((sum / max) * 100);
      return {
        id: group.id,
        title: group.title,
        avg,
        pct,
        sum,
        max
      };
    });

    const totalSum = domainStats.reduce((a, d) => a + d.sum, 0);
    const totalMax = domainStats.reduce((a, d) => a + d.max, 0); // 20 * 4 = 80
    const overallAvg = totalSum / 20;
    const overallPct = Math.round((totalSum / totalMax) * 100);

    // Check Q25 (hopefulness item) for supportive banner trigger
    const q25Score = Number(state.sectionB.q25 || 0);
    const showSupportBanner = q25Score >= 3 || overallAvg >= 2.5;
    crisisBanner.classList.toggle("hidden", !showSupportBanner);

    // Non-diagnostic descriptive reflection bands (no clinical cutoffs or diagnosis)
    let bandClass = "tier-low";
    let badgeText = "Low reported strain";
    let titleText = "Your last two weeks look mostly steady";
    let summaryText =
      "Across the 20 well-being questions, difficult feelings showed up rarely or never for most items. Keep protecting the sleep, friendships, and routines that support you, and feel free to retake this survey whenever you want.";

    if (overallAvg >= 1.0 && overallAvg < 2.0) {
      bandClass = "tier-mild";
      badgeText = "Occasional strain";
      titleText = "A few areas have felt a bit heavier lately";
      summaryText =
        "You reported occasional ups and downs over the last two weeks—very common during busy school or college periods. Paying attention to the top areas below and talking with someone you trust can help keep things manageable.";
    } else if (overallAvg >= 2.0 && overallAvg < 2.8) {
      bandClass = "tier-moderate";
      badgeText = "Noticeable ongoing strain";
      titleText = "Several areas have been weighing on you lately";
      summaryText =
        "Your responses show that difficult feelings, low energy, or daily stress have been showing up fairly regularly over the last two weeks. Reaching out to a trusted adult, counsellor, or free helpline is a strong, practical next step.";
    } else if (overallAvg >= 2.8) {
      bandClass = "tier-elevated";
      badgeText = "Frequent strain — support recommended";
      titleText = "These past two weeks have felt very heavy";
      summaryText =
        "Many of your responses were 'Often' or 'Almost always'. You do not need to push through this alone—speaking with a parent, trusted adult, school/college counsellor, or a free helpline like Tele-MANAS (14416) can help right away.";
    }

    resultTierBadge.textContent = badgeText;
    resultTierBadge.className = `tier-label ${bandClass}`;

    const ageCfg = SURVEY.AGE_GROUPS[state.ageGroup];
    const descRole = state.sectionA.q5 ? ` · ${state.sectionA.q5}` : "";
    resultAgeBadge.textContent = `${ageCfg ? ageCfg.label : ""}${descRole}`;

    resultTitle.textContent = titleText;
    resultDescription.textContent = summaryText;
    resultMeterFill.style.width = `${Math.max(4, overallPct)}%`;
    resultMeterCaption.textContent = `Average frequency across 20 items: ${overallAvg.toFixed(1)} out of 4.0 (${describeAverage(overallAvg)}).`;

    // Render 5 domain breakdown bars
    domainBreakdownList.innerHTML = domainStats
      .map(
        (d) => `
        <div class="domain-card">
          <div class="domain-row-head">
            <span class="domain-row-name">${escapeHtml(d.title)}</span>
            <span class="muted small-text">${d.avg.toFixed(1)} / 4 · ${escapeHtml(describeAverage(d.avg))}</span>
          </div>
          <div class="domain-bar-bg">
            <div class="domain-bar-fill" style="width: ${Math.max(4, d.pct)}%"></div>
          </div>
        </div>
      `
      )
      .join("");

    // Pick top 2 highest-average domains + age-group tip + everyday support tip
    const topDomains = [...domainStats].sort((a, b) => b.avg - a.avg).slice(0, 2);
    const recommendations = [];

    if (state.ageGroup && AGE_TIPS[state.ageGroup]) {
      recommendations.push(AGE_TIPS[state.ageGroup]);
    }

    topDomains.forEach((dom) => {
      if (DOMAIN_TIPS[dom.id]) {
        recommendations.push(DOMAIN_TIPS[dom.id]);
      }
    });

    recommendations.push({
      title: "Take a one-minute breathing reset",
      text: "If answering these questions brought up strong feelings, try the 4–4–4 paced breathing tool in our Resources section or reach out to someone you trust today."
    });

    recommendedStepsGrid.innerHTML = recommendations
      .map(
        (rec) => `
        <div class="rec-item">
          <h4>${escapeHtml(rec.title)}</h4>
          <p>${escapeHtml(rec.text)}</p>
        </div>
      `
      )
      .join("");
  }

  // ==================== ANONYMOUS CSV EXPORT (FOR PILOT TESTING) ====================
  function csvEscape(val) {
    const str = String(val === undefined || val === null ? "" : val);
    return `"${str.replace(/"/g, '""')}"`;
  }

  exportCsvBtn.addEventListener("click", () => {
    const headers = [
      "timestamp_iso",
      "age_group",
      "q1_age",
      "q2_gender",
      "q3_class_or_year",
      "q4_living_with",
      "q5_student_status"
    ];

    const values = [
      new Date().toISOString(),
      state.ageGroup || "",
      state.sectionA.q1 || "",
      state.sectionA.q2 || "Skipped",
      state.sectionA.q3 || "",
      state.sectionA.q4 || "",
      state.sectionA.q5 || ""
    ];

    SURVEY.SECTION_B_GROUPS.forEach((group) => {
      group.questions.forEach((q) => {
        headers.push(q.id);
        values.push(state.sectionB[q.id] !== undefined ? state.sectionB[q.id] : "");
      });
    });

    const csvContent = `${headers.map(csvEscape).join(",")}\n${values.map(csvEscape).join(",")}\n`;
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `mindstep-pilot-response-${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  });

  // ==================== RESOURCE DIRECTORY & FILTERING ====================
  function renderResourceDirectory(filter) {
    const list =
      filter === "all"
        ? RESOURCE_ITEMS
        : RESOURCE_ITEMS.filter((item) => item.category === filter);

    resourceDirectoryGrid.innerHTML = list
      .map(
        (item) => `
        <article class="resource-card">
          <div>
            <span class="item-cat">${escapeHtml(item.catLabel)}</span>
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.desc)}</p>
          </div>
          ${
            item.actionHref
              ? `<div><a href="${item.actionHref}" class="helpline-phone">${escapeHtml(item.actionLabel)}</a></div>`
              : ""
          }
        </article>
      `
      )
      .join("");
  }

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      filterTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      renderResourceDirectory(tab.getAttribute("data-filter"));
    });
  });

  // ==================== 4-4-4 PACED BREATHING TOOL ====================
  const breathToggleBtn = document.getElementById("breathToggleBtn");
  const breathInstruction = document.getElementById("breathInstruction");
  const breathCircle = document.getElementById("breathCircle");
  const breathLabel = document.getElementById("breathLabel");

  let breathingActive = false;
  let breathTimer = null;
  const breathPhases = [
    { label: "Inhale", note: "Breathe in gently through your nose for 4 seconds...", expand: true },
    { label: "Hold", note: "Hold softly for 4 seconds...", expand: true },
    { label: "Exhale", note: "Breathe out slowly through your mouth for 4 seconds...", expand: false }
  ];
  let breathStep = 0;

  function runBreathPhase() {
    if (!breathingActive) return;
    const phase = breathPhases[breathStep % breathPhases.length];
    breathLabel.textContent = phase.label;
    breathInstruction.textContent = phase.note;
    breathCircle.classList.toggle("expand", phase.expand);
    breathStep += 1;
    breathTimer = setTimeout(runBreathPhase, 4000);
  }

  breathToggleBtn.addEventListener("click", () => {
    breathingActive = !breathingActive;
    if (breathingActive) {
      breathStep = 0;
      breathToggleBtn.textContent = "Stop breathing";
      runBreathPhase();
    } else {
      clearTimeout(breathTimer);
      breathToggleBtn.textContent = "Start breathing";
      breathLabel.textContent = "Breathe";
      breathInstruction.textContent = "Paused — resume whenever you like";
      breathCircle.classList.remove("expand");
    }
  });

  // ==================== FULL-SCREEN AUTO-SLIDING RECTANGLE HERO CAROUSEL ====================
  const sliderTrack = document.getElementById("sliderTrack");
  const sliderDots = document.getElementById("sliderDots");
  const heroPrevBtn = document.getElementById("heroPrevBtn");
  const heroNextBtn = document.getElementById("heroNextBtn");
  const heroSlider = document.getElementById("heroSlider");

  const originalSlides = Array.from(sliderTrack.children);
  const slideCount = originalSlides.length;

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

  // Initialize
  populateStaticContent();
  startAutoSlide();
})();
