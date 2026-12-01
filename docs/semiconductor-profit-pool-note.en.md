# Following One Supply Chain: Semiconductor Profit Pools and Capex Timing

Industry Profit Pool & Capex Cycle Lab · Research Note (compiled 2026-11-02)

This note is neither a sweeping industry primer nor a list of stock picks or price estimates. It addresses one concrete question across upstream materials, core devices, and downstream systems: in the latest completed fiscal year, whose financial statements actually capture the profit, where capital spending is rolling over first, and which numbers we refuse to fabricate when filings fall silent.

中文摘要：毛利与营业利润分列统计、互不混加；缺乏统一披露的产能、稼动率、订单与均价保持留白；错位财年保留原始结账窗口。文末三项前瞻判断均设定明确核验节点，待后续财报披露后严格按既定边界判定。

## Sample scope

The baseline manufacturing note tracks twelve listed companies, four per layer (the interactive Chain view was later expanded in V2 to twenty companies across five layers by adding wafer-fab equipment and fabless design; this note preserves the original three-layer cohort sealed alongside the three forward judgments):

| Layer | Company | Actual statement scope |
| --- | --- | --- |
| Upstream materials | Shin-Etsu Chemical 4063.T | Electronic Materials segment only (includes rare-earth magnets and mask blanks, not pure wafers) |
| Upstream materials | SUMCO 3436.T | Pure-play silicon wafers |
| Upstream materials | Entegris ENTG | Fab filtration, specialty chemicals, and wafer carriers |
| Upstream materials | Tokyo Ohka Kogyo 4186.T | Photoresists and high-purity chemicals (data through 2024) |
| Core devices | TSMC 2330.TW | Pure-play foundry and advanced packaging |
| Core devices | Samsung Electronics 005930.KS | DS semiconductor operating profit only (includes inter-segment sales) |
| Core devices | SK hynix 000660.KS | DRAM (including HBM) and NAND memory |
| Core devices | Micron MU | DRAM and NAND memory (fiscal year ending late August) |
| Downstream systems | Apple AAPL | Hardware Products gross profit only (Services excluded) |
| Downstream systems | Hon Hai 2317.TW | Electronics manufacturing and server assembly (EMS) |
| Downstream systems | Dell DELL | Commercial PCs and enterprise servers (fiscal year ending late January) |
| Downstream systems | Lenovo 0992.HK | Consolidated PCs, infrastructure, and IT services |

Wafer-fab toolmakers (ASML, Applied Materials) and fabless chip designers (Nvidia, Broadcom) were kept out of this baseline cohort so lithography order backlogs and fabless design margins wouldn't obscure the physical manufacturing capex cycle; both now sit in their own dedicated layers on the interactive five-layer view.

## Where the profit actually lands

Across the latest convertible fiscal year, device-layer gross profit comes from TSMC, SK hynix, and Micron. Because Samsung DS discloses operating profit without a gross-profit line, it is tracked separately rather than mixed into the gross-profit sum. Materials splits the same way: SUMCO, Entegris, and Tokyo Ohka report gross profit, whereas Shin-Etsu discloses segment operating profit only. Downstream in systems, Apple and Hon Hai sit in the same layer on paper yet operate in completely different margin worlds—roughly 37% on Apple hardware versus 6.15% on Hon Hai assembly.

That distinction clears up a recurring misreading. Saying "downstream is larger" is true if you mean top-line revenue or Apple's consumer hardware gross profit, but dead wrong if you mean merchant semiconductor profits leaked down to contract assemblers. Apple's hardware gross profit captures industrial design, ecosystem lock-in, and in-house silicon; Hon Hai converts massive assembly revenue into a ~6% gross margin.

Within materials, SUMCO delivered the sharpest warning sign in 2025: sales edged up from JPY 396.6 billion in 2024 to JPY 409.7 billion in 2025, yet rising depreciation crushed gross profit from JPY 72.7 billion to JPY 54.5 billion and nearly erased operating profit (down from JPY 36.9 billion to JPY 1.3 billion). Long-term wafer contracts steadied volume, not earnings. Shin-Etsu's Electronic Materials operating profit still rose in FY2025/3, but its March year-end closed before second-half 2025 memory pricing inflected.

Core devices told the opposite story as operating leverage kicked in. TSMC grew revenue from USD 90.1 billion in 2024 to USD 122.4 billion in 2025 while lifting full-year gross margin from 56.1% to 59.9%. SK hynix expanded gross margin from roughly 48.1% to 60.4%, Micron lifted GAAP gross margin from 22.4% in FY2024 to 39.8% in FY2025, and Samsung DS swung from a KRW 14.9 trillion operating loss in 2023 to KRW 24.9 trillion of operating profit in 2025. That surge reflects a sharp cyclical recovery in fab loading and memory pricing—not a guaranteed permanent plateau.

