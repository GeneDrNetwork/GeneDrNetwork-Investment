import { env } from "cloudflare:workers";
import { getDashboardData } from "../../lib/server/dashboardService";

export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const data = await getDashboardData();
    let automation = { latestStatus: null as string | null, lastSuccessfulAt: null as string | null, latestError: null as string | null, warningCount: 0 };
    try {
      const latest = await env.DB?.prepare("SELECT status,completed_at,error_message,warning_count FROM update_runs ORDER BY started_at DESC LIMIT 1").first<{status:string;completed_at:number|null;error_message:string|null;warning_count:number}>();
      const successful = await env.DB?.prepare("SELECT completed_at FROM update_runs WHERE status='completed' ORDER BY completed_at DESC LIMIT 1").first<{completed_at:number}>();
      automation = { latestStatus: latest?.status ?? null, lastSuccessfulAt: successful?.completed_at ? new Date(successful.completed_at).toISOString() : null, latestError: latest?.error_message ?? null, warningCount: latest?.warning_count ?? 0 };
    } catch { /* Automation tables may not exist before the first run. */ }
    return Response.json({ ...data, automation }, { headers: { "cache-control": "public, max-age=30, stale-while-revalidate=300" } });
  } catch (error) {
    console.error("Dashboard aggregation failed", error);
    return Response.json({ error: "Live data is temporarily unavailable", market: [], aiCompanies: [], macro: [], biotechCatalysts: [], news: [], breadth: { advancing: null, declining: null, ratio: null }, providers: [], refreshedAt: new Date().toISOString() }, { status: 200 });
  }
}
