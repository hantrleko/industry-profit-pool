import type { SegmentId } from "../lib/types.ts"

export const metaEn = {
  vintage:
    "Covers each company's latest completed fiscal year through calendar 2025 (or fiscal years ending within 2025). Partial 2026 numbers are never backfilled.",
  alignment:
    "axisYear assigns each fiscal period to the calendar year holding most of its months, while fiscalYear keeps the company's own label. Firms with January or March year-ends (Dell, Shin-Etsu, Lenovo) land one calendar year earlier on axisYear, which charts use by default.",
  notInScope: [
    "Outsourced assembly and test (ASE, Amkor)",
    "EDA software and IP licensing (Synopsys, Cadence, Arm)",
    "Power and analog discretes outside memory and core logic",
    "Stock screening, strategy backtests, price targets, and paper trading",
  ],
}

export const gapsEn: { topic: string; detail: string }[] = [
  {
    topic: "Capacity and utilization",
    detail:
      "None of the twenty sample companies provides a standardized installed-capacity or utilization time series, so the capacity lane stays blank. TSMC's 2024–2025 12-inch equivalent wafer shipments measure output rather than capacity; they sit in waferShipments and plot only when you explicitly toggle the output proxy.",
  },
  {
    topic: "Order backlog",
    detail:
      "Comparable order intake or backlog dollar series are unavailable across the sample. TSMC does not report backlog, and SUMCO offered only qualitative remarks on long-term agreements and customer inventory while declining to publish months of inventory.",
  },
  {
    topic: "Average selling prices (ASP)",
    detail:
      "No wafer, DRAM, or foundry price index is included; pricing trends are referenced only where management discussed them qualitatively.",
  },
  {
    topic: "Capital-expenditure gaps",
    detail:
      "SK hynix's annual-report footnote discloses contracted future capex commitments (KRW 6.67 trillion at end-2025; KRW 8.84 trillion at end-2024) rather than period cash capex, so its capex series is left blank. Micron lacks a comparable FY2024 capex extract, and Shin-Etsu's series includes only FY2025/3 Electronic Materials capex because group totals include PVC chemicals.",
  },
  {
    topic: "Inventory gaps",
    detail:
      "Samsung's consolidated inventory mixes handsets and displays with semiconductors and is excluded. Segment-aligned inventory extracts were unavailable for Apple, Micron, Shin-Etsu, SUMCO, Tokyo Ohka, Lenovo, and Hon Hai. Dell's figure reflects downstream server and PC inventory.",
  },
  {
    topic: "Non-additive accounting bases",
    detail:
      "Gross profit and operating profit are never summed together. Samsung DS sales include inter-segment transfers; Apple's pool entry covers hardware products only (excluding Services); Hon Hai's 2025 revenue uses the rounded TWD 8.1 trillion preliminary release.",
  },
  {
    topic: "Exchange-rate bridges",
    detail:
      "USD conversions rely on company-disclosed rates where available, or clearly labeled peer proxies otherwise: SK hynix uses Samsung's annual-report presentation rate, Tokyo Ohka uses SUMCO's 2024 average rate, Hon Hai uses the rate implied by TSMC's dual-currency revenue, and Shin-Etsu Electronic Materials uses the group statement's ~150 JPY/USD translation.",
  },
  {
    topic: "Tokyo Ohka 2025 actuals",
    detail:
      "Data runs through FY2024 only. Management's full-year FY2025 guidance from the FY2024 briefing is a forecast rather than a reported result, so it is omitted.",
  },
]

export const segmentEn: Record<
  SegmentId,
  {
    summary: string
    profitChange: string[]
    capacityRhythm: string[]
    risks: string[]
    leftOut: string
  }
