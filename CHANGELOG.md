# Changelog

## 2.1.0

The data engine is corrected and the update workflow is formalized. The fixture date is still 2026-11-02, and the three sealed judgments keep their original baselines and verification dates.

- Year-over-year readings now require adjacent fiscal years on both axes. Micron's capex jumps from FY2023 to FY2025 with no FY2024 point; the quadrant chart and the inventory-revenue scissors used to read that two-year cumulative move as a latest-year signal. Missing or mismatched pairs now read as not computable, and zero or negative bases are never read as expansion or contraction.
- The profit-to-capex coverage multiple is computed on a paired sample: same company, same period end, both sides convertible to dollars. The zero-shock reading moves from 8.17× (eighteen gross-profit reporters over twelve capex reporters) to 5.59× over the twelve paired companies, and the stress bar states the sample count. The multiple is a ratio of sample totals, not cash flow or solvency.
- Measurement is separated from provenance: a gross margin derived from gross profit and revenue is still a gross margin, not an operating-margin proxy. Nvidia's 71.1% reads as a derived gross margin. No number changes.
- The scenario desk resolves its effective parameters exactly once. Loading the compute-divergence fixture now carries its asymmetric profile into the board, the coverage bar, the compare slots, the JSON and CSV downloads, and the memo — the systems index reads 94.0 everywhere instead of falling back to the chain default 106.75 in some outputs. User elasticity overrides still win layer by layer. CSV and memo summaries enumerate all five layers.
- The parser rejects calendar dates that do not exist, non-integer fiscal years, duplicate observations inside one metric, duplicate metric ids inside one company, axis years disconnected from the period end, money metrics in non-currency units, and inverted scenario shock ranges. Missing years, missing FX bridges, 52/53-week fiscal years, and staggered fiscal years remain valid.
- A data-update workflow lands: `public/data/sources.json` pilots per-point provenance for Nvidia with XBRL tags verified against SEC companyfacts (the FY2026 revenue uses the legacy `Revenues` tag, and all four FY2026 values match accession 0001045810-26-000021 exactly); `scripts/diff-data.mjs` prints the company-metric-period old→new review lines for a candidate packet; `scripts/stamp-snapshot.mjs` recomputes `meta.digest` and stamps `meta.snapshotId` without ever touching the sealed compile date. Exports carry the snapshot id.
- A read-only `PR Check` workflow runs test, lint, and build on pull requests with no deploy permissions; deployment stays restricted to the main-branch Pages flow. The README maintenance guide describes the five-layer contract and the candidate-packet update process.
- The version chip reads 2.1.0.

数据引擎修正口径，数据更新流程成型。资料编译日仍是 2026-11-02，三条封存判断的基准与验证日不变。

- 同比读数要求两根轴都是相邻财年。美光资本开支从 FY2023 跳到 FY2025、中间缺 FY2024，四象限图与存货-收入剪刀差过去把这段两年累计当成最新一年信号。缺配对错配现在一律读作不可算，零或负基数不再判扩张或收缩。
- 利润对资本开支的覆盖倍数改按配对样本：同公司、同期末、两侧皆可换美元。零冲击读数从 8.17×（18 家毛利除以 12 家开支）变为 12 家配对样本的 5.59×，压力条写明样本家数。该倍数是样本总额的比值，不是现金流或偿付能力。
- 计量与来源分离：由毛利和收入派生的毛利率仍是毛利率，不是营业利润率代理。英伟达 71.1% 读作派生毛利率。数值不变。
- 情景台有效参数只解析一次。载入算力分化夹具后，其非对称弹性贯通主面板、覆盖条、对照槽、JSON 与 CSV 下载和备忘——整机指数处处读 94.0，不再在部分出口回落成链默认的 106.75。用户弹性覆盖仍逐层优先。CSV 与备忘摘要补齐五层。
- 解析器拒绝：不存在的日历日、非整数财年、同一指标内重复观察、同一公司内重复指标编号、与期末年份脱节的轴年、非货币单位的货币类指标、倒置的情景冲击区间。缺年份、缺汇率桥、52/53 周财年、错位财年仍然合法。
- 数据更新流程落地：`public/data/sources.json` 以英伟达试点逐点来源登记，XBRL 标签已对 SEC companyfacts 核实（FY2026 收入用旧版 `Revenues` 标签，四个 FY2026 数值与 accession 0001045810-26-000021 完全一致）；`scripts/diff-data.mjs` 为候选包打印「公司-指标-期末 旧→新」审查行；`scripts/stamp-snapshot.mjs` 重算 `meta.digest` 并写入 `meta.snapshotId`，永不触碰封存编译日。导出文件带快照号。
- 只读的 `PR Check` 工作流在 PR 上跑 test/lint/build，无部署权限；部署仍只走 main 分支 Pages 流程。README 维护指南改写为五层契约与候选包更新流程。
- 版本是 2.1.0。