## Capex timing across the chain

Upstream silicon-wafer spending has already rolled over. SUMCO's acceptance-basis capex dropped from JPY 315.4 billion in 2023 to JPY 214.927 billion in 2024 and JPY 79.9 billion in 2025: cash outlays braked hard even as depreciation from prior greenfield builds continued to climb.

Leading-edge foundry spending moved the other way. After spending USD 30.45 billion in 2023 and USD 29.76 billion in 2024, TSMC pushed full-year 2025 capex back up to USD 40.9 billion as 12-inch equivalent shipments rose from 12.9 million to 15.0 million wafers. Management credited higher fab utilization for part of the margin expansion without publishing a utilization percentage, so none is invented here.

Elsewhere, accounting boundaries matter: SK hynix's annual-report footnotes disclose contracted future capex commitments rather than period cash capex, leaving its capex series blank; Micron's extract records FY2025 net capex of USD 13.8 billion; and Shin-Etsu's materials series includes only FY2025/3 Electronic Materials capex because consolidated group totals are dominated by PVC chemicals.

## What is intentionally left blank

Five categories stay blank across the dataset rather than filled with guesswork:

- **Installed capacity and utilization**: none of the twelve baseline companies publishes an aligned series.
- **Order backlog**: no comparable backlog dollar series exists; TSMC discloses no order totals, and SUMCO explicitly declined to publish months of customer wafer stock.
- **Average selling prices (ASP)**: no third-party wafer, DRAM, or foundry price index is spliced in.
- **2026 actuals**: left untouched until filings arrive, appearing only as open inputs in the three forward judgments below.
- **Tokyo Ohka 2025 results**: management's prior full-year guidance is a forecast rather than an audited result and is excluded.

Every cross-currency USD conversion documents its rate bridge on the data point: SK hynix uses Samsung's annual-report presentation rate, Tokyo Ohka uses SUMCO's 2024 average rate of 151.1, and Hon Hai uses the rate implied by TSMC's dual-currency revenue—each flagged as derived or proxy on the charts.

Fiscal calendars are likewise preserved rather than forced onto December. Dell's FY2025 ended on 2025-01-31, placing eleven of its twelve operating months in calendar 2024; lining up Dell's "FY2025" beside TSMC's calendar "2025" would conflate early AI-server component staging with the subsequent year's foundry run-rate.

## Three verifiable forward judgments

All three decision rules were locked on the compilation date (2026-11-02). Missing filings score as Incomplete rather than Rejected, exact boundary ties count as Rejected, and trial numbers entered in the local browser scratchpad never alter the underlying dataset.

### 1. Inventory ordering: upstream memory inventory grows slower than downstream OEMs

Verification date: 2027-04-30.

Year-over-year growth in SK hynix ending inventory at 2026-12-31 (versus its end-2025 baseline of 14,289,390 million won) will finish strictly below Dell's FY2027 ending-inventory growth (versus FY2026 ending inventory). The test compares balance-sheet inventory growth rates rather than turnover days, and excludes Samsung group inventory, Apple inventory, and SUMCO customer-stock commentary.

### 2. Capex divergence: silicon-wafer capex stays subdued while foundry capex tops 2025

Verification date: 2027-03-31.

SUMCO's 2026 acceptance-basis capex stays strictly below JPY 214.927 billion, while TSMC's 2026 full-year capex finishes strictly above USD 40.9 billion. Each firm is measured in its own reporting currency against its own historical benchmark, and neither is scored until both annual filings are out.

### 3. Margin band: TSMC's 2026 full-year gross margin lands between two historical benchmarks

Verification date: 2027-01-31.

TSMC's 2026 full-year consolidated gross margin finishes strictly above full-year 2024's 56.1% and strictly below 4Q25's single-quarter peak of 62.3% (landing right on 56.1 or 62.3 counts as Rejected, and note that the upper benchmark is a single quarter rather than full-year 2025's 59.9%). Put plainly: one peak quarter rarely becomes the full-year average, yet leading-edge demand should keep full-year profitability comfortably above 2024 levels. This call does not extrapolate to memory makers.

## Key takeaways

Three points carry the whole picture: device-maker margins ran near cyclical highs in 2025; upstream silicon-wafer capex has already pulled back to digest depreciation even as leading-edge foundry capex re-accelerates; and massive OEM hardware revenue should never be mistaken for chipmakers' profit migrating downstream. Every blank cell elsewhere marks where public filing comparability genuinely stops—not an unfinished chart.