> = {
  equipment: {
    summary:
      "Capital spending by foundries and memory fabs shows up directly as revenue at ASML, Applied Materials, Lam Research, and KLA. Tool deliveries typically lead actual wafer capacity additions by one to two years.",
    profitChange: [
      "Across 2022–2024, revenue stepped higher across all four toolmakers while gross margins held steady between 45% and 61% (led by KLA). Earnings swing less violently than in memory fabs, though orders turn earlier in the cycle.",
    ],
    capacityRhythm: [
      "Toolmakers run R&D-heavy, asset-light assembly operations whose own capex is small; the real industry capacity signal lies in their foundry and memory customers' capex budgets.",
    ],
    risks: [
      "Export controls restrict shipments of certain advanced-node tools to China.",
      "Long lead times separate order bookings from revenue recognition, so single-quarter sales lag real-time order momentum.",
    ],
    leftOut:
      "Equipment vendors do not publish standardized backlog or capacity metrics that map onto downstream wafer starts, so both lanes stay blank.",
  },
  materials: {
    summary:
      "Covers silicon wafers, photoresists, and fab consumables such as filters, specialty chemicals, and wafer carriers. Suppliers sell process inputs rather than finished chips, tying volumes closely to fab wafer starts.",
    profitChange: [
      "SUMCO illustrates the 2025 squeeze in materials: revenue edged up from JPY 396.6 billion in 2024 to JPY 409.7 billion in 2025, yet rising depreciation (JPY 115.6 billion) cut gross profit from JPY 72.7 billion to JPY 54.5 billion and nearly wiped out operating profit (JPY 36.9 billion down to JPY 1.3 billion).",
      "Shin-Etsu's Electronic Materials operating profit rose from JPY 272.1 billion in FY2024/3 to JPY 324.8 billion in FY2025/3, though its March year-end missed the second-half 2025 memory rebound and bundles rare-earth magnets and mask blanks alongside wafers.",
      "Entegris gross profit dipped slightly from USD 1.487 billion in 2024 to USD 1.420 billion in 2025 on softer fab volumes; Tokyo Ohka's series ends in 2024 at JPY 73.4 billion of gross profit.",
    ],
    capacityRhythm: [
      "SUMCO's acceptance-basis capex stepped down sharply from JPY 315.4 billion in 2023 to JPY 214.9 billion in 2024 and JPY 79.9 billion in 2025—greenfield spending has cooled even as depreciation from prior builds peaks.",
      "Shin-Etsu disclosed standalone Electronic Materials capex only for FY2025/3 (JPY 245.5 billion); earlier group capex figures include PVC chemicals and are excluded.",
    ],
    risks: [
      "Long-term wafer contracts can stabilize shipment volumes without protecting margins once depreciation kicks in, as SUMCO showed in 2025.",
      "Demand for leading-edge epitaxial wafers diverges sharply from mature-node wafer overhangs, and customer inventory months remain undisclosed.",
      "Both Shin-Etsu and Tokyo Ohka house non-wafer businesses inside their reported segments.",
    ],
    leftOut:
      "Lithography, deposition, etch, and inspection tools sit separately in the upstream Wafer Fab Equipment layer.",
  },
  devices: {
    summary:
      "Wafer foundries and memory makers—represented here by TSMC, Samsung DS, SK hynix, and Micron. Heavy fixed depreciation and memory pricing swings make margins acutely sensitive to fab loading and spot/contract prices.",
    profitChange: [
      "TSMC's USD revenue climbed from USD 69.3 billion in 2023 to USD 90.1 billion in 2024 and USD 122.4 billion in 2025, with full-year gross margin expanding from 54.4% to 56.1% and 59.9% (4Q25 hit 62.3%, kept strictly as a single-quarter benchmark).",
      "Memory earnings rebounded sharply: SK hynix gross profit jumped from KRW 31.83 trillion in 2024 to KRW 58.69 trillion in 2025 (gross margin ~48.1% to 60.4%), while Micron's GAAP gross margin rose from 22.4% in FY2024 to 39.8% in FY2025 (August year-end).",
      "Samsung DS swung from a KRW 14.9 trillion operating loss in 2023 to operating profits of KRW 15.1 trillion in 2024 and KRW 24.9 trillion in 2025; because DS reports no gross margin and includes internal transfers, it is tracked in the operating-profit pool.",
    ],
    capacityRhythm: [
      "TSMC's capex moved from USD 30.45 billion in 2023 and USD 29.76 billion in 2024 up to USD 40.90 billion in 2025, while 12-inch equivalent shipments grew from 12.9 million to 15.0 million wafers (management cited higher utilization without publishing a rate).",
      "Micron booked USD 13.8 billion of net capex in FY2025 (with FY2024 omitted from this extract); comparable segment capex and monthly wafer capacity were not available for Samsung DS or SK hynix.",
    ],
    risks: [
      "Memory pricing creates massive cyclical operating leverage—the 2023–2025 rebound should not be extrapolated as a permanent plateau.",
      "Samsung's consolidated balance sheet mixes handsets and displays with chips, making group margins and inventory unusable as semiconductor metrics.",
      "Overseas fab ramp-ups dilute TSMC's gross margin, though management does not break out a standalone dilution series.",
      "Fiscal calendars differ across the four peers, with Micron closing around late August.",
    ],
    leftOut:
      "Fabless chip designers such as Nvidia and Broadcom are tracked separately in the Design layer downstream.",
  },
  design: {
    summary:
      "Fabless chipmakers own no fabs, turning leading-edge TSMC wafers and HBM supply into high-margin compute, networking, and mobile silicon. Nvidia, Broadcom, AMD, and Qualcomm capture the widest gross margins and the single largest slice of the chain's profit pool.",
    profitChange: [
      "Surging AI infrastructure demand propelled design gross profits to the top of the industry: Nvidia's gross margin topped 70%, while Broadcom's profit base stepped higher alongside the VMware consolidation.",
    ],
    capacityRhythm: [
      "Fabless firms spend very little on physical capex beyond R&D test gear and internal clusters; the heavy capital cycle sits on the balance sheets of their foundry and memory suppliers.",
    ],
    risks: [
      "Data-center revenue is heavily concentrated among a handful of hyperscale cloud buyers.",
      "CoWoS advanced-packaging and HBM supply bottlenecks govern near-term shipment ceilings.",
    ],
    leftOut:
      "Because fabless companies operate no wafer fabs, installed-capacity and utilization metrics do not apply.",
  },
  systems: {
    summary:
      "Branded consumer hardware, electronics manufacturing services (EMS), and enterprise server/PC OEMs. Chips enter this layer as bill-of-materials cost, so gross profit here reflects brand equity or assembly fees—not semiconductor profit.",
    profitChange: [
      "Apple's hardware Products gross profit rose from USD 109.6 billion in FY2024 to USD 112.9 billion in FY2025 as product gross margin edged from 37.2% to 36.8% (higher-margin Services are excluded so software doesn't inflate hardware profitability).",
      "Hon Hai earned TWD 498.2 billion of gross profit in 2025 at a thin 6.15% margin (vs. 6.25% in 2024) on ~TWD 8.1 trillion of sales. Dell's FY2025 gross profit held near USD 21.2 billion while ending inventory nearly doubled from USD 3.62 billion to USD 6.72 billion ahead of AI server deliveries.",
      "Lenovo's gross margin slipped from 17.2% to 16.1% in FY2025/3. Spanning 6% at an assembler to 37% at a flagship brand, these four firms cannot be averaged into a single 'systems margin'.",
    ],
    capacityRhythm: [
      "Hardware brands and assemblers own no wafer-fabrication capacity, leaving the capacity lane blank.",
      "Dell's inventory build reflects component staging for AI servers rather than a consumer PC glut, and cannot be translated directly into upstream wafer starts; its capex metric includes capitalized software and is flagged as a proxy.",
    ],
    risks: [
      "Apple's hardware margin reflects industrial design, ecosystem lock-in, and in-house silicon—not merchant chip profit.",
      "Hon Hai pairs massive top-line revenue with ~6% assembly margins, which would invert the value chain if ranked by sales rather than profit.",
      "Dell's FY2025 closed January 31, 2025, nearly eleven months ahead of TSMC's calendar 2025.",
      "Lenovo's consolidated statements bundle PCs, servers, and IT services without breaking out hardware-only inventory or capex.",
    ],
    leftOut:
      "Electronics distributors and hyperscale cloud capex sit outside this sample; cloud providers buy chips and servers as capital goods for a separate profit pool.",
  },
}

