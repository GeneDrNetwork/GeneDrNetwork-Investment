import { getDashboardData } from "../../lib/server/dashboardService";

export const dynamic = "force-dynamic";
export async function GET() {
  const started = Date.now();
  try {
    const data = await getDashboardData();
    return Response.json({ status: data.providers.some(item => item.state === "live") ? "operational" : "degraded", latencyMs: Date.now() - started, providers: data.providers, configured: { fred: Boolean(process.env.FRED_API_KEY), openFda: Boolean(process.env.OPENFDA_API_KEY), googleSheets: Boolean(process.env.GOOGLE_SHEET_URL), marketFundamentals: Boolean(process.env.MARKET_DATA_API_KEY), aiSummaries: Boolean(process.env.OPENAI_API_KEY) }, checkedAt: new Date().toISOString() });
  } catch (error) {
    return Response.json({ status: "error", error: error instanceof Error ? error.message : "Health check failed", checkedAt: new Date().toISOString() }, { status: 503 });
  }
}
