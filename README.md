# 产业链利润池与资本开支周期研究台

[线上三家公司利润份额与历史对比](https://hantrleko.github.io/industry-profit-pool/expectations/rolling/) 与 [公司估值台](https://hantrleko.github.io/company-valuation-implied-expectations/?page=rolling) 共用核验记录。访客点 **同步数据并重跑**。维护者双击 [Update-Online.cmd](Update-Online.cmd) 或[手动运行云端取数](https://github.com/hantrleko/company-valuation-implied-expectations/actions/workflows/refresh-rolling.yml)。[更新与权限说明](docs/rolling-study.md)。

双击 [Start-Research.cmd](Start-Research.cmd) 打开[三家公司的滚动四季研究](http://127.0.0.1:43124/industry-profit-pool/expectations/rolling)。点 **更新财报和收盘价并重跑** 即可与上次研究对比。公开数据默认可用，SEC 直连可选。[使用说明与数据口径](docs/rolling-study.md)。

**Eugene Finance · 研究台** ｜ **Industry Profit Pool & Capex Cycle Lab**

在线访问：<https://hantrleko.github.io/industry-profit-pool/>

围绕半导体一条真实产业链搭建的只读研究工具，覆盖**晶圆制造设备、上游材料、核心器件、无晶圆设计、下游整机**五个环节共 20 家代表性上市公司，对比各环节的营收体量、账面利润归属、存货与资本开支周期，并提供需求传导沙盘与三项带核验日期的前瞻判断。不做选股筛选、策略回测或目标价预测。

A read-only industry research desk tracking revenue scale, profit-pool distribution, inventory, and capital-expenditure cycles across twenty semiconductor companies spanning five value-chain layers (wafer-fab equipment, materials, devices, fabless design, and downstream systems). Built for supply-chain accounting analysis rather than stock screening, backtesting, or price targets.

---

## 页面结构

- **产业链（`/`）**：页首展示由样本财报直接算出的四条核心数据速览（同口径毛利份额变化、四象限分布、制造资本开支对设备商收入倍数、存货—营收增速剪刀差）；支持在「五层全链」与「三层基线」之间切换，内含利润—资本开支四象限图、产业链毛利率微笑曲线、跨层双公司对比、各层利润柱状图（支持线性/对数刻度）与公司口径明细。
- **时间线（`/timeline`）**：按指标（营收、毛利率、期末存货、资本开支、产能、在手订单）与环节查看历年序列，支持按自然年归属（`axisYear`）或原始财年编号排列，并可在同币种原值与首期定基指数（=100）之间切换。
- **需求情景（`/scenario`）**：提供 ±30% 需求变动滑杆、四组预设情景（含顺逆周期及牛鞭去库、AI 算力分化两组非对称传导示例）、分层弹性自定义滑杆、同口径资本开支覆盖倍数条、双列情景对比，以及浏览器本地导出（JSON / CSV / 可编辑备忘文本）。
- **研究笔记（`/report`）**：中英双语长文笔记（`docs/semiconductor-profit-pool-note.md` 与 `.en.md`），保留 2026-11-02 基准编译的三层制造主线分析与判断背景。
- **三条判断（`/judgments`）**：展示三项已封存核验标准的定量判断，配有阈值标尺与本地核验试算表（填入数字仅保存在本地 `localStorage`，不上传也不改写底层数据包）。

状态深链：语言（`l`）、环节（`seg`）、五层/三层视图（`vw`）、双公司对比（`dl`/`dr`）、时间线指标与筛选（`m`/`ly`/`al`/`sc`/`px`/`co`）、情景冲击与预设（`sk`/`pk`/`eo`/`cl`/`cr`）、对数刻度（`log`）及展开说明项（`f`）均编码在 URL `#` 片段中，复制链接即可还原同一页面状态。

---

## 数据口径与留白纪律

底层数据存放在 `public/data/semiconductor.json`（封存基准编译日 `2026-11-02`，五层扩展快照 `semiconductor-2026-11-30.v2`），全部整理自公司年报（10-K / 20-F / 有价证券报告）、业绩快报与法人说明会材料，不请求外部实时行情接口。

严格执行的几条口径边界：

- **毛利与营业利润不混加**：信越化学电子材料分部与三星 DS 分部仅披露营业利润、无分部毛利，单独归入营业利润口径，绝不与其余公司的毛利直接相加。
- **跨年份额对比锁定同口径样本**：各年披露覆盖家数不同（如 2022 年整机层无毛利样本），跨年份额迁移只按两端年份均有披露的同一批公司计算，避免把样本增减误读为产业利润转移。
- **同比与覆盖倍数严守配对**：同比增速要求连续相邻财年（中间缺年即记为不可算，不把跨两年累计涨幅当同比）；利润对资本开支覆盖倍数要求同公司、同期末且两侧均可折算美元。
- **缺数留白，不拿近似指标硬顶**：装机产能、稼动率、在手订单金额与产品均价（ASP）缺乏跨公司可比披露，统一留空（台积电晶圆出货量仅在主动勾选后作为产出参考展示）；SK 海力士年报附注中的未来资本开支合同承诺不计入当期资本开支；东京应化的下一财年业绩指引不计入历史实际值。
- **跨币种折算保留汇率依据**：非美元报表公司均在数据点上记录 `usdBridge`（采用财报自带折算列或注明借用的同业同期汇率）。
- **财年错位原样呈现**：戴尔（1 月末结账）、信越与联想（3 月末结账）、泛林（6 月底）、美光（8 月底）、苹果（9 月下旬）保留原始期末日期，默认按主要经营月份所在的自然年（`axisYear`）对齐。

---

## 三项已封存判断的核验边界

核验规则在 `2026-11-02` 封存固定；财报未出齐记为「数据不足」，压在边界值上按「不成立」处理：

1. **存货先后顺序（核验日 `2027-04-30`）**：SK 海力士 2026-12-31 期末存货较 2025 年末基期（`14,289,390` 百万韩元）的同比增速 `<` 戴尔 FY2027 期末存货较 FY2026 期末存货的同比增速。
2. **资本开支分化（核验日 `2027-03-31`）**：SUMCO 2026 年检收口径资本开支 `< 2,149.27` 亿日元，且台积电 2026 年全年资本开支 `> 40.9` 十亿美元（两项须同时满足）。
3. **毛利率区间（核验日 `2027-01-31`）**：`56.1 <` 台积电 2026 全年合并毛利率 `< 62.3`（单位：百分点；上限 `62.3%` 取自 2025Q4 单季毛利率，而非 2025 全年的 `59.9%`）。

---

## 数据维护与更新流程

### 新增或补充观测点

1. `companies[].segment` 须为 `equipment`、`materials`、`devices`、`design`、`systems` 五层之一；解析器（`src/lib/parse.ts`）要求样本总数为 16—20 家且每层至少一家。
2. 每个数据点须包含真实存在的 `periodEnd`（`YYYY-MM-DD`）、整数 `axisYear` 与 `fiscalYear`、`kind`（`reported` / `derived` / `proxy`）及不少于 8 个字符的 `source` 来源说明；同一指标内不允许重复 `axisYear` 或 `periodEnd`，货币类指标须使用货币单位。
3. 若新增中文来源或附注，需在 `src/i18n/citations.ts` 补齐对应英文词条，并在 `src/i18n/desk-en.ts` 保持中英文段落与留白说明对称（`src/i18n/i18n.test.ts` 会自动检查零残留汉字与数字一致性）。

### 候选包审查与快照更新

换数请走离线候选包流程，不要直接盲改发布文件：

1. 复制 `public/data/semiconductor.json` 为候选文件并在其上修改数据。
2. 运行差异核查脚本，逐行核对变动明细（未写 `note` 原因的改动会自动标为 `to be checked`）：
   ```bash
   node scripts/diff-data.mjs public/data/semiconductor.json candidate.json
   ```
3. 核查无误后覆盖 `public/data/semiconductor.json`，重算 SHA-256 摘要并更新快照号（脚本不会改动封存的 `meta.compiledAt`）：
   ```bash
   node scripts/stamp-snapshot.mjs public/data/semiconductor.json --snapshot <新快照号>
   ```
4. 逐项 XBRL 标签与原始公告索引底稿见 `public/data/sources.json`（当前已完成 `nvda` 样板核对，未逐期核实的历史点保持 `to-be-checked`）。

---

## 本地运行与测试

环境要求：Node.js 22+。

```bash
npm install
npm run dev      # 本地开发服务器：http://127.0.0.1:43123
npm test         # 运行全部 Vitest 单元测试（离线，不请求外网）
npm run lint     # 运行 oxlint 静态检查
npm run build    # TypeScript 编译检查并生成 dist 静态产物
```

PR 提交会触发只读校验工作流（`.github/workflows/pr-check.yml`）；合并至 `main` 分支后由 `.github/workflows/deploy-pages.yml` 自动测试、构建并发布至 GitHub Pages。

历史版本演进详见 [CHANGELOG.md](./CHANGELOG.md)。

### 同系列独立研究页面

- [全球资本流动图谱 / Global Capital Flow Atlas](https://hantrleko.github.io/global-capital-flow-atlas/)
- [地缘政治风险与避险资产 / Geopolitical Risk and Haven Assets](https://hantrleko.github.io/gpr-haven-lab/)
