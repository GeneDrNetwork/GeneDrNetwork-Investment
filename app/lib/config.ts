export const MARKET_SYMBOLS = [
  { symbol: "^GSPC", name: "S&P 500" },
  { symbol: "^IXIC", name: "NASDAQ" },
  { symbol: "^DJI", name: "Dow Jones" },
  { symbol: "^RUT", name: "Russell 2000" },
  { symbol: "^VIX", name: "VIX" },
  { symbol: "^TNX", name: "10-Year Treasury" },
  { symbol: "DX-Y.NYB", name: "Dollar Index" },
  { symbol: "GC=F", name: "Gold" },
  { symbol: "CL=F", name: "Oil" },
  { symbol: "BTC-USD", name: "Bitcoin" },
  { symbol: "ETH-USD", name: "Ethereum" },
] as const;

export const AI_COMPANIES = [
  ["NVDA", "NVIDIA", "Semiconductor", "Blackwell adoption and accelerated computing demand"],
  ["AMD", "AMD", "Semiconductor", "AI accelerator share gains and data-center execution"],
  ["AVGO", "Broadcom", "Semiconductor", "Custom AI silicon and networking growth"],
  ["TSM", "TSMC", "Semiconductor", "Leading-edge foundry capacity"],
  ["ASML", "ASML", "Equipment", "EUV demand and advanced-node intensity"],
  ["MSFT", "Microsoft", "AI Platforms", "Azure AI and Copilot monetization"],
  ["GOOGL", "Alphabet", "AI Platforms", "Gemini adoption and cloud growth"],
  ["AMZN", "Amazon", "AI Infrastructure", "AWS Trainium, Bedrock and cloud demand"],
  ["META", "Meta", "AI Platforms", "Recommendation systems and open-model ecosystem"],
  ["SNOW", "Snowflake", "Data Platforms", "Enterprise AI data workloads"],
  ["PLTR", "Palantir", "AI Software", "AIP adoption and commercial expansion"],
  ["ORCL", "Oracle", "AI Infrastructure", "OCI capacity and database AI workloads"],
  ["NOW", "ServiceNow", "Enterprise AI", "Workflow AI monetization"],
  ["CRWD", "CrowdStrike", "Cybersecurity", "AI-native security platform consolidation"],
  ["PANW", "Palo Alto Networks", "Cybersecurity", "Platformization and AI security"],
  ["ANET", "Arista Networks", "Networking", "Ethernet scale-out AI fabrics"],
  ["SMCI", "Supermicro", "AI Infrastructure", "Rack-scale AI systems and liquid cooling"],
  ["CRWV", "CoreWeave", "AI Infrastructure", "GPU cloud capacity expansion"],
  ["DLR", "Digital Realty", "Data Centers", "AI colocation and interconnection demand"],
  ["EQIX", "Equinix", "Data Centers", "Global interconnection and AI deployment"],
] as const;

export const PRIVATE_AI_ECOSYSTEMS = [
  { name: "OpenAI ecosystem", catalyst: "Model capability, enterprise adoption and infrastructure partnerships" },
  { name: "Anthropic ecosystem", catalyst: "Enterprise model adoption and cloud distribution" },
  { name: "Databricks", catalyst: "Lakehouse AI workloads and enterprise data intelligence" },
] as const;

export const MACRO_SERIES = [
  ["FEDFUNDS", "Federal Funds Rate", "%"],
  ["CPIAUCSL", "Consumer Price Index", "index"],
  ["UNRATE", "Unemployment Rate", "%"],
  ["GDPC1", "Real GDP", "billions"],
  ["RSAFS", "Retail Sales", "millions"],
  ["UMCSENT", "Consumer Confidence", "index"],
  ["HOUST", "Housing Starts", "thousands"],
  ["BAMLH0A0HYM2", "High Yield Credit Spread", "%"],
  ["T10Y2Y", "10Y–2Y Yield Curve", "%"],
] as const;

export const BIOTECH_SEARCHES = [
  "AREA[OverallStatus]RECRUITING AND (gene therapy OR CRISPR OR cell therapy)",
  "AREA[OverallStatus]RECRUITING AND (oncology OR rare disease OR RNA)",
  "AREA[OverallStatus]RECRUITING AND (neurology OR cardiology OR metabolic disease)",
] as const;
