"use client";

import { useEffect, useMemo, useState } from "react";

type Tone = "positive" | "warning" | "negative" | "neutral" | "blue";
type Metric = { label: string; value: string; tone?: Tone };
type Sector = { name: string; group: "AI" | "Biotechnology"; metrics: Metric[] };

const nav = ["Dashboard", "AI Industry", "Biotechnology", "Company Analysis", "Market Trends", "Watchlist", "Daily Signals", "Settings"];

const aiIndustries = ["AI Platforms", "Large Language Models", "Semiconductor", "Chip Manufacturing", "Semiconductor Equipment", "Memory", "Data Centers", "Networking", "Optical Communication", "Power Grid", "Nuclear Energy", "Cooling Infrastructure", "Robotics", "Cybersecurity"];
const bioIndustries = ["Oncology", "Rare Disease", "Gene Therapy", "Cell Therapy", "Obesity", "Metabolic Disease", "Neurology", "Cardiovascular", "Diagnostics", "Precision Medicine", "Healthcare AI"];

const aiData: Sector[] = aiIndustries.map((name, i) => ({
  name,
  group: "AI",
  metrics: [
    { label: "Industry trend", value: i === 5 ? "Recovering" : i === 8 ? "Accelerating" : "Constructive", tone: i === 5 ? "warning" : "positive" },
    { label: "Growth", value: `${18 + (i * 7) % 29}%`, tone: "blue" },
    { label: "Valuation", value: i % 3 === 0 ? "Premium" : "Fair", tone: i % 3 === 0 ? "warning" : "neutral" },
    { label: "Risk", value: i % 4 === 0 ? "Elevated" : "Moderate", tone: i % 4 === 0 ? "warning" : "neutral" },
    { label: "Outlook", value: i % 5 === 0 ? "Selective" : "Positive", tone: i % 5 === 0 ? "warning" : "positive" },
  ],
}));

const bioData: Sector[] = bioIndustries.map((name, i) => ({
  name,
  group: "Biotechnology",
  metrics: [
    { label: "Industry trend", value: i === 2 ? "Base building" : "Improving", tone: i === 2 ? "warning" : "positive" },
    { label: "Clinical outlook", value: i % 3 === 0 ? "High activity" : "Constructive", tone: "blue" },
    { label: "FDA activity", value: `${2 + (i % 5)} catalysts`, tone: "neutral" },
    { label: "Commercial outlook", value: i === 3 ? "Early" : "Positive", tone: i === 3 ? "warning" : "positive" },
  ],
}));

const companies = [
  { ticker: "NVDA", name: "NVIDIA", sector: "AI Infrastructure", price: "$184.92", cap: "$4.51T", trend: "Leadership", score: 86, status: "Watch Pullback", note: "Accelerated compute demand remains structurally strong.", tone: "positive" as Tone },
  { ticker: "LLY", name: "Eli Lilly", sector: "Biotechnology", price: "$972.18", cap: "$920B", trend: "Constructive", score: 82, status: "Accumulation", note: "Incretin franchise and pipeline breadth support growth.", tone: "positive" as Tone },
  { ticker: "CRWD", name: "CrowdStrike", sector: "Cybersecurity", price: "$428.40", cap: "$106B", trend: "Recovering", score: 74, status: "Strong Watch", note: "Platform consolidation is the central thesis.", tone: "blue" as Tone },
  { ticker: "VRTX", name: "Vertex Pharmaceuticals", sector: "Biotechnology", price: "$488.31", cap: "$126B", trend: "Range", score: 79, status: "Hold", note: "Diversification beyond cystic fibrosis is advancing.", tone: "neutral" as Tone },
  { ticker: "TSM", name: "Taiwan Semiconductor", sector: "Semiconductor", price: "$247.36", cap: "$1.28T", trend: "Leadership", score: 84, status: "Accumulation", note: "Leading-edge capacity is a scarce strategic asset.", tone: "positive" as Tone },
  { ticker: "NVO", name: "Novo Nordisk", sector: "Healthcare", price: "$54.22", cap: "$241B", trend: "Base building", score: 68, status: "Watch", note: "Execution and competitive data are key swing factors.", tone: "warning" as Tone },
];

