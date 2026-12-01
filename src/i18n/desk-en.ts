import type { SegmentId } from "../lib/types.ts"

export const metaEn = {
  vintage:
    "Each company's latest full fiscal year included here, through calendar 2025 or a fiscal year ending in 2025. 2026 is not backfilled.",
  alignment:
    "axisYear is the calendar year that contains most of that fiscal year's months. fiscalYear is the company's own fiscal-year number. Shin-Etsu and Lenovo (March year-end) and Dell (January year-end) fall in the prior calendar year on axisYear. Charts default to axisYear.",
  notInScope: [
    "Assembly and test (ASE, Amkor)",
    "EDA / IP (Synopsys, Cadence, ARM)",
    "Power and analog discretes beyond memory",
    "Screening, backtests, target prices, and paper trading",
  ],
}

export const gapsEn: { topic: string; detail: string }[] = [
  {
    topic: "Capacity and utilization",
    detail:
      "None of the twelve companies has an aligned installed-capacity or utilization series, so capacity stays blank. TSMC's 2024 and 2025 12-inch equivalent wafer shipments are output. They sit in waferShipments and appear as a proxy only after you check the box.",
  },
  {
    topic: "Orders",
    detail:
      "There is no order, shipment-commitment, or book backlog amount. TSMC does not disclose orders. SUMCO discussed long-term contracts and the direction of customer inventory, and said on the 2025 briefing that it would not show months of inventory. Those remarks were not turned into numbers.",
  },
  {
    topic: "Selling price",
    detail:
      "There is no ASP and no price index for wafers, DRAM, or foundry. Price appears only in the companies' qualitative remarks.",
  },
  {
    topic: "Capital-expenditure gaps",
    detail:
      "What SK hynix discloses in the annual report is contracted capital-expenditure commitments not yet recorded (KRW 6.67 trillion at the end of 2025, KRW 8.84 trillion at the end of 2024), not spending in the period, so it is not written into capital expenditure. Micron includes only FY2025 net capital expenditure. Shin-Etsu includes only Electronic Materials capital expenditure for the year ended March 2025. Group spending includes PVC and is not drawn in the materials series.",
  },
  {
    topic: "Inventory gaps",
    detail:
      "Samsung's consolidated inventory includes phones and displays and is not treated as device inventory. Inventory amounts for Apple, Micron, Shin-Etsu, SUMCO, Tokyo Ohka, Lenovo, and Hon Hai were not in a checkable extract this time and stay blank. Dell's inventory is systems inventory.",
  },
  {
    topic: "Bases that cannot be added",
    detail:
      "Gross profit and operating profit are summed apart. Samsung DS sales include inter-segment transactions. Apple contributes product gross profit only; services gross profit stays out of the pool. Hon Hai's 2025 revenue is the press release's 8.1 trillion, rounded.",
  },
  {
    topic: "Exchange rates",
    detail:
      "Dollar comparisons use a rate the company itself disclosed, or a borrowed rate that is labeled. SK hynix borrows the presentation rate in Samsung's annual report. Tokyo Ohka borrows SUMCO's 2024 average rate. Hon Hai borrows the rate implied by TSMC's revenue in two currencies. Shin-Etsu Electronic Materials borrows the group dollar column at about 150 yen.",
  },
  {
    topic: "Tokyo Ohka 2025",
    detail:
      "What is included is FY2024. FY2025 actuals are not written in. The company gave a next-year forecast in the FY2024 briefing. A forecast is not an actual, so it is not in the table.",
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
      "Wafer-fab equipment. The money foundries and memory makers spend on tools becomes revenue at ASML, Applied Materials, Lam, and KLA. This layer leads the capacity build-out it enables.",
    profitChange: [
      "From 2022 to 2024 equipment revenue rose across the sample while gross margin held in a 45% to 61% band, with KLA at the top. Equipment gross profit swings less than memory but leads the manufacturing layer.",
    ],
    capacityRhythm: [
      "The equipment makers' own capital expenditure is small and is mostly research and plant. It is not the industry capacity signal. That signal lives in the manufacturing layer's capital expenditure, which this layer's revenue mirrors.",
    ],
    risks: [
      "Export controls restrict some leading-edge tool shipments to China.",
      "There is a delivery lag between order and revenue, so one quarter of revenue is not the order pace.",
    ],
    leftOut:
      "The equipment makers do not disclose an installed-capacity basis that aligns with manufacturing capacity, so order and backlog amounts stay blank.",
  },
  materials: {
    summary:
      "Silicon wafers, photoresists, and the filters, chemicals, and carriers a fab consumes. This layer sells process materials and substrates, not the chip itself.",
    profitChange: [
      "SUMCO's 2025 revenue was JPY 409.7 billion, only a little above JPY 396.6 billion in 2024, but gross profit fell from JPY 72.7 billion to JPY 54.5 billion and operating profit from JPY 36.9 billion to JPY 1.3 billion. Depreciation rose to JPY 115.6 billion. Revenue stuck, profit collapsed: that is the clearest 2025 observation in this layer.",
      "Shin-Etsu Electronic Materials operating profit rose from JPY 272.1 billion in the year to March 2024 to JPY 324.8 billion in the year to March 2025. That year ends in March 2025 and does not cover the memory-price rise in the second half of 2025. The segment also includes rare-earth magnets and mask blanks. It is not pure silicon wafers.",
      "Entegris gross profit fell from USD 1.487 billion in 2024 to USD 1.420 billion in 2025, following weaker sales. Tokyo Ohka stops at 2024 gross profit of JPY 73.4 billion.",
    ],
    capacityRhythm: [
      "SUMCO acceptance-basis capital expenditure fell from JPY 315.4 billion in 2023 to JPY 214.9 billion in 2024 and JPY 79.9 billion in 2025. That is a spending rhythm, not utilization and not monthly wafer starts.",
      "Shin-Etsu disclosed only Electronic Materials capital expenditure of JPY 245.5 billion for the year to March 2025. Earlier years of group capital expenditure include infrastructure materials and are not drawn in this series. None of the four companies has installed capacity.",
    ],
    risks: [
      "A long-term contract can lock shipments. It does not lock profit. SUMCO in 2025 is that split.",
      "Leading-edge wafers and mature-node wafers are not the same demand. The company did not give a customer inventory figure that could be entered.",
      "Neither Shin-Etsu nor Tokyo Ohka is a single-product company. Segment or consolidated figures mix in neighboring businesses.",
    ],
    leftOut: "Lithography, deposition, etch, and metrology tools are not in this segment. They are the equipment layer above it, which this desk now tracks separately.",
  },
  devices: {
    summary:
      "Foundry and memory. The sample is TSMC, Samsung DS, SK hynix, and Micron. Profit is sensitive to price and utilization, but utilization itself has no figure.",
    profitChange: [
      "TSMC's US-dollar revenue went from USD 69.3 billion in 2023 to USD 90.1 billion in 2024 and USD 122.4 billion in 2025. Full-year gross margin was 54.4%, 56.1%, and 59.9%. Fourth-quarter 2025 gross margin of 62.3% is a single-quarter anchor and does not enter the full-year series.",
      "SK hynix gross profit rose from KRW 31.83 trillion in 2024 to KRW 58.69 trillion in 2025, and gross margin from about 48.1% to 60.4%. Micron's GAAP gross margin went from 22.4% in FY2024 to 39.8% in FY2025. The fiscal year ends around August.",
      "Samsung DS operating profit went from a loss of KRW 14.9 trillion in 2023 to KRW 15.1 trillion in 2024 and KRW 24.9 trillion in 2025. DS has no gross margin. Sales include inter-segment transactions and cannot be added to consolidated revenue.",
    ],
    capacityRhythm: [
      "TSMC capital expenditure was USD 30.45 billion in 2023, USD 29.76 billion in 2024, and USD 40.90 billion in 2025. 12-inch equivalent shipments went from 12.9 million wafers in 2024 to 15.0 million in 2025. That is output. The company attributed part of the 2025 gross-margin rise to utilization, but it did not give utilization.",
      "Micron includes only FY2025 net capital expenditure of USD 13.8 billion. Samsung and SK hynix wafer capacity (thousands of wafers a month) and current-period capital expenditure are not written in.",
    ],
    risks: [
      "Memory prices amplify profit. The rise from 2023 to 2025 cannot be extrapolated into a platform.",
      "Samsung DS sits in a group with phones and displays. Consolidated inventory and consolidated gross margin are not a semiconductor basis.",
      "TSMC mentioned overseas fabs diluting gross margin, but that is not a separate series.",
      "The four year-ends do not line up. Micron is near August.",
    ],
    leftOut:
      "A fabless designer such as Nvidia is not in the device segment. Designers sit in their own layer and buy the capacity this segment builds.",
  },
  design: {
    summary:
      "Fabless design. These companies build no fabs; they turn TSMC's leading-edge capacity and HBM into high-margin chips. Nvidia, Broadcom, AMD, and Qualcomm carry gross margins above the systems layer and above most of manufacturing.",
    profitChange: [
      "AI compute pushed design-layer gross profit to the top of the chain: Nvidia's gross margin passed 70%, and Broadcom's rose further after VMware consolidated. This layer is the largest weight in the chain's profit pool.",
    ],
    capacityRhythm: [
      "The design layer's own capital expenditure is tiny, mostly research and its own data centers. The capital-expenditure cycle is not here; it sits in the foundries and memory makers these designers order from.",
    ],
    risks: [
      "Revenue depends heavily on a few hyperscale cloud customers.",
      "Advanced-packaging and HBM supply constraints can cap deliveries.",
    ],
    leftOut:
      "Fabless designers own no manufacturing capacity, so utilization and capacity bases do not apply and stay blank.",
  },
  systems: {
    summary:
      "Branded hardware, electronics manufacturing services, and servers or PCs. Semiconductors are a cost here. Gross profit in this layer is not chip profit.",
    profitChange: [
      "Apple product gross profit went from USD 109.6 billion in FY2024 to USD 112.9 billion in FY2025, and product gross margin from 37.2% to 36.8%. Services gross profit is higher and is not in this chain's pool. Consolidated gross margin is lifted by services.",
      "Hon Hai's 2025 gross profit was TWD 498.2 billion, a 6.15% margin, against 6.25% the year before. Revenue uses the press release's 8.1 trillion. Dell's gross profit was nearly flat (USD 21.1 billion to USD 21.2 billion) while inventory rose from USD 3.62 billion to USD 6.72 billion. The fiscal year ended in January 2025.",
      "Lenovo's gross margin fell from 17.2% to 16.1%. The fiscal year ended in March 2025. The four gross margins differ by an order of magnitude and cannot be read as one systems margin.",
    ],
    capacityRhythm: [
      "Systems companies do not own wafer capacity as this desk defines it. The capacity series is empty.",
      "Dell's inventory rise is an observation about systems and server stocking in the fiscal year when AI servers scaled. It cannot be converted into wafer demand, and it is not proof of a consumer-electronics glut. Dell's investing cash flow includes capitalized software and is drawn as a proxy.",
    ],
    risks: [
      "Apple's product gross profit includes brand, systems, and in-house chip design. It is not foundry profit.",
      "Hon Hai's gross margin is about 6%, while revenue is large. Measuring by revenue turns the profit pool upside down.",
      "Dell FY2025 and TSMC calendar 2025 are not the same window.",
      "Lenovo consolidates PCs, infrastructure, and services. There is no inventory or capital-expenditure extract.",
    ],
    leftOut:
      "Distributors and cloud-provider capital expenditure are not in V1. Cloud providers buy systems and chips. Their own profit pool is a different study.",
  },
}

