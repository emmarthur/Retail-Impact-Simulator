"use client";

import { useState } from "react";
import { runRetailAnalysis, type AnalysisResult } from "@/lib/api";
import { ReportView } from "@/components/ReportView";

const EXAMPLES = [
  "Opening a sustainable fashion store in downtown Seattle with a 2,500 sq ft showroom and e-commerce. Target: eco-conscious shoppers 25–45. Initial inventory $150k; projected $75k monthly sales year one.",
  "Launching a premium tech accessories shop in Shibuya, Tokyo (1,800 sq ft) with repair services and workshops. Investment $200k; projected $90k monthly sales.",
];

export function AnalysisForm() {
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [progress, setProgress] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setResult(null);

    const trimmed = description.trim();
    if (trimmed.length < 40) {
      setError("Please add a bit more detail (at least 40 characters).");
      return;
    }

    setLoading(true);
    try {
      const data = await runRetailAnalysis(trimmed, setProgress);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-10">
      <form onSubmit={onSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-white mb-2"
          >
            Retail project or business description
          </label>
          <textarea
            id="description"
            rows={8}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={loading}
            placeholder="Describe the concept, location, target customers, channels (store, online), budget, and timeline. The more context you give, the richer the simulation."
            className="w-full rounded-xl border border-white/10 bg-panel px-4 py-3 text-sm text-white placeholder:text-muted/70 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent disabled:opacity-60"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((sample, index) => (
            <button
              key={index}
              type="button"
              disabled={loading}
              onClick={() => setDescription(sample)}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-muted hover:border-accent/40 hover:text-white transition disabled:opacity-50"
            >
              Example {index + 1}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-ink hover:bg-accentDim transition disabled:opacity-60"
          >
            {loading ? "Running simulation…" : "Run impact simulation"}
          </button>
          <p className="text-xs text-muted max-w-md">
            Uses six specialist agents and live data APIs. Typical runtime: 5–15
            minutes. Keep this tab open while agents work.
          </p>
        </div>

        {error && (
          <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </p>
        )}

        {loading && (
          <div className="rounded-xl border border-accent/20 bg-accent/5 px-4 py-4 text-sm text-muted">
            Status: {progress ?? "starting"} — agents are gathering data. Leave this
            tab open until the report finishes.
          </div>
        )}
      </form>

      {result && <ReportView result={result} />}
    </div>
  );
}
