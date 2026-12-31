/* ============================================================================
   MindStep v12 — Application Logic
   Includes email authentication (1 response per email), Cloudflare Pages
   Functions + D1 backend submission, live community statistics, 6-step grouped
   25-question survey, non-diagnostic 5-domain summary, breathing tool, and
   full-screen co-ed Indian student hero carousel.
   ============================================================================ */

(function () {
  "use strict";

  const SURVEY = window.MINDSTEP_SURVEY;
  const IS_FILE_PROTOCOL = window.location.protocol === "file:";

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

  // Application State
  const state = {
    user: null, // { email, has_submitted }
    authMode: "login", // "login" | "register"
    isSubmitting: false,
    returnToSurveyAfterAuth: false,
    ageGroup: null,
    consent: { voluntary: false, guardian: false },
    currentStepIndex: 0,
    sectionA: { q1: "", q2: "", q3: "", q4: "", q5: "" },
    sectionB: {}
  };

  // Views
  const views = {
    home: document.getElementById("view-home"),
    auth: document.getElementById("view-auth"),
    setup: document.getElementById("view-setup"),
    quiz: document.getElementById("view-quiz"),
    results: document.getElementById("view-results"),
    stats: document.getElementById("view-stats"),
    resources: document.getElementById("view-resources"),
    learn: document.getElementById("view-learn")
  };

  const navLinks = document.querySelectorAll(".nav-link");
  const headerAuthBtn = document.getElementById("headerAuthBtn");
  const headerSurveyBtn = document.getElementById("headerSurveyBtn");

  // Auth DOM
  const authHeading = document.getElementById("authHeading");
  const tabSignIn = document.getElementById("tabSignIn");
  const tabRegister = document.getElementById("tabRegister");
  const authForm = document.getElementById("authForm");
  const authEmail = document.getElementById("authEmail");
  const authPassword = document.getElementById("authPassword");
  const authConfirmWrap = document.getElementById("authConfirmWrap");
  const authPasswordConfirm = document.getElementById("authPasswordConfirm");
  const authError = document.getElementById("authError");
  const authSubmitBtn = document.getElementById("authSubmitBtn");

  // Setup DOM
  const setupAccountEmail = document.getElementById("setupAccountEmail");
  const setupSignOutBtn = document.getElementById("setupSignOutBtn");
  const alreadySubmittedPanel = document.getElementById("alreadySubmittedPanel");
  const setupFormBody = document.getElementById("setupFormBody");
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
  const saveStatusBanner = document.getElementById("saveStatusBanner");
  const resultTitle = document.getElementById("resultTitle");
  const resultDescription = document.getElementById("resultDescription");
  const resultMeterFill = document.getElementById("resultMeterFill");
  const resultMeterCaption = document.getElementById("resultMeterCaption");
  const domainBreakdownList = document.getElementById("domainBreakdownList");
  const recommendedStepsGrid = document.getElementById("recommendedStepsGrid");
  const resultHelplines = document.getElementById("resultHelplines");
  const exportCsvBtn = document.getElementById("exportCsvBtn");

  // Stats DOM
  const statsLoadingBox = document.getElementById("statsLoadingBox");
  const statsMessageBox = document.getElementById("statsMessageBox");
  const statsMessageTitle = document.getElementById("statsMessageTitle");
  const statsMessageBody = document.getElementById("statsMessageBody");
  const statsContent = document.getElementById("statsContent");
  const kpiTotalResponses = document.getElementById("kpiTotalResponses");
  const kpiOverallAvg = document.getElementById("kpiOverallAvg");
  const kpiOverallLabel = document.getElementById("kpiOverallLabel");
  const kpiTopAgeGroup = document.getElementById("kpiTopAgeGroup");
  const kpiTopAgeSub = document.getElementById("kpiTopAgeSub");
  const statsDomainBars = document.getElementById("statsDomainBars");
  const statsAgeBars = document.getElementById("statsAgeBars");
  const statsStatusBars = document.getElementById("statsStatusBars");

  // Modal & Resources DOM
  const helplineModal = document.getElementById("helplineModal");
  const modalHelplineList = document.getElementById("modalHelplineList");
  const resourceDirectoryGrid = document.getElementById("resourceDirectoryGrid");
  const filterTabs = document.querySelectorAll(".filter-tab");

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

  // ==================== AUTH & SESSION SYNC ====================
  function updateAuthUI() {
    if (state.user) {
      headerAuthBtn.textContent = "Sign Out";
      headerAuthBtn.title = `Signed in as ${state.user.email}`;
      setupAccountEmail.textContent = state.user.email;

      const alreadyDone = Boolean(state.user.has_submitted);
      alreadySubmittedPanel.classList.toggle("hidden", !alreadyDone);
      setupFormBody.classList.toggle("hidden", alreadyDone);
    } else {
      headerAuthBtn.textContent = "Sign In";
      headerAuthBtn.title = "Sign in with your email";
      setupAccountEmail.textContent = "—";
      alreadySubmittedPanel.classList.add("hidden");
      setupFormBody.classList.remove("hidden");
    }
  }

  async function refreshSession() {
    if (IS_FILE_PROTOCOL) {
      state.user = null;
      updateAuthUI();
      return;
    }
    try {
      const res = await fetch("/api/me", { credentials: "same-origin" });
      if (!res.ok) return;
      const data = await res.json();
      state.user = data.authenticated ? data.user : null;
      updateAuthUI();
    } catch {
      // Ignore network error during initial load
    }
  }

  function setAuthMode(mode) {
    state.authMode = mode;
    const isReg = mode === "register";
    tabSignIn.classList.toggle("active", !isReg);
    tabRegister.classList.toggle("active", isReg);
    authHeading.textContent = isReg ? "Create your student account" : "Sign in with your email";
    authSubmitBtn.textContent = isReg ? "Create account and continue" : "Sign in and continue";
    authConfirmWrap.classList.toggle("hidden", !isReg);
    authPassword.setAttribute("autocomplete", isReg ? "new-password" : "current-password");
    authError.classList.add("hidden");
  }

  tabSignIn.addEventListener("click", () => setAuthMode("login"));
  tabRegister.addEventListener("click", () => setAuthMode("register"));

  function showAuthError(msg) {
    authError.textContent = msg;
    authError.classList.remove("hidden");
  }

  authForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    authError.classList.add("hidden");

    if (IS_FILE_PROTOCOL) {
      showAuthError(
        "Email sign-in requires the live Cloudflare Pages backend. Push this folder to GitHub so Cloudflare Pages deploys the /api routes."
      );
      return;
    }

    const email = authEmail.value.trim();
    const password = authPassword.value;

    if (!email || !password) {
      showAuthError("Please enter both your email address and password.");
      return;
    }

    if (state.authMode === "register") {
      if (password.length < 6) {
        showAuthError("Please choose a password with at least 6 characters.");
        return;
      }
      if (password !== authPasswordConfirm.value) {
        showAuthError("Passwords do not match. Please re-enter them.");
        return;
      }
    }

    authSubmitBtn.disabled = true;
    const originalLabel = authSubmitBtn.textContent;
    authSubmitBtn.textContent = state.authMode === "register" ? "Creating account..." : "Signing in...";

    try {
      const endpoint = state.authMode === "register" ? "/api/register" : "/api/login";
      const res = await fetch(endpoint, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        showAuthError(data.message || "Authentication failed. Please check your details and try again.");
        return;
      }

      state.user = data.user;
      authPassword.value = "";
      authPasswordConfirm.value = "";
      updateAuthUI();

      // Item 5: If returning from a 401 during submit, restore the survey without losing answers
      if (state.returnToSurveyAfterAuth) {
        state.returnToSurveyAfterAuth = false;
        if (state.user.has_submitted) {
          showView("setup");
        } else {
          renderSurveyStep();
          showView("quiz");
        }
        return;
      }

      showView("setup");
    } catch {
      showAuthError("Could not reach the server. Confirm your site is deployed on Cloudflare Pages with D1 bound.");
    } finally {
      authSubmitBtn.disabled = false;
      authSubmitBtn.textContent = originalLabel;
    }
  });

  async function handleSignOut() {
    if (!IS_FILE_PROTOCOL) {
      try {
        await fetch("/api/logout", { method: "POST", credentials: "same-origin" });
      } catch {
        // Ignore network failure on logout
      }
    }
    state.user = null;
    resetAllAnswers();
    updateAuthUI();
    showView("home");
  }

  headerAuthBtn.addEventListener("click", () => {
    if (state.user) {
      handleSignOut();
    } else {
      setAuthMode("login");
      showView("auth");
    }
  });

  setupSignOutBtn.addEventListener("click", handleSignOut);

  function goToSurveyEntry() {
    if (!state.user) {
      setAuthMode("login");
      showView("auth");
      return;
    }
    updateAuthUI();
    showView("setup");
  }

  // ==================== VIEW NAVIGATION ====================
  function showView(viewName) {
    if (viewName === "setup" && !state.user) {
      viewName = "auth";
    }

    const wasHomeActive = views.home.classList.contains("active");

    Object.keys(views).forEach((key) => {
      views[key].classList.toggle("active", key === viewName);
    });

    // Item 8: Reset carousel transition state whenever Home view is hidden (and resume when shown)
    if (viewName !== "home" && wasHomeActive) {
      pauseAndResetCarousel();
    } else if (viewName === "home") {
      resetCarouselTransition();
      startAutoSlide();
    }

    navLinks.forEach((btn) => {
      const target = btn.getAttribute("data-view");
      const isSurveyFlow =
        (viewName === "auth" || viewName === "setup" || viewName === "quiz" || viewName === "results") &&
        target === "setup";
      btn.classList.toggle("active", target === viewName || isSurveyFlow);
    });

    if (viewName === "stats") {
      loadCommunityStats();
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  navLinks.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-view");
      if (target === "setup") {
        goToSurveyEntry();
      } else {
        showView(target);
      }
    });
  });

  document.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-goto");
      if (target === "setup") {
        goToSurveyEntry();
      } else {
        showView(target);
      }
    });
  });

  document.getElementById("brandHomeBtn").addEventListener("click", (e) => {
    e.preventDefault();
    showView("home");
  });

  document.getElementById("startSurveyHero").addEventListener("click", goToSurveyEntry);
  headerSurveyBtn.addEventListener("click", goToSurveyEntry);
  document.getElementById("statsTakeSurveyBtn").addEventListener("click", goToSurveyEntry);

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
    if (!state.user) {
      showView("auth");
      return;
    }
    if (state.user.has_submitted) {
      updateAuthUI();
      return;
    }
    if (!state.ageGroup) {
      showSetupError("Please select your age group before continuing.");
      return;
    }
    if (!voluntaryConsent.checked) {
      showSetupError("Please confirm that you understand this is a voluntary, anonymous research survey.");
      return;
    }
    const cfg = SURVEY.AGE_GROUPS[state.ageGroup];
    if (cfg.requiresGuardian && !guardianConsent.checked) {
      showSetupError("Because you are under 18, please confirm parent or guardian consent before starting.");
      return;
    }

    // Item 3: Record consent flags in survey state for submission
    state.consent = {
      voluntary: Boolean(voluntaryConsent.checked),
      guardian: cfg.requiresGuardian ? Boolean(guardianConsent.checked) : false
    };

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
      state.currentStepIndex === totalSteps - 1 ? "Submit & view reflection" : "Next section";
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

    surveyQuestionsContainer.querySelectorAll(".choice-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        const qid = btn.getAttribute("data-qid");
        const val = btn.getAttribute("data-value");
        const qDef = questions.find((item) => item.id === qid);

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
          const num = /^\d+$/.test(val) ? Number(val) : NaN;
          if (!val || Number.isNaN(num) || !Number.isInteger(num) || num < ageCfg.minAge || num > ageCfg.maxAge) {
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

  async function submitSurveyToBackend() {
    const payload = {
      voluntary_consent: Boolean(state.consent && state.consent.voluntary),
      guardian_consent: Boolean(state.consent && state.consent.guardian),
      age_group: state.ageGroup || "",
      q1_age: state.sectionA.q1 || "",
      q2_gender: state.sectionA.q2 || "Skipped",
      q3_class_or_year: state.sectionA.q3 || "",
      q4_living_with: state.sectionA.q4 || "",
      q5_student_status: state.sectionA.q5 || "",
      ...state.sectionB
    };

    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.ok) {
        if (state.user) state.user.has_submitted = true;
        updateAuthUI();
        return {
          ok: true,
          status: "saved",
          message: "Your anonymous response has been saved to the community statistics."
        };
      }

      if (res.status === 401) {
        return {
          ok: false,
          authExpired: true,
          message: data.message || "Your session expired. Please sign in again to submit your saved answers."
        };
      }

      if (res.status === 409 && data.duplicate) {
        if (state.user) state.user.has_submitted = true;
        updateAuthUI();
        return {
          ok: false,
          duplicate: true,
          message: data.message || "One response per email has already been recorded for this account."
        };
      }

      return {
        ok: false,
        retryable: true,
        message: data.message || "Could not save your response. Your answers are still here — please try again."
      };
    } catch {
      return {
        ok: false,
        retryable: true,
        message: "Could not reach the server. Your answers are still saved here — please try again."
      };
    }
  }

  function showSubmitFailureError(message, showRetry) {
    if (showRetry) {
      surveyStepError.innerHTML = `
        <span>${escapeHtml(message)}</span>
        <div class="mt-12">
          <button type="button" class="btn btn-secondary" id="retrySubmitBtn">Retry</button>
        </div>
      `;
      const retryBtn = document.getElementById("retrySubmitBtn");
      if (retryBtn) {
        retryBtn.addEventListener("click", () => {
          handleFinalSubmit();
        });
      }
    } else {
      surveyStepError.textContent = message;
    }
    surveyStepError.classList.remove("hidden");
    surveyStepError.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function handleFinalSubmit() {
    if (state.isSubmitting) return;
    if (!validateCurrentStep()) return;

    state.isSubmitting = true;
    nextStepBtn.disabled = true;
    nextStepBtn.textContent = "Saving response...";
    surveyStepError.classList.add("hidden");

    const saveOutcome = await submitSurveyToBackend();

    state.isSubmitting = false;
    nextStepBtn.disabled = false;
    nextStepBtn.textContent = "Submit & view reflection";

    if (saveOutcome.ok) {
      renderResults(saveOutcome);
      showView("results");
      return;
    }

    // Item 5: On 401, keep all answers, let user sign in again, and return to survey
    if (saveOutcome.authExpired) {
      state.returnToSurveyAfterAuth = true;
      state.user = null;
      updateAuthUI();
      setAuthMode("login");
      showView("auth");
      showAuthError(
        "Your session expired. Sign in again to return to your survey with your answers saved."
      );
      return;
    }

    // Item 5: On failed submit, keep all answers and show a Retry button
    showSubmitFailureError(saveOutcome.message, !saveOutcome.duplicate);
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

  nextStepBtn.addEventListener("click", async () => {
    if (state.isSubmitting) return;
    if (!validateCurrentStep()) return;

    if (state.currentStepIndex < SURVEY_STEPS.length - 1) {
      state.currentStepIndex += 1;
      renderSurveyStep();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    await handleFinalSubmit();
  });

  function resetAllAnswers() {
    state.currentStepIndex = 0;
    state.returnToSurveyAfterAuth = false;
    state.consent = { voluntary: false, guardian: false };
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
    showView("home");
  });

  // ==================== NON-DIAGNOSTIC 5-DOMAIN RESULTS ====================
  function describeAverage(avg) {
    if (avg < 1.0) return "Mostly never / rarely";
    if (avg < 2.0) return "Rarely to sometimes";
    if (avg < 2.8) return "Sometimes to often";
    return "Often to almost always";
  }

  function describeResultAverage(avg, hasHighItem) {
    if (hasHighItem && avg < 2.0) {
      return "Includes frequent items";
    }
    return describeAverage(avg);
  }

  function renderResults(saveOutcome) {
    if (saveOutcome && saveOutcome.message) {
      saveStatusBanner.textContent = saveOutcome.message;
      saveStatusBanner.className = `save-status-banner ${saveOutcome.status === "saved" ? "saved" : "warn"}`;
    } else {
      saveStatusBanner.classList.add("hidden");
    }

    const domainStats = SURVEY.SECTION_B_GROUPS.map((group) => {
      const scores = group.questions.map((q) => Number(state.sectionB[q.id] || 0));
      const sum = scores.reduce((a, b) => a + b, 0);
      const max = group.questions.length * 4;
      const avg = sum / group.questions.length;
      const pct = Math.round((sum / max) * 100);
      const hasHigh = scores.some((s) => s >= 3);
      return { id: group.id, title: group.title, avg, pct, sum, max, hasHigh };
    });

    const totalSum = domainStats.reduce((a, d) => a + d.sum, 0);
    const totalMax = domainStats.reduce((a, d) => a + d.max, 0);
    const overallAvg = totalSum / 20;
    const overallPct = Math.round((totalSum / totalMax) * 100);
    const anyHighItem = domainStats.some((d) => d.hasHigh);

    const q25Score = Number(state.sectionB.q25 || 0);
    const showSupportBanner = q25Score >= 3 || overallAvg >= 2.5;
    crisisBanner.classList.toggle("hidden", !showSupportBanner);

    let bandClass = "tier-low";
    let badgeText = "Low reported strain";
    let titleText = "Your last two weeks look mostly steady";
    let summaryText =
      "Across the 20 well-being questions, difficult feelings showed up rarely or never for most items. Keep protecting the sleep, friendships, and routines that support you.";

    // Item 6: If any item scored 3 or 4, never say feelings were rare or that the weeks look steady
    if (overallAvg < 1.0 && anyHighItem) {
      bandClass = "tier-mild";
      badgeText = "Specific frequent feelings noted";
      titleText = "A few specific experiences came up often lately";
      summaryText =
        "Although many items scored low overall, one or more feelings came up often or almost always over the last two weeks. Paying attention to those areas and talking with someone you trust can help.";
    } else if (overallAvg >= 1.0 && overallAvg < 2.0) {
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
    resultMeterCaption.textContent = `Average frequency across 20 items: ${overallAvg.toFixed(1)} out of 4.0 (${describeResultAverage(overallAvg, anyHighItem)}).`;

    domainBreakdownList.innerHTML = domainStats
      .map(
        (d) => `
        <div class="domain-card">
          <div class="domain-row-head">
            <span class="domain-row-name">${escapeHtml(d.title)}</span>
            <span class="muted small-text">${d.avg.toFixed(1)} / 4 · ${escapeHtml(describeResultAverage(d.avg, d.hasHigh))}</span>
          </div>
          <div class="domain-bar-bg">
            <div class="domain-bar-fill" style="width: ${Math.max(4, d.pct)}%"></div>
          </div>
        </div>
      `
      )
      .join("");

    const topDomains = [...domainStats].sort((a, b) => b.avg - a.avg).slice(0, 2);
    const recommendations = [];

    if (state.ageGroup && AGE_TIPS[state.ageGroup]) {
      recommendations.push(AGE_TIPS[state.ageGroup]);
    }
    topDomains.forEach((dom) => {
      if (DOMAIN_TIPS[dom.id]) recommendations.push(DOMAIN_TIPS[dom.id]);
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

  // ==================== LIVE COMMUNITY STATISTICS VIEW ====================
  async function loadCommunityStats() {
    statsLoadingBox.classList.remove("hidden");
    statsMessageBox.classList.add("hidden");
    statsContent.classList.add("hidden");

    if (IS_FILE_PROTOCOL) {
      statsLoadingBox.classList.add("hidden");
      statsMessageTitle.textContent = "Live statistics activate on Cloudflare Pages";
      statsMessageBody.textContent =
        "You are previewing index.html locally from your computer. Once deployed to Cloudflare Pages with D1 bound as DB, this page will display live aggregated statistics automatically.";
      statsMessageBox.classList.remove("hidden");
      return;
    }

    try {
      const res = await fetch("/api/stats", { credentials: "same-origin" });
      const data = await res.json().catch(() => ({}));
      statsLoadingBox.classList.add("hidden");

      if (!res.ok || !data.ok) {
        statsMessageTitle.textContent = "Statistics not connected yet";
        statsMessageBody.textContent =
          data.message || "Bind your Cloudflare D1 database as DB and run schema.sql to enable live statistics.";
        statsMessageBox.classList.remove("hidden");
        return;
      }

      if (!data.ready) {
        const batchSize = data.batch_size || data.min_required || 10;
        statsMessageTitle.textContent = "Collecting initial responses";
        statsMessageBody.textContent =
          `To protect student privacy, community statistics are published in batches of ${batchSize} responses and unlock once the first ${batchSize} responses are recorded.`;
        statsMessageBox.classList.remove("hidden");
        return;
      }

      renderCommunityStats(data);
      statsContent.classList.remove("hidden");
    } catch {
      statsLoadingBox.classList.add("hidden");
      statsMessageTitle.textContent = "Could not load statistics right now";
      statsMessageBody.textContent = "Please try refreshing in a moment.";
      statsMessageBox.classList.remove("hidden");
    }
  }

  function renderCommunityStats(data) {
    const total = Number(data.total || 0);
    const overallAvg = Number(data.avg_overall || 0);
    const minGroupCount = Number(data.min_group_count || 5);

    kpiTotalResponses.textContent = String(total);
    kpiOverallAvg.textContent = `${overallAvg.toFixed(1)} / 4`;
    kpiOverallLabel.textContent = describeAverage(overallAvg);

    const visibleAgeEntries = Object.entries(data.age_groups || {}).filter(
      ([, count]) => typeof count === "number" && count >= minGroupCount
    );
    visibleAgeEntries.sort((a, b) => b[1] - a[1]);

    if (visibleAgeEntries.length > 0) {
      const [topKey, topCount] = visibleAgeEntries[0];
      const pct = total > 0 ? Math.round((topCount / total) * 100) : 0;
      kpiTopAgeGroup.textContent = `Ages ${topKey}`;
      kpiTopAgeSub.textContent = `${topCount} responses (${pct}%)`;
    } else {
      kpiTopAgeGroup.textContent = "Hidden";
      kpiTopAgeSub.textContent = `Counts below ${minGroupCount} are hidden`;
    }

    statsDomainBars.innerHTML = (data.domains || [])
      .map((d) => {
        const avg = Number(d.avg || 0);
        const pct = Math.round((avg / 4) * 100);
        return `
          <div class="stat-bar-item">
            <div class="stat-bar-head">
              <span class="stat-bar-name">${escapeHtml(d.title)}</span>
              <span class="muted small-text">${avg.toFixed(2)} / 4 · ${escapeHtml(describeAverage(avg))}</span>
            </div>
            <div class="stat-bar-track">
              <div class="stat-bar-fill" style="width: ${Math.max(4, pct)}%"></div>
            </div>
          </div>
        `;
      })
      .join("");

    const orderedAges = ["12-14", "15-17", "18-22"];
    statsAgeBars.innerHTML = orderedAges
      .map((key) => {
        const rawVal = data.age_groups ? data.age_groups[key] : null;
        const isHidden = rawVal === null || rawVal === undefined;
        const count = isHidden ? 0 : Number(rawVal);
        const pct = !isHidden && total > 0 ? Math.round((count / total) * 100) : 0;
        const labelText = isHidden ? `Hidden (< ${minGroupCount})` : `${count} (${pct}%)`;
        const barWidth = isHidden ? 0 : count > 0 ? Math.max(4, pct) : 0;
        return `
          <div class="stat-bar-item">
            <div class="stat-bar-head">
              <span class="stat-bar-name">Ages ${key}</span>
              <span class="muted small-text">${escapeHtml(labelText)}</span>
            </div>
            <div class="stat-bar-track">
              <div class="stat-bar-fill" style="width: ${barWidth}%"></div>
            </div>
          </div>
        `;
      })
      .join("");

    const orderedStatuses = ["School student", "College student", "Working", "Other"];
    statsStatusBars.innerHTML = orderedStatuses
      .map((key) => {
        const rawVal = data.student_status ? data.student_status[key] : null;
        const isHidden = rawVal === null || rawVal === undefined;
        const count = isHidden ? 0 : Number(rawVal);
        const pct = !isHidden && total > 0 ? Math.round((count / total) * 100) : 0;
        const labelText = isHidden ? `Hidden (< ${minGroupCount})` : `${count} (${pct}%)`;
        const barWidth = isHidden ? 0 : count > 0 ? Math.max(4, pct) : 0;
        return `
          <div class="stat-bar-item">
            <div class="stat-bar-head">
              <span class="stat-bar-name">${escapeHtml(key)}</span>
              <span class="muted small-text">${escapeHtml(labelText)}</span>
            </div>
            <div class="stat-bar-track">
              <div class="stat-bar-fill" style="width: ${barWidth}%"></div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  document.getElementById("refreshStatsBtn").addEventListener("click", loadCommunityStats);

  // ==================== ANONYMOUS CSV EXPORT (SINGLE RESPONSE) ====================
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

  // ==================== RESOURCE DIRECTORY ====================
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
  let transitionFallbackTimer = null;
  let isTransitioning = false;

  function updateDots() {
    const activeIdx = ((currentSlide % slideCount) + slideCount) % slideCount;
    dotButtons.forEach((dot, idx) => {
      dot.classList.toggle("active", idx === activeIdx);
    });
  }

  function applyTrackTransform(animate) {
    if (!sliderTrack) return;
    sliderTrack.classList.toggle("no-transition", !animate);
    sliderTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
    if (!animate) {
      void sliderTrack.offsetWidth;
      sliderTrack.classList.remove("no-transition");
    }
    updateDots();
  }

  function resetCarouselTransition() {
    isTransitioning = false;
    clearTimeout(transitionFallbackTimer);
    transitionFallbackTimer = null;
    if (!sliderTrack) return;
    if (currentSlide >= slideCount || currentSlide < 0) {
      currentSlide = ((currentSlide % slideCount) + slideCount) % slideCount;
    }
    applyTrackTransform(false);
  }

  function pauseAndResetCarousel() {
    clearInterval(autoSlideTimer);
    autoSlideTimer = null;
    resetCarouselTransition();
  }

  function scheduleTransitionFallback() {
    clearTimeout(transitionFallbackTimer);
    transitionFallbackTimer = setTimeout(() => {
      transitionFallbackTimer = null;
      isTransitioning = false;
      if (currentSlide >= slideCount) {
        currentSlide = 0;
        applyTrackTransform(false);
      }
    }, 800);
  }

  function nextSlide() {
    if (isTransitioning || !views.home.classList.contains("active")) return;
    isTransitioning = true;
    currentSlide += 1;
    applyTrackTransform(true);
    scheduleTransitionFallback();
  }

  function prevSlide() {
    if (isTransitioning || !views.home.classList.contains("active")) return;
    if (currentSlide === 0) {
      currentSlide = slideCount;
      applyTrackTransform(false);
    }
    isTransitioning = true;
    currentSlide -= 1;
    applyTrackTransform(true);
    scheduleTransitionFallback();
  }

  function goToSlide(idx) {
    if (isTransitioning || !views.home.classList.contains("active")) return;
    if (idx === currentSlide) {
      startAutoSlide();
      return;
    }
    isTransitioning = true;
    currentSlide = idx;
    applyTrackTransform(true);
    scheduleTransitionFallback();
    startAutoSlide();
  }

  sliderTrack.addEventListener("transitionend", (e) => {
    if (e.target !== sliderTrack) return;
    clearTimeout(transitionFallbackTimer);
    transitionFallbackTimer = null;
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

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      pauseAndResetCarousel();
    } else if (views.home.classList.contains("active")) {
      resetCarouselTransition();
      startAutoSlide();
    }
  });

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
  heroSlider.addEventListener("mouseleave", () => {
    if (views.home.classList.contains("active")) startAutoSlide();
  });

  // Initialize
  populateStaticContent();
  updateAuthUI();
  refreshSession();
  startAutoSlide();
})();