## 2.0.0

The chain grows from three manufacturing layers to a five-layer value chain, and a cycle-coupling engine is added underneath. The fixture date is still 2026-11-02, and the three sealed judgments keep their original baselines and verification dates.

- The sample is now five layers and twenty companies: wafer-fab equipment (ASML, Applied Materials, Lam, KLA), materials, devices, fabless design (Nvidia, Broadcom, AMD, Qualcomm), and systems. US filers use SEC EDGAR 10-K series; Qualcomm's gross profit is marked as derived (revenue minus cost of revenues), and Broadcom's FY2024 jump is flagged as the VMware consolidation, not organic growth. Capacity and orders stay blank; gross and operating profit are still never summed together; non-USD series keep their documented rate bridges.
- A cycle-coupling module (`src/lib/cycle-analytics.ts`) computes profit-pool share migration across the five layers, capex intensity, profit-to-capex coverage, the inventory-versus-revenue growth scissors, a four-quadrant cycle-phase reading, and a capex-to-WFE bridge that sets manufacturing capital spending next to equipment revenue.
- The demand transmission sandbox now runs five elasticities and adds two asymmetric teaching fixtures — bullwhip destocking pass-through and compute structural divergence — next to the two original shock presets. Per-layer elasticity overrides encode in the link as `eo`, the five/three-layer view as `vw`, and a cross-layer company pair as `dl`/`dr`.
- The chain page surfaces the engine: a five/three-layer view toggle, a four-quadrant cycle chart, the profit-pool migration and capex-to-WFE readouts, and a cross-layer company duel. The scenario page adds per-layer elasticity sliders and a capex-coverage stress bar. The judgment sheets gain threshold rulers that mark the entered value against the sealed bounds.
- Cross-year profit-pool share comparisons run on constant coverage: pool membership changes across years (the systems layer has no gross-profit reporter in 2022, for instance), so both endpoints of a migration reading are computed over the companies reporting in both years, and the readout states the coverage count. The migration ribbons label each year with its company count and carry the same caveat.
- The front end is reworked: only the nav row sticks, the offline notice is one line in the active language, a first-screen diagnosis banner leads the chain page with four mechanical readouts, devices and systems layers get their own palette tokens away from the brand copper and the pass-green, the quadrant chart gains ticks, visx tooltips, and click-to-load into the duel, the duel reflows into stacked divergence bars on narrow screens, a value-chain smile curve plots margin against chain position, routes lazy-load, fonts self-host as latin subsets through fontsource with CJK falling back to system stacks, and the meta description matches the five-layer scope.
- The version chip reads 2.0.0. Dismissing the welcome stores `ippl-onboard-2.0.0`.

产业链从三层制造基线扩成五层价值链，底层加了一个周期耦合引擎。资料编译日仍是 2026-11-02，三条封存判断的基准与验证日不变。

