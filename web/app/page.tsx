import { AnalysisForm } from "@/components/AnalysisForm";

export default function Home() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:py-16">
      <header className="mb-12">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent mb-3">
          PSU Cloud Systems capstone
        </p>
        <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-white">
          Retail Impact Simulator
        </h1>
        <p className="mt-4 text-lg text-muted max-w-2xl leading-relaxed">
          Describe a retail project or business idea. Multi-agent analysis pulls
          live macro, market, and product signals, then synthesizes long-term
          impact and recommendations.
        </p>
        <p className="mt-4 text-sm text-muted">
          <a
            href="https://github.com/emmarthur/Retail-Impact-Simulator"
            className="text-accent hover:underline"
            target="_blank"
            rel="noreferrer"
          >
            View source on GitHub
          </a>
        </p>
      </header>

      <AnalysisForm />

      <footer className="mt-16 border-t border-white/10 pt-8 text-xs text-muted">
        Demo uses OpenAI and a Google Cloud Run MCP data server. Do not submit
        confidential business data. API keys stay on the server, not in the
        browser.
      </footer>
    </main>
  );
}
