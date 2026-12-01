# 产业链利润池与资本开支周期研究台

Eugene Finance · 研究台 / Eugene Finance · Research Desk

Industry Profit Pool & Capex Cycle Lab

只读的半导体产业链研究界面。看设备、材料、器件、设计、整机五层的收入、利润、存货和资本开支，以及一条需求情景和一个周期耦合引擎。不做筛选，不做回测，不给目标价。

A view-only research desk for one real-economy chain: semiconductors. It is not a screener, a backtest, or a paper-trading tool, and it is not a map of financial claims. Global capital-flow work tracks financial links. This desk tracks production, competition, and where accounting profit sits.

## V2.0

The chain grows from three manufacturing layers to a five-layer value chain — wafer-fab equipment, materials, devices, fabless design, systems — and a cycle-coupling engine sits underneath. The fixture date is still 2026-11-02, and the three sealed judgments keep their original baselines and verification dates.

The sample is now twenty companies. Equipment (ASML, Applied Materials, Lam, KLA) and fabless design (Nvidia, Broadcom, AMD, Qualcomm) join the original materials, devices, and systems. US filers use SEC EDGAR 10-K series. Qualcomm's gross profit is marked as derived (revenue minus cost of revenues), and Broadcom's FY2024 jump is flagged as the VMware consolidation rather than organic growth. The honesty discipline is unchanged: capacity and orders stay blank, gross profit and operating profit are never summed into one pool, and non-USD series keep their documented rate bridges.

The cycle-coupling module (`src/lib/cycle-analytics.ts`) computes profit-pool share migration across the five layers, capex intensity, profit-to-capex coverage, the inventory-versus-revenue growth scissors, a four-quadrant cycle-phase reading, and a capex-to-WFE bridge that sets manufacturing capital spending next to equipment revenue. The demand transmission sandbox now runs five elasticities and adds two asymmetric teaching fixtures — bullwhip destocking pass-through and compute structural divergence. Per-layer elasticity overrides encode in the link as `eo`, the five/three-layer view as `vw`, and a cross-layer company pair as `dl`/`dr`. The chain page surfaces all of this: a five/three-layer view toggle, a four-quadrant cycle chart, profit-pool migration and capex-to-WFE readouts, and a cross-layer company duel; the scenario page adds per-layer elasticity sliders and a capex-coverage stress bar; the judgment sheets gain threshold rulers. The version chip reads 2.0.0, and dismissing the welcome stores `ippl-onboard-2.0.0`.

## V2.0 做了什么

产业链从三层制造基线扩成五层价值链——晶圆制造设备、材料、器件、无晶圆设计、整机——底层加了一个周期耦合引擎。资料编译日仍是 2026-11-02，三条封存判断的基准与验证日不变。

样本扩为二十家。设备（阿斯麦、应用材料、泛林、科磊）与无晶圆设计（英伟达、博通、超威、高通）加入原来的材料、器件、整机。美股公司用 SEC EDGAR 10-K 序列。高通毛利标注为收入减收入成本的派生口径，博通 FY2024 跳变标注为并表 VMware 而非内生增长。诚实纪律不变：产能与订单继续留白，毛利与营业利润两个池不混加，非美元序列保留写明的汇率桥。

周期耦合模块（`src/lib/cycle-analytics.ts`）计算五层利润池份额迁移、资本开支强度、利润对资本开支的覆盖倍数、存货与收入增速剪刀差、四象限周期阶段判读，以及把制造端资本开支与设备收入对照的 Capex-to-WFE 产业桥。需求传导沙盘跑五层弹性，新增两则非对称教学夹具——牛鞭去库传导与算力结构化分化。分层弹性覆盖写进链接 `eo`，五层/三层视图写进 `vw`，跨层双司对照写进 `dl`/`dr`。产业链页把这些摆上桌面：五层/三层视图开关、四象限周期图、利润池迁移与 Capex-to-WFE 读数、跨层双司对照；需求情景页有分层弹性滑杆与 Capex 覆盖压力条；判断页试算表有阈值标尺。版本是 2.0.0，关掉欢迎后记在 `ippl-onboard-2.0.0`。