- 样本扩为五层二十家：晶圆制造设备（阿斯麦、应用材料、泛林、科磊）、材料、器件、无晶圆设计（英伟达、博通、超威、高通）、整机。美股公司用 SEC EDGAR 10-K 序列；高通毛利标注为收入减收入成本的派生口径，博通 FY2024 跳变标注为并表 VMware 而非内生增长。产能与订单继续留白；毛利与营业利润两个池仍不混加；非美元序列保留写明的汇率桥。
- 周期耦合模块（`src/lib/cycle-analytics.ts`）计算五层利润池份额迁移、资本开支强度、利润对资本开支的覆盖倍数、存货与收入增速剪刀差、四象限周期阶段判读，以及把制造端资本开支与设备收入对照的 Capex-to-WFE 产业桥。
- 需求传导沙盘跑五层弹性，在原来两则冲击预设之外新增两则非对称教学夹具——牛鞭去库传导与算力结构化分化。分层弹性覆盖写进链接 `eo`，五层/三层视图写进 `vw`，跨层双司对照写进 `dl`/`dr`。
- 产业链页把引擎摆上桌面：五层/三层视图开关、四象限周期图、利润池迁移与 Capex-to-WFE 读数、跨层双司对照。需求情景页加分层弹性滑杆与 Capex 覆盖压力条。判断页试算表加阈值标尺，把填入值标在封存界线上。
- 跨年利润池份额对比按同口径计算：池内公司在各年有进有出（例如 2022 年整机层没有毛利口径报送者），迁移读数的两个端点都用两年皆有数的同一批公司计算，并写明覆盖家数。迁移带每年标注有数家数，并附同一条提示。
- 前端重做：只有导航行吸顶，离线提示条单行单语，产业链页首屏放四行机械读数的诊断横幅，器件与整机层配色脱离品牌铜色与成立绿，四象限图加刻度、visx 悬停提示与点选载入对照，对照表在窄屏改为上下发散条，微笑曲线按链位画毛利率，路由按需加载，字体经 fontsource 自托管拉丁子集、中文回退系统字体栈，meta 描述改成五层口径。
- 版本是 2.0.0。关掉欢迎后记在 `ippl-onboard-2.0.0`。

## 1.8.0

A link can bring the same desk back, and a method note leads with one sentence. The fixture date is still 2026-11-02. Elasticities, blank series, judgment bounds, scoring, the teaching fixtures, the compare, and the browser download stay.

- The address keeps the language, the chain layer, the timeline metric and layer, the demand shock, the teaching fixture, the compare columns, the log scale, and which notes are open. Refresh and a shared link restore that desk. The fragment does not open the welcome guide.
- Each method note shows one sentence first. The formula, the assumptions, and the longer note sit behind 展开细节 / Show details. The old wording is still there.
- The welcome text changed, so it shows once more. Dismissing it stores `ippl-onboard-1.8.0`. Replay guide still opens it. The version chip reads 1.8.0. JSON from the desk says `"live": false`.

链接可以带回同一张台，方法说明先给一句结论。资料编译日仍是 2026-11-02。弹性、空白序列、判断边界、计分、教学夹具、对照和浏览器下载都还在。

- 地址记下语言、产业链的层、时间线的指标和层、需求冲击、教学夹具、对照的两列、对数刻度，以及打开了哪些说明。刷新和转发都能回到这张台。地址不会把初次指引打开。
- 每条方法说明先露出一句结论。公式、假设和更长的说明放在「展开细节」后面。原来的文字还在。
- 欢迎文字改过，所以会再出现一次。关掉后记在 `ippl-onboard-1.8.0`。重新指引仍能打开。版本是 1.8.0。下载的 JSON 写着 `"live": false`。

## 1.7.0

On-screen copy, in Chinese and English. Methods, charts, folds, scenario packs, compare, and the browser download are unchanged. The fixture date is still 2026-11-02.

- Welcome, headers, fold titles, empty states, scenario blurbs, the memo, and other interface sentences are written as short full sentences. The honesty stamp stays「教学 / 应用夹具，不是预测」/ “Teaching / application fixture, not a forecast”.
- The welcome text changed enough to show once more. Dismissing it stores `ippl-onboard-1.7.0`. Replay guide still opens it. The version chip reads 1.7.0.

界面文案，中文和英文一起改。方法、图、折叠、情景包、对照和浏览器下载都没有改。资料编译日仍是 2026-11-02。

