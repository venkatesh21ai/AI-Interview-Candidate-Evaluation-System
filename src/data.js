(function () {
  const interviewCatalog = {
    roles: [
      {
        id: "frontend_engineer",
        title: "Frontend Engineer",
        level: "Mid-Senior",
        overview: "Owns interactive product surfaces, frontend architecture, performance, and collaboration with product and design.",
        focus: ["React", "TypeScript", "Design Systems", "Accessibility", "Real-time UX", "Testing"],
        resumeSignals: ["react", "typescript", "design system", "accessibility", "performance", "jest", "cypress", "websocket"],
        interviewSignals: ["system thinking", "debugging", "stakeholder communication", "delivery quality"],
        questions: [
          {
            competency: "Architecture",
            difficulty: "Advanced",
            expectedMinutes: 5,
            text: "Design a frontend architecture for a real-time analytics product serving thousands of concurrent enterprise users.",
            keywords: ["state management", "streaming", "websocket", "component isolation", "performance", "observability"],
            benchmark: "Strong answers frame data flow, streaming updates, rendering efficiency, failure states, test strategy, and monitoring."
          },
          {
            competency: "Problem Solving",
            difficulty: "Medium",
            expectedMinutes: 4,
            text: "Describe a complex production UI bug you diagnosed and the safeguards you added after fixing it.",
            keywords: ["debugging", "root cause", "telemetry", "regression", "postmortem"],
            benchmark: "Look for structured diagnosis, measurable impact, prevention, and communication with the broader team."
          },
          {
            competency: "Communication",
            difficulty: "Medium",
            expectedMinutes: 4,
            text: "How do you explain difficult frontend tradeoffs to product managers and designers when deadlines are tight?",
            keywords: ["tradeoff", "risk", "stakeholders", "alignment", "scope"],
            benchmark: "Strong answers connect user impact, engineering cost, and transparent decision framing."
          },
          {
            competency: "Behavioral",
            difficulty: "Medium",
            expectedMinutes: 4,
            text: "Tell me about a time you pushed back on an engineering decision and how you handled the disagreement.",
            keywords: ["conflict", "data", "collaboration", "resolution", "respect"],
            benchmark: "Strong answers show maturity, evidence-based reasoning, and maintaining trust."
          }
        ]
      },
      {
        id: "data_scientist",
        title: "Data Scientist",
        level: "Senior",
        overview: "Builds predictive models, experimentation systems, and decision frameworks for product and business teams.",
        focus: ["Machine Learning", "Statistics", "Experimentation", "SQL", "Feature Engineering", "Stakeholder Communication"],
        resumeSignals: ["python", "sql", "pandas", "feature engineering", "ab testing", "model monitoring", "retention", "classification"],
        interviewSignals: ["problem framing", "causal thinking", "decision quality", "communication"],
        questions: [
          {
            competency: "ML Systems",
            difficulty: "Advanced",
            expectedMinutes: 5,
            text: "Walk me through how you would build and productionize a churn prediction model for a subscription platform.",
            keywords: ["labeling", "feature engineering", "baseline", "validation", "monitoring", "drift"],
            benchmark: "Strong answers cover framing, data quality, baselines, validation, deployment, and drift handling."
          },
          {
            competency: "Experimentation",
            difficulty: "Advanced",
            expectedMinutes: 5,
            text: "How would you design an experiment to evaluate whether a new recommendation system improves retention?",
            keywords: ["hypothesis", "metric", "power", "bias", "guardrail", "segmentation"],
            benchmark: "Look for a complete experiment design with primary metrics, guardrails, power, and bias controls."
          },
          {
            competency: "Behavioral",
            difficulty: "Medium",
            expectedMinutes: 4,
            text: "Describe a case where your model looked strong offline but underperformed in production.",
            keywords: ["distribution shift", "drift", "feedback loop", "monitoring", "iteration"],
            benchmark: "Strong candidates explain the live environment mismatch and the remediation process."
          },
          {
            competency: "Communication",
            difficulty: "Medium",
            expectedMinutes: 4,
            text: "How do you communicate uncertainty to executives who want a yes-or-no answer immediately?",
            keywords: ["uncertainty", "confidence", "tradeoff", "decision", "clarity"],
            benchmark: "Look for clear, decision-oriented communication without overselling certainty."
          }
        ]
      },
      {
        id: "product_manager",
        title: "Product Manager",
        level: "Senior",
        overview: "Leads strategy, prioritization, launch execution, and cross-functional alignment around measurable outcomes.",
        focus: ["Product Strategy", "Roadmapping", "Metrics", "Execution", "User Research", "Stakeholder Alignment"],
        resumeSignals: ["roadmap", "launch", "metrics", "growth", "experimentation", "stakeholder", "cross functional", "retention"],
        interviewSignals: ["clarity", "decision quality", "prioritization", "leadership"],
        questions: [
          {
            competency: "Strategy",
            difficulty: "Advanced",
            expectedMinutes: 5,
            text: "You inherit a stagnant B2B product. How would you choose the strategic bets for the next two quarters?",
            keywords: ["customer research", "segmentation", "metrics", "prioritization", "roadmap"],
            benchmark: "Strong answers connect customer insight, product economics, sequencing, and measurable outcomes."
          },
          {
            competency: "Execution",
            difficulty: "Medium",
            expectedMinutes: 4,
            text: "Describe a launch that started slipping. How did you recover execution and stakeholder confidence?",
            keywords: ["risk", "coordination", "tradeoff", "communication", "reprioritization"],
            benchmark: "Look for structured recovery, clear ownership, and rational scope control."
          },
          {
            competency: "Behavioral",
            difficulty: "Medium",
            expectedMinutes: 4,
            text: "How do you handle conflict between engineering capacity and stakeholder requests for more scope?",
            keywords: ["scope", "negotiation", "outcomes", "alignment", "data"],
            benchmark: "Strong answers show principled prioritization and balanced stakeholder management."
          },
          {
            competency: "Analytics",
            difficulty: "Medium",
            expectedMinutes: 4,
            text: "Which metrics would you use to validate whether a new onboarding flow is materially better?",
            keywords: ["activation", "conversion", "retention", "time to value", "guardrail"],
            benchmark: "Strong answers include a metric tree, time horizons, and guardrails against local optimization."
          }
        ]
      },
      {
        id: "ai_ml_engineer",
        title: "AI / ML Engineer",
        level: "Senior",
        overview: "Owns applied ML systems, LLM integration, evaluation, serving, and operational reliability of AI products.",
        focus: ["LLM Systems", "MLOps", "Evaluation", "Retrieval", "Optimization", "Monitoring"],
        resumeSignals: ["python", "transformer", "llm", "mlops", "rag", "vector", "monitoring", "evaluation"],
        interviewSignals: ["systems thinking", "operational rigor", "evaluation quality", "tradeoff reasoning"],
        questions: [
          {
            competency: "System Design",
            difficulty: "Advanced",
            expectedMinutes: 5,
            text: "Design an enterprise-grade AI assistant that uses retrieval, prompt orchestration, and feedback loops safely.",
            keywords: ["retrieval", "evaluation", "latency", "guardrails", "observability", "feedback"],
            benchmark: "Strong answers cover architecture, quality evaluation, safety controls, monitoring, and iteration loops."
          },
          {
            competency: "ML Operations",
            difficulty: "Advanced",
            expectedMinutes: 5,
            text: "How would you monitor and improve a production model whose user satisfaction is declining over time?",
            keywords: ["drift", "feedback", "offline eval", "online metric", "segmentation", "rollback"],
            benchmark: "Look for diagnostic discipline, quality metrics, rollback paths, and sustainable improvement."
          },
          {
            competency: "Behavioral",
            difficulty: "Medium",
            expectedMinutes: 4,
            text: "Tell me about a time your AI system failed unexpectedly in front of users. What did you do next?",
            keywords: ["incident", "communication", "root cause", "mitigation", "learning"],
            benchmark: "Strong answers demonstrate incident handling, transparency, and technical follow-through."
          },
          {
            competency: "Communication",
            difficulty: "Medium",
            expectedMinutes: 4,
            text: "How do you explain the limits of AI systems to executives without losing momentum on the product?",
            keywords: ["expectation setting", "risk", "confidence", "tradeoff", "clarity"],
            benchmark: "Look for business-aware communication that is honest about constraints."
          }
        ]
      }
    ],
    sampleCandidates: [
      {
        name: "Aarav Mehta",
        email: "aarav.mehta@example.com",
        roleId: "frontend_engineer",
        mode: "balanced",
        resumeText: "Senior frontend engineer with 6 years of experience in React, TypeScript, accessibility, design systems, Jest, Cypress, performance optimization, and real-time dashboard products. Led migration from polling to WebSocket streaming, improved core web vitals by 28%, and mentored 4 engineers."
      },
      {
        name: "Nisha Rao",
        email: "nisha.rao@example.com",
        roleId: "data_scientist",
        mode: "technical",
        resumeText: "Data scientist focused on churn prediction, retention experiments, SQL, Python, pandas, feature engineering, model monitoring, and executive communication. Built an experimentation framework and improved annual retention by 7%."
      },
      {
        name: "Kabir Shah",
        email: "kabir.shah@example.com",
        roleId: "ai_ml_engineer",
        mode: "executive",
        resumeText: "AI engineer building retrieval augmented generation systems, vector search pipelines, evaluation harnesses, latency optimization, and model monitoring. Shipped enterprise copilots across 3 business lines and reduced median response latency by 34%."
      }
    ]
  };

  const qualityBands = [
    {
      id: "high",
      score: 0.88,
      phrases: ["situation task action result", "measured impact", "cross functional alignment", "monitoring plan", "tradeoff reasoning"],
      metrics: ["18%", "24%", "3 teams", "2 quarters"],
      filler: ""
    },
    {
      id: "medium",
      score: 0.68,
      phrases: ["structured approach", "collaboration", "iterated solution", "good communication"],
      metrics: ["10%", "one team"],
      filler: "basically"
    },
    {
      id: "low",
      score: 0.41,
      phrases: ["worked on it", "helped the team", "handled issues"],
      metrics: [],
      filler: "um like"
    }
  ];

  function buildSyntheticTrainingSet() {
    const rows = [];

    interviewCatalog.roles.forEach((role) => {
      role.questions.forEach((question) => {
        qualityBands.forEach((band, bandIndex) => {
          for (let i = 0; i < 9; i += 1) {
            const keywords = question.keywords.slice(0, Math.max(2, question.keywords.length - bandIndex - (i % 2)));
            const resumeHits = role.resumeSignals.slice(0, Math.max(2, role.resumeSignals.length - bandIndex - (i % 3)));
            const answerText = [
              `I approached this ${question.competency.toLowerCase()} problem with a ${band.id} quality plan.`,
              `The core areas were ${keywords.join(", ")}.`,
              `I used ${band.phrases.join(", ")} to explain the outcome.`,
              resumeHits.length ? `My background in ${resumeHits.join(", ")} helped me move faster.` : "",
              band.metrics.length ? `The measurable result was ${band.metrics.join(", ")}.` : "",
              band.filler ? `There were moments where I said ${band.filler}.` : ""
            ].filter(Boolean).join(" ");

            rows.push({
              roleId: role.id,
              questionId: `${role.id}-${question.competency}-${band.id}-${i}`,
              questionKeywords: question.keywords,
              roleSignals: role.resumeSignals,
              answerText,
              transcriptText: bandIndex === 2 ? answerText.split(". ").slice(0, 2).join(". ") : answerText,
              resumeText: `Candidate profile includes ${resumeHits.join(", ")} and ownership across delivery, communication, and execution.`,
              mediaEnabled: bandIndex !== 2,
              recordingCount: bandIndex === 0 ? 2 : bandIndex === 1 ? 1 : 0,
              label: Math.round((band.score + (i % 3) * 0.02) * 100)
            });
          }
        });
      });
    });

    return rows;
  }

  window.AuralisData = {
    interviewCatalog,
    buildSyntheticTrainingSet
  };
})();
