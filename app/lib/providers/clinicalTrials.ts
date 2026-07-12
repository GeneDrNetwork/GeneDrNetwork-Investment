import { BIOTECH_SEARCHES } from "../config";
import type { Catalyst, ProviderStatus } from "../domain";
import { resilientJson } from "../server/resilientFetch";
import type { ClinicalTrialProvider } from "./types";

type ClinicalResponse = { studies?: Array<{ protocolSection?: { identificationModule?: { nctId?: string; briefTitle?: string; organization?: { fullName?: string } }; statusModule?: { overallStatus?: string; startDateStruct?: { date?: string }; primaryCompletionDateStruct?: { date?: string } }; conditionsModule?: { conditions?: string[] } } }> };

export class ClinicalTrialsGovProvider implements ClinicalTrialProvider {
  name = "ClinicalTrials.gov";
  private lastState: ProviderStatus = { provider: this.name, state: "degraded", message: "Not checked", updatedAt: new Date().toISOString() };
  status() { return this.lastState; }
  async getTrials(): Promise<Catalyst[]> {
    const settled = await Promise.allSettled(BIOTECH_SEARCHES.map(async (query, group) => {
      const url = `https://clinicaltrials.gov/api/v2/studies?query.term=${encodeURIComponent(query)}&pageSize=20&format=json`;
      const body = await resilientJson<ClinicalResponse>(url, { cacheKey: `ctg:${group}`, ttlMs: 3_600_000 });
      return (body.studies ?? []).map((study): Catalyst => {
        const protocol = study.protocolSection;
        const id = protocol?.identificationModule?.nctId ?? crypto.randomUUID();
        return { id, symbol: protocol?.identificationModule?.organization?.fullName ?? "Biotechnology", type: "Clinical trial", title: protocol?.identificationModule?.briefTitle ?? "Clinical study update", date: protocol?.statusModule?.primaryCompletionDateStruct?.date ?? protocol?.statusModule?.startDateStruct?.date ?? null, status: protocol?.statusModule?.overallStatus ?? "Unknown", source: "ClinicalTrials.gov", url: `https://clinicaltrials.gov/study/${id}` };
      });
    }));
    const trials = settled.flatMap(item => item.status === "fulfilled" ? item.value : []).slice(0, 50);
    this.lastState = { provider: this.name, state: trials.length ? "live" : "error", message: `${trials.length} active study records`, updatedAt: new Date().toISOString() };
    return trials;
  }
}