const eventRows = [
  ["JUL 14", "CPI · June", "Macro", "High"],
  ["JUL 17", "TSM earnings", "Semis", "High"],
  ["JUL 22", "ALNY PDUFA", "Biotech", "Medium"],
  ["JUL 29", "FOMC decision", "Macro", "High"],
];

function Pill({ children, tone = "neutral" }: { children: React.ReactNode; tone?: Tone }) {
  return <span className={`pill ${tone}`}>{children}</span>;
}

function Spark({ points, tone = "cyan" }: { points: string; tone?: "cyan" | "green" | "amber" }) {
  return <svg className={`spark ${tone}`} viewBox="0 0 140 42" role="img" aria-label="Trend sparkline"><polyline points={points} /></svg>;
}

function SectorCard({ sector, onOpen }: { sector: Sector; onOpen: (s: Sector) => void }) {
  return (
    <button className="sector-card" onClick={() => onOpen(sector)}>
      <div className="sector-head"><span className="sector-icon">{sector.group === "AI" ? "◈" : "✣"}</span><span>Open research →</span></div>
      <h3>{sector.name}</h3>
      <div className="sector-metrics">{sector.metrics.map((m) => <div key={m.label}><span>{m.label}</span><Pill tone={m.tone}>{m.value}</Pill></div>)}</div>
    </button>
  );
}

export default function Home() {
  const [active, setActive] = useState("Dashboard");
  const [theme, setTheme] = useState<"dark" | "light">("light");
  const [selectedSector, setSelectedSector] = useState<Sector | null>(null);
  const [selectedCompany, setSelectedCompany] = useState(companies[0]);
  const [query, setQuery] = useState("");
  const [sheetUrl, setSheetUrl] = useState("");
  const [refresh, setRefresh] = useState("15 minutes");
  const [mobileNav, setMobileNav] = useState(false);
  const updated = useMemo(() => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date()), []);

  useEffect(() => {
    const savedTheme = localStorage.getItem("gdn-theme");
    if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("gdn-theme", theme);
  }, [theme]);
  const filtered = companies.filter(c => `${c.ticker} ${c.name} ${c.sector}`.toLowerCase().includes(query.toLowerCase()));
  const go = (item: string) => { setActive(item); setSelectedSector(null); setMobileNav(false); window.scrollTo({ top: 0, behavior: "smooth" }); };

  return (
    <div className="shell">
      <header className="topbar">
        <button className="brand" onClick={() => go("Dashboard")} aria-label="Go to dashboard">
          <span className="brand-mark"><i /><i /><i /></span>
          <span><strong>GeneDrNetwork</strong><small>INVESTMENT INTELLIGENCE</small></span>
        </button>
        <div className="tape" aria-label="Market snapshot">
          <span>S&amp;P 500 <b className="up">6,280.46</b> <em>+0.27%</em></span>
          <span>NASDAQ <b className="up">20,630.67</b> <em>+0.09%</em></span>
          <span>VIX <b>16.52</b> <em className="down">+1.10%</em></span>
          <span>10Y <b>4.41%</b> <em className="down">+3bp</em></span>
        </div>
        <div className="top-actions"><button className="icon-button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label="Toggle theme">{theme === "dark" ? "☼" : "☾"}</button><button className="menu-button" onClick={() => setMobileNav(!mobileNav)}>Menu</button></div>
      </header>

      <aside className={mobileNav ? "sidebar open" : "sidebar"}>
        <nav>{nav.map((item, i) => <button key={item} className={active === item ? "active" : ""} onClick={() => go(item)}><span>{["▦", "◇", "✣", "⌕", "⌁", "☆", "ϟ", "⚙"][i]}</span>{item}</button>)}</nav>
        <div className="side-foot"><span className="status-dot" />Data service online<small>Demo data · Sheet ready</small></div>
      </aside>

      <main>
        {selectedSector ? <SectorDetail sector={selectedSector} onBack={() => setSelectedSector(null)} /> : active === "Dashboard" ? <Dashboard updated={updated} setActive={go} /> : active === "AI Industry" ? <Industry title="AI Industry Intelligence" eyebrow="14 THEMES · SYSTEMATIC VIEW" description="Track the compute, infrastructure, power and software layers enabling the AI economy." data={aiData} onOpen={setSelectedSector} /> : active === "Biotechnology" ? <Industry title="Biotechnology Intelligence" eyebrow="11 THERAPEUTIC AREAS · CATALYST DRIVEN" description="Scientific quality, clinical readouts, regulatory activity and commercial opportunity in one view." data={bioData} onOpen={setSelectedSector} /> : active === "Company Analysis" ? <CompanyAnalysis query={query} setQuery={setQuery} companies={filtered} selected={selectedCompany} setSelected={setSelectedCompany} /> : active === "Market Trends" ? <MarketTrends /> : active === "Watchlist" ? <Watchlist setSelected={(c) => { setSelectedCompany(c); setActive("Company Analysis"); }} /> : active === "Daily Signals" ? <Signals /> : <Settings theme={theme} setTheme={setTheme} sheetUrl={sheetUrl} setSheetUrl={setSheetUrl} refresh={refresh} setRefresh={setRefresh} />}
      </main>

      <footer><span><strong>GeneDrNetwork – Investment</strong> · Educational and informational purposes only.</span><span>This website does not provide financial, investment, legal, tax, or medical advice. All investments involve risk.</span></footer>
    </div>
  );
}

