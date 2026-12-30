"use client";

import ReactMarkdown from "react-markdown";
import type { AnalysisResult } from "@/lib/api";

type Props = {
  result: AnalysisResult;
};

export function ReportView({ result }: Props) {
  const sections =
    result.sections.length > 0
      ? result.sections
      : [{ id: "summary", title: "Impact summary", content: result.report }];

  return (
    <section className="space-y-6 border-t border-white/10 pt-10">
      <div>
        <h2 className="text-2xl font-semibold text-white">Simulation results</h2>
        <p className="mt-1 text-sm text-muted">
          Long-term impact breakdown from specialist agents (operations, customer,
          finance, market, product) plus a coordinated summary.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {sections.map((section, index) => (
          <article
            key={section.id}
            className={`rounded-2xl border border-white/10 bg-panel/80 p-5 ${
              index === sections.length - 1 ? "lg:col-span-2" : ""
            }`}
          >
            <h3 className="text-sm font-semibold uppercase tracking-wide text-accent mb-3">
              {section.title}
            </h3>
            <div className="prose-report text-sm max-h-[28rem] overflow-y-auto pr-1">
              <ReactMarkdown>{section.content}</ReactMarkdown>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
