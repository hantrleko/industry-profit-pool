# Changelog

## 2.1.0

修正底层周期与情景计算口径，补齐离线数据更新流程，并对全项目双语文案做去机器腔润色。基准编译日 `2026-11-02` 与三项封存判断不变。

- **同比严格限定相邻财年**：四象限图与存货—营收增速剪刀差要求两轴均具备连续相邻财年且同起止期末；美光资本开支缺 FY2024（FY2023 直接跳至 FY2025）不再被当作单年同比信号，缺年或零/负基数统一归为不可算。
- **资本开支覆盖倍数改用同口径配对样本**：仅纳入毛利与资本开支期末一致且均可折算美元的同一批公司，零冲击下读数由错配样本的 `8.17×`（18 家毛利 ÷ 12 家开支）修正为 12 家配对样本的 `5.59×`，界面同步注明配对家数。
- **区分会计指标与数据来源属性**：由毛利除以营收算出的毛利率仍属毛利率口径（仅标为推算值 `derived`），只有未披露毛利而改用营业利润率替代的公司（信越、三星 DS）才标为营业利润率替代口径。
- **情景参数全局单次解析**：新增 `deskSlot` 统一解析预设情景与手动弹性覆盖，主面板、覆盖倍数、双列对比、JSON/CSV 导出及备忘文本共用同一组有效弹性（例如载入算力分化情景后，整机指数在所有视图与导出文件中均为 `94.0`）；CSV 与备忘摘要补齐全部五层。
- **加强数据解析契约与离线换数工具**：`parseChain` 拦截非法日历日、非整数财年、重复观测点、重复指标 ID、轴年与期末脱节、货币指标单位错误及倒置冲击区间；新增 `public/data/sources.json`（英伟达 SEC XBRL 核对样板）、`scripts/diff-data.mjs` 候选包差异清单、`scripts/stamp-snapshot.mjs` 快照摘要工具及只读 PR 校验工作流。
- **全站中英文表达去 AI 化**：清理“夹具 / fixture”、“这张台”、“这台浏览器”、“双司对照”、“五层闭环”等直译词与碎句机器腔，统一改写为自然流畅的行业研究表达。

Corrects calculation-engine cohort rules, adds an offline candidate-packet update workflow, and rewrites bilingual copy across the project into natural research prose. Sealed compilation date `2026-11-02` and the three forward judgments remain unchanged.

- **Adjacent-year YoY pairing**: Quadrant positioning and inventory-vs-revenue growth gaps now require consecutive fiscal years with matching period-ends; multi-year gaps (such as Micron's missing FY2024 capex) and non-positive bases return not-computable rather than spurious growth rates.
- **Paired capex-coverage cohort**: Scenario gross-profit-to-capex coverage now pairs numerator and denominator over the exact same companies and period-ends (moving zero-shock coverage from `8.17×` across mismatched counts to `5.59×` across the 12 paired reporters).
- **Measurement vs. provenance separation**: Gross margins derived from reported gross profit and revenue remain gross margins rather than being mislabeled as operating-margin proxies.
- **Single-source scenario resolution**: Active preset profiles and per-layer overrides resolve once through `deskSlot` across the main board, coverage bar, side-by-side comparison, JSON/CSV downloads, and memo template (with all five layers included in CSV and memo outputs).
- **Schema contracts & data-stewardship scripts**: Stronger `parseChain` checks, an SEC-verified `public/data/sources.json` pilot for Nvidia, `scripts/diff-data.mjs` and `scripts/stamp-snapshot.mjs`, plus a read-only `PR Check` workflow.

---

## 2.0.0

从三层制造基线扩展为五层二十家半导体产业链，新增周期耦合计算模块与全套可视化组件。基准编译日 `2026-11-02` 与三项封存判断不变。

- **五层二十家样本**：在原有材料、器件、整机 12 家基础上，新增晶圆制造设备（阿斯麦、应用材料、泛林、科磊）与无晶圆设计（英伟达、博通、超威、高通）两层共 8 家公司，补入美股 SEC 10-K 年度序列；高通毛利标为推算值，博通注明 FY2024 并表 VMware 口径跳升。
- **周期耦合与同口径份额分析**：新增 `src/lib/cycle-analytics.ts` 与 `src/lib/diagnosis.ts`，计算各层利润池份额演变（跨年迁移锁定两年皆有披露的同口径样本）、利润—资本开支四象限分布、制造端资本开支对设备商收入比值，以及存货—营收增速剪刀差。
- **前端视图与性能重做**：新增页首核心数据速览、五层/三层切换开关、四象限散点交互图、价值链毛利率微笑曲线、窄屏自适应双公司对比条、分层弹性自定义滑杆、资本开支覆盖倍数条与判断页阈值标尺；精简吸顶导航，按路由拆包，字体改为 `@fontsource` 本地自托管拉丁子集加系统中文回退栈。

Expands the dataset from three manufacturing layers to a five-layer, twenty-company semiconductor value chain, adding cycle-coupling analytics, constant-cohort profit-share tracking, interactive charts (quadrant scatter, value-chain smile curve, cross-layer comparison, threshold rulers), route-level code splitting, and self-hosted Latin fonts.

---

## 1.8.0

- 将当前语言、选中环节、时间线指标与对齐方式、情景冲击、对比列、对数刻度及展开说明项编码至 URL `#` 片段，刷新或分享链接可直接还原当前视图。
- 方法说明改为折叠卡片结构：标题下方直接给出核心结论，公式与长说明收纳在「展开细节」内。

Adds URL-fragment deep-link state restoration and one-line conclusion leads on collapsible methodology notes.

---

## 1.7.0

- 梳理中英文界面说明文字，区分历史实际值、推算值、替代口径与情景测算。

Refines bilingual interface copy and accounting-basis labels across all five routes.

---

## 1.6.0

- 产业链与情景对比改以条形图、微缩趋势线和中心对称标尺为主视觉，长篇口径说明默认收起，减轻首屏阅读负担。

Shifts primary comparisons to inline bars, sparklines, and centered index meters while folding detailed notes by default.

---

## 1.5.0

- 需求情景页加入预设情景、双列并排对比，以及纯浏览器本地生成的 JSON、CSV 与可编辑研究备忘下载；页脚补充同系列独立研究专题链接。

Adds preset scenario cases, side-by-side scenario comparison, client-side JSON/CSV/memo exports, and companion desk links.

---

## 1.4.0

- 统一 Eugene Finance 研究台页眉页脚标识，新增首次访问使用说明与快捷键支持。

Unifies Eugene Finance research-desk header/footer chrome and adds a dismissible getting-started panel.

---

## 1.3.0

- 统一字号层级、深色面板对比度、表格数字等宽排版与控件交互反馈。

Typography, surface contrast, tabular-numeral alignment, and control-state polish.

---

## 1.2.0

- GitHub Pages 部署工作流在构建前执行测试与静态检查；完善窄屏横向滚动提示、键盘保存/清空本地核验表，以及产能与订单空状态双语说明。

Adds pre-build test/lint gates in CI, narrow-screen scroll cues, keyboard shortcuts on judgment sheets, and fuller empty-state explanations.

---

## 1.1.0

- 新增页内中英双语切换（状态保存在本地 `ippl-lang`），底层财务数值与封存判断阈值不随语言变动。

Adds in-app Chinese/English switching while keeping all underlying figures and sealed judgment bounds invariant.