## V1.8

The address can bring the same desk back. A method note leads with one sentence. Charts, folds, elasticities, blank series, judgment bounds, the two teaching fixtures, the compare, and the browser download stay. The fixture date is still 2026-11-02.

The fragment sits after the page path, so the GitHub Pages base `/industry-profit-pool/` is unchanged. `l` is the language. Other keys appear only when they differ from the default: `seg` chain layer, `m` timeline metric (`margin` is gross margin), `ly` timeline layer, `al=fis` fiscal-year numbers, `sc=lvl` levels, `px=1` wafer-output proxy, `co` company ids (`-` means none), `sk` demand shock, `pk` teaching fixture, `cl` and `cr` compare columns, `log=1` log scale, `f` open notes. A missing or unknown value falls back to the default. The welcome guide is not in the address. It still opens on the first visit and after this version, and dismissing it stores `ippl-onboard-1.8.0`.

Open a method note and the conclusion is already in the summary. 展开细节 / Show details holds the formula and the longer note. The version chip reads 1.8.0. A JSON download includes `"live": false` and, when the browser has an address, `share`.

## V1.8 做了什么

地址可以带回同一张台。方法说明先给一句结论。图、折叠、弹性、空白序列、判断边界、两则教学夹具、对照和浏览器下载都还在。资料编译日仍是 2026-11-02。

片段写在页面路径后面，GitHub Pages 的 `/industry-profit-pool/` 不变。`l` 是语言。其余只在和默认不同时出现：`seg` 产业链的层，`m` 时间线指标（`margin` 是毛利率），`ly` 时间线的层，`al=fis` 按财年编号，`sc=lvl` 原值，`px=1` 出货量代理，`co` 公司（`-` 表示一个都不勾），`sk` 需求冲击，`pk` 教学夹具，`cl` 和 `cr` 对照两列，`log=1` 对数刻度，`f` 打开的说明。缺了或认不出的值回到默认。地址里没有初次指引。指引仍在第一次来访和这一版出现，关掉后记在 `ippl-onboard-1.8.0`。

打开一条方法说明，结论已经在标题下面。公式和更长的说明在「展开细节」里。版本是 1.8.0。JSON 下载带 `"live": false`，浏览器有地址时还有 `share`。

## V1.7

The on-screen sentences are rewritten in both languages. A finance reader should be able to read them straight through: one idea, a verb, and the number or mechanism when the desk already has one. Charts, folds, elasticities, blank series, judgment bounds, the two teaching fixtures, the compare, and the browser download stay. The fixture date is still 2026-11-02.

The welcome guide still has three steps. The wording changed, so the first visit shows it again. Dismissing it stores `ippl-onboard-1.7.0`. Replay guide opens it again. The version chip reads 1.7.0. The stamp on the teaching fixtures is still 教学 / 应用夹具，不是预测 / Teaching / application fixture, not a forecast.

## V1.7 做了什么

界面上的句子用中文和英文重写了一遍。读起来应是研究台的书面语：一句一事，有动词，数字和机制还在原来的地方。图、折叠、弹性、空白序列、判断边界、两则教学夹具、对照和浏览器下载都还在。资料编译日仍是 2026-11-02。

初次指引仍是三步。文字改过，所以会再出现一次。关掉后记在 `ippl-onboard-1.7.0`。重新指引可以再打开。版本是 1.7.0。教学夹具上的标记仍是「教学 / 应用夹具，不是预测」。

## V1.6

Charts carry the comparison. Long notes start folded. The fixture date is still 2026-11-02. Elasticities, blank series, judgment bounds, and scoring are unchanged. The two teaching fixtures, the compare, and the browser download stay.

