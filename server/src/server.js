import express from "express";
import cors from "cors";
import { buildInsights, buildMetricCards } from "./insights.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/metrics", (_req, res) => {
  const metrics = {
    developer: "Abhishek",
    leadTime: 5,
    cycleTime: 3,
    bugRate: 0.2,
    deployFreq: 4,
    prThroughput: 8
  };

  const insights = buildInsights(metrics);
  const cards = buildMetricCards(metrics);

  res.json({
    ...metrics,
    cards,
    insights
  });
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.use((_req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
});