function PageIntro({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return <div className="page-intro"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

function Dashboard({ updated, setActive }: { updated: string; setActive: (s: string) => void }) {
  return <>
    <PageIntro eyebrow="RESEARCH COMMAND CENTER" title="Market intelligence, distilled." description="A systematic view across AI, biotechnology, healthcare and the infrastructure powering the next decade." action={<div className="updated"><span className="status-dot" /><span>LAST UPDATED<strong>{updated}</strong></span></div>} />
    <section className="market-grid">
      <article className="hero-card"><div className="card-kicker">OVERALL MARKET</div><div className="hero-value"><div><span className="signal-orb">↗</span><div><h2>Constructive</h2><p>Selective risk-on regime</p></div></div><Spark points="0,36 18,31 34,33 52,22 68,25 88,13 105,16 122,5 140,8" /></div><div className="four-metrics"><div><span>MARKET TREND</span><Pill tone="positive">Bullish</Pill></div><div><span>RISK LEVEL</span><Pill tone="warning">Moderate</Pill></div><div><span>REGIME</span><b>Expansion</b></div><div><span>EQUITY EXPOSURE</span><b>65–75%</b></div></div></article>
      <article className="focus-card ai"><div className="card-kicker">AI SECTOR <span>AI</span></div><h2>Structural leadership</h2><Spark points="0,34 15,29 29,31 44,20 58,22 75,12 90,18 107,8 124,11 140,3" /><div className="mini-metrics"><div><span>TREND</span><Pill tone="positive">Bullish</Pill></div><div><span>MOMENTUM</span><b className="up">Strong</b></div><div><span>VALUATION</span><Pill tone="warning">Premium</Pill></div><div><span>OUTLOOK</span><b>Positive</b></div></div><button onClick={() => setActive("AI Industry")}>Explore AI industries <span>→</span></button></article>
      <article className="focus-card bio"><div className="card-kicker">BIOTECHNOLOGY <span>BIO</span></div><h2>Catalyst-rich recovery</h2><Spark tone="green" points="0,31 15,34 30,28 45,30 59,21 77,24 91,16 109,19 124,10 140,12" /><div className="mini-metrics"><div><span>TREND</span><Pill tone="positive">Improving</Pill></div><div><span>CLINICAL CATALYSTS</span><b>38</b></div><div><span>FDA ACTIVITY</span><b className="up">Elevated</b></div><div><span>MOMENTUM</span><b>Positive</b></div></div><button onClick={() => setActive("Biotechnology")}>Explore therapeutic areas <span>→</span></button></article>
    </section>
    <SectionTitle label="MACRO TREND DASHBOARD" detail="Regime inputs and near-term catalysts" />
    <section className="macro-grid">
      <MacroCard title="United States" icon="◎" rows={[["Federal Reserve", "Restrictive", "warning"], ["Inflation", "Cooling", "positive"], ["Interest rate", "4.25–4.50%", "neutral"], ["Employment", "Balanced", "blue"], ["GDP", "+2.1%", "positive"], ["10Y Treasury", "4.41%", "warning"]]} />
      <MacroCard title="Global" icon="⊕" rows={[["US–China", "Fragile", "warning"], ["Europe", "Stabilizing", "blue"], ["Supply chain", "Normal", "positive"], ["Energy", "Contained", "positive"], ["Geopolitics", "Elevated", "negative"]]} />
      <MacroCard title="Liquidity" icon="⌁" rows={[["Market liquidity", "Supportive", "positive"], ["Credit spread", "Tight", "blue"], ["US Dollar", "Firm", "neutral"], ["VIX", "16.52", "positive"]]} />
      <article className="macro-card events"><div className="macro-title"><span>◫</span><h3>Upcoming Events</h3></div>{eventRows.map(r => <div className="event-row" key={r[1]}><b>{r[0]}</b><span>{r[1]}<small>{r[2]}</small></span><Pill tone={r[3] === "High" ? "negative" : "warning"}>{r[3]}</Pill></div>)}<button onClick={() => setActive("Market Trends")}>View full event calendar →</button></article>
    </section>
    <SectionTitle label="DAILY SIGNAL BOARD" detail="Research observations · not trade instructions" />
    <section className="signal-strip"><div><span className="sig-icon blue">◆</span><p>BEST AI OPPORTUNITY<small>AI infrastructure</small></p><strong>Power &amp; Cooling</strong></div><div><span className="sig-icon green">✣</span><p>BEST BIOTECH OPPORTUNITY<small>Clinical momentum</small></p><strong>Obesity platforms</strong></div><div><span className="sig-icon amber">↘</span><p>BEST PULLBACK<small>Quality reset</small></p><strong>Cybersecurity</strong></div><div><span className="sig-icon purple">∞</span><p>LONG-TERM THEME<small>10-year horizon</small></p><strong>Precision medicine</strong></div><button onClick={() => setActive("Daily Signals")}>All signals →</button></section>
  </>;
}

function SectionTitle({ label, detail }: { label: string; detail: string }) { return <div className="section-title"><h2>{label}</h2><span>{detail}</span></div>; }

function MacroCard({ title, icon, rows }: { title: string; icon: string; rows: string[][] }) { return <article className="macro-card"><div className="macro-title"><span>{icon}</span><h3>{title}</h3></div>{rows.map(r => <div className="macro-row" key={r[0]}><span>{r[0]}</span><Pill tone={r[2] as Tone}>{r[1]}</Pill></div>)}</article>; }

function Industry({ title, eyebrow, description, data, onOpen }: { title: string; eyebrow: string; description: string; data: Sector[]; onOpen: (s: Sector) => void }) { return <><PageIntro eyebrow={eyebrow} title={title} description={description} action={<div className="score-badge"><small>SECTOR SCORE</small><strong>{data[0].group === "AI" ? 82 : 74}</strong><span>/ 100</span></div>} /><div className="industry-summary"><div><span>Leading theme</span><strong>{data[0].group === "AI" ? "AI Infrastructure" : "Obesity"}</strong></div><div><span>Breadth</span><strong>{data[0].group === "AI" ? "78% positive" : "61% improving"}</strong></div><div><span>Primary risk</span><strong>{data[0].group === "AI" ? "Valuation" : "Clinical binary"}</strong></div><div><span>Research stance</span><Pill tone="positive">Selective</Pill></div></div><section className="sector-grid">{data.map(s => <SectorCard key={s.name} sector={s} onOpen={onOpen} />)}</section></>; }

function SectorDetail({ sector, onBack }: { sector: Sector; onBack: () => void }) { return <><button className="back" onClick={onBack}>← Back to {sector.group}</button><PageIntro eyebrow={`${sector.group.toUpperCase()} · INDUSTRY RESEARCH`} title={sector.name} description={`Institutional research framework for the ${sector.name.toLowerCase()} opportunity set.`} action={<div className="score-badge"><small>THEME SCORE</small><strong>78</strong><span>/ 100</span></div>} /><div className="detail-grid"><article className="research-card wide"><h3>Industry thesis</h3><p>Demand is supported by durable secular adoption, a widening addressable market and improving product capability. Leadership remains concentrated, making quality, execution and valuation discipline essential.</p><div className="thesis-bars"><label>Fundamental quality <i><b style={{ width: "84%" }} /></i><em>84</em></label><label>Industry trend <i><b style={{ width: "81%" }} /></i><em>81</em></label><label>Valuation <i><b style={{ width: "58%" }} /></i><em>58</em></label><label>Catalysts <i><b style={{ width: "76%" }} /></i><em>76</em></label><label>Risk-adjusted outlook <i><b style={{ width: "72%" }} /></i><em>72</em></label></div></article><article className="research-card"><h3>Key catalysts</h3><ul><li>Product and platform milestones</li><li>Capacity expansion and adoption</li><li>Evidence of operating leverage</li><li>Regulatory or policy clarity</li></ul></article><article className="research-card"><h3>Principal risks</h3><ul><li>Expectations embedded in valuation</li><li>Competitive intensity</li><li>Execution and timeline uncertainty</li><li>Macro sensitivity</li></ul></article></div></>; }

function CompanyAnalysis({ query, setQuery, companies, selected, setSelected }: { query: string; setQuery: (s: string) => void; companies: typeof companies; selected: (typeof companies)[0]; setSelected: (c: (typeof companies)[0]) => void }) { return <><PageIntro eyebrow="SECURITY-LEVEL RESEARCH" title="Company Analysis" description="Search companies and review the thesis, scientific or technical position, valuation, catalysts and risk." /><div className="company-layout"><aside className="company-list"><label>⌕<input value={query} onChange={e => setQuery(e.target.value)} placeholder="Ticker, company or theme" /></label>{companies.map(c => <button key={c.ticker} className={selected.ticker === c.ticker ? "selected" : ""} onClick={() => setSelected(c)}><b>{c.ticker}</b><span>{c.name}<small>{c.sector}</small></span><em>{c.score}</em></button>)}</aside><CompanyDetail company={selected} /></div></>; }

function CompanyDetail({ company }: { company: (typeof companies)[0] }) { return <section className="company-detail"><div className="company-header"><div><span className="ticker-logo">{company.ticker.slice(0, 2)}</span><div><p>{company.sector}</p><h2>{company.name} <small>{company.ticker}</small></h2></div></div><div><strong>{company.price}</strong><span className="up">+1.84%</span></div></div><div className="company-stats"><div><span>MARKET CAP</span><b>{company.cap}</b></div><div><span>TREND</span><b>{company.trend}</b></div><div><span>STATUS</span><Pill tone={company.tone}>{company.status}</Pill></div><div><span>INVESTMENT SCORE</span><b className="large-score">{company.score}<small>/100</small></b></div></div><div className="analysis-grid"><article><h3>Investment thesis</h3><p>{company.note} Competitive positioning and the ability to convert durable demand into free cash flow are central to the assessment.</p></article><article><h3>Competitive advantage</h3><p>Platform depth, ecosystem integration and specialized domain expertise create meaningful barriers to entry.</p></article><article><h3>Financial summary</h3><div className="fact"><span>Revenue growth</span><b>+31% YoY</b></div><div className="fact"><span>Gross margin</span><b>74.1%</b></div><div className="fact"><span>FCF trend</span><b className="up">Expanding</b></div></article><article><h3>Valuation</h3><div className="fact"><span>Forward P/E</span><b>31.4×</b></div><div className="fact"><span>PEG</span><b>1.3×</b></div><div className="fact"><span>Assessment</span><Pill tone="warning">Premium</Pill></div></article><article className="wide"><h3>Technical analysis</h3><div className="technical"><div><span>20-day MA</span><b>$179.20</b></div><div><span>50-day MA</span><b>$168.40</b></div><div><span>200-day MA</span><b>$143.11</b></div><div><span>RSI</span><b>61.8</b></div><div><span>Support</span><b>$172</b></div><div><span>Resistance</span><b>$191</b></div><div><span>Relative strength</span><b className="up">Leading</b></div><div><span>Volume trend</span><b>Accumulation</b></div></div></article><article><h3>Major catalysts</h3><ul><li>Next earnings update</li><li>New product cycle</li><li>Margin progression</li></ul></article><article><h3>Major risks</h3><ul><li>Multiple compression</li><li>Competitive response</li><li>Customer concentration</li></ul></article></div></section>; }

function MarketTrends() { return <><PageIntro eyebrow="MACRO & LIQUIDITY" title="Market Trends" description="Track the variables that shape risk appetite, discount rates and sector leadership." /><div className="trend-hero"><div><span>MARKET REGIME</span><h2>Expansion with selective leadership</h2><p>Growth remains resilient while rates constrain broad multiple expansion.</p></div><Spark points="0,37 18,30 35,32 52,20 70,23 88,14 105,16 124,7 140,4" /></div><div className="detail-grid"><MacroCard title="Growth & Inflation" icon="↗" rows={[["Real GDP", "+2.1%", "positive"], ["Core inflation", "2.7%", "warning"], ["Payrolls", "Balanced", "blue"], ["Consumer", "Resilient", "positive"]]} /><MacroCard title="Rates & Liquidity" icon="⌁" rows={[["Policy bias", "Patient", "neutral"], ["Yield curve", "Normalizing", "blue"], ["Credit", "Supportive", "positive"], ["Dollar", "Firm", "warning"]]} /><article className="research-card wide"><h3>Event calendar</h3>{eventRows.concat([["AUG 01", "Employment report", "Macro", "High"]]).map(r => <div className="event-row full" key={r[1]}><b>{r[0]}</b><span>{r[1]}<small>{r[2]}</small></span><Pill tone={r[3] === "High" ? "negative" : "warning"}>{r[3]} impact</Pill></div>)}</article></div></>; }

function Watchlist({ setSelected }: { setSelected: (c: (typeof companies)[0]) => void }) { return <><PageIntro eyebrow="IDEA MONITOR" title="Research Watchlist" description="Organized by investment theme. Scores synthesize fundamentals, trend, valuation, catalysts and risk." /><div className="watch-filters">{["All", "Artificial Intelligence", "Biotechnology", "Healthcare", "Semiconductor", "Future Technology"].map((x, i) => <button className={i === 0 ? "active" : ""} key={x}>{x}</button>)}</div><div className="watch-table"><div className="table-head"><span>COMPANY</span><span>PRICE / MARKET CAP</span><span>TREND</span><span>SCORE</span><span>WATCH STATUS</span><span>NOTES</span></div>{companies.map(c => <button className="table-row" key={c.ticker} onClick={() => setSelected(c)}><span><b>{c.ticker}</b><small>{c.name}</small></span><span><b>{c.price}</b><small>{c.cap}</small></span><span><Pill tone={c.tone}>{c.trend}</Pill></span><span><b className="row-score">{c.score}</b></span><span><Pill tone={c.tone}>{c.status}</Pill></span><span><small>{c.note}</small></span></button>)}</div></>; }

function Signals() { const signals = [["TODAY'S BEST OPPORTUNITY", "AI power infrastructure", "Capacity demand remains ahead of supply", "Constructive", "$84–88", "Moderate", "Data-center capex", "84"], ["BEST AI OPPORTUNITY", "Advanced networking", "Scale-out architectures increase network intensity", "Leadership", "$112–118", "Moderate", "Product cycle", "82"], ["BEST BIOTECH OPPORTUNITY", "Obesity platforms", "Large market with expanding mechanisms", "Improving", "On pullback", "High", "Clinical data", "78"], ["BEST PULLBACK", "Cybersecurity", "Secular growth with improving setup", "Recovering", "50-day MA", "Moderate", "Earnings", "76"], ["BEST LONG-TERM", "Precision medicine", "Sequencing cost and data flywheel", "Early", "Build slowly", "High", "Reimbursement", "74"], ["HIGHEST RISK", "Preclinical gene editing", "Long-duration upside with binary outcomes", "Speculative", "No chase", "Very high", "IND filing", "48"]]; return <><PageIntro eyebrow="DAILY RESEARCH OBSERVATIONS" title="Investment Signal Board" description="Ranked opportunities for further research. Signals are not automated buy or sell recommendations." /><section className="signals-grid">{signals.map((s, i) => <article key={s[0]} className={i === 0 ? "featured" : ""}><div><span className={`sig-icon ${i === 5 ? "red" : i % 2 ? "green" : "blue"}`}>{i === 5 ? "!" : "◆"}</span><p>{s[0]}</p><b className="signal-score">{s[7]}<small>/100</small></b></div><h2>{s[1]}</h2><p>{s[2]}</p><dl><div><dt>Current trend</dt><dd>{s[3]}</dd></div><div><dt>Suggested entry zone</dt><dd>{s[4]}</dd></div><div><dt>Risk level</dt><dd>{s[5]}</dd></div><div><dt>Next catalyst</dt><dd>{s[6]}</dd></div></dl></article>)}</section></>; }

function Settings({ theme, setTheme, sheetUrl, setSheetUrl, refresh, setRefresh }: { theme: "dark" | "light"; setTheme: (t: "dark" | "light") => void; sheetUrl: string; setSheetUrl: (s: string) => void; refresh: string; setRefresh: (s: string) => void }) { const [saved, setSaved] = useState(false); return <><PageIntro eyebrow="CONFIGURATION" title="Settings" description="Connect your public research data source and customize the dashboard experience." /><div className="settings-grid"><article className="settings-card"><h3>Data source</h3><p>Paste a published Google Sheet URL. The dashboard data adapter is ready for JSON feeds and future Apps Script endpoints.</p><label>Google Sheet URL<input value={sheetUrl} onChange={e => setSheetUrl(e.target.value)} placeholder="https://docs.google.com/spreadsheets/d/…" /></label><label>Refresh interval<select value={refresh} onChange={e => setRefresh(e.target.value)}><option>5 minutes</option><option>15 minutes</option><option>30 minutes</option><option>1 hour</option></select></label><label>Financial API key<input type="password" placeholder="Stored securely in future hosting integration" /></label><button className="primary" onClick={() => { localStorage.setItem("gdn-sheet", sheetUrl); setSaved(true); setTimeout(() => setSaved(false), 2000); }}>{saved ? "Settings saved ✓" : "Save data settings"}</button></article><article className="settings-card"><h3>Appearance</h3><p>Choose the visual mode used on this device.</p><div className="theme-options"><button className={theme === "dark" ? "selected" : ""} onClick={() => setTheme("dark")}><span className="theme-preview dark" />Dark mode<small>Default · lower glare</small></button><button className={theme === "light" ? "selected" : ""} onClick={() => setTheme("light")}><span className="theme-preview light" />Light mode<small>High contrast daylight</small></button></div><div className="integration-note"><span>⌁</span><div><b>Automation-ready architecture</b><p>Google Apps Script, GitHub Actions and financial APIs can update the dashboard without source-code changes.</p></div></div></article></div></>; }