- 欢迎、页眉、折叠标题、空白状态、情景说明、备忘和其他界面句子改成短的完整句。诚实标记仍是「教学 / 应用夹具，不是预测」。
- 欢迎文字改得够多，所以会再出现一次。关掉后记在 `ippl-onboard-1.7.0`。重新指引仍能打开。版本是 1.7.0。

## 1.6.0

Charts first, and the long notes fold. The fixture date is still 2026-11-02. Elasticities, blank series, judgment bounds, scoring, the teaching fixtures, the compare, and the browser download are unchanged.

- Chain revenue, profit change, and capital expenditure draw as bars and sparklines. Profit indexes and the demand shock draw against a fixed center (index 100, shock 0). The scenario compare draws the two columns as paired marks. No new chart library.
- Method notes, the sample-sum sentence, company tables, scenario amounts, the compare grid, timeline levels, sealed judgment rules, and report sections start closed. The teaching-fixture chip, the offline chip, and the capacity blank stay on the page.
- The slider, the two fixtures, the compare, and JSON / CSV / memo download stay on the scenario page without the essays in front of them.
- The welcome guide still has the same three steps. The first step adds one clause: charts compare, long notes fold. Dismissing it stores `ippl-onboard-1.6.0`. Replay guide still opens it. The version chip reads 1.6.0.

图放在前面，长说明折起来。资料编译日仍是 2026-11-02。弹性、空白序列、判断边界、计分、教学夹具、对照和浏览器下载都没有改。

- 产业链的收入、利润变化和资本开支画成条和走势线。利润指数和需求冲击对着固定中线（指数 100，冲击 0）。情景对照把两列画成成对的记号。没有新的图表库。
- 方法说明、样本合计、公司表、情景金额、对照数字、时间线原值、封存的判断规则和报告分节默认收起。教学夹具的标记、离线说明，以及产能留白仍留在页面上。
- 滑杆、两则夹具、对照，以及 JSON / CSV / 备忘下载都在需求情景页上，前面不再先排长文。
- 初次指引仍是原来的三步。第一步补了一句：对照先看图，长说明折起来。关掉后记在 `ippl-onboard-1.6.0`。重新指引仍能打开。版本是 1.6.0。

## 1.5.0

Application scenarios, a compare, and a browser download. The fixture date is still 2026-11-02. Elasticities, blank series, judgment bounds, and scoring are unchanged.

- Two teaching fixtures on the scenario page: Mid-cycle (+10% demand shock) and Late cycle, spending still on the books (−10%). Loading one moves the existing slider. Profit indexes use the fixture elasticities. Capital expenditure, inventory changes, capacity, and orders stay observed or blank.
- The block is labeled 教学 / 应用夹具，不是预测 / Teaching / application fixture, not a forecast.
- A compare table sets the two fixtures side by side. Either column can switch to the live slider. Capacity points and order points stay 0.
- JSON, CSV, and a short memo download in the browser. The memo starts as an editable prompt. Nothing is uploaded.
- The footer lists other research pages on their own GitHub Pages sites. The welcome guide, replay control, offline chip, and the test-then-lint Pages workflow stay. The version chip reads 1.5.0.

应用情景、对照，以及浏览器里的下载。资料编译日仍是 2026-11-02。弹性、空白序列、判断边界和计分都没有改。

- 需求情景页有两则教学夹具：周期中段（+10%）和「周期后段 · 开支仍在」（−10%）。载入一则会移动原来的滑杆。利润指数用资料里的弹性。资本开支、存货变化、产能和订单留在观察值上，或继续空白。
- 这一块标着「教学 / 应用夹具，不是预测」。
- 对照表把两则夹具并排。任一列可以改成当前滑杆。产能点数和订单点数仍是 0。
- JSON、CSV 和短备忘从浏览器下载。备忘先是一段可改的提示稿。没有上传。
- 页脚列出其他研究页面，各自开在 GitHub Pages 上。初次指引、重新指引、离线说明，以及先测试再 lint 的 Pages 工作流都还在。版本是 1.5.0。

## 1.4.0