export const scenarioEn = {
  label: "Directional scenario parameters",
  disclaimer:
    "The elasticities are parameters this desk wrote so a demand slider could become a profit index. They are not a regression, not a forecast, and not an observed fact. At a zero shock, the scenario equals the observed value.",
  segments: {
    equipment:
      "Tool orders track fab capital expenditure, which amplifies the demand swing, but revenue lags the order. 1.5 is a directional parameter, not a regression.",
    materials:
      "Set between two observations: long-term contracts can keep wafer revenue stuck, while SUMCO in 2025 showed profit collapsing with revenue almost unchanged. 0.9 does not fit those two years.",
    design:
      "High operating leverage and exposure to compute demand let a demand change pass into gross profit amplified. 1.9 is only there to show the amplification. It is not a regression.",
    devices:
      "Foundry utilization and memory prices amplify a demand change into gross profit. 1.7 is only there to show the amplification. It is not a regression on 2023 to 2025.",
    systems:
      "Percentage changes in systems-hardware gross profit are usually smaller than in devices. Dell's inventory and the AI-server ramp sit on top of each other. That history was not used to estimate the elasticity.",
  },
}

export const judgmentEn = {
  "inventory-sequence": {
    title: "Inventory sequence: device inventory growth before systems",
    claim:
      "SK hynix inventory at the end of calendar 2026, relative to inventory at the end of 2025, will grow by less than Dell FY2027 ending inventory relative to FY2026 ending inventory.",
    notClaimed: [
      "It does not compare days of inventory or months of stock, because this desk does not have those series.",
      "It does not bring in Samsung consolidated inventory, Apple inventory, or SUMCO's customer inventory.",
      "It does not judge whose inventory is healthy. It only judges which of two defined growth rates is smaller.",
    ],
    observedBasis: [
      "SK hynix inventory was KRW 14,289,390 million on 2025-12-31 and KRW 13,313,937 million on 2024-12-31.",
      "Dell inventory at the end of FY2025 (2025-01-31) was USD 6.716 billion, and at the end of FY2024 (2024-02-02) USD 3.622 billion. That is background, not the denominator in the judgment. The denominator is FY2026, which is not yet disclosed.",
    ],
    rule: "Let S be SK hynix inventory on 2026-12-31 (million won) and baseline B = 14,289,390. Let D1 and D2 be Dell ending inventory for FY2026 and FY2027 (million US dollars). Confirmed if and only if S/B − 1 < D2/D1 − 1. Any missing filing is incomplete. Negative inventory, or D1 ≤ 0, makes the rule inapplicable.",
    inputs: [
      {
        label: "SK hynix inventory at 2026-12-31",
        unit: "million won",
        hint: "Same unit as the baseline 14289390. Do not enter a trillion figure such as 14.29.",
      },
      {
        label: "Dell FY2026 ending inventory",
        unit: "million US dollars",
        hint: "The fiscal year ends around the end of January 2026. Enter millions, as in 6716.",
      },
      {
        label: "Dell FY2027 ending inventory",
        unit: "million US dollars",
        hint: "The verification window waits for this annual report. Enter only inventory the company disclosed.",
      },
    ],
  },
  "capex-inflection": {
    title: "Capital-expenditure turn: wafer spending stays down, foundry spending stays above 2025",
    claim:
      "SUMCO's 2026 acceptance-basis capital expenditure stays below JPY 214.927 billion from 2024, and TSMC's 2026 capital expenditure stays above USD 40.9 billion from 2025.",
    notClaimed: [
      "It does not convert the two companies' capital expenditure into one currency and then compare them. Each is compared only with its own history.",
      "It does not judge whether this is a cycle peak, and it does not extend the claim to Samsung or SK hynix.",
      "It does not treat SK hynix's contracted commitments, not yet recorded, as capital expenditure.",
    ],
    observedBasis: [
      "SUMCO acceptance-basis capital expenditure: JPY 315.4 billion in 2023, JPY 214,927 million in 2024 (JPY 214.927 billion), and JPY 79.9 billion in 2025.",
      "TSMC consolidated capital expenditure: USD 30.45 billion in 2023, USD 29.76 billion in 2024, and USD 40.90 billion in 2025.",
    ],
    rule: "Confirmed if and only if SUMCO 2026 acceptance-basis capital expenditure < JPY 214.927 billion and TSMC 2026 capital expenditure > USD 40.9 billion. A bound counts as rejected. One filing alone is incomplete. Negative numbers do not apply.",
    inputs: [
      {
        label: "SUMCO 2026 acceptance-basis capital expenditure",
        unit: "100 million yen",
        hint: "2025 was 799. Enter units of 100 million yen, not million yen.",
      },
      {
        label: "TSMC 2026 full-year capital expenditure",
        unit: "billion US dollars",
        hint: "2025 was 40.90. Enter a figure such as 40.9 in billions of US dollars.",
      },
    ],
  },
  "margin-path": {
    title: "Margin path: TSMC's 2026 full year sits between two observed anchors",
    claim:
      "TSMC's 2026 full-year gross margin will be below the 62.3% of the fourth quarter of 2025 and above the 56.1% of full-year 2024.",
    notClaimed: [
      "It does not claim that the 59.9% full-year 2025 margin is a platform.",
      "It does not write the single-quarter 62.3% into the full-year series.",
      "It does not extend the path to Micron or SK hynix gross margin.",
    ],
    observedBasis: [
      "TSMC full-year gross margin: 54.4% in 2023, 56.1% in 2024, and 59.9% in 2025.",
      "Fourth-quarter 2025 gross margin was 62.3%, from the 4Q25 Management Report. It is the upper anchor, not full-year 2025.",
    ],
    rule: "Confirmed if and only if 56.1 < 2026 full-year gross margin < 62.3, in percentage points. Equal to 56.1 or 62.3 counts as rejected. Entering a decimal such as 0.599 falls outside the range and is rejected, so enter a percentage such as 59.9.",
    inputs: [
      {
        label: "TSMC 2026 full-year gross margin",
        unit: "percentage points",
        hint: "Enter 59.9, not 0.599.",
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
    role: "Lithography (EUV / DUV)",
    exposure:
      "Equipment revenue is the other side of a fab's capital expenditure. TSMC, Samsung, and Intel expansion cadence sets ASML's orders and revenue. Its own capital expenditure is research and plant, not an industry capacity signal.",
    windowNote: null,
    risks: [
      "EUV delivery cadence is constrained by both export controls and fab construction progress.",
      "Revenue concentrates in a few leading-edge logic and memory customers.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Net sales", gap: null },
      grossProfit: { definition: "Gross profit", gap: null },
      grossMargin: { definition: "Gross profit ÷ net sales", gap: null },
      capex: { definition: "Purchases of property, plant and equipment", gap: null },
      inventory: { definition: "Inventory", gap: null },
      orders: { definition: "Orders", gap: "No order amount that aligns with manufacturing capacity was disclosed." },
      capacity: { definition: "Capacity", gap: "No installed capacity or utilization." },
    },
  },
  amat: {
    role: "Deposition, etch, ion implant, and other wafer-fab tools",
    exposure:
      "The broadest WFE portfolio; revenue maps directly to foundry and memory capital expenditure. Services and spares (AGS) add stickiness.",
    windowNote: null,
    risks: [
      "Memory customers' spending swings amplify revenue.",
      "Export licenses to China affect some leading-edge tool shipments.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Net revenue", gap: null },
      grossProfit: { definition: "GAAP gross profit", gap: null },
      grossMargin: { definition: "Gross profit ÷ net revenue", gap: null },
      capex: { definition: "Purchases of property and equipment", gap: null },
      inventory: { definition: "Inventory, net", gap: null },
      orders: { definition: "Orders", gap: "No order amount was disclosed." },
      capacity: { definition: "Capacity", gap: "No capacity or utilization." },
    },
  },
  lrcx: {
    role: "Etch and deposition tools",
    exposure:
      "The etch leader, with a high weight of memory (NAND and DRAM) capital expenditure. The fiscal year ends in June, so calendar alignment lands in the numbered year.",
    windowNote: null,
    risks: [
      "Highly sensitive to memory capital expenditure.",
      "Advanced packaging and backside power delivery bring new tool demand.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Revenue", gap: null },
      grossProfit: { definition: "GAAP gross profit", gap: null },
      grossMargin: { definition: "Gross profit ÷ revenue", gap: null },
      capex: { definition: "Purchases of property and equipment", gap: null },
      inventory: { definition: "Inventory, net", gap: null },
      orders: { definition: "Orders", gap: "No order amount was disclosed." },
      capacity: { definition: "Capacity", gap: "No capacity or utilization." },
    },
  },
  kla: {
    role: "Process control, metrology, and inspection",
    exposure:
      "The metrology and defect-inspection leader, with the highest gross margin in the equipment layer. The more complex the leading edge, the higher the process-control intensity.",
    windowNote: null,
    risks: [
      "Research-intensive, with revenue smaller than the three larger peers.",
      "Advanced-packaging inspection is a second growth engine.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Revenue", gap: null },
      grossProfit: { definition: "GAAP gross profit", gap: null },
      grossMargin: { definition: "Gross profit ÷ revenue", gap: null },
      capex: { definition: "Purchases of property and equipment", gap: null },
      inventory: { definition: "Inventory, net", gap: null },
      orders: { definition: "Orders", gap: "No order amount was disclosed." },
      capacity: { definition: "Capacity", gap: "No capacity or utilization." },
    },
  },
  nvda: {
    role: "GPU / AI accelerated-computing platform",
    exposure:
      "The fabless leader, packaging TSMC leading-edge capacity and HBM into high-margin compute chips and systems. The fiscal year ends in January, so calendar alignment lands in the prior year.",
    windowNote: null,
    risks: [
      "Data-center revenue concentrates in a few hyperscale customers.",
      "Supply is constrained by advanced packaging and HBM capacity.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Revenue", gap: null },
      grossProfit: { definition: "GAAP gross profit", gap: null },
      grossMargin: { definition: "Gross profit ÷ revenue", gap: null },
      capex: { definition: "Purchases of productive assets", gap: null },
      inventory: { definition: "Inventory, net", gap: null },
      orders: { definition: "Orders", gap: "No order amount was disclosed." },
      capacity: { definition: "Capacity", gap: "No manufacturing capacity or utilization." },
    },
  },
  avgo: {
    role: "Custom ASIC, networking, and infrastructure software",
    exposure:
      "Semiconductors (custom AI accelerators and networking) plus VMware infrastructure software. From FY2024 VMware is consolidated, so the revenue and gross-profit bases jump.",
    windowNote:
      "From FY2024 VMware is consolidated, so the year-over-year jump in revenue and gross profit is mostly a change in consolidation scope, not pure semiconductor growth.",
    risks: [
      "Custom AI accelerators concentrate in a few hyperscale customers.",
      "The VMware consolidation lifts the software share of gross profit.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Net revenue", gap: null },
      grossProfit: { definition: "GAAP gross profit", gap: null },
      grossMargin: { definition: "Gross profit ÷ net revenue", gap: null },
      capex: { definition: "Purchases of property and equipment", gap: null },
      inventory: { definition: "Inventory", gap: null },
      orders: { definition: "Orders", gap: "No order amount was disclosed." },
      capacity: { definition: "Capacity", gap: "No manufacturing capacity or utilization." },
    },
  },
  amd: {
    role: "CPU / GPU / adaptive SoC",
    exposure:
      "Fabless, relying on TSMC leading-edge capacity. Data-center GPUs (Instinct) and EPYC CPUs drive revenue, and gross margin moves with the product mix.",
    windowNote: null,
    risks: [
      "AI GPUs compete head-on with Nvidia.",
      "Embedded and gaming are more cyclical.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Net revenue", gap: null },
      grossProfit: { definition: "GAAP gross profit", gap: null },
      grossMargin: { definition: "Gross profit ÷ net revenue", gap: null },
      capex: { definition: "Purchases of property and equipment", gap: null },
      inventory: { definition: "Inventory, net", gap: null },
      orders: { definition: "Orders", gap: "No order amount was disclosed." },
      capacity: { definition: "Capacity", gap: "No manufacturing capacity or utilization." },
    },
  },
  qcom: {
    role: "Mobile SoC, RF, and IoT",
    exposure:
      "Fabless design plus licensing (QTL). Mostly handset SoCs, with automotive and IoT expanding. Gross profit is derived as revenue minus cost of revenues.",
    windowNote: null,
    risks: [
      "Handset demand and Apple's in-house modem are long-term variables.",
      "Licensing margin is very high but growth is limited.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Total revenue", gap: null },
      grossProfit: { definition: "Revenue minus cost of revenues (derived; Qualcomm reports no gross-profit line)", gap: null },
      grossMargin: { definition: "(Revenue minus cost of revenues) ÷ revenue", gap: null },
      capex: { definition: "Purchases of property and equipment", gap: null },
      inventory: { definition: "Inventory, net", gap: null },
      orders: { definition: "Orders", gap: "No order amount was disclosed." },
      capacity: { definition: "Capacity", gap: "No manufacturing capacity or utilization." },
    },
  },
  "shin-etsu": {
    role: "Silicon wafers, photoresists, and mask blanks, inside the Electronic Materials segment",
    exposure:
      "The profit pool uses Electronic Materials sales and operating profit. The segment also includes rare-earth magnets. It is not pure wafers. Group consolidated figures do not enter the materials series.",
    windowNote:
      "The fiscal year ends on 2025-03-31, so calendar alignment lands in 2024, and the year does not cover the second half of 2025.",
    risks: [
      "Electronic Materials is not pure silicon wafers.",
      "Group capital expenditure includes PVC and is not treated as wafer expansion.",
      "There is no segment gross margin. The profit pool uses operating profit.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Electronic Materials segment sales", gap: null },
      operatingProfit: { definition: "Electronic Materials segment operating profit, not gross profit", gap: null },
      grossMargin: {
        definition: "Electronic Materials segment gross margin",
        gap: "The segment discloses operating profit, not gross profit. A dashed line on the timeline is an operating-margin proxy.",
      },
      capex: {
        definition: "Electronic Materials segment capital expenditure",
        gap: "Only the year to March 2025 has segment capital expenditure. Group capital expenditure from March 2022 through March 2025 was 2,139, 3,180, 4,068, and 4,346 × 100 million yen, includes PVC, and is not in the series.",
      },
      inventory: { definition: "Inventory", gap: "No inventory extract that matches the wafer business was taken. It stays blank." },
      orders: { definition: "Orders", gap: "No order amount that could be entered was disclosed." },
      capacity: { definition: "Wafer capacity", gap: "No installed capacity or utilization." },
    },
  },
  sumco: {
    role: "Silicon wafers, disclosed as a single segment",
    exposure: "The consolidated figures are essentially wafers. Months of customer inventory were not quantified by the company.",
    windowNote: null,
    risks: [
      "In 2025 revenue was flat and operating profit nearly disappeared.",
      "Leading-edge demand and mature-node inventory are two different lines.",
      "2023 operating profit is inferred from a year-on-year oral figure on the briefing, and the precision is only to the billion yen.",
    ],
    anchors: [
      {
        label: "Customer inventory",
        value: "Months not given",
        caution:
          "Management said logical inventory had not fallen noticeably, and said explicitly that months of inventory would not be shown. No number is filled in here.",
      },
    ],
    metrics: {
      revenue: { definition: "Consolidated sales", gap: null },
      grossProfit: { definition: "Consolidated gross profit", gap: "Gross profit for 2022 and 2023 is not included." },
      grossMargin: { definition: "Gross profit ÷ sales", gap: null },
      operatingProfit: { definition: "Consolidated operating profit", gap: null },
      capex: { definition: "Acceptance-basis capital expenditure", gap: null },
      inventory: { definition: "The company's own inventory", gap: "Book inventory was not extracted. Customer inventory is only qualitative." },
      orders: { definition: "Orders", gap: "Long-term contracts are mentioned, but there is no order amount." },
      capacity: { definition: "Wafer capacity", gap: "No wafers per month and no utilization. A decline in capital expenditure is not a utilization rate." },
    },
  },
  entegis: {
    role: "Filtration and microcontamination control, specialty chemicals, and wafer carriers",
    exposure: "The business is concentrated in semiconductor process consumables. It is not a proxy for wafer prices.",
    windowNote: null,
    risks: [
      "2023 included a goodwill impairment and a gain on ending an alliance agreement. Operating profit cannot be read from one year alone.",
      "Gross profit follows the microcontamination and materials mix. It does not follow wafer quotes.",
      "There is no capacity.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Consolidated net sales", gap: null },
      grossProfit: { definition: "GAAP gross profit", gap: null },
      grossMargin: { definition: "GAAP gross profit ÷ net sales. A single quarter is not used in place of the full year.", gap: null },
      capex: { definition: "Cash paid for property, plant, and equipment", gap: null },
      inventory: { definition: "Inventory, net", gap: null },
      orders: { definition: "Orders", gap: "No order amount was disclosed." },
      capacity: { definition: "Capacity", gap: "No capacity or utilization." },
    },
  },
  "tokyo-ohka": {
    role: "Photoresists and electronic materials for semiconductors",
    exposure: "What is included is consolidated sales and gross profit, not photoresist shipments on their own. 2025 actuals are not included.",
    windowNote:
      "The latest fiscal year is calendar 2024. 2025 actuals are not included, and the company's next-year forecast at the time is not treated as an actual.",
    risks: [
      "The figures are a secondary arrangement of the FY2024 earnings presentation. Check the tdnet original before relying on them.",
      "2023 sales are inferred from the company's stated +23.8%.",
      "The dollar figure uses SUMCO's 2024 average rate, not Tokyo Ohka's own translation.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Consolidated net sales", gap: "2025 actuals are not included." },
      grossProfit: { definition: "Consolidated gross profit", gap: null },
      grossMargin: { definition: "Gross profit ÷ sales", gap: null },
      operatingProfit: { definition: "Operating profit", gap: "Only 2024 is included." },
      capex: {
        definition: "Capital expenditure",
        gap: "The briefing mentioned a new Kumamoto plant and expansion in Korea, but there is no full-year capital-expenditure amount that could be entered.",
      },
      inventory: { definition: "Inventory", gap: "Not included." },
      orders: { definition: "Orders", gap: "Not disclosed." },
      capacity: { definition: "Photoresist capacity", gap: "No capacity figure." },
    },
  },
  tsmc: {
    role: "Wafer foundry",
    exposure:
      "The consolidated statements are almost entirely foundry and advanced packaging. It is the device company in the sample closest to a pure exposure.",
    windowNote: null,
    risks: [
      "Shipments are output, not capacity.",
      "Fourth-quarter 2025 gross margin of 62.3% cannot be written into the full-year point.",
      "Orders are not disclosed. Dilution of gross margin from overseas fabs is not a separate series.",
    ],
    anchors: [
      {
        label: "Fourth-quarter 2025 gross margin",
        value: "62.3%",
        caution:
          "This is one quarter. The full-year gross margin is 59.9%. Judgment three uses 62.3% as the upper anchor. The full-year series on the chart does not contain this point.",
      },
    ],
    metrics: {
      revenue: { definition: "Full-year net revenue in US dollars, as disclosed", gap: null },
      grossProfit: { definition: "Disclosed US-dollar revenue × disclosed full-year gross margin", gap: null },
      grossMargin: { definition: "Full-year consolidated gross margin", gap: null },
      capex: { definition: "Consolidated capital expenditure", gap: null },
      inventory: { definition: "Inventory on the consolidated balance sheet", gap: null },
      waferShipments: { definition: "12-inch equivalent wafer shipments. Output, not capacity.", gap: "2023 shipments were not written in this time." },
      orders: { definition: "Orders", gap: "TSMC does not disclose an order or backlog amount." },
      capacity: {
        definition: "Installed capacity or utilization",
        gap: "There is no utilization figure. Management said utilization rose in 2025, but gave no percentage.",
      },
    },
  },
  samsung: {
    role: "Device Solutions (DS): memory, foundry, and System LSI",
    exposure:
      "The profit pool uses only DS sales and operating profit. Consolidated revenue includes phones, displays, and Harman, and does not enter device revenue. DS sales include inter-segment transactions.",
    windowNote: null,
    risks: [
      "There is no DS gross margin.",
      "DS sales include internal sales and cannot be added to consolidated revenue.",
      "Consolidated inventory includes non-semiconductor businesses and is not treated as device inventory.",
    ],
    anchors: [
      {
        label: "Consolidated gross margin",
        value: "38.0% in 2024, 39.4% in 2025",
        caution: "This is the whole group's gross margin, including phones and displays. It is not drawn as device gross margin.",
      },
    ],
    metrics: {
      revenue: { definition: "DS segment sales, including inter-segment sales", gap: null },
      operatingProfit: { definition: "DS segment operating profit, not gross profit", gap: null },
      grossMargin: {
        definition: "DS gross margin",
        gap: "DS does not disclose gross margin. Consolidated gross margin is not device gross margin, so it is not written into the points.",
      },
      capex: {
        definition: "DS or memory capital expenditure",
        gap: "Broker estimates of memory capital expenditure are not written in. The company's briefing did not give a DS full-year capital-expenditure figure that could be entered directly.",
      },
      inventory: {
        definition: "Semiconductor inventory",
        gap: "Consolidated inventory was KRW 52.64 trillion at the end of 2025 and KRW 51.75 trillion at the end of 2024. It includes non-semiconductor businesses and is not written as device inventory.",
      },
      orders: { definition: "Orders", gap: "Not disclosed." },
      capacity: { definition: "Wafer capacity", gap: "No wafers per month and no utilization." },
    },
  },
  "sk-hynix": {
    role: "DRAM and NAND",
    exposure:
      "The consolidated statements are essentially memory. The loss year 2023 is not included, so an unchecked secondary dollar translation is not used.",
    windowNote: null,
    risks: [
      "The capital-expenditure series is empty. Contracted commitments not yet recorded are not current-period spending.",
      "The dollar comparison borrows Samsung's presentation rate.",
      "2023 is not included. The cycle trough is a gap on the chart.",
    ],
    anchors: [
      {
        label: "Contracted capital-expenditure commitments not yet recorded",
        value: "KRW 6,667,863 million at the end of 2025; KRW 8,837,748 million at the end of 2024",
        caution: "This is not capital expenditure. It does not enter the capital-expenditure chart.",
      },
    ],
    metrics: {
      revenue: { definition: "Consolidated revenue", gap: "2023 is not included." },
      grossProfit: { definition: "Consolidated gross profit", gap: null },
      grossMargin: { definition: "Gross profit ÷ revenue", gap: null },
      capex: {
        definition: "Current-period capital expenditure",
        gap: "The annual report gives future capital-expenditure commitments, not purchases in the period. The commitment amounts sit in the anchor, not in the series.",
      },
      inventory: { definition: "Inventory, net", gap: null },
      orders: { definition: "Orders", gap: "No order amount was disclosed." },
      capacity: { definition: "Wafer capacity or utilization", gap: "No wafers per month." },
    },
  },
  micron: {
    role: "DRAM and NAND",
    exposure: "The consolidated statements are memory. The fiscal year ends around the end of August. The exact day is the cover of the 10-K.",
    windowNote: "FY2025 ends around August 2025, one quarter short of TSMC's calendar year.",
    risks: [
      "The chart uses GAAP gross profit, not the Non-GAAP figure the company also discloses.",
      "FY2024 capital expenditure and two years of inventory are not included.",
      "The fiscal year is about one quarter off the calendar-year companies.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "GAAP revenue", gap: "FY2023 is not included." },
      grossProfit: { definition: "GAAP gross profit", gap: null },
      grossMargin: { definition: "GAAP gross margin as disclosed by the company", gap: null },
      capex: { definition: "Net capital expenditure", gap: "FY2024 is not included." },
      inventory: { definition: "Inventory", gap: "The earnings-release extract has no ending inventory. It stays blank." },
      orders: { definition: "Orders", gap: "Not disclosed." },
      capacity: { definition: "Wafer capacity or utilization", gap: "No wafers per month and no utilization." },
    },
  },
  apple: {
    role: "Consumer-electronics brand and in-house systems",
    exposure:
      "The profit pool uses only product sales and product gross profit. Services are another business. They do not stand for hardware profit downstream of semiconductors.",
    windowNote: "The fiscal year ends in late September. Product gross profit includes brand and design. It is not foundry profit.",
    risks: [
      "Consolidated gross margin is lifted by services. FY2025 services revenue was USD 109.2 billion and is outside the profit pool.",
      "Chips inside product cost are not broken out.",
      "Capital expenditure and inventory were not extracted this time.",
    ],
    anchors: [
      {
        label: "FY2025 consolidated and services",
        value: "Consolidated revenue USD 416.161 billion; services revenue USD 109.158 billion; consolidated gross profit USD 195.201 billion",
        caution: "Services gross profit = USD 109.158 billion − USD 26.844 billion of cost. It does not enter the systems profit pool.",
      },
    ],
    metrics: {
      revenue: { definition: "Product net sales, excluding services", gap: null },
      grossProfit: { definition: "Product net sales − product cost of sales", gap: null },
      grossMargin: { definition: "Product gross profit ÷ product net sales", gap: null },
      capex: { definition: "Capital expenditure", gap: "This extract does not include capital expenditure." },
      inventory: { definition: "Inventory", gap: "This extract does not include inventory." },
      orders: { definition: "Orders", gap: "Not disclosed." },
      capacity: { definition: "Wafer capacity", gap: "A systems company does not own wafer capacity as this desk defines it." },
    },
  },
  "hon-hai": {
    role: "Electronics manufacturing services",
    exposure: "Consolidated revenue is assembly and systems manufacturing. Gross margin is about 6%, which is not the same profit layer as a branded firm.",
    windowNote: "2025 revenue is the press release rounded to TWD 8.1 trillion. The prior year has a gross margin only, not precise revenue.",
    risks: [
      "Revenue is rounded, and the dollar figure in the profit pool carries that rounding.",
      "The dollar rate is borrowed from TSMC's revenue in two currencies. It is not Hon Hai's translation.",
      "There is no inventory and no capital expenditure.",
    ],
    anchors: [
      {
        label: "2025 operating profit and net margin",
        value: "Operating profit TWD 259.2 billion, operating margin 3.20%, net margin 2.34%",
        caution: "The prior year was a 2.92% operating margin and a 2.23% net margin. These are not gross profit.",
      },
    ],
    metrics: {
      revenue: {
        definition: "Consolidated revenue",
        gap: "Precise 2024 revenue is not included. The press release gives only 2025 growth of +18% and the rounded 8.1 trillion.",
      },
      grossProfit: { definition: "Consolidated gross profit", gap: null },
      grossMargin: { definition: "Consolidated gross margin", gap: null },
      capex: { definition: "Capital expenditure", gap: "The press-release extract has no capital expenditure." },
      inventory: { definition: "Inventory", gap: "Not included." },
      orders: { definition: "Orders", gap: "No order that could be entered was disclosed." },
      capacity: { definition: "Wafer capacity", gap: "Electronics manufacturing services have no wafer capacity as this desk defines it." },
    },
  },
  dell: {
    role: "Client devices and infrastructure",
    exposure: "PCs and servers are consolidated. FY2025 ends on 2025-01-31. Most of the months fall in calendar 2024.",
    windowNote: "FY2025 ends on 2025-01-31. On calendar alignment it lands in 2024. It is not lined up with TSMC's calendar 2025.",
    risks: [
      "The inventory jump sits on top of the AI-server ramp. It cannot be read on its own as a consumer-electronics glut.",
      "Investing cash flow includes capitalized software. That is a proxy basis.",
      "The fiscal-year number runs ahead of the calendar year.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Consolidated net revenue", gap: null },
      grossProfit: { definition: "GAAP gross profit", gap: null },
      grossMargin: { definition: "Gross profit as a share of revenue, as disclosed", gap: null },
      capex: { definition: "Capital expenditure and capitalized software development costs, net", gap: null },
      inventory: { definition: "Consolidated inventory", gap: null },
      orders: { definition: "Orders", gap: "Orders or backlog are not included." },
      capacity: { definition: "Wafer capacity", gap: "There is no wafer capacity. Inventory is not capacity." },
    },
  },
  lenovo: {
    role: "Personal computers, infrastructure, and services",
    exposure: "The consolidated figures include services. Gross margin is not a pure hardware gross margin.",
    windowNote: "The fiscal year ends on 2025-03-31. On calendar alignment, most of that year falls in 2024.",
    risks: [
      "Services are mixed into consolidated gross profit. The press release does not split out hardware gross profit.",
      "There is no inventory and no capital expenditure.",
      "The fiscal year is offset from the device companies' calendar year.",
    ],
    anchors: [],
    metrics: {
      revenue: { definition: "Consolidated revenue", gap: null },
      grossProfit: { definition: "Consolidated gross profit", gap: null },
      grossMargin: { definition: "Gross margin as disclosed by the company", gap: null },
      capex: { definition: "Capital expenditure", gap: "The press-release extract has no capital expenditure." },
      inventory: { definition: "Inventory", gap: "Not included." },
      orders: { definition: "Orders", gap: "Not disclosed." },
      capacity: { definition: "Wafer capacity", gap: "There is no wafer capacity." },
    },
  },
}
