import { AI_COMPANIES, PRIVATE_AI_ECOSYSTEMS } from "../../lib/config";

const biotechTerms = ["oncology", "rare disease", "gene therapy", "cell therapy", "RNA", "CRISPR", "neurology", "cardiology", "metabolic disease", "ASH", "ASCO", "ESMO", "AACR"];
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim().toLowerCase() ?? "";
  if (query.length < 2) return Response.json({ results: [] });
  const companies = AI_COMPANIES.filter(row => row.some(value => value.toLowerCase().includes(query))).map(([ticker, name, sector, catalyst]) => ({ type: "company", ticker, name, category: sector, detail: catalyst }));
  const ecosystems = PRIVATE_AI_ECOSYSTEMS.filter(item => `${item.name} ${item.catalyst}`.toLowerCase().includes(query)).map(item => ({ type: "technology", name: item.name, category: "Private AI", detail: item.catalyst }));
  const topics = biotechTerms.filter(term => term.toLowerCase().includes(query)).map(term => ({ type: "therapeutic-area", name: term, category: "Biotechnology", detail: `Search live trials, FDA records and news for ${term}` }));
  return Response.json({ query, results: [...companies, ...ecosystems, ...topics].slice(0, 20) });
}