Chrome for the Eugene Finance research desks, and a first-visit guide. The fixture date is still 2026-11-02. Methods, blank series, judgment bounds, and scoring are unchanged.

- The header kicker is Eugene Finance · Research Desk / Eugene Finance · 研究台. This desk’s title stays. A 1.4.0 chip sits on that line.
- The footer names the family, this desk, MIT, the offline fixture, and the Pages URL, in both languages.
- The document title is the page, the desk name, then Eugene Finance.
- The first visit opens a guide with three short steps: what the desk is for, the path from chain to timeline to judgments, and the offline fixture. Dismissing it stores `ippl-onboard-v14`. 重新指引 / Replay guide opens it again. Escape dismisses it while focus is in the panel. The rest of the page stays usable.
- Empty and first-use lines point at the next useful page. The sticky offline chip, skip link, print rules, and the test-then-lint Pages workflow stay.

页眉页脚并入 Eugene Finance 研究台，并加上第一次来访的指引。资料编译日仍是 2026-11-02。研究方法、空白序列、判断边界和计分都没有改。

- 页眉眉题是 Eugene Finance · 研究台 / Eugene Finance · Research Desk。这张台自己的名字还在。品牌行旁是 1.4.0。
- 页脚用两种语言写产品族、这张台、MIT、离线资料和 Pages 地址。
- 文档标题是页面、台名，然后 Eugene Finance。
- 第一次打开会看到三步指引：这张台是做什么的、从产业链到时间线再到三条判断、数字是离线资料。关掉后记在 `ippl-onboard-v14`。重新指引可以再打开。焦点在指引里时，Esc 会收起它。页面其余部分仍可操作。
- 空白和初次使用的句子指向下一步。置顶的离线说明、跳过链接、打印样式，以及先测试再 lint 的 Pages 工作流都还在。

## 1.3.0

Visual and interaction polish on the V1.2 desk. The fixture date is still 2026-11-02. Methods, blank series, and the three judgment bounds are unchanged.

- One type scale, shared panel elevation, and a quieter ground so the pages read as one research desk.
- Tabs, company filters, the demand slider, and the log toggle keep their size. Hover, press, and selected states change color and weight.
- Charts and tables: a calmer grid, bar width that eases when the scale changes, row hover, and tabular figures.
- Loading and empty lanes keep their wording, inside a steadier frame.
- The sticky offline disclosure, skip link, focus rings, print rules, and the test-then-lint Pages workflow stay.

界面与交互打磨。研究方法和资料语义不变。编译日仍是 2026-11-02。

- 字号、面板高程和底色收成同一套研究台。
- 标签、公司筛选、需求滑杆和对数开关尺寸不变。悬停、按下和选中只改颜色和轻重。
- 图和表：网格更安静，比例切换时柱宽有过渡，行可悬停，数字等宽。
- 加载和空白状态保留原文，外框更稳。
- 置顶的离线说明、跳过链接、焦点环、打印样式，以及先测试再 lint 的 Pages 工作流都还在。

## 1.2.0

Polish on the V1.1 desk. The fixture is still the compile dated 2026-11-02. This release does not add capacity, orders, ASP, or a new judgment bound.

- The Pages workflow runs `npm test` and `npm run lint` before the production build and the artifact upload.
- Skip-to-content, visible focus, and names on the language control, the scenario slider, and the in-page tabs. Empty charts are announced.
- A narrow screen keeps a sticky header and nav that can be used. Charts wider than the viewport scroll, with a cue. Judgment fields stay usable.
- A sticky chip says the desk is an offline fixture. Print hides the navigation and keeps that disclosure on the report and the judgments.
- A judgment worksheet saves and clears from the keyboard. The sealed rule is separate from the local draft. An empty sheet says, in both languages, that there is no local verification yet.
- Capacity and orders stay blank, with a fuller explanation in both languages. A single year, or a layer with no profit sample, shows that empty state instead of a blank chart.

## 1.1.0

In-app 中文 / EN switch. Numbers, citation figures, and the three judgment bounds do not follow the locale.