Revenue, profit change, and capital expenditure on the chain draw as bars and sparklines. Profit indexes and the demand shock are marks around a fixed center: index 100 and shock 0. The compare draws both columns on one track. There is no new chart library.

Method notes, the sample-sum sentence, company tables, scenario amounts, compare figures, timeline levels, sealed rules, and report sections open from a disclosure. The teaching-fixture chip, the offline chip, and the blank capacity line stay visible. The slider, the fixtures, the compare, and JSON / CSV / memo download sit on the scenario page without an essay in front of them.

The welcome guide keeps its three steps. The first step adds that charts compare and long notes fold. Dismissing it stores `ippl-onboard-1.6.0`. Replay guide opens it again. The version chip reads 1.6.0.

## V1.6 做了什么

对照先看图。长说明默认折起。资料编译日仍是 2026-11-02。弹性、空白序列、判断边界和计分都没有改。两则教学夹具、对照和浏览器下载都还在。

产业链上的收入、利润变化和资本开支画成条和走势线。利润指数和需求冲击绕着固定中线：指数 100，冲击 0。对照把两列画在同一条轨道上。没有新的图表库。

方法说明、样本合计、公司表、情景金额、对照数字、时间线原值、封存规则和报告分节从折叠里打开。教学夹具的标记、离线说明和产能留白仍看得见。滑杆、夹具、对照，以及 JSON / CSV / 备忘下载在需求情景页上，前面没有长文。

初次指引仍是三步。第一步补上「对照先看图，长说明折起来」。关掉后记在 `ippl-onboard-1.6.0`。重新指引可以再打开。版本是 1.6.0。

## V1.5

Application scenarios, a side-by-side compare, and a download of the desk you are looking at. The fixture date is still 2026-11-02. Elasticities, blank series, judgment bounds, and scoring are unchanged.

Two teaching fixtures sit on the scenario page. Mid-cycle loads a +10% demand shock. Late cycle, spending still on the books loads −10%. Loading one moves the existing slider. Profit indexes use the elasticities already in the fixture. Capital expenditure, inventory changes, capacity, and orders stay on the observed print, or stay blank. A chip on that block reads 教学 / 应用夹具，不是预测 / Teaching / application fixture, not a forecast.

The compare table puts headline metrics in two columns. Either column can be switched to the live slider. Sample sums stay sample sums. Capacity points and order points stay 0.

Download JSON, CSV, or a short memo from the browser. Nothing is uploaded. The memo starts as a prompt you can edit. The welcome guide, replay control, offline chip, skip link, focus rings, print rules, and the test-then-lint Pages workflow stay. The version chip reads 1.5.0. The footer lists other research pages, each on its own GitHub Pages site:

