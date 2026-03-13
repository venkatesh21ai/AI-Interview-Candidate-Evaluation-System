(function () {
  function normalizeText(text) {
    return (text || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  }

  function tokenSet(text) {
    return new Set(normalizeText(text).split(" ").filter(Boolean));
  }

  function similarityScore(a, b) {
    const aSet = tokenSet(a);
    const bSet = tokenSet(b);
    const union = new Set([...aSet, ...bSet]).size || 1;
    const intersection = [...aSet].filter((token) => bSet.has(token)).length;
    return intersection / union;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function sigmoid(value) {
    return 1 / (1 + Math.exp(-value));
  }

  function extractFeatures(input) {
    const normalizedAnswer = normalizeText(input.answerText);
    const normalizedResume = normalizeText(input.resumeText);
    const words = normalizedAnswer.split(" ").filter(Boolean);
    const uniqueWordCount = new Set(words).size;
    const keywordHits = input.questionKeywords.filter((keyword) => normalizedAnswer.includes(normalizeText(keyword))).length;
    const resumeHits = input.roleSignals.filter((signal) => normalizedResume.includes(normalizeText(signal))).length;
    const starTerms = ["situation", "task", "action", "result", "impact", "outcome", "metric", "tradeoff"];
    const starHits = starTerms.filter((term) => normalizedAnswer.includes(term)).length;
    const fillerCount = (normalizedAnswer.match(/\b(um|uh|like|basically|actually)\b/g) || []).length;
    const numberCount = (input.answerText.match(/\d+[%x+]*/g) || []).length;
    const transcriptSimilarity = similarityScore(input.answerText, input.transcriptText);

    return {
      keywordRatio: keywordHits / Math.max(input.questionKeywords.length, 1),
      lengthScore: clamp(words.length / 180, 0, 1),
      uniqueness: clamp(uniqueWordCount / 90, 0, 1),
      structureScore: clamp(starHits / 5, 0, 1),
      metricsScore: clamp(numberCount / 3, 0, 1),
      resumeRatio: resumeHits / Math.max(input.roleSignals.length, 1),
      transcriptSimilarity,
      mediaScore: clamp((input.mediaEnabled ? 0.65 : 0.15) + Math.min(input.recordingCount, 2) * 0.14, 0, 1),
      clarityScore: clamp(1 - fillerCount / 8, 0, 1)
    };
  }

  function toVector(features) {
    return [
      1,
      features.keywordRatio,
      features.lengthScore,
      features.uniqueness,
      features.structureScore,
      features.metricsScore,
      features.resumeRatio,
      features.transcriptSimilarity,
      features.mediaScore,
      features.clarityScore
    ];
  }

  function trainScoringModel(rows) {
    const weights = new Array(10).fill(0);
    const learningRate = 0.45;
    const epochs = 650;

    const prepared = rows.map((row) => ({
      vector: toVector(extractFeatures(row)),
      target: clamp(row.label / 100, 0, 1)
    }));

    for (let epoch = 0; epoch < epochs; epoch += 1) {
      prepared.forEach(({ vector, target }) => {
        const logit = vector.reduce((sum, value, index) => sum + value * weights[index], 0);
        const prediction = sigmoid(logit);
        const error = prediction - target;
        vector.forEach((value, index) => {
          weights[index] -= learningRate * error * value * 0.08;
        });
      });
    }

    const accuracy = Math.round(
      prepared.reduce((sum, row) => {
        const prediction = sigmoid(row.vector.reduce((acc, value, index) => acc + value * weights[index], 0));
        const predictedLabel = prediction >= 0.72 ? "high" : prediction >= 0.56 ? "medium" : "low";
        const actualLabel = row.target >= 0.78 ? "high" : row.target >= 0.56 ? "medium" : "low";
        return sum + Number(predictedLabel === actualLabel);
      }, 0) / prepared.length * 100
    );

    return { weights, accuracy, rows: rows.length };
  }

  function scoreAnswer(input, model) {
    const features = extractFeatures(input);
    const vector = toVector(features);
    const probability = sigmoid(vector.reduce((sum, value, index) => sum + value * model.weights[index], 0));
    const overallScore = Math.round(probability * 100);

    const rubric = {
      relevanceScore: Math.round(features.keywordRatio * 100),
      depthScore: Math.round(((features.lengthScore + features.uniqueness) / 2) * 100),
      structureScore: Math.round(((features.structureScore + features.metricsScore) / 2) * 100),
      communicationScore: Math.round(((features.clarityScore + features.transcriptSimilarity + features.uniqueness) / 3) * 100),
      resumeAlignmentScore: Math.round(features.resumeRatio * 100),
      multimodalScore: Math.round(((features.mediaScore + features.transcriptSimilarity) / 2) * 100)
    };

    const contributions = [
      ["Keyword alignment", features.keywordRatio],
      ["Depth and specificity", (features.lengthScore + features.uniqueness) / 2],
      ["Structured storytelling", (features.structureScore + features.metricsScore) / 2],
      ["Communication clarity", (features.clarityScore + features.transcriptSimilarity) / 2],
      ["Resume alignment", features.resumeRatio],
      ["Multi-modal coverage", features.mediaScore]
    ].map(([label, value]) => ({ label, value: Math.round(value * 100) }));

    return {
      overallScore,
      recommendation: overallScore >= 82 ? "Strong Hire" : overallScore >= 66 ? "Borderline / Next Round" : "Hold",
      rubric,
      contributions,
      features
    };
  }

  window.AuralisModel = {
    trainScoringModel,
    scoreAnswer
  };
})();