export const scenarioEn = {
  label: "Illustrative transmission elasticities",
  disclaimer:
    "Layer elasticities are illustrative assumptions chosen to show how an end-demand shock amplifies or dampens across the chain—not econometric regressions or earnings forecasts. At 0% shock, every figure equals reported actuals.",
  segments: {
    equipment:
      "Fab tool orders swing wider than end-demand as chipmakers revise capex budgets, though delivery lead times smooth revenue recognition; set to 1.5 as an illustrative cyclical beta.",
    materials:
      "Multi-year wafer agreements steady top-line sales, yet heavy fixed depreciation can still crush margins in a flat market (as SUMCO showed in 2025); set to 0.9 as a mid-range assumption.",
    design:
      "High gross margins paired with largely fixed R&D create strong operating leverage to compute and handset demand swings; set to 1.9 for sandbox stress-testing.",
    devices:
      "Fab utilization and memory pricing amplify modest volume shifts into large gross-profit swings; set to 1.7 to reflect manufacturing leverage.",
    systems:
      "Downstream hardware and assembly gross profits typically fluctuate less in percentage terms than upstream fabs; set to 0.45.",
  },
}

export const judgmentEn = {
  "inventory-sequence": {
    title: "Inventory ordering: upstream memory inventory grows slower than downstream OEMs",
    claim:
      "Year-over-year growth in SK hynix ending inventory at calendar year-end 2026 (vs. end-2025) will be strictly lower than Dell's FY2027 ending-inventory growth (vs. FY2026).",
    notClaimed: [
      "Does not compare inventory turnover days or months of supply, which are not tracked in this dataset.",
      "Excludes Samsung's consolidated group inventory, Apple's inventory, and SUMCO's qualitative customer-stock commentary.",
      "Makes no normative claim about whose inventory level is 'healthy'—only which of two defined YoY growth rates comes in lower.",
    ],
    observedBasis: [
      "SK hynix ending inventory stood at KRW 14,289,390 million on 2025-12-31 (up from KRW 13,313,937 million on 2024-12-31).",
      "Dell ending inventory rose from USD 3.622 billion at FY2024-end (2024-02-02) to USD 6.716 billion at FY2025-end (2025-01-31); note that the rule's denominator for Dell is FY2026 ending inventory, which was not yet filed at compilation.",
    ],
    rule: "Let S be SK hynix ending inventory on 2026-12-31 (KRW millions) against baseline B = 14,289,390, and let D1, D2 be Dell ending inventory for FY2026 and FY2027 (USD millions). Confirmed if and only if S/B − 1 < D2/D1 − 1. Missing filings score as Incomplete; negative inventory or D1 ≤ 0 renders the rule inapplicable.",
    inputs: [
      {
        label: "SK hynix ending inventory (2026-12-31)",
        unit: "KRW millions",
        hint: "Match the baseline unit (e.g., 14289390 in millions of won—do not enter 14.29 trillion).",
      },
      {
        label: "Dell FY2026 ending inventory",
        unit: "USD millions",
        hint: "Fiscal year closes late January 2026; enter in USD millions (e.g., 6716).",
      },
      {
        label: "Dell FY2027 ending inventory",
        unit: "USD millions",
        hint: "Enter reported ending inventory once Dell files its FY2027 Form 10-K.",
      },
    ],
  },
  "capex-inflection": {
    title: "Capex divergence: silicon-wafer capex stays subdued while foundry capex tops 2025",
    claim:
      "SUMCO's 2026 acceptance-basis capex stays below its 2024 level of JPY 214.927 billion, while TSMC's 2026 full-year capex exceeds its 2025 level of USD 40.9 billion.",
    notClaimed: [
      "Never converts SUMCO and TSMC capex into a single currency to rank them—each is measured strictly against its own history.",
      "Does not call a cycle peak or extrapolate to Samsung or SK hynix spending.",
      "Does not count SK hynix's unrecorded capital commitments as period capex.",
    ],
    observedBasis: [
      "SUMCO acceptance-basis capex: JPY 315.4 billion in 2023, JPY 214.927 billion (JPY 214,927 million) in 2024, and JPY 79.9 billion in 2025.",
      "TSMC consolidated capex: USD 30.45 billion in 2023, USD 29.76 billion in 2024, and USD 40.90 billion in 2025.",
    ],
    rule: "Confirmed if and only if SUMCO 2026 acceptance-basis capex < JPY 214.927 billion (2,149.27 oku yen) and TSMC 2026 capex > USD 40.9 billion. Exact boundary ties count as Rejected; a single company's filing alone stays Incomplete; negative values do not apply.",
    inputs: [
      {
        label: "SUMCO 2026 acceptance-basis capex",
        unit: "100M JPY (oku)",
        hint: "2025 was 799; enter in hundreds of millions of yen (oku), not millions.",
      },
      {
        label: "TSMC 2026 full-year capex",
        unit: "USD billions",
        hint: "2025 was 40.90; enter in USD billions (e.g., 40.9).",
      },
    ],
  },
  "margin-path": {
    title: "Margin band: TSMC's 2026 full-year gross margin lands between two historical benchmarks",
    claim:
      "TSMC's 2026 full-year consolidated gross margin will finish above full-year 2024's 56.1% and below 4Q25's single-quarter high of 62.3%.",
    notClaimed: [
      "Does not treat 2025's 59.9% full-year gross margin as a permanent floor.",
      "Never mixes the single-quarter 62.3% print into the annual time series.",
      "Makes no projection for Micron or SK hynix margins.",
    ],
    observedBasis: [
      "TSMC full-year consolidated gross margin: 54.4% in 2023, 56.1% in 2024, and 59.9% in 2025.",
      "4Q25 single-quarter gross margin reached 62.3% (per the 4Q25 Management Report), serving as the upper benchmark here.",
    ],
    rule: "Confirmed if and only if 56.1 < 2026 full-year gross margin < 62.3 (in percentage points). Landing exactly on 56.1 or 62.3 counts as Rejected; enter percentage points such as 59.9 rather than a decimal ratio like 0.599.",
    inputs: [
      {
        label: "TSMC 2026 full-year gross margin",
        unit: "pct points (%)",
        hint: "Enter 59.9 for 59.9%—do not enter 0.599.",
      },
    ],
  },
}

