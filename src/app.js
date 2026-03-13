(function () {
  const { buildSyntheticTrainingSet, interviewCatalog } = window.AuralisData;
  const { scoreAnswer, trainScoringModel } = window.AuralisModel;
  const STORAGE_KEY = "auralis-interview-state-v1";
  const RANKING_STORAGE_KEY = "auralis-ranking-v1";

  const syntheticTrainingSet = buildSyntheticTrainingSet();
  const model = trainScoringModel(syntheticTrainingSet);
  let interviewTimerId = null;

  const state = {
    candidate: {
      name: "",
      email: "",
      roleId: interviewCatalog.roles[0].id,
      mode: "balanced",
      resumeText: ""
    },
    currentQuestionIndex: 0,
    interviewQuestions: [],
    answers: [],
    live: {
      startedAt: null,
      liveConfidence: 0
    },
    media: {
      stream: null,
      speechRecognition: null,
      speechActive: false,
      mediaRecorder: null,
      recording: false,
      recordings: [],
      recordChunks: []
    }
  };

  const els = {
    modelStatusBadge: document.getElementById("modelStatusBadge"),
    trainingRowsMetric: document.getElementById("trainingRowsMetric"),
    roleCountMetric: document.getElementById("roleCountMetric"),
    modelAccuracyMetric: document.getElementById("modelAccuracyMetric"),
    signalCoverageMetric: document.getElementById("signalCoverageMetric"),
    datasetSummary: document.getElementById("datasetSummary"),
    newSessionBtn: document.getElementById("newSessionBtn"),
    sampleCandidateBtn: document.getElementById("sampleCandidateBtn"),
    exportReportBtn: document.getElementById("exportReportBtn"),
    candidateName: document.getElementById("candidateName"),
    candidateEmail: document.getElementById("candidateEmail"),
    roleSelect: document.getElementById("roleSelect"),
    modeSelect: document.getElementById("modeSelect"),
    resumeText: document.getElementById("resumeText"),
    resumeUpload: document.getElementById("resumeUpload"),
    resumeUploadStatus: document.getElementById("resumeUploadStatus"),
    roleTitle: document.getElementById("roleTitle"),
    modeBadge: document.getElementById("modeBadge"),
    roleOverview: document.getElementById("roleOverview"),
    focusTags: document.getElementById("focusTags"),
    experienceMetric: document.getElementById("experienceMetric"),
    resumeMatchMetric: document.getElementById("resumeMatchMetric"),
    resumeScoreMetric: document.getElementById("resumeScoreMetric"),
    leadershipMetric: document.getElementById("leadershipMetric"),
    deliveryMetric: document.getElementById("deliveryMetric"),
    resumeInsights: document.getElementById("resumeInsights"),
    mediaToggleBtn: document.getElementById("mediaToggleBtn"),
    cameraPreview: document.getElementById("cameraPreview"),
    cameraStatus: document.getElementById("cameraStatus"),
    micStatus: document.getElementById("micStatus"),
    speechToggleBtn: document.getElementById("speechToggleBtn"),
    recordToggleBtn: document.getElementById("recordToggleBtn"),
    syncTranscriptBtn: document.getElementById("syncTranscriptBtn"),
    transcriptInput: document.getElementById("transcriptInput"),
    captureNotes: document.getElementById("captureNotes"),
    questionHeading: document.getElementById("questionHeading"),
    questionCompetency: document.getElementById("questionCompetency"),
    questionDifficulty: document.getElementById("questionDifficulty"),
    questionTiming: document.getElementById("questionTiming"),
    questionText: document.getElementById("questionText"),
    questionBenchmark: document.getElementById("questionBenchmark"),
    answerInput: document.getElementById("answerInput"),
    scoreAnswerBtn: document.getElementById("scoreAnswerBtn"),
    clearAnswerBtn: document.getElementById("clearAnswerBtn"),
    prevQuestionBtn: document.getElementById("prevQuestionBtn"),
    nextQuestionBtn: document.getElementById("nextQuestionBtn"),
    sessionStateBadge: document.getElementById("sessionStateBadge"),
    averageScoreMetric: document.getElementById("averageScoreMetric"),
    answeredMetric: document.getElementById("answeredMetric"),
    questionCountMetric: document.getElementById("questionCountMetric"),
    recordingMetric: document.getElementById("recordingMetric"),
    recommendationCard: document.getElementById("recommendationCard"),
    scoreBars: document.getElementById("scoreBars"),
    decisionInsights: document.getElementById("decisionInsights"),
    liveInterviewBadge: document.getElementById("liveInterviewBadge"),
    liveElapsedMetric: document.getElementById("liveElapsedMetric"),
    liveConfidenceMetric: document.getElementById("liveConfidenceMetric"),
    liveConfidencePanel: document.getElementById("liveConfidencePanel"),
    rankingList: document.getElementById("rankingList"),
    modelInsights: document.getElementById("modelInsights"),
    historyList: document.getElementById("historyList")
  };

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function init() {
    populateRoleSelect();
    restoreState();
    bindEvents();
    generateInterviewQuestions();
    syncForm();
    render();
  }

  function populateRoleSelect() {
    els.roleSelect.innerHTML = interviewCatalog.roles
      .map((role) => `<option value="${role.id}">${role.title} (${role.level})</option>`)
      .join("");
  }

  function bindEvents() {
    els.newSessionBtn.addEventListener("click", startSession);
    els.sampleCandidateBtn.addEventListener("click", loadSampleCandidate);
    els.exportReportBtn.addEventListener("click", exportReport);
    els.mediaToggleBtn.addEventListener("click", toggleMedia);
    els.speechToggleBtn.addEventListener("click", toggleSpeech);
    els.recordToggleBtn.addEventListener("click", toggleRecording);
    els.syncTranscriptBtn.addEventListener("click", syncTranscriptToAnswer);
    els.scoreAnswerBtn.addEventListener("click", evaluateCurrentAnswer);
    els.clearAnswerBtn.addEventListener("click", clearDraft);
    els.prevQuestionBtn.addEventListener("click", () => moveQuestion(-1));
    els.nextQuestionBtn.addEventListener("click", () => moveQuestion(1));
    [els.candidateName, els.candidateEmail, els.roleSelect, els.modeSelect, els.resumeText].forEach((element) => {
      element.addEventListener("input", handleCandidateChange);
      element.addEventListener("change", handleCandidateChange);
    });
    els.resumeUpload.addEventListener("change", handleResumeUpload);
    els.answerInput.addEventListener("input", persistDraftAnswer);
    els.transcriptInput.addEventListener("input", handleLiveSignalChange);
  }

  function handleCandidateChange() {
    state.candidate = {
      name: els.candidateName.value.trim(),
      email: els.candidateEmail.value.trim(),
      roleId: els.roleSelect.value,
      mode: els.modeSelect.value,
      resumeText: els.resumeText.value.trim()
    };
    generateInterviewQuestions();
    persistState();
    render();
  }

  function syncForm() {
    els.candidateName.value = state.candidate.name;
    els.candidateEmail.value = state.candidate.email;
    els.roleSelect.value = state.candidate.roleId;
    els.modeSelect.value = state.candidate.mode;
    els.resumeText.value = state.candidate.resumeText;
  }

  function handleResumeUpload(event) {
    const [file] = event.target.files || [];
    if (!file) {
      return;
    }

    const supportedExtensions = [".txt", ".md", ".rtf", ".json"];
    const extension = file.name.includes(".") ? file.name.slice(file.name.lastIndexOf(".")).toLowerCase() : "";

    if (!supportedExtensions.includes(extension)) {
      els.resumeUploadStatus.textContent = "This browser build supports .txt, .md, .rtf, and .json resumes. For PDF or DOCX, paste the text into the resume field.";
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const rawText = typeof reader.result === "string" ? reader.result : "";
      const parsedText = extension === ".rtf" ? stripRtf(rawText) : rawText;
      els.resumeText.value = parsedText.trim();
      els.resumeUploadStatus.textContent = `Loaded ${file.name}. Resume score updated below.`;
      handleCandidateChange();
      event.target.value = "";
    };
    reader.onerror = () => {
      els.resumeUploadStatus.textContent = `Could not read ${file.name}. Try a text-based file or paste the resume manually.`;
      event.target.value = "";
    };
    reader.readAsText(file);
  }

  function stripRtf(text) {
    return String(text || "")
      .replace(/\\par[d]?/g, "\n")
      .replace(/\\'[0-9a-fA-F]{2}/g, " ")
      .replace(/\\[a-z]+-?\d* ?/g, " ")
      .replace(/[{}]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function getCurrentRole() {
    return interviewCatalog.roles.find((role) => role.id === state.candidate.roleId) || interviewCatalog.roles[0];
  }

  function generateInterviewQuestions() {
    const role = getCurrentRole();
    const mode = state.candidate.mode;
    let questions = role.questions.slice();

    if (mode === "technical") {
      questions = questions.sort((a, b) => Number(/Architecture|ML Systems|System Design|Strategy/.test(a.competency)) - Number(/Architecture|ML Systems|System Design|Strategy/.test(b.competency))).reverse();
    } else if (mode === "behavioral") {
      questions = questions.sort((a, b) => Number(b.competency === "Behavioral") - Number(a.competency === "Behavioral"));
    } else if (mode === "executive") {
      questions = questions.sort((a, b) => Number(/Communication|Strategy/.test(b.competency)) - Number(/Communication|Strategy/.test(a.competency)));
    }

    state.interviewQuestions = questions.map((question, index) => ({
      id: `${role.id}-${index + 1}`,
      roleTitle: role.title,
      ...question
    }));

    state.currentQuestionIndex = Math.min(state.currentQuestionIndex, Math.max(state.interviewQuestions.length - 1, 0));
  }

  function startSession() {
    state.answers = [];
    state.currentQuestionIndex = 0;
    state.media.recordings = [];
    state.live.startedAt = Date.now();
    state.live.liveConfidence = 0;
    els.transcriptInput.value = "";
    els.answerInput.value = "";
    ensureInterviewTimer();
    generateInterviewQuestions();
    persistState();
    render();
  }

  function loadSampleCandidate() {
    const sample = interviewCatalog.sampleCandidates[Math.floor(Math.random() * interviewCatalog.sampleCandidates.length)];
    state.candidate = { ...sample };
    state.answers = [];
    state.currentQuestionIndex = 0;
    state.live.startedAt = Date.now();
    state.live.liveConfidence = 0;
    syncForm();
    ensureInterviewTimer();
    generateInterviewQuestions();
    persistState();
    render();
  }

  async function toggleMedia() {
    if (state.media.stream) {
      stopMedia();
      render();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert("This browser does not support camera and microphone capture.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      state.media.stream = stream;
      els.cameraPreview.srcObject = stream;
      render();
    } catch (error) {
      alert(`Could not access camera/microphone: ${error.message}`);
    }
  }

  function stopMedia() {
    if (state.media.stream) {
      state.media.stream.getTracks().forEach((track) => track.stop());
    }
    state.media.stream = null;
    els.cameraPreview.srcObject = null;
    stopSpeech(true);
    stopRecording(true);
  }

  function toggleSpeech() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    if (state.media.speechActive) {
      stopSpeech(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let snippet = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        snippet += event.results[index][0].transcript;
      }
      els.transcriptInput.value = `${els.transcriptInput.value.trim()} ${snippet}`.trim();
      handleLiveSignalChange();
    };

    recognition.onend = () => {
      state.media.speechActive = false;
      state.media.speechRecognition = null;
      render();
    };

    recognition.start();
    state.media.speechRecognition = recognition;
    state.media.speechActive = true;
    render();
  }

  function stopSpeech(force) {
    if (state.media.speechRecognition) {
      state.media.speechRecognition.stop();
    }
    state.media.speechRecognition = null;
    state.media.speechActive = false;
    if (!force) {
      render();
    }
  }

  function toggleRecording() {
    if (!state.media.stream) {
      alert("Enable camera and microphone before recording.");
      return;
    }

    if (typeof MediaRecorder === "undefined") {
      alert("MediaRecorder is not available in this browser.");
      return;
    }

    if (state.media.recording) {
      stopRecording(false);
      return;
    }

    try {
      const recorder = new MediaRecorder(state.media.stream);
      state.media.recordChunks = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          state.media.recordChunks.push(event.data);
        }
      };
      recorder.onstop = () => {
        const blob = new Blob(state.media.recordChunks, { type: recorder.mimeType || "video/webm" });
        state.media.recordings.push({
          createdAt: new Date().toISOString(),
          sizeKb: Math.round(blob.size / 1024)
        });
        persistState();
        render();
      };
      recorder.start();
      state.media.mediaRecorder = recorder;
      state.media.recording = true;
      render();
    } catch (error) {
      alert(`Recording failed to start: ${error.message}`);
    }
  }

  function stopRecording(force) {
    if (state.media.mediaRecorder && state.media.recording) {
      state.media.mediaRecorder.stop();
    }
    state.media.mediaRecorder = null;
    state.media.recording = false;
    if (!force) {
      render();
    }
  }

  function syncTranscriptToAnswer() {
    els.answerInput.value = els.transcriptInput.value.trim();
    persistDraftAnswer();
  }

  function clearDraft() {
    els.answerInput.value = "";
    persistDraftAnswer();
  }

  function persistDraftAnswer() {
    const question = state.interviewQuestions[state.currentQuestionIndex];
    if (!question) {
      return;
    }

    const answerText = els.answerInput.value.trim();
    const existing = state.answers.find((answer) => answer.questionId === question.id);

    if (!answerText) {
      if (existing && !existing.scored) {
        state.answers = state.answers.filter((answer) => answer.questionId !== question.id);
      } else if (existing) {
        existing.answerText = "";
      }
      persistState();
      updateLiveConfidence();
      render();
      return;
    }

    const payload = {
      questionId: question.id,
      competency: question.competency,
      questionText: question.text,
      answerText,
      scored: existing ? existing.scored : false,
      evaluation: existing ? existing.evaluation : null,
      updatedAt: new Date().toISOString()
    };

    if (existing) {
      Object.assign(existing, payload);
    } else {
      state.answers.push(payload);
    }

    persistState();
    updateLiveConfidence();
    render();
  }

  function handleLiveSignalChange() {
    if (!state.live.startedAt) {
      state.live.startedAt = Date.now();
    }
    ensureInterviewTimer();
    updateLiveConfidence();
    render();
  }

  function evaluateCurrentAnswer() {
    const question = state.interviewQuestions[state.currentQuestionIndex];
    if (!question) {
      return;
    }

    const answerText = els.answerInput.value.trim();
    if (!answerText) {
      alert("Enter an answer before scoring.");
      return;
    }

    const role = getCurrentRole();
    const evaluation = scoreAnswer({
      answerText,
      transcriptText: els.transcriptInput.value.trim(),
      resumeText: state.candidate.resumeText,
      questionKeywords: question.keywords,
      roleSignals: role.resumeSignals,
      mediaEnabled: Boolean(state.media.stream),
      recordingCount: state.media.recordings.length
    }, model);

    evaluation.keywordHits = question.keywords.filter((keyword) => answerText.toLowerCase().includes(keyword.toLowerCase()));
    evaluation.resumeHits = role.resumeSignals.filter((signal) => state.candidate.resumeText.toLowerCase().includes(signal.toLowerCase()));
    evaluation.strengths = buildStrengths(evaluation);
    evaluation.risks = buildRisks(evaluation);
    evaluation.benchmark = question.benchmark;
    evaluation.signalsCaptured = [
      state.candidate.resumeText ? "resume text" : "no resume",
      els.transcriptInput.value.trim() ? "transcript" : "no transcript",
      state.media.stream ? "camera + microphone" : "manual only",
      state.media.recordings.length ? `${state.media.recordings.length} recording(s)` : "no recordings"
    ];

    const payload = {
      questionId: question.id,
      competency: question.competency,
      questionText: question.text,
      answerText,
      scored: true,
      evaluation,
      updatedAt: new Date().toISOString()
    };

    const existingIndex = state.answers.findIndex((answer) => answer.questionId === question.id);
    if (existingIndex >= 0) {
      state.answers[existingIndex] = payload;
    } else {
      state.answers.push(payload);
    }

    persistRankingSnapshot();
    persistState();
    render();
  }

  function buildStrengths(evaluation) {
    const strengths = [];
    if (evaluation.rubric.relevanceScore >= 65) {
      strengths.push("Covered a strong portion of the concepts expected for this competency.");
    }
    if (evaluation.rubric.structureScore >= 60) {
      strengths.push("Used a structured answer style with evidence, impact, or decision framing.");
    }
    if (evaluation.rubric.resumeAlignmentScore >= 50) {
      strengths.push("Resume background aligns well with the target role requirements.");
    }
    if (evaluation.rubric.multimodalScore >= 55) {
      strengths.push("Session captured enough transcript or media evidence to support review.");
    }
    return strengths.length ? strengths : ["Answer shows baseline potential but needs deeper evidence for a stronger decision."];
  }

  function buildRisks(evaluation) {
    const risks = [];
    if (evaluation.rubric.relevanceScore < 55) {
      risks.push("Several expected concepts for the question were not addressed directly.");
    }
    if (evaluation.rubric.depthScore < 52) {
      risks.push("Answer depth is limited; probe for more detail, scale, and ownership.");
    }
    if (evaluation.rubric.communicationScore < 55) {
      risks.push("Communication clarity is uneven; the answer may need tighter framing.");
    }
    if (evaluation.rubric.multimodalScore < 45) {
      risks.push("Limited multi-modal evidence was captured for reviewer confidence.");
    }
    return risks.length ? risks : ["No major concerns surfaced in this answer based on the current rubric."];
  }

  function moveQuestion(direction) {
    persistDraftAnswer();
    state.currentQuestionIndex = Math.max(0, Math.min(state.interviewQuestions.length - 1, state.currentQuestionIndex + direction));
    render();
  }

  function analyzeResume() {
    const role = getCurrentRole();
    const resume = state.candidate.resumeText.toLowerCase();
    const signalHits = role.resumeSignals.filter((signal) => resume.includes(signal.toLowerCase()));
    const experienceHits = (resume.match(/\b\d+\+?\s*(year|years)\b/g) || []).length;
    const leadershipHits = (resume.match(/\b(led|managed|mentored|owned|launched|directed)\b/g) || []).length;
    const deliveryHits = (resume.match(/\b\d+[%x+]\b/g) || []).length + (resume.match(/\b(improved|reduced|increased|grew|scaled)\b/g) || []).length;
    return {
      signalHits,
      experienceHits,
      leadershipHits,
      deliveryHits,
      matchScore: Math.round((signalHits.length / Math.max(role.resumeSignals.length, 1)) * 100)
    };
  }

  function aggregateScores() {
    const scored = state.answers.filter((answer) => answer.scored && answer.evaluation);
    if (!scored.length) {
      return null;
    }

    const base = {
      overallScore: 0,
      relevanceScore: 0,
      depthScore: 0,
      structureScore: 0,
      communicationScore: 0,
      resumeAlignmentScore: 0,
      multimodalScore: 0
    };

    scored.forEach((answer) => {
      base.overallScore += answer.evaluation.overallScore;
      Object.keys(answer.evaluation.rubric).forEach((key) => {
        base[key] += answer.evaluation.rubric[key];
      });
    });

    Object.keys(base).forEach((key) => {
      base[key] = Math.round(base[key] / scored.length);
    });

    return base;
  }

  function updateLiveConfidence() {
    const question = state.interviewQuestions[state.currentQuestionIndex];
    if (!question) {
      state.live.liveConfidence = 0;
      return;
    }

    const draftText = els.answerInput.value.trim() || els.transcriptInput.value.trim();
    if (!draftText) {
      state.live.liveConfidence = 0;
      return;
    }

    const role = getCurrentRole();
    const draftScore = scoreAnswer({
      answerText: draftText,
      transcriptText: els.transcriptInput.value.trim(),
      resumeText: state.candidate.resumeText,
      questionKeywords: question.keywords,
      roleSignals: role.resumeSignals,
      mediaEnabled: Boolean(state.media.stream),
      recordingCount: state.media.recordings.length
    }, model);

    state.live.liveConfidence = draftScore.overallScore;
  }

  function ensureInterviewTimer() {
    if (interviewTimerId) {
      return;
    }
    interviewTimerId = window.setInterval(() => {
      if (state.live.startedAt) {
        renderLiveInterview();
      }
    }, 1000);
  }

  function formatElapsedTime() {
    if (!state.live.startedAt) {
      return "00:00";
    }
    const elapsedMs = Math.max(Date.now() - state.live.startedAt, 0);
    const totalSeconds = Math.floor(elapsedMs / 1000);
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
  }

  function getRankingEntries() {
    const raw = localStorage.getItem(RANKING_STORAGE_KEY);
    if (!raw) {
      return [];
    }

    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.warn("Could not restore ranking state", error);
      return [];
    }
  }

  function persistRankingSnapshot() {
    const aggregate = aggregateScores();
    if (!aggregate) {
      return;
    }

    const resume = analyzeResume();
    const role = getCurrentRole();
    const rankingEntries = getRankingEntries();
    const candidateKey = `${(state.candidate.email || state.candidate.name || "candidate").toLowerCase()}::${role.id}`;
    const snapshot = {
      id: candidateKey,
      name: state.candidate.name || "Unnamed Candidate",
      email: state.candidate.email || "",
      roleTitle: role.title,
      overallScore: aggregate.overallScore,
      recommendation: aggregate.overallScore >= 82 ? "Strong Hire" : aggregate.overallScore >= 66 ? "Borderline / Next Round" : "Hold",
      atsFit: resume.matchScore,
      liveConfidence: state.live.liveConfidence,
      updatedAt: new Date().toISOString()
    };

    const nextEntries = rankingEntries.filter((entry) => entry.id !== candidateKey);
    nextEntries.push(snapshot);
    localStorage.setItem(RANKING_STORAGE_KEY, JSON.stringify(nextEntries));
  }

  function render() {
    renderSystemStatus();
    renderRolePanel();
    renderResumePanel();
    renderQuestionPanel();
    renderMetrics();
    renderLiveInterview();
    renderCaptureNotes();
    renderRanking();
    renderModelInsights();
    renderHistory();
    persistState();
  }

  function renderSystemStatus() {
    els.modelStatusBadge.textContent = "Ready";
    els.trainingRowsMetric.textContent = String(model.rows);
    els.roleCountMetric.textContent = String(interviewCatalog.roles.length);
    els.modelAccuracyMetric.textContent = `${model.accuracy}%`;
    const signalCoverage = [
      state.candidate.resumeText ? 1 : 0,
      els.transcriptInput.value.trim() ? 1 : 0,
      state.media.stream ? 1 : 0,
      state.media.recordings.length ? 1 : 0
    ].reduce((sum, item) => sum + item, 0);
    els.signalCoverageMetric.textContent = String(signalCoverage);
    els.datasetSummary.innerHTML = `
      <article class="stack-item">
        <h4>${interviewCatalog.roles.length} role tracks</h4>
        <p>${interviewCatalog.roles.map((role) => role.title).join(", ")}</p>
      </article>
      <article class="stack-item">
        <h4>${interviewCatalog.sampleCandidates.length} demo candidates</h4>
        <p>Use them for walkthroughs without preparing your own data first.</p>
      </article>
      <article class="stack-item">
        <h4>${syntheticTrainingSet.length} synthetic evaluations</h4>
        <p>Generated locally to train the explainable scoring model used inside this app.</p>
      </article>
    `;
  }

  function renderRolePanel() {
    const role = getCurrentRole();
    els.roleTitle.textContent = `${role.title} dataset`;
    els.modeBadge.textContent = state.candidate.mode.replace(/^\w/, (char) => char.toUpperCase());
    els.roleOverview.innerHTML = `
      <article class="stack-item">
        <h4>${role.level} role brief</h4>
        <p>${escapeHtml(role.overview)}</p>
      </article>
      <article class="stack-item">
        <h4>Interview signals</h4>
        <p>${escapeHtml(role.interviewSignals.join(", "))}</p>
      </article>
    `;
    els.focusTags.innerHTML = role.focus.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("");
  }

  function renderResumePanel() {
    const resume = analyzeResume();
    const role = getCurrentRole();
    const missingSignals = role.resumeSignals.filter((signal) => !resume.signalHits.includes(signal)).slice(0, 4);
    els.experienceMetric.textContent = String(resume.experienceHits);
    els.resumeMatchMetric.textContent = `${resume.matchScore}%`;
    els.resumeScoreMetric.textContent = `${resume.matchScore}%`;
    els.leadershipMetric.textContent = String(resume.leadershipHits);
    els.deliveryMetric.textContent = String(resume.deliveryHits);
    els.resumeInsights.innerHTML = state.candidate.resumeText
      ? `
        <article class="stack-item">
          <h4>Matched skills</h4>
          <p>${resume.signalHits.length ? escapeHtml(resume.signalHits.join(", ")) : "No strong role signals found yet."}</p>
        </article>
        <article class="stack-item">
          <h4>Recruiter summary</h4>
          <p>${resume.matchScore >= 60 ? "Resume shows strong alignment with the selected role." : resume.matchScore >= 35 ? "Resume alignment is partial; use interview questions to validate depth." : "Resume alignment is currently weak for this track."}</p>
        </article>
        <article class="stack-item">
          <h4>ATS keyword gaps</h4>
          <p>${missingSignals.length ? escapeHtml(missingSignals.join(", ")) : "No major ATS keyword gaps for this role."}</p>
        </article>
      `
      : `<p class="empty-state">Paste resume text to generate candidate insights.</p>`;
  }

  function renderQuestionPanel() {
    const question = state.interviewQuestions[state.currentQuestionIndex];
    const savedAnswer = question ? state.answers.find((answer) => answer.questionId === question.id) : null;

    if (!question) {
      els.questionHeading.textContent = "Generate a session to begin";
      els.questionText.textContent = "Create a session to load the curated interview flow.";
      els.questionBenchmark.textContent = "Role benchmarks will appear here.";
      return;
    }

    els.questionHeading.textContent = `${state.currentQuestionIndex + 1}. ${question.roleTitle} interview`;
    els.questionCompetency.textContent = question.competency;
    els.questionDifficulty.textContent = question.difficulty;
    els.questionTiming.textContent = `${question.expectedMinutes} min`;
    els.questionText.textContent = question.text;
    els.questionBenchmark.textContent = question.benchmark;
    els.answerInput.value = savedAnswer ? savedAnswer.answerText || "" : "";
  }

  function renderMetrics() {
    const aggregate = aggregateScores();
    const scoredAnswers = state.answers.filter((answer) => answer.scored && answer.evaluation);
    const recommendation = aggregate ? (aggregate.overallScore >= 82 ? "Strong Hire" : aggregate.overallScore >= 66 ? "Borderline / Next Round" : "Hold") : null;

    els.sessionStateBadge.textContent = scoredAnswers.length ? "Active" : "Idle";
    els.averageScoreMetric.textContent = aggregate ? String(aggregate.overallScore) : "0";
    els.answeredMetric.textContent = String(state.answers.filter((answer) => answer.answerText).length);
    els.questionCountMetric.textContent = String(state.interviewQuestions.length);
    els.recordingMetric.textContent = String(state.media.recordings.length);

    els.recommendationCard.className = `decision-card ${recommendation === "Strong Hire" ? "strong" : recommendation === "Borderline / Next Round" ? "borderline" : recommendation === "Hold" ? "hold" : "neutral"}`;
    els.recommendationCard.innerHTML = aggregate
      ? `
        <span>Decision</span>
        <strong>${escapeHtml(recommendation)}</strong>
        <p>Average score ${aggregate.overallScore}. Based on competency coverage, communication quality, resume alignment, and multi-modal evidence.</p>
      `
      : `
        <span>Decision</span>
        <strong>Awaiting scored answers</strong>
        <p>Score at least one answer to compute the final hiring posture.</p>
      `;

    els.scoreBars.innerHTML = aggregate
      ? [
        ["Relevance", aggregate.relevanceScore],
        ["Depth", aggregate.depthScore],
        ["Structure", aggregate.structureScore],
        ["Communication", aggregate.communicationScore],
        ["Resume Match", aggregate.resumeAlignmentScore],
        ["Multi-modal", aggregate.multimodalScore]
      ].map(([label, value]) => `
        <article class="bar-item">
          <div class="bar-header">
            <span>${escapeHtml(label)}</span>
            <strong>${value}</strong>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width: ${value}%"></div></div>
        </article>
      `).join("")
      : `<p class="empty-state">Rubric scores will appear after evaluation.</p>`;

    els.decisionInsights.innerHTML = scoredAnswers.length
      ? `
        <article class="stack-item">
          <h4>Recurring strengths</h4>
          <p>${escapeHtml(summarizeRecurring("strengths"))}</p>
        </article>
        <article class="stack-item">
          <h4>Key risks</h4>
          <p>${escapeHtml(summarizeRecurring("risks"))}</p>
        </article>
      `
      : "";

    els.cameraStatus.textContent = state.media.stream ? "Camera live" : "Camera off";
    els.micStatus.textContent = state.media.stream ? "Microphone live" : "Microphone off";
    els.mediaToggleBtn.textContent = state.media.stream ? "Disable Camera + Mic" : "Enable Camera + Mic";
    els.speechToggleBtn.textContent = state.media.speechActive ? "Stop speech capture" : "Speech-to-text";
    els.recordToggleBtn.textContent = state.media.recording ? "Stop recording" : "Record clip";
  }

  function renderLiveInterview() {
    const confidence = state.live.liveConfidence;
    const interviewActive = Boolean(state.live.startedAt);
    const confidenceState = confidence >= 80 ? "strong" : confidence >= 60 ? "borderline" : "neutral";

    els.liveInterviewBadge.textContent = interviewActive ? "Live" : "Waiting";
    els.liveElapsedMetric.textContent = formatElapsedTime();
    els.liveConfidenceMetric.textContent = `${confidence}%`;
    els.liveConfidencePanel.className = `decision-card ${confidenceState}`;
    els.liveConfidencePanel.innerHTML = interviewActive
      ? `
        <span>Live interview</span>
        <strong>${confidence >= 80 ? "High confidence signal" : confidence >= 60 ? "Moderate confidence signal" : "Building confidence signal"}</strong>
        <p>Real-time confidence is estimated from the current transcript or answer draft, role relevance, structure, and captured media signals.</p>
      `
      : `
        <span>Live interview</span>
        <strong>Confidence signal not active yet</strong>
        <p>Start the session and begin typing or speaking to see the live confidence trend.</p>
      `;
  }

  function renderCaptureNotes() {
    const notes = [
      state.media.stream ? "Live camera and microphone enabled." : "Session is currently running without live camera/microphone.",
      els.transcriptInput.value.trim() ? "Transcript is available for answer scoring." : "No transcript captured yet.",
      state.media.recordings.length ? `${state.media.recordings.length} recording clip(s) stored locally in session memory.` : "No recording clips captured yet."
    ];
    els.captureNotes.innerHTML = notes.map((note) => `<article class="stack-item"><p>${escapeHtml(note)}</p></article>`).join("");
  }

  function renderModelInsights() {
    const current = state.answers.find((answer) => answer.questionId === state.interviewQuestions[state.currentQuestionIndex]?.id && answer.scored);
    const insightSource = current && current.evaluation && current.evaluation.contributions ? current.evaluation.contributions : [
      { label: "Keyword alignment", value: 0 },
      { label: "Depth and specificity", value: 0 },
      { label: "Structured storytelling", value: 0 },
      { label: "Communication clarity", value: 0 },
      { label: "Resume alignment", value: 0 },
      { label: "Multi-modal coverage", value: 0 }
    ];

    els.modelInsights.innerHTML = `
      <article class="stack-item">
        <h4>Model card</h4>
        <p>Local logistic scoring model trained on ${model.rows} synthetic interview examples with ${model.accuracy}% band accuracy.</p>
      </article>
      ${insightSource.map((item) => `
        <article class="stack-item">
          <h4>${escapeHtml(item.label)}</h4>
          <p>Current contribution: ${item.value}/100.</p>
        </article>
      `).join("")}
    `;
  }

  function renderRanking() {
    const rankingEntries = getRankingEntries()
      .sort((a, b) => {
        if (b.overallScore !== a.overallScore) {
          return b.overallScore - a.overallScore;
        }
        return new Date(b.updatedAt) - new Date(a.updatedAt);
      });

    if (!rankingEntries.length) {
      els.rankingList.innerHTML = `<p class="empty-state">Completed candidate sessions will be ranked automatically here.</p>`;
      return;
    }

    els.rankingList.innerHTML = rankingEntries.map((entry, index) => `
      <article class="history-card">
        <strong>#${index + 1} ${escapeHtml(entry.name)} · ${escapeHtml(entry.roleTitle)}</strong>
        <div class="history-meta">
          <span class="pill">Score: ${entry.overallScore}</span>
          <span class="pill">ATS Fit: ${entry.atsFit}%</span>
          <span class="pill">${escapeHtml(entry.recommendation)}</span>
        </div>
        <p>Latest live confidence: ${entry.liveConfidence}%. Updated ${new Date(entry.updatedAt).toLocaleString()}.</p>
      </article>
    `).join("");
  }

  function renderHistory() {
    if (!state.answers.length) {
      els.historyList.innerHTML = `<p class="empty-state">Drafts and scored answers will appear here as the interview progresses.</p>`;
      return;
    }

    els.historyList.innerHTML = state.answers
      .slice()
      .sort((a, b) => new Date(a.updatedAt) - new Date(b.updatedAt))
      .map((answer) => `
        <article class="history-card">
          <strong>${escapeHtml(answer.competency || "Draft")} · ${escapeHtml(answer.questionText)}</strong>
          <div class="history-meta">
            <span class="pill">${answer.scored ? "Scored" : "Draft"}</span>
            <span class="pill">Score: ${answer.evaluation ? answer.evaluation.overallScore : "-"}</span>
          </div>
          <p>${escapeHtml(answer.evaluation ? answer.evaluation.benchmark : "Draft saved. Score this answer to generate the evaluator rationale.")}</p>
        </article>
      `).join("");
  }

  function summarizeRecurring(key) {
    const counts = new Map();
    state.answers.filter((answer) => answer.scored && answer.evaluation).forEach((answer) => {
      answer.evaluation[key].forEach((item) => {
        counts.set(item, (counts.get(item) || 0) + 1);
      });
    });
    const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map((entry) => entry[0]);
    return ranked.length ? ranked.join(" ") : "Insufficient scored answers yet.";
  }

  function exportReport() {
    const aggregate = aggregateScores();
    if (!aggregate) {
      alert("Score at least one answer before exporting the report.");
      return;
    }

    const role = getCurrentRole();
    const resume = analyzeResume();
    const report = {
      generatedAt: new Date().toISOString(),
      product: "Auralis Interview Studio",
      candidate: state.candidate,
      role: {
        id: role.id,
        title: role.title,
        level: role.level,
        focus: role.focus
      },
      model: {
        trainingRows: model.rows,
        bandAccuracy: model.accuracy
      },
      resumeAnalysis: resume,
      interviewSummary: {
        recommendation: aggregate.overallScore >= 82 ? "Strong Hire" : aggregate.overallScore >= 66 ? "Borderline / Next Round" : "Hold",
        averages: aggregate,
        signalsCaptured: {
          resume: Boolean(state.candidate.resumeText),
          transcript: Boolean(els.transcriptInput.value.trim()),
          liveMedia: Boolean(state.media.stream),
          recordings: state.media.recordings
        }
      },
      answers: state.answers.filter((answer) => answer.scored)
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    const name = (state.candidate.name || "candidate").toLowerCase().replace(/\s+/g, "-");
    anchor.href = url;
    anchor.download = `${name}-auralis-report.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function persistState() {
    const snapshot = {
      candidate: state.candidate,
      currentQuestionIndex: state.currentQuestionIndex,
      interviewQuestions: state.interviewQuestions,
      answers: state.answers,
      live: state.live,
      transcript: els.transcriptInput ? els.transcriptInput.value : "",
      media: {
        recordings: state.media.recordings
      }
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  }

  function restoreState() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return;
    }

    try {
      const snapshot = JSON.parse(saved);
      state.candidate = snapshot.candidate || state.candidate;
      state.currentQuestionIndex = snapshot.currentQuestionIndex || 0;
      state.interviewQuestions = snapshot.interviewQuestions || [];
      state.answers = snapshot.answers || [];
      state.live = snapshot.live || state.live;
      state.media.recordings = snapshot.media && snapshot.media.recordings ? snapshot.media.recordings : [];
      if (snapshot.transcript) {
        els.transcriptInput.value = snapshot.transcript;
      }
      if (state.live.startedAt) {
        ensureInterviewTimer();
      }
    } catch (error) {
      console.warn("Could not restore state", error);
    }
  }

  init();
})();