- [全球资本流动图谱 / Global Capital Flow Atlas](https://hantrleko.github.io/global-capital-flow-atlas/)
- [地缘政治风险与避险资产 / Geopolitical Risk and Haven Assets](https://hantrleko.github.io/gpr-haven-lab/)

## V1.5 做了什么

应用情景、并排对照，以及把当前台面下载下来。资料编译日仍是 2026-11-02。弹性、空白序列、判断边界和计分都没有改。

需求情景页上有两则教学夹具。周期中段把需求冲击放在 +10%。「周期后段 · 开支仍在」放在 −10%。载入一则会把原来的滑杆移过去。利润指数仍用资料里的弹性。资本开支、存货变化、产能和订单留在观察值上，或者继续空白。这一块写着「教学 / 应用夹具，不是预测」。

对照表把头条指标分成两列。任一列都可以改成当前滑杆。样本合计仍是样本合计。产能点数和订单点数仍是 0。

JSON、CSV 和一段短备忘都从这台浏览器下载，没有上传。备忘先给一段提示稿，可以改。初次指引、重新指引、离线说明、跳过链接、焦点环、打印样式，以及先测试再 lint 的 Pages 工作流都还在。版本是 1.5.0。页脚列出其他研究页面，每条各自开在 GitHub Pages 上：

- [全球资本流动图谱](https://hantrleko.github.io/global-capital-flow-atlas/)
- [地缘政治风险与避险资产](https://hantrleko.github.io/gpr-haven-lab/)

## V1.4

The fixture date is still 2026-11-02. This pass unifies the chrome with the other Eugene Finance research desks and adds a first-visit guide. It does not add a method, fill a blank series, move a judgment bound, or change scoring. The sticky offline chip, skip link, focus rings, print rules, and the test-then-lint Pages workflow stay.

The header kicker reads Eugene Finance · Research Desk（中文：Eugene Finance · 研究台）. The product title stays 产业链利润池与资本开支周期研究台 / Industry Profit Pool & Capex Cycle Lab. A 1.4.0 chip sits on the brand line. The footer names the family, this desk, the MIT license, the offline fixture, and the Pages URL, in both languages. The document title is the page, the desk name, then Eugene Finance.

A welcome panel on the first visit explains the desk, the path from chain to timeline to judgments, and the offline fixture. Dismissing it stores `ippl-onboard-v14`. 重新指引 / Replay guide opens it again. Escape closes it while focus is in the panel. The page stays usable underneath.

资料编译日仍是 2026-11-02。这一版把页眉页脚收成 Eugene Finance 研究台，并加上第一次来访的指引。不新增方法，不补空白序列，不改判断边界，也不改计分。置顶的离线说明、跳过链接、焦点环、打印样式，以及先测试再 lint 的 Pages 工作流都还在。

页眉眉题是「Eugene Finance · 研究台」（English: Eugene Finance · Research Desk）。产品名仍是产业链利润池与资本开支周期研究台 / Industry Profit Pool & Capex Cycle Lab。品牌行旁有 1.4.0。页脚用两种语言写产品族、这张台、MIT、离线资料和 Pages 地址。文档标题是页面、台名、Eugene Finance。

第一次打开会看到一块可关掉的指引：这张台是做什么的、建议从产业链到时间线再到三条判断、数字是离线资料。关掉后记在 `ippl-onboard-v14`。页眉的「重新指引」可以再打开。焦点在指引里时按 Esc 收起。指引打开时页面仍可操作。

## V1.3

The fixture date is still 2026-11-02. This pass is visual and interaction polish: type, panels, charts, tables, and control feedback. It does not add a method, fill a blank series, or move a judgment bound. The sticky offline chip, skip link, focus rings, print rules, and the test-then-lint Pages workflow stay.

资料编译日仍是 2026-11-02。这一版只打磨字号、面板、图、表和控件反馈，不新增方法，不补空白序列，也不改判断边界。置顶的离线说明、跳过链接、焦点环、打印样式，以及先测试再 lint 的 Pages 工作流都还在。

## V1.2

The fixture date is still 2026-11-02. This polish does not advance it, and it does not fill capacity, orders, or ASP.

The Pages workflow runs tests and lint before the build. The header stays usable on a narrow screen, charts that overflow can be scrolled, and focus rings stay visible. A chip on every page says the file is an offline fixture. Print hides the navigation and keeps that chip. Judgment worksheets save and clear from the keyboard. The sealed rule sits apart from a local draft. An empty sheet says 尚无本地核验 / No local verification yet. Capacity and orders stay blank, with the reason in both languages. One year of data does not draw an empty chart. The 中文 / EN control remains in the header. Numbers and identity do not follow the locale.

## What’s new in V1.1

V1.1 adds an in-app 中文 / EN switch, the same control as the other research desks: the button names the language you are switching to, and the choice stays in this browser (`ippl-lang`). Desk copy, units, the long note, and the judgment worksheet follow that switch. Numbers, source labels’ figures, and the three judgment bounds do not.

The package `homepage` is the GitHub Pages URL. The license is MIT. The Pages workflow still copies `index.html` to `404.html` and uploads `dist`, on current action majors.

## V1.2 改了什么

资料编译日仍是 2026-11-02。这一版没有把日期往后挪，也没有补产能、订单或售价。

Pages 工作流在构建前跑测试和 lint。窄屏上顶栏仍能用，超出屏幕的图可以横滑，焦点环看得见。每一页都有一条离线资料说明。打印时导航收起，这条说明留下。判断工作表可以用键盘保存和清空。封存的规则和本地草稿分开。空白的工作表同时写着「尚无本地核验」和 “No local verification yet”。产能和订单仍是空白，两种语言都说明为什么空着。只有一个年份时不画一张空图。页眉的中文 / EN 开关还在。数字和身份不跟着语言翻。

## 这一版打磨了什么

V1.1 加上了页内的中文 / EN 开关。按钮上写的是将要切去的语言，选择留在这台浏览器。界面、单位、长文和判断工作表跟着切换。数字、来源里的数额和三条判断的边界不跟着改。

`homepage` 指向 GitHub Pages。许可证是 MIT。Pages 工作流仍然把 `index.html` 复制成 `404.html` 再上传 `dist`。

## 运行

需要 Node.js 22+。

```bash
npm install
npm test
npm run dev
```

开发服务器在 [http://127.0.0.1:43123](http://127.0.0.1:43123)。`npm run build` 之后用 `npm run preview` 看静态产物。宿主需要把未知路径回落到 `index.html`。

```bash
npm install
npm test
npm run dev
```

The dev server listens on port 43123. `npm run build` then `npm run preview` serves the static build. The host must fall unknown paths back to `index.html`.

## 界面里有什么

- 产业链：点材料、器件或整机，看收入尺度、利润变化、资本开支节奏和主要风险。箭头只表示产品方向，不编码金额。
- 时间线：收入、毛利率、存货、资本开支。产能和订单默认是空白。台积电的晶圆出货量要勾选才作为产出代理出现。
- 需求情景：滑杆使用资料文件里的弹性。零点等于观察值。非零结果都标成情景。
- 深度报告：`docs/semiconductor-profit-pool-note.md`。
- 三条判断：库存顺序（2027-04-30）、资本开支拐点（2027-03-31）、毛利率路径（2027-01-31）。核验输入只存在浏览器本地。

The chain map, timeline, scenario slider, report, and three judgments are separate routes. Capacity and orders render as empty states.

## 数据边界

数字在 `public/data/semiconductor.json`。编译日 2026-11-02。V1.2 没有改这个日期，也没有在发布后补过数。来源是公司业绩稿、年报和说明会，不是实时行情。

刻意没有写进去的内容：

- 装机产能、稼动率、订单金额、ASP。
- 2026 年的实际经营数。它们只出现在待验证判断里。
- SK 海力士已签约未入账的资本开支承诺。那不是本期资本开支。
- 三星合并存货和合并毛利率。器件层只用 DS 的销售额和营业利润，而且 DS 含内部销售、没有毛利率。
- 信越的集团资本开支。其中有 PVC。材料序列只用电子材料分部，且更早年份没有分部资本开支。
- 苹果的服务毛利。整机利润池只用产品毛利。
- 东京应化的 2025 年实际，以及任何公司的年度预测。FY2024 数字来自业绩说明的二手整理，用前应核对 tdnet。
- 把不同财年拧成同一个 12 月。戴尔 FY2025 截至 2025-01-31，默认按自然年落在 2024。

汇率桥写在每个点上。美元公司不用桥。SK 海力士借用三星年报的呈现汇率，东京应化借用 SUMCO 2024 年的平均汇率，鸿海借用台积电营收两种货币列的反推值，信越电子材料借用集团美元列。这些都标成派生或代理。

毛利和营业利润分开加总。样本相加不是市场规模。

The fixture refuses to invent capacity, utilization, orders, or ASP. Mixed fiscal calendars stay visible. Gross profit is never added to operating profit and then called one pool.

## 如何加一家公司或补一个空格

1. 在 `companies` 里加对象。`segment` 可以是 `equipment`、`materials`、`devices`、`design`、`systems` 五层之一。V2 的解析器要求公司总数保持 16 到 20 家且五层各有至少一家；要超过这个范围，先改 `src/lib/parse.ts` 里的这条约束，并在报告里说明为什么不再是「一条链的深样本」。
2. 每个点都要有 `periodEnd`、`axisYear`、`fiscalYear`、`kind` 和一句来源。`kind` 只能是 `reported`、`derived`、`proxy`。
3. `axisYear` 填这个财年大部分月份所在的自然年，不要填公司财年编号。财年编号写在 `fiscalYear`。解析器会拒绝：`periodEnd` 不是真实日历日（如 2 月 30 日）、`fiscalYear` 不是整数、`axisYear` 与期末年份脱节超过一年、同一指标内重复的观察点、同一公司内重复的指标编号、货币类指标（收入/毛利/营业利润/资本开支/存货）用了非货币单位。缺年份、缺汇率桥、52/53 周财年、错位财年都不是错误，不会被拒。
4. 可以补上真实的产能点，但 `capacity` 或 `orders` 的每个点仍要有来源。不要用资本开支或出货量顶替。出货量继续放在 `waferShipments`。
5. 没有美元列时，不要默默乘一个市场汇率。要加 `usdBridge`，并写明汇率是谁披露的。
6. 不要把预测写成 `reported`。这版资料里没有预测点。
7. 改完运行 `npm test`。测试会检查产能/订单在当前样本中仍为空、毛利与营业利润没有混加、三条判断的边界，以及报告是否仍包含三则判断。

### 数据更新的离线流程（V2.1 起）

换数不是直接编辑发布文件，而是走候选包流程：

1. 复制 `public/data/semiconductor.json` 为候选文件，在候选文件上改数。
2. 运行 `node scripts/diff-data.mjs public/data/semiconductor.json candidate.json`，得到逐点审查清单：`公司, 指标, 期末, 旧值 → 新值, 原因`。原因取自新点的 `note`；没写注记的改动一律标 `to be checked`，不许默默吸收。
3. 逐点来源登记在 `public/data/sources.json`（目前只有 nvda 试点，XBRL 标签与 accession 已对 SEC companyfacts 核到 FY2026）。未核实的历史点保持 `to-be-checked`，不倒填。
4. 审查通过后覆盖发布文件，运行 `node scripts/stamp-snapshot.mjs public/data/semiconductor.json --snapshot <新快照号>`。这会重算 `meta.digest` 并写入新 `snapshotId`。**它永远不碰 `meta.compiledAt`**——编译日是封存的，快照号才是数据包的版本身份证。导出文件会带上快照号。
5. `npm test` 全绿后提 PR。`PR Check` 工作流只读校验（test/lint/build，无部署权限）；部署仍只走 main 分支的 `Deploy GitHub Pages`。

To extend the fixture, edit a candidate copy of the JSON, review the diff summary, stamp a fresh snapshot, keep sources on every point, and do not backfill a blank with a proxy unless the proxy is labeled. Re-run `npm test`.

## 三条判断的规则

完整文本在报告和判断页。边界是：

- 库存：SK 海力士 2026 存货 / 14,289,390 − 1，小于戴尔后一年存货 / 前一年存货 − 1。
- 资本开支：SUMCO 2026 检收额 < 2,149.27 亿日元，且台积电 2026 资本开支 > 40.9 十亿美元。两个条件都要成立。
- 毛利率：56.1 < 台积电 2026 全年毛利率 < 62.3。上界是 2025 年第四季，不是 2025 全年。

Equal to a bound counts as rejected. A missing filing counts as incomplete, not as a failure of the industry.

## 测试

```bash
npm test
npm run lint
npm run build
```

`npm test` 不访问网络。界面数据来自同目录下的 JSON，由浏览器再请求一次 `/data/semiconductor.json`。
