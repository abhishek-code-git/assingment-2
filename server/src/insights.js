const insightRules = [
  {
    metric: "Lead Time",
    key: "leadTime",
    threshold: 4,
    comparison: "greaterThan",
    issue: "Slow delivery pipeline",
    explanation: "Pull requests are taking too long to move from creation to production.",
    suggestion: "Break PRs into smaller chunks and speed up code reviews."
  },
  {
    metric: "Cycle Time",
    key: "cycleTime",
    threshold: 3,
    comparison: "greaterThan",
    issue: "Development inefficiency",
    explanation: "Work is spending too long in the active development stage.",
    suggestion: "Reduce work-in-progress, simplify review cycles, and remove blocking dependencies."
  },
  {
    metric: "Bug Rate",
    key: "bugRate",
    threshold: 0.15,
    comparison: "greaterThan",
    issue: "High bug leakage",
    explanation: "Too many defects are reaching the user-facing environment.",
    suggestion: "Add stronger automated tests, improve QA coverage, and tighten release checks."
  },
  {
    metric: "Deployment Frequency",
    key: "deployFreq",
    threshold: 5,
    comparison: "lessThan",
    issue: "Low release velocity",
    explanation: "The team is not shipping often enough to keep momentum high.",
    suggestion: "Increase release automation and aim for smaller, more frequent deployments."
  },
  {
    metric: "PR Throughput",
    key: "prThroughput",
    threshold: 10,
    comparison: "lessThan",
    issue: "Low contribution rate",
    explanation: "The volume of pull requests is below a healthy delivery pace.",
    suggestion: "Encourage smaller PRs, improve task slicing, and unblock contributors faster."
  }
];

const statusRules = {
  leadTime: (value) => {
    if (value <= 4) return "Good";
    if (value <= 5) return "Warning";
    return "Critical";
  },
  cycleTime: (value) => {
    if (value <= 3) return "Good";
    if (value <= 4) return "Warning";
    return "Critical";
  },
  bugRate: (value) => {
    if (value <= 0.1) return "Good";
    if (value <= 0.15) return "Warning";
    return "Critical";
  },
  deployFreq: (value) => {
    if (value >= 5) return "Good";
    if (value >= 4) return "Warning";
    return "Critical";
  },
  prThroughput: (value) => {
    if (value >= 10) return "Good";
    if (value >= 8) return "Warning";
    return "Critical";
  }
};

export function getMetricStatus(metricKey, value) {
  const statusResolver = statusRules[metricKey];
  return statusResolver ? statusResolver(value) : "Good";
}

export function buildInsights(metrics) {
  return insightRules
    .filter((rule) => {
      const value = metrics[rule.key];
      if (rule.comparison === "greaterThan") return value > rule.threshold;
      return value < rule.threshold;
    })
    .map((rule) => ({
      metric: rule.metric,
      issue: rule.issue,
      explanation: rule.explanation,
      suggestion: rule.suggestion
    }));
}

export function buildMetricCards(metrics) {
  return [
    {
      label: "Lead Time",
      key: "leadTime",
      value: `${metrics.leadTime.toFixed(1)} days`
    },
    {
      label: "Cycle Time",
      key: "cycleTime",
      value: `${metrics.cycleTime.toFixed(1)} days`
    },
    {
      label: "Bug Rate",
      key: "bugRate",
      value: `${(metrics.bugRate * 100).toFixed(0)}%`
    },
    {
      label: "Deployment Frequency",
      key: "deployFreq",
      value: `${metrics.deployFreq} / week`
    },
    {
      label: "PR Throughput",
      key: "prThroughput",
      value: `${metrics.prThroughput} PRs`
    }
  ].map((card) => ({
    ...card,
    status: getMetricStatus(card.key, metrics[card.key])
  }));
}

