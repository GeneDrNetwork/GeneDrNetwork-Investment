import { getDashboardData } from "../../lib/server/dashboardService";

export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const data = await getDashboardData();
    return Response.json(data, { headers: { "cache-control": "public, max-age=30, stale-while-revalidate=300" } });
  } catch (error) {
    console.error("Dashboard aggregation failed", error);
    return Response.json({ error: "Live data is temporarily unavailable", market: [], aiCompanies: [], macro: [], biotechCatalysts: [], news: [], breadth: { advancing: null, declining: null, ratio: null }, providers: [], refreshedAt: new Date().toISOString() }, { status: 200 });
  }
}
