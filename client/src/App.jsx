import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

const statusStyles = {
  Good: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30",
  Warning: "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30",
  Critical: "bg-red-500/15 text-red-300 ring-1 ring-red-500/30"
};

const chartColors = {
  Good: "#22c55e",
  Warning: "#eab308",
  Critical: "#ef4444"
};

function MetricCard({ card }) {
  return (
    <div className="glass-card p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">{card.label}</p>
          <h3 className="mt-2 text-3xl font-semibold tracking-tight text-white">{card.value}</h3>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[card.status]}`}>
          {card.status}
        </span>
      </div>
    </div>
  );
}

function InsightItem({ insight, index }) {
  return (
    <div className="rounded-2xl border border-slate-700/70 bg-slate-950/50 p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-medium text-slate-300">
          {insight.metric}
        </span>
        <span className="text-xs uppercase tracking-[0.24em] text-slate-500">Insight {index + 1}</span>
      </div>
      <h4 className="mt-3 text-lg font-semibold text-white">{insight.issue}</h4>
      <p className="mt-2 text-sm leading-6 text-slate-300">{insight.explanation}</p>
      <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-100">
        <span className="font-semibold text-emerald-200">Suggested action:</span> {insight.suggestion}
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="glass-card animate-pulse p-8">
      <div className="h-6 w-48 rounded bg-slate-700" />
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="h-28 rounded-2xl bg-slate-800/70" />
        ))}
      </div>
      <div className="mt-8 h-72 rounded-2xl bg-slate-800/70" />
    </div>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div className="glass-card p-8 text-center">
      <p className="text-lg font-semibold text-white">Unable to load metrics</p>
      <p className="mt-2 text-sm text-slate-400">{message}</p>
      <button
        onClick={onRetry}
        className="mt-6 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-slate-200"
      >
        Retry
      </button>
    </div>
  );
}

function MetricChart({ cards }) {
  const data = useMemo(() => {
    return cards.map((card) => ({
      name: card.label,
      value: Number(card.rawValue.toFixed(2)),
      status: card.status
    }));
  }, [cards]);

  return (
    <div className="glass-card p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold text-white">Metric overview</h3>
          <p className="mt-1 text-sm text-slate-400">
            Simple bar view of the current metric snapshot. Each metric keeps its native unit.
          </p>
        </div>
      </div>
      <div className="mt-6 h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.16)" />
            <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 12 }} />
            <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} />
            <Tooltip
              cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
              contentStyle={{
                background: "#0f172a",
                border: "1px solid rgba(148, 163, 184, 0.2)",
                borderRadius: "14px",
                color: "#e2e8f0"
              }}
            />
            <Bar dataKey="value" radius={[10, 10, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={chartColors[entry.status]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMetrics = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/metrics");
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const payload = await response.json();
      setData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  const cards = useMemo(() => {
    if (!data) return [];

    return data.cards.map((card) => ({
      ...card,
      rawValue: data[card.key]
    }));
  }, [data]);

  return (
    <main className="min-h-screen px-4 py-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <section className="glass-card overflow-hidden p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-sm font-medium uppercase tracking-[0.28em] text-emerald-300/80">
                Developer Productivity Insight Dashboard
              </p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
                Turn developer metrics into actionable delivery insights.
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
                A lightweight product dashboard that highlights delivery bottlenecks, release health, and the
                actions most likely to improve team flow.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-700/70 bg-slate-950/60 px-5 py-4">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Developer</p>
              <p className="mt-2 text-2xl font-semibold text-white">{data?.developer ?? "Loading..."}</p>
              <p className="mt-1 text-sm text-slate-400">Metrics fetched from the Express API</p>
            </div>
          </div>
        </section>

        <section className="mt-6">
          {loading ? (
            <LoadingState />
          ) : error ? (
            <ErrorState message={error} onRetry={fetchMetrics} />
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                {cards.map((card) => (
                  <MetricCard key={card.key} card={card} />
                ))}
              </div>

              <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
                <MetricChart cards={cards} />

                <div className="glass-card p-6">
                  <h3 className="text-xl font-semibold text-white">Summary</h3>
                  <div className="mt-4 space-y-4">
                    {cards.map((card) => (
                      <div key={card.key} className="flex items-center justify-between gap-3 rounded-xl bg-slate-950/50 px-4 py-3">
                        <div>
                          <p className="text-sm font-medium text-white">{card.label}</p>
                          <p className="text-xs text-slate-400">Current value: {card.value}</p>
                        </div>
                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[card.status]}`}>
                          {card.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <section className="mt-6">
                <div className="glass-card p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-2xl font-semibold text-white">Insights</h2>
                      <p className="mt-1 text-sm text-slate-400">
                        The rules engine interprets the metrics and suggests practical next steps.
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-medium text-slate-300">
                      {data.insights.length} active insight{data.insights.length === 1 ? "" : "s"}
                    </span>
                  </div>

                  <div className="mt-6 grid gap-4 lg:grid-cols-2">
                    {data.insights.length > 0 ? (
                      data.insights.map((insight, index) => (
                        <InsightItem key={`${insight.metric}-${index}`} insight={insight} index={index} />
                      ))
                    ) : (
                      <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-6 text-emerald-100 lg:col-span-2">
                        No issues detected. The current delivery metrics are within healthy thresholds.
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
