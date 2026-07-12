import { env } from "cloudflare:workers";

const ownerKey = "default";
async function ensureTables() {
  if (!env.DB) throw new Error("Watchlist database is not configured");
  await env.DB.batch([
    env.DB.prepare("CREATE TABLE IF NOT EXISTS watchlists (id INTEGER PRIMARY KEY AUTOINCREMENT, owner_key TEXT NOT NULL DEFAULT 'default', name TEXT NOT NULL, created_at INTEGER NOT NULL)"),
    env.DB.prepare("CREATE UNIQUE INDEX IF NOT EXISTS watchlists_owner_name_idx ON watchlists(owner_key, name)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS watchlist_items (id INTEGER PRIMARY KEY AUTOINCREMENT, watchlist_id INTEGER NOT NULL, symbol TEXT NOT NULL, favorite INTEGER NOT NULL DEFAULT 0, notes TEXT, price_alert REAL, fda_alerts INTEGER NOT NULL DEFAULT 0, catalyst TEXT, created_at INTEGER NOT NULL, FOREIGN KEY(watchlist_id) REFERENCES watchlists(id) ON DELETE CASCADE)"),
    env.DB.prepare("CREATE UNIQUE INDEX IF NOT EXISTS watchlist_symbol_idx ON watchlist_items(watchlist_id, symbol)"),
  ]);
}

export async function GET() {
  try {
    await ensureTables();
    const result = await env.DB.prepare("SELECT w.id, w.name, i.id AS item_id, i.symbol, i.favorite, i.notes, i.price_alert, i.fda_alerts, i.catalyst FROM watchlists w LEFT JOIN watchlist_items i ON i.watchlist_id = w.id WHERE w.owner_key = ? ORDER BY w.name, i.symbol").bind(ownerKey).all();
    return Response.json({ watchlists: result.results });
  } catch (error) { return Response.json({ watchlists: [], error: error instanceof Error ? error.message : "Database unavailable" }, { status: 503 }); }
}

export async function POST(request: Request) {
  try {
    await ensureTables();
    const body = await request.json() as { name?: string; symbol?: string; notes?: string; priceAlert?: number; fdaAlerts?: boolean; catalyst?: string; favorite?: boolean };
    const name = body.name?.trim() || "My Watchlist";
    await env.DB.prepare("INSERT OR IGNORE INTO watchlists(owner_key, name, created_at) VALUES (?, ?, ?)").bind(ownerKey, name, Date.now()).run();
    const list = await env.DB.prepare("SELECT id FROM watchlists WHERE owner_key = ? AND name = ?").bind(ownerKey, name).first<{ id: number }>();
    if (body.symbol && list) await env.DB.prepare("INSERT INTO watchlist_items(watchlist_id, symbol, favorite, notes, price_alert, fda_alerts, catalyst, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(watchlist_id, symbol) DO UPDATE SET favorite=excluded.favorite, notes=excluded.notes, price_alert=excluded.price_alert, fda_alerts=excluded.fda_alerts, catalyst=excluded.catalyst").bind(list.id, body.symbol.toUpperCase(), body.favorite ? 1 : 0, body.notes ?? null, body.priceAlert ?? null, body.fdaAlerts ? 1 : 0, body.catalyst ?? null, Date.now()).run();
    return Response.json({ ok: true }, { status: 201 });
  } catch (error) { return Response.json({ error: error instanceof Error ? error.message : "Unable to save watchlist" }, { status: 500 }); }
}

export async function DELETE(request: Request) {
  try { await ensureTables(); const id = Number(new URL(request.url).searchParams.get("id")); if (!id) return Response.json({ error: "id is required" }, { status: 400 }); await env.DB.prepare("DELETE FROM watchlist_items WHERE id = ?").bind(id).run(); return Response.json({ ok: true }); }
  catch (error) { return Response.json({ error: error instanceof Error ? error.message : "Unable to remove item" }, { status: 500 }); }
}
