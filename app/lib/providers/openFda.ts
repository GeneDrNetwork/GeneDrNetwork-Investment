import type { Catalyst, ProviderStatus } from "../domain";
import { resilientJson } from "../server/resilientFetch";
import type { FDAProvider } from "./types";

type FdaResponse = { results?: Array<{ application_number?: string; sponsor_name?: string; products?: Array<{ brand_name?: string; active_ingredients?: Array<{ name?: string }> }>; submissions?: Array<{ submission_status_date?: string; submission_type?: string; review_priority?: string }> }> };

export class OpenFdaProvider implements FDAProvider {
  name = "openFDA";
  private lastState: ProviderStatus = { provider: this.name, state: "degraded", message: "Not checked", updatedAt: new Date().toISOString() };
  status() { return this.lastState; }
  async getEvents(): Promise<Catalyst[]> {
    const key = process.env.OPENFDA_API_KEY ? `&api_key=${encodeURIComponent(process.env.OPENFDA_API_KEY)}` : "";
    try {
      const body = await resilientJson<FdaResponse>(`https://api.fda.gov/drug/drugsfda.json?limit=30&sort=submissions.submission_status_date:desc${key}`, { cacheKey: "openfda:submissions", ttlMs: 3_600_000 });
      const events = (body.results ?? []).flatMap((item): Catalyst[] => {
        const submission = item.submissions?.at(-1);
        if (!submission) return [];
        const product = item.products?.[0];
        return [{ id: `${item.application_number}-${submission.submission_status_date}`, symbol: item.sponsor_name ?? "Pharma", type: submission.submission_type ?? "FDA submission", title: `${product?.brand_name ?? product?.active_ingredients?.[0]?.name ?? "Drug"} · ${submission.review_priority ?? "regulatory update"}`, date: submission.submission_status_date ?? null, status: "Published", source: "openFDA", url: "https://open.fda.gov/apis/drug/drugsfda/" }];
      });
      this.lastState = { provider: this.name, state: "live", message: `${events.length} recent regulatory records`, updatedAt: new Date().toISOString() };
      return events;
    } catch {
      this.lastState = { provider: this.name, state: "error", message: "Regulatory feed unavailable", updatedAt: new Date().toISOString() };
      return [];
    }
  }
}
