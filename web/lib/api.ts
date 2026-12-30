export type AnalysisSection = {
  id: string;
  title: string;
  content: string;
};

export type AnalysisResult = {
  report: string;
  sections: AnalysisSection[];
  success: boolean;
};

const API_BASE =
  process.env.NEXT_PUBLIC_ANALYSIS_API_URL?.replace(/\/$/, "") ??
  "http://localhost:8080";

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function runRetailAnalysis(
  description: string,
  onProgress?: (status: string) => void,
): Promise<AnalysisResult> {
  const startResponse = await fetch(`${API_BASE}/api/jobs`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ description }),
  });

  const startPayload = await startResponse.json().catch(() => ({}));
  if (!startResponse.ok) {
    const detail =
      typeof startPayload.detail === "string"
        ? startPayload.detail
        : "Could not start analysis. Check that the API is running.";
    throw new Error(detail);
  }

  const jobId = startPayload.job_id as string;
  onProgress?.("queued");

  for (let attempt = 0; attempt < 240; attempt += 1) {
    await sleep(5000);
    const statusResponse = await fetch(`${API_BASE}/api/jobs/${jobId}`);
    const statusPayload = await statusResponse.json().catch(() => ({}));

    if (!statusResponse.ok) {
      throw new Error("Lost connection while checking analysis status.");
    }

    const status = statusPayload.status as string;
    onProgress?.(status);

    if (status === "completed") {
      return {
        report: statusPayload.report as string,
        sections: statusPayload.sections as AnalysisSection[],
        success: true,
      };
    }

    if (status === "failed") {
      throw new Error(
        (statusPayload.error as string) || "Analysis failed on the server.",
      );
    }
  }

  throw new Error(
    "Analysis is taking longer than expected. Try again in a few minutes.",
  );
}

export function getApiBaseUrl(): string {
  return API_BASE;
}