type MetricEn = { definition: string; gap: string | null }
type AnchorEn = { label: string; value: string; caution: string }

export interface CompanyEn {
  role: string
  exposure: string
  windowNote: string | null
  risks: string[]
  anchors: AnchorEn[]
  metrics: Record<string, MetricEn>
}

export const companyEn: Record<string, CompanyEn> = {
  asml: {
    role: "Lithography systems (EUV & DUV)",
    exposure:
      "Fab expansion budgets at TSMC, Samsung, Intel, and memory makers drive ASML's system billings; ASML's own capex covers R&D cleanrooms and precision assembly rather than wafer capacity.",
    windowNote: null,
    risks: [
      "Tool deliveries depend on both export-control licensing and customer fab shell readiness.",
      "Revenue is concentrated among a small group of leading-edge logic and memory fabs.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Full-year net sales", gap: null },
      grossProfit: { definition: "Full-year gross profit", gap: null },
      grossMargin: { definition: "Gross margin (gross profit ÷ net sales)", gap: null },
      capex: { definition: "Purchases of property, plant, and equipment", gap: null },
      inventory: { definition: "Ending inventory", gap: null },
      orders: { definition: "Order backlog", gap: "Backlog definitions vary across toolmakers; left blank for consistency." },
      capacity: { definition: "Capacity", gap: "Tool assembly capacity does not map to downstream wafer starts." },
    },
  },
  amat: {
    role: "Deposition, etch, ion implant & wafer-fab systems",
    exposure:
      "Broadest process-tool portfolio across foundry, logic, and memory steps, paired with recurring spares and fab services (AGS).",
    windowNote: null,
    risks: [
      "Sharp swings in memory customers' capex amplify tool revenue volatility.",
      "US export licensing rules constrain shipments of certain advanced tools to China.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Full-year net revenue", gap: null },
      grossProfit: { definition: "GAAP gross profit", gap: null },
      grossMargin: { definition: "Gross margin (gross profit ÷ net revenue)", gap: null },
      capex: { definition: "Capital expenditures", gap: null },
      inventory: { definition: "Ending inventory, net", gap: null },
      orders: { definition: "Order backlog", gap: "No comparable backlog series included." },
      capacity: { definition: "Capacity", gap: "No standardized physical capacity or utilization metric." },
    },
  },
  lrcx: {
    role: "Wafer etch & deposition systems",
    exposure:
      "Leading franchise in plasma etch with heavy revenue exposure to 3D NAND and DRAM capex cycles; June fiscal year-end maps to the same calendar year.",
    windowNote: null,
    risks: [
      "Earnings are highly sensitive to memory makers' capex cuts and restarts.",
      "Share gains hinge on transitions to advanced packaging (HBM) and backside power delivery.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Full-year revenue", gap: null },
      grossProfit: { definition: "GAAP gross profit", gap: null },
      grossMargin: { definition: "Gross margin (gross profit ÷ revenue)", gap: null },
      capex: { definition: "Capital expenditures", gap: null },
      inventory: { definition: "Ending inventory, net", gap: null },
      orders: { definition: "Order backlog", gap: "No comparable backlog series included." },
      capacity: { definition: "Capacity", gap: "No standardized physical capacity or utilization metric." },
    },
  },
  kla: {
    role: "Process control, metrology & defect inspection",
    exposure:
      "Dominates wafer yield inspection and metrology with the highest gross margins among major WFE peers; finer geometries require denser inspection per wafer pass.",
    windowNote: null,
    risks: [
      "Carries high R&D intensity on a smaller revenue base than the three larger tool peers.",
      "Push-outs in leading-edge foundry or DRAM node ramps directly defer high-margin inspection shipments.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Full-year revenue", gap: null },
      grossProfit: { definition: "GAAP gross profit", gap: null },
      grossMargin: { definition: "Gross margin (gross profit ÷ revenue)", gap: null },
      capex: { definition: "Capital expenditures", gap: null },
      inventory: { definition: "Ending inventory, net", gap: null },
      orders: { definition: "Order backlog", gap: "No comparable backlog series included." },
      capacity: { definition: "Capacity", gap: "No standardized physical capacity or utilization metric." },
    },
  },
  nvda: {
    role: "GPUs & data-center AI accelerated computing",
    exposure:
      "Flagship fabless designer pairing TSMC leading-edge foundry wafers and HBM into data-center AI accelerators and systems; late-January year-end maps to the prior calendar year.",
    windowNote: null,
    risks: [
      "Data-center demand is concentrated among a small number of hyperscale cloud customers.",
      "Shipment growth is gated by CoWoS advanced packaging and HBM supply availability.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Full-year revenue", gap: null },
      grossProfit: { definition: "GAAP gross profit", gap: null },
      grossMargin: { definition: "Gross margin (gross profit ÷ revenue)", gap: null },
      capex: { definition: "Purchases of productive assets", gap: null },
      inventory: { definition: "Ending inventory, net", gap: null },
      orders: { definition: "Order backlog", gap: "10-K filings do not break out a comparable order backlog series." },
      capacity: { definition: "Capacity", gap: "Fabless model—manufacturing capacity and utilization do not apply." },
    },
  },
  avgo: {
    role: "Custom AI accelerators (XPUs), networking silicon & infrastructure software",
    exposure:
      "Combines merchant networking and custom AI ASICs with VMware enterprise software; consolidating VMware from FY2024 stepped up both revenue and gross-profit levels.",
    windowNote:
      "VMware consolidated starting FY2024—the sharp YoY jump in revenue and gross profit largely reflects M&A scope rather than organic chip growth.",
    risks: [
      "Custom AI ASIC programs depend on a handful of hyperscale cloud customers.",
      "High-margin VMware software lifts consolidated gross margin above pure semiconductor levels.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Full-year net revenue", gap: null },
      grossProfit: { definition: "GAAP gross profit", gap: null },
      grossMargin: { definition: "Gross margin (gross profit ÷ net revenue)", gap: null },
      capex: { definition: "Purchases of property and equipment", gap: null },
      inventory: { definition: "Ending inventory", gap: null },
      orders: { definition: "Order backlog", gap: "No comparable backlog series included." },
      capacity: { definition: "Capacity", gap: "Primarily fabless—wafer capacity and utilization left blank." },
    },
  },
  amd: {
    role: "Server & client CPUs, GPUs & adaptive SoCs",
    exposure:
      "Fabless designer reliant on TSMC leading-edge nodes; EPYC server CPUs and Instinct data-center GPUs drive growth while gross margin shifts with segment mix.",
    windowNote: null,
    risks: [
      "Competes head-to-head against Nvidia's software and hardware ecosystem in AI accelerators.",
      "Embedded and gaming console segments remain exposed to inventory digestion cycles.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Full-year net revenue", gap: null },
      grossProfit: { definition: "GAAP gross profit", gap: null },
      grossMargin: { definition: "Gross margin (gross profit ÷ net revenue)", gap: null },
      capex: { definition: "Purchases of property and equipment", gap: null },
      inventory: { definition: "Ending inventory, net", gap: null },
      orders: { definition: "Order backlog", gap: "No comparable backlog series included." },
      capacity: { definition: "Capacity", gap: "Fabless model—manufacturing capacity and utilization do not apply." },
    },
  },
  qcom: {
    role: "Mobile SoCs, RF front-end, automotive/IoT silicon & patent licensing",
    exposure:
      "Pairs fabless chip sales (QCT) with high-margin wireless patent licensing (QTL); because Qualcomm omits a gross-profit line on its income statement, gross profit is derived as revenue minus cost of revenues.",
    windowNote: null,
    risks: [
      "Mature global smartphone volumes and customer modem insourcing weigh on medium-term handset growth.",
      "Licensing carries very wide margins but tracks overall handset units.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Full-year total revenue", gap: null },
      grossProfit: { definition: "Total revenue minus cost of revenues (derived from 10-K)", gap: null },
      grossMargin: { definition: "(Revenue − cost of revenues) ÷ revenue", gap: null },
      capex: { definition: "Purchases of property and equipment", gap: null },
      inventory: { definition: "Ending inventory, net", gap: null },
      orders: { definition: "Order backlog", gap: "No comparable backlog series included." },
      capacity: { definition: "Capacity", gap: "Fabless model—manufacturing capacity and utilization do not apply." },
    },
  },
  "shin-etsu": {
    role: "Silicon wafers, photoresists & mask blanks (Electronic Materials segment)",
    exposure:
      "Tracked via Electronic Materials segment sales and operating profit; the segment also houses rare-earth magnets, while consolidated group chemicals (PVC) are excluded.",
    windowNote:
      "Fiscal year ended 2025-03-31 maps to calendar 2024 on axisYear and predates the second-half 2025 memory recovery.",
    risks: [
      "Electronic Materials bundles rare-earth magnets and mask blanks alongside silicon wafers.",
      "Consolidated group capex is dominated by PVC chemicals rather than wafer expansion.",
      "Segment gross profit is not disclosed, so Shin-Etsu enters the operating-profit pool.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Electronic Materials segment sales", gap: null },
      operatingProfit: { definition: "Electronic Materials segment operating profit (not gross profit)", gap: null },
      grossMargin: {
        definition: "Electronic Materials segment margin",
        gap: "Segment gross profit is undisclosed; dashed lines on margin charts reflect an operating-margin proxy.",
      },
      capex: {
        definition: "Electronic Materials segment capex",
        gap: "Standalone segment capex is disclosed only for FY2025/3; FY2022/3–FY2025/3 group totals (2,139 / 3,180 / 4,068 / 4,346 × 100M JPY) include PVC and are excluded.",
      },
      inventory: { definition: "Inventory", gap: "Wafer-specific segment inventory is undisclosed; left blank." },
      orders: { definition: "Order backlog", gap: "No quantifiable order backlog disclosed." },
      capacity: { definition: "Wafer capacity", gap: "Installed wafer capacity and utilization are undisclosed." },
    },
  },
  sumco: {
    role: "Semiconductor silicon wafers (single-segment pure play)",
    exposure: "Consolidated statements reflect silicon wafers almost exclusively; management describes customer wafer stock qualitatively without publishing months of supply.",
    windowNote: null,
    risks: [
      "In 2025 flat revenue met rising depreciation, compressing operating profit nearly to breakeven.",
      "Tight leading-edge epitaxial wafer demand coexists with lingering mature-node wafer inventory.",
      "2023 operating profit is backed out from oral YoY remarks at the earnings briefing (rounded to JPY billions).",
    ],
    anchors: [
      {
        label: "Customer wafer inventory",
        value: "Months of supply undisclosed",
        caution:
          "Management noted logic-customer wafer stock had not meaningfully declined and explicitly declined to publish an inventory-months chart.",
      },
    ],
    metrics: {
      revenue: { definition: "Consolidated net sales", gap: null },
      grossProfit: { definition: "Consolidated gross profit", gap: "2022 and 2023 gross-profit lines were not included in this extract." },
      grossMargin: { definition: "Gross profit ÷ net sales", gap: null },
      operatingProfit: { definition: "Consolidated operating profit", gap: null },
      capex: { definition: "Acceptance-basis capital expenditure", gap: null },
      inventory: { definition: "Own book inventory", gap: "Own balance-sheet inventory was omitted here; customer stock is qualitative only." },
      orders: { definition: "Order backlog", gap: "Long-term contracts are discussed qualitatively without backlog totals." },
      capacity: { definition: "Wafer capacity", gap: "Monthly wafer capacity and utilization are undisclosed; lower capex does not equal lower utilization." },
    },
  },
  entegis: {
    role: "Microcontamination filtration, specialty chemicals & wafer carriers",
    exposure: "Concentrated in unit-driven semiconductor fab consumables; tracks fab wafer starts rather than silicon-wafer contract pricing.",
    windowNote: null,
    risks: [
      "2023 operating profit was skewed by goodwill impairment and an alliance-termination gain.",
      "Margins track filtration and specialty-material product mix rather than bulk wafer prices.",
      "Consumable product lines have no single physical capacity denominator.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Consolidated net sales", gap: null },
      grossProfit: { definition: "GAAP gross profit", gap: null },
      grossMargin: { definition: "GAAP gross profit ÷ net sales (full-year basis)", gap: null },
      capex: { definition: "Cash paid for property, plant, and equipment", gap: null },
      inventory: { definition: "Ending inventory, net", gap: null },
      orders: { definition: "Order backlog", gap: "Order backlog is undisclosed." },
      capacity: { definition: "Capacity", gap: "No standardized capacity or utilization metric." },
    },
  },
  "tokyo-ohka": {
    role: "Semiconductor photoresists & high-purity process chemicals",
    exposure: "Covers consolidated sales and gross profit across photoresists and electronic chemicals; series currently ends at calendar 2024.",
    windowNote:
      "Latest included period is FY2024 (calendar 2024); FY2025 actuals are not yet entered, and prior management guidance is excluded.",
    risks: [
      "FY2024 figures come from a secondary transcript of the earnings presentation—verify against original TDnet filings before citing.",
      "2023 sales were backed out from management's stated +23.8% YoY growth rate.",
      "USD conversion borrows peer SUMCO's 2024 average JPY/USD rate rather than a company-reported USD column.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Consolidated net sales", gap: "FY2025 actuals are not yet included." },
      grossProfit: { definition: "Consolidated gross profit", gap: null },
      grossMargin: { definition: "Gross profit ÷ net sales", gap: null },
      operatingProfit: { definition: "Consolidated operating profit", gap: "Included for 2024 only." },
      capex: {
        definition: "Capital expenditure",
        gap: "Briefing slides noted expansions in Kumamoto and Korea without providing a full-year capex total.",
      },
      inventory: { definition: "Inventory", gap: "Not included in this extract." },
      orders: { definition: "Order backlog", gap: "Undisclosed." },
      capacity: { definition: "Photoresist capacity", gap: "No physical capacity figure disclosed." },
    },
  },
  tsmc: {
    role: "Pure-play wafer foundry & advanced packaging",
    exposure:
      "Consolidated statements reflect foundry wafers and advanced packaging almost exclusively, making TSMC the cleanest manufacturing benchmark in the sample.",
    windowNote: null,
    risks: [
      "Wafer shipments measure realized output, not installed fab capacity.",
      "4Q25's 62.3% single-quarter gross margin must not be conflated with full-year 2025's 59.9%.",
      "Order backlog is undisclosed, and margin dilution from overseas fabs is not broken out as a standalone series.",
    ],
    anchors: [
      {
        label: "4Q25 single-quarter gross margin",
        value: "62.3%",
        caution:
          "Single-quarter figure (full-year 2025 was 59.9%); serves strictly as the upper bound for Judgment 3 and is excluded from the annual series.",
      },
    ],
    metrics: {
      revenue: { definition: "Disclosed full-year net revenue in USD", gap: null },
      grossProfit: { definition: "Disclosed USD revenue × disclosed full-year gross margin", gap: null },
      grossMargin: { definition: "Full-year consolidated gross margin", gap: null },
      capex: { definition: "Consolidated capital expenditure", gap: null },
      inventory: { definition: "Consolidated ending inventory", gap: null },
      waferShipments: { definition: "12-inch equivalent wafer shipments (output, not capacity)", gap: "2023 shipment volume was not included in this extract." },
      orders: { definition: "Order backlog", gap: "TSMC does not disclose customer order or backlog totals." },
      capacity: {
        definition: "Installed capacity / utilization",
        gap: "Management noted higher utilization in 2025 without publishing a percentage rate.",
      },
    },
  },
  samsung: {
    role: "Device Solutions (DS): memory, foundry & System LSI",
    exposure:
      "Uses DS semiconductor segment revenue and operating profit only; consolidated group totals include handsets, displays, and Harman automotive electronics.",
    windowNote: null,
    risks: [
      "Samsung does not disclose standalone DS gross margin.",
      "DS segment sales include inter-segment transfers and cannot be summed with group totals.",
      "Consolidated group inventory includes mobile phones and appliances rather than pure chip stock.",
    ],
    anchors: [
      {
        label: "Consolidated group gross margin",
        value: "38.0% in 2024; 39.4% in 2025",
        caution: "Reflects the entire conglomerate including mobile and display divisions—not semiconductor gross margin.",
      },
    ],
    metrics: {
      revenue: { definition: "DS segment sales (including inter-segment transfers)", gap: null },
      operatingProfit: { definition: "DS segment operating profit (not gross profit)", gap: null },
      grossMargin: {
        definition: "DS gross margin",
        gap: "Undisclosed at the DS segment level; group gross margin is excluded.",
      },
      capex: {
        definition: "DS semiconductor capex",
        gap: "Earnings slides lacked a directly enterable full-year DS capex figure, and third-party broker estimates are excluded.",
      },
      inventory: {
        definition: "Semiconductor inventory",
        gap: "Consolidated inventory (KRW 52.64T end-2025; KRW 51.75T end-2024) includes non-chip divisions and is excluded.",
      },
      orders: { definition: "Order backlog", gap: "Undisclosed." },
      capacity: { definition: "Wafer capacity", gap: "Monthly wafer capacity and utilization are undisclosed." },
    },
  },
  "sk-hynix": {
    role: "DRAM (including HBM) & NAND memory",
    exposure:
      "Pure-play memory manufacturer; the 2023 downturn loss year is omitted here to avoid relying on an unverified secondary USD rate.",
    windowNote: null,
    risks: [
      "Period capex is left blank because annual-report footnotes list future contracted commitments rather than period cash capex.",
      "KRW-to-USD conversion borrows Samsung Electronics' annual-report presentation rate.",
      "Omitting 2023 leaves the prior memory trough as a visible gap on multi-year charts.",
    ],
    anchors: [
      {
        label: "Unrecorded contracted capex commitments",
        value: "KRW 6,667,863 million end-2025; KRW 8,837,748 million end-2024",
        caution: "Represents post-balance-sheet capital commitments rather than period capex, so it is kept out of the capex series.",
      },
    ],
    metrics: {
      revenue: { definition: "Consolidated revenue", gap: "2023 was omitted from this extract." },
      grossProfit: { definition: "Consolidated gross profit", gap: null },
      grossMargin: { definition: "Gross profit ÷ revenue", gap: null },
      capex: {
        definition: "Period capital expenditure",
        gap: "Footnotes disclose future contracted commitments rather than period additions; see Reference benchmarks.",
      },
      inventory: { definition: "Ending inventory, net", gap: null },
      orders: { definition: "Order backlog", gap: "Order backlog is undisclosed." },
      capacity: { definition: "Wafer capacity / utilization", gap: "Monthly wafer capacity is undisclosed." },
    },
  },
  micron: {
    role: "DRAM & NAND memory",
    exposure: "Pure-play memory maker closing its fiscal year near late August (exact dates per Form 10-K cover).",
    windowNote: "FY2025 ended late August 2025—roughly one quarter ahead of calendar-year peers like TSMC.",
    risks: [
      "Uses GAAP gross profit rather than management's Non-GAAP presentation.",
      "Missing FY2024 capex and multi-year inventory extracts leave YoY comparisons blank for those pairs.",
      "August fiscal year-end shifts cycle timing by roughly one quarter versus December filers.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "GAAP revenue", gap: "FY2023 was omitted from this extract." },
      grossProfit: { definition: "GAAP gross profit", gap: null },
      grossMargin: { definition: "Reported GAAP gross margin", gap: null },
      capex: { definition: "Net capital expenditures", gap: "FY2024 net capex was omitted from this extract." },
      inventory: { definition: "Ending inventory", gap: "Ending inventory was not included in the earnings-release extract." },
      orders: { definition: "Order backlog", gap: "Undisclosed." },
      capacity: { definition: "Wafer capacity / utilization", gap: "Monthly wafer capacity and utilization are undisclosed." },
    },
  },
  apple: {
    role: "Consumer hardware ecosystem & in-house silicon design",
    exposure:
      "Includes hardware Products net sales and gross profit only; high-margin Services are excluded so digital subscriptions don't masquerade as downstream hardware profit.",
    windowNote: "Late-September fiscal year-end; hardware gross profit reflects brand equity and system integration, not merchant chip manufacturing.",
    risks: [
      "Consolidated gross margin is buoyed by USD 109.2B of FY2025 Services revenue excluded from this hardware pool.",
      "Semiconductor bill-of-materials cost inside Products cost of sales is not broken out.",
      "Hardware-specific capex and ending inventory were omitted from this extract.",
    ],
    anchors: [
      {
        label: "FY2025 consolidated vs. Services split",
        value: "Consolidated revenue USD 416.161B; Services revenue USD 109.158B; consolidated gross profit USD 195.201B",
        caution: "Services gross profit (USD 109.158B minus USD 26.844B cost) stays outside the downstream hardware pool.",
      },
    ],
    metrics: {
      revenue: { definition: "Products net sales (excluding Services)", gap: null },
      grossProfit: { definition: "Products net sales minus Products cost of sales", gap: null },
      grossMargin: { definition: "Products gross profit ÷ Products net sales", gap: null },
      capex: { definition: "Capital expenditure", gap: "Not included in this extract." },
      inventory: { definition: "Ending inventory", gap: "Not included in this extract." },
      orders: { definition: "Order backlog", gap: "Undisclosed." },
      capacity: { definition: "Wafer capacity", gap: "Hardware brands do not operate wafer fabs." },
    },
  },
  "hon-hai": {
    role: "Electronics manufacturing services (EMS & AI server assembly)",
    exposure: "Massive assembly and server-integration revenue paired with ~6% gross margins—structurally distinct from branded hardware OEMs.",
    windowNote: "2025 revenue uses the preliminary release's rounded TWD 8.1 trillion; 2024 includes gross margin without a matching unrounded revenue base.",
    risks: [
      "Top-line rounding in the preliminary release carries through to USD profit-pool conversions.",
      "TWD-to-USD conversion borrows the rate implied by TSMC's dual-currency revenue rather than a Hon Hai filing rate.",
      "Ending inventory and capex were not available in the preliminary release extract.",
    ],
    anchors: [
      {
        label: "2025 operating & net margins",
        value: "Operating profit TWD 259.2B (3.20% margin); net margin 2.34%",
        caution: "Compare against 2024's 2.92% operating margin and 2.23% net margin—distinct from gross margin (6.15%).",
      },
    ],
    metrics: {
      revenue: {
        definition: "Consolidated revenue",
        gap: "Preliminary release gave rounded TWD 8.1T (+18% YoY) without an unrounded 2024 revenue figure.",
      },
      grossProfit: { definition: "Consolidated gross profit", gap: null },
      grossMargin: { definition: "Consolidated gross margin", gap: null },
      capex: { definition: "Capital expenditure", gap: "Not included in the preliminary release extract." },
      inventory: { definition: "Ending inventory", gap: "Not included in this extract." },
      orders: { definition: "Order backlog", gap: "No quantifiable backlog disclosed." },
      capacity: { definition: "Wafer capacity", gap: "EMS assemblers do not operate wafer fabs." },
    },
  },
  dell: {
    role: "Commercial PCs, enterprise servers & storage infrastructure",
    exposure: "Consolidates Client Solutions (PCs) and Infrastructure Solutions (servers/storage); FY2025 ended 2025-01-31, placing eleven months in calendar 2024.",
    windowNote: "FY2025 closed 2025-01-31 and maps to calendar 2024 on axisYear rather than TSMC's calendar 2025.",
    risks: [
      "Higher ending inventory coincided with AI server component staging and should not be misread as a consumer PC glut.",
      "Reported capex bundles capitalized software development costs alongside physical equipment.",
      "Fiscal-year numbering runs one year ahead of the primary calendar operating window.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Consolidated net revenue", gap: null },
      grossProfit: { definition: "GAAP gross profit", gap: null },
      grossMargin: { definition: "Reported gross margin", gap: null },
      capex: { definition: "Capital expenditures and capitalized software development costs, net", gap: null },
      inventory: { definition: "Consolidated ending inventory", gap: null },
      orders: { definition: "Order backlog", gap: "Server backlog is not tracked as a standardized series here." },
      capacity: { definition: "Wafer capacity", gap: "Server and PC OEMs do not operate wafer fabs." },
    },
  },
  lenovo: {
    role: "PCs, enterprise infrastructure & IT solutions/services",
    exposure: "Consolidates PCs and servers alongside higher-margin IT services, so consolidated gross margin is not a pure hardware figure.",
    windowNote: "Fiscal year ended 2025-03-31 maps to calendar 2024 on axisYear.",
    risks: [
      "Solutions and services lift consolidated gross profit without a standalone hardware-margin split in the release.",
      "Ending inventory and capex were omitted from the earnings-release extract.",
      "March year-end trails December semiconductor peers by one quarter.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Consolidated revenue", gap: null },
      grossProfit: { definition: "Consolidated gross profit", gap: null },
      grossMargin: { definition: "Reported consolidated gross margin", gap: null },
      capex: { definition: "Capital expenditure", gap: "Not included in the earnings-release extract." },
      inventory: { definition: "Ending inventory", gap: "Not included in this extract." },
      orders: { definition: "Order backlog", gap: "Undisclosed." },
      capacity: { definition: "Wafer capacity", gap: "Hardware OEMs do not operate wafer fabs." },
    },
  },
}
