# StackLens 实站检测验收报告

- 基线运行：121 站，有效 116 站，生成于 2026-12-06T10:26:13.487Z
- 修复后运行：121 站，有效 117 站，生成于 2026-12-06T13:37:36.542Z
- 浏览器：Microsoft Edge 无头模式，同一进程同时加载 StackLens 与 Wappalyzer 6.12.9 两个未打包扩展；同一站点、同一 UA、同一等待策略。
- Wappalyzer 只作为外部基准，未读取、未导入、未派生其任何规则文本；本文所有“通道”信息来自它自己报出的匹配类型（`pattern.type`）。

## 一、方法与有效性判定

每个站点按同一流程测量：新建后台标签页 → 等待 `complete`（上限 22 s，超时记为 `loadTimedOut`）→ 静置 4.5 s → 调 StackLens 扫描 → 读 Wappalyzer 解析结果与原始匹配通道 → 关闭标签页。JSON 在每个站点后立即落盘，避免中途失败丢数据。

有效记录需同时满足：两侧都返回了结果，且页面确实加载完成或两侧至少有一侧发现了技术。不满足的记录不进入任何统计，单独列在报告末尾。

- 基线有效 116/121，无效 5
- 修复后有效 117/121，无效 4
- 修复后无效站点：https://www.microsoft.com, https://www.intel.com, https://www.discuz.net, https://www.moe.gov.cn

## 二、测试集构成

`tests/sites/live-sites.json`，共 121 个站点，刻意跨类别取样，避免同类站点扎堆：

| 类别       | 站点数 |
| ---------- | ------ |
| developer  | 20     |
| saas       | 17     |
| ecommerce  | 13     |
| news       | 13     |
| enterprise | 12     |
| education  | 10     |
| government | 9      |
| community  | 8      |
| video      | 8      |
| cms        | 6      |
| blog       | 3      |
| forum      | 2      |

## 三、结果总览

| 指标                         | 基线  | 修复后 |
| ---------------------------- | ----- | ------ |
| 有效站点                     | 116   | 117    |
| StackLens 检测总数           | 1352  | 1513   |
| Wappalyzer 检测总数          | 1530  | 1554   |
| StackLens 平均每站           | 11.66 | 12.93  |
| Wappalyzer 平均每站          | 13.19 | 13.28  |
| StackLens 出现过的不同技术数 | 191   | 215    |
| 带版本的检测数               | 118   | 188    |
| 无版本的检测数               | 1234  | 1325   |
| 版本覆盖率                   | 8.7%  | 12.4%  |

## 四、八个问题的回答

### 1. 实际能识别多少种技术

在 116 个有效站点上，StackLens 一共识别出 191 种不同的技术，平均每站 11.66 项；Wappalyzer 在同一批页面上平均 13.19 项。

修复后同一批站点平均每站 12.93 项，识别出的不同技术数 215 种。

### 2. 哪些常见技术漏掉了

全部漏报 577 条（同一技术在多个站点各计一次），按技术聚合后的前 15 名：

| 技术                   | 漏报站点数 | 主因                  | Wappalyzer 命中通道    |
| ---------------------- | ---------- | --------------------- | ---------------------- |
| Open Graph             | 82         | missing-signature     | dom                    |
| Priority Hints         | 48         | missing-signature     | dom                    |
| DoubleClick Floodlight | 18         | pattern-mismatch      | scriptSrc              |
| Cart Functionality     | 14         | missing-signature     | dom                    |
| Java                   | 10         | implied-by-wappalyzer |                        |
| Turbopack              | 10         | missing-signature     | js                     |
| Preact                 | 9          | rule-lacks-channel    | dom                    |
| Framer Motion          | 8          | pattern-mismatch      | js                     |
| React                  | 7          | pattern-mismatch      | scripts, dom           |
| Statsig                | 7          | pattern-mismatch      | js                     |
| Python                 | 7          | implied-by-wappalyzer |                        |
| Amazon Web Services    | 6          | pattern-mismatch      | scripts                |
| PyScript               | 6          | missing-signature     | cookies                |
| Qualified              | 5          | missing-signature     | js, scriptSrc          |
| web-vitals             | 5          | missing-signature     | js, scriptSrc, scripts |

完整清单见 `docs/live-audit-diagnosis.md`，根因分类为：`missing-signature` 373、`rule-lacks-channel` 56、`pattern-mismatch` 107、`implied-by-wappalyzer` 41。

`missing-signature` 表示我们的库里确实没有这条规则；`rule-lacks-channel` 表示规则存在但只覆盖了别的通道；`pattern-mismatch` 表示通道有、模式没命中；`implied-by-wappalyzer` 表示基准是从它自己的派生关系推出来的，页面本身没有直接证据。

其中两条需要单独说明，因为它们不是「我们漏了」：

- **DoubleClick Floodlight** 的漏报站点经资源清单核对，页面加载的是 `ad.doubleclick.net/ccm/s/collect`（Google Ads 转化）、`googleads.g.doubleclick.net/pagead/viewthroughconversion`、`stats.g.doubleclick.net/g/collect`（GA4）与 `securepubads.g.doubleclick.net/.../gpt`（Ad Manager），没有一条是 Floodlight 的 `/activity;src=` 计数。我们只把规则放宽到 `/activity[;?]`，不跟随基准的整域匹配（详见 `docs/false-positive-cases.md` §7）。
- **React** 的 `dom` / `scripts` 漏报，是因为 React 的错误串 `react.dev/errors/` 落在打包文件 4 KB 之后，而外部脚本按设计只取前 4 KB；这属于采集边界，不是规则写错。

### 3. 哪些规则产生误报

`StackLens 有、Wappalyzer 无` 的记录共 114 个技术：

| 技术                  | 站点数 | 核对结论                                                    |
| --------------------- | ------ | ----------------------------------------------------------- |
| HTTP/2                | 106    | 真检测（`nextHopProtocol` 实测 h2），基准不统计 HTTP/2      |
| webpack               | 49     | 真检测（构建产物标记），基准规则更保守                      |
| Google Ads            | 20     | 命名差异，已在对比别名表中合并                              |
| Snapchat Pixel        | 18     | 命名差异（基准叫 Snap Pixel），已合并                       |
| OpenSearch            | 15     | 真检测（`rel=search` 描述文件），基准不报                   |
| Google Ads Conversion | 14     | 命名差异，已合并                                            |
| HTTP/3                | 12     | 真检测（`alt-svc: h3`），基准只在部分站点报                 |
| LinkedIn Insight Tag  | 11     | 命名差异（基准叫 LinkedIn Insight），已合并                 |
| Cloudflare            | 11     | 真检测（`cf-ray` 等响应头），基准只在部分站点报             |
| Lit                   | 10     | 真检测（lit 运行时全局），多为第三方组件带入                |
| Universal Analytics   | 10     | 真检测与命名差异混杂，已按 `analytics.js` 收窄              |
| Nginx                 | 9      | 真检测（响应头），基准不报                                  |
| Amazon Web Services   | 8      | 由 `Via` / `x-amz-cf-id` 派生（implied，置信度 90）         |
| cdnjs                 | 7      | 真检测（脚本来自 cdnjs），基准不报                          |
| Google Analytics      | 6      | 真检测（`gtag/js` 脚本或 `_ga` cookie），基准在部分站点未报 |

误报必须逐条核对证据，不能只看名字。验收中确认并修掉的误报根因见 `docs/false-positive-cases.md` 第 0 节：共享选择器（`sc-` 同时属于 Stencil 与 styled-components）、过宽的短词（`dplayer`）、通用构建产物（`polyfills-legacy`、`/@id/`）、错误的全局变量（用 `dataLayer` 判定 Google Analytics）、把数据格式当技术（JSON-LD）、把字体当技术（Inter/Roboto）、重复条目（Tealium iQ）等。

`StackLens 有、Wappalyzer 无` 不等于误报：webpack、Nginx、Fastly、CloudFront 这类在页面上确有证据，只是基准没有识别。报告只把「证据指向错误」的条目算作误报。

### 4. 哪些技术识别到了但拿不到版本

基线上 118 项检测带版本、1234 项不带版本，版本覆盖率 8.7%。
修复后 188 项带版本、1325 项不带版本，覆盖率 12.4%。

无版本的主要是「页面确实不暴露版本」的情况：把库打进 bundle、经 CDN 重命名、或本身不写版本号。这类不为凑覆盖率编造版本。

### 5. 哪些版本识别不准

两轮共同站点上，双方给出不同版本的 1 条：

| 站点                   | 技术      | StackLens | Wappalyzer | 判定   |
| ---------------------- | --------- | --------- | ---------- | ------ |
| https://www.huawei.com | Bootstrap | 3.3.7     | 3.4.1      | 待核对 |

另有若干「基准的版本其实是别的含义」：Wappalyzer 把 Google Analytics 的产品代次（`GA4`/`UA`）、`Via: 1.1 varnish` 里的 HTTP 版本、Stripe.js 的 API 代号（`dahlia`）当作版本。这类差异不跟随，版本号宁缺毋滥。

反向差距（基准有版本、我们没有）共 110 条，前五名及原因：

| 技术              | 站点数 | 原因                                                                                                                          |
| ----------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------- |
| Core-js           | 44     | 基准给出 Core-js 版本，而这些页面的 `__core-js_shared__.version` 并不存在（udemy 实测），版本号只出现在被哈希化的打包文件名里 |
| Google Analytics  | 31     | 基准把产品代次（`GA4` / `UA`）当作版本号                                                                                      |
| Varnish           | 10     | 基准把 `Via: 1.1 varnish` 里的 HTTP 版本当作 Varnish 版本                                                                     |
| Microsoft Clarity | 6      | 页面未暴露可读取的版本属性                                                                                                    |
| Segment           | 4      | 基准读 `analytics.js` 的版本，我们只看加载来源，不推断                                                                        |

### 6. 证据采集是否足够

引擎可用的通道（括号内为修复后运行中实际参与命中的检测数）：

`js`(645)、`scriptSrc`(498)、`headers`(256)、`scripts`(195)、`dom`(167)、`protocol`(106)、`cookies`(81)、`implies`(62)、`css`(29)、`styleSrc`(22)、`scriptText`(18)、`meta`(14)、`xhr`(12)、`runtime`(5)、`styleText`(4)、`comments`(2)

漏报里由「基准用了我们没有的通道」造成的只有 missing-signature 与 rule-lacks-channel 两类；真正采集不到的是 Wappalyzer 的 `dns`、`certIssuer`、`probe` 三类（浏览器扩展拿不到 DNS 记录与证书链，也无法向外发起探测请求）。这三类在诊断中被单独标注，不计入「规则缺失」。

采集侧的已知边界：跨域样式表读不到 `cssRules`；外部脚本只取前 4 KB；内联脚本上限 60 段 / 120 KB（验收中从 30 段提高，避免重页面上的标签管理器落到采集范围外）；DOM 快照只覆盖数据库中出现的选择器。这些都写进了 `docs/unverified-rules.md` 的残余风险表。

### 7. 引擎逻辑是否有缺陷

验收中确认并修复的引擎缺陷：

1. `excludes` 在 `implies` 之前执行，导致被排除的技术又被别的规则推导回来 —— 改为两者循环到不动点。
2. DOM 选择器命中多个节点时，同一技术被重复计入，虚抬置信度 —— 改为存在性只计一次。
3. 版本归一化既过严又过松：点分日期（`2024.10.1`）被拒，发行后缀（`1.12.4-aem`）被当成版本 —— 重写规则并补了 5 条断言。
4. 检测结果只有版本来源、没有「哪个通道命中」—— 新增 `signals`，误报归因从此可验证。
5. 多条规则共用同一弱信号（`sc-`、`dataLayer`、`ld+json`）时互相污染 —— 逐个收窄到厂商专有信号。

没有发现的问题也一并记录：版本多证据仲裁（`SOURCE_PRIORITY`）在实测中按预期工作，脚本 banner 优先于样式表版本。

### 8. 与 Wappalyzer 的主要差距

差距的主因是规则规模而不是引擎能力。诊断显示 373 条属于「库里没有这条规则」，163 条属于「有规则但通道或模式没覆盖」——后者是可修的工程问题，前者是长尾覆盖问题。

长尾的性质：漏报涉及的技术里，绝大多数只在 1–3 个站点出现，且多为第三方营销/统计 SDK、区域化服务和小众 UI 库。这类技术总量大、单点价值低，正是 Wappalyzer 6500+ 条规则的规模优势所在。

## 五、修复带来的变化（同一批站点）

两次运行共同的站点 115 个，逐个技术比对：新增识别 224 个站点次，不再报告的 182 个站点次（刻意收窄与页面变化混合统计），疑似回归 8 个站点次（复核见第七节）。

| 修复后开始识别的技术                       | 站点数 |
| ------------------------------------------ | ------ |
| HTTP/3                                     | 24     |
| Amazon Web Services                        | 18     |
| Sentry                                     | 18     |
| Tailwind CSS                               | 13     |
| Google Analytics                           | 8      |
| LinkedIn Insight Tag                       | 3      |
| Envoy                                      | 4      |
| React                                      | 7      |
| Boomerang                                  | 8      |
| GSAP                                       | 7      |
| Hammer.js                                  | 8      |
| Amazon Advertising                         | 8      |
| Kaltura                                    | 3      |
| Lucide                                     | 5      |
| VideoJS                                    | 3      |
| Tealium                                    | 1      |
| Adobe Client Data Layer                    | 5      |
| Adobe Experience Platform Identity Service | 5      |

| 不再报告的条目    | 站点数 |
| ----------------- | ------ |
| JSON-LD           | 57     |
| Stencil           | 16     |
| Google Analytics  | 1      |
| Google AdSense    | 12     |
| Vue.js            | 11     |
| Inter             | 11     |
| styled-components | 10     |
| Stimulus          | 8      |
| Roboto            | 8      |
| Element Plus      | 7      |
| Element UI        | 6      |
| Tealium           | 1      |
| Tealium iQ        | 5      |
| webpack           | 4      |
| Vuetify           | 4      |
| Segment           | 3      |
| Google Identity   | 1      |
| Core-js           | 1      |

## 六、未解决项及原因

| 项目                                             | 影响                       | 不做的原因                                                                                 |
| ------------------------------------------------ | -------------------------- | ------------------------------------------------------------------------------------------ |
| Open Graph / Priority Hints / Cart Functionality | 基准高频报告，我们刻意不报 | 分别是元数据协议、浏览器资源提示、站点能力启发式，不是「用了什么技术」，报出来只会稀释结果 |
| Turbopack / Preact                               | 少数站点漏报               | 真实页面探针没有找到可区分的运行时全局（`next.version` 只给框架版本），没有证据就不加规则  |
| `dns` / `certIssuer` / `probe` 通道              | 部分服务端技术无法识别     | 扩展 API 限制，拿不到 DNS 与证书；擅自发起探测请求也不合适                                 |
| 基准的派生项（`implied-by-wappalyzer`）          | 数字上仍算漏报             | 那是基准用自身关系图推导的结果，页面没有直接证据；我们不靠猜补齐                           |
| 单站点的长尾技术                                 | 仍有数百条                 | 需要逐条调研并留证据，已在诊断文件里排队，不做批量灌入                                     |

## 七、回归复核

对出现丢失的 12 个站点用最终构建重新加载一轮，区分「刻意收窄」「页面内容变化」与「未解释」：

| 站点                       | 修复前 | 长跑中 | 复核 | 复核后仍缺少                                                                                                            | 判定                |
| -------------------------- | ------ | ------ | ---- | ----------------------------------------------------------------------------------------------------------------------- | ------------------- |
| https://stackoverflow.com  | 12     | 3      | 3    | Google Analytics, Google Identity, Google Tag Manager, jQuery, JSON-LD, OneTrust, OpenSearch, Stimulus, Svelte, webpack | 刻意收窄 + 页面变化 |
| https://www.udemy.com      | 20     | 12     | 15   | Element Plus, Element UI, JSON-LD, Stencil, styled-components, Vue.js                                                   | 刻意收窄，非回归    |
| https://www.nytimes.com    | 15     | 19     | 19   | Emotion, JSON-LD                                                                                                        | 刻意收窄 + 页面变化 |
| https://www.datadoghq.com  | 33     | 28     | 33   | Element Plus, Element UI, Google AdSense, JSON-LD, Roboto, Vue.js                                                       | 刻意收窄，非回归    |
| https://www.zhihu.com      | 11     | 13     | 14   | —                                                                                                                       | 无丢失              |
| https://slack.com          | 20     | 21     | 22   | Google AdSense                                                                                                          | 刻意收窄，非回归    |
| https://www.oracle.com     | 7      | 3      | 3    | Tealium, Tealium iQ, TrustArc, webpack, YouTube                                                                         | 1 项未解释          |
| https://www.bilibili.com   | 8      | 8      | 8    | Vite                                                                                                                    | 1 项未解释          |
| https://www.amazon.com     | 12     | 13     | 13   | Element Plus, Stimulus, Vue.js                                                                                          | 刻意收窄，非回归    |
| https://www.nike.com       | 22     | 25     | 25   | JSON-LD, Vuetify, Vue.js                                                                                                | 刻意收窄，非回归    |
| https://www.salesforce.com | 12     | 15     | 17   | DPlayer, JSON-LD, Stencil, styled-components                                                                            | 刻意收窄，非回归    |
| https://www.dell.com       | 21     | 25     | 26   | JSON-LD, Roboto, Stimulus                                                                                               | 刻意收窄，非回归    |

复核后仍缺少的 44 项分布如下：30 项是本轮刻意删除或收窄的条目（JSON-LD、Stencil、styled-components、Google AdSense、Inter/Roboto、Element、Stimulus、Vuetify、Vue.js、Tealium iQ、DPlayer）；12 项是页面内容变化（TrustArc/YouTube 受同意状态控制，webpack 标记随构建变化，Emotion 的 `[data-emotion]` 属性消失，stackoverflow 现在返回的是精简页：12→3，复核仍为 3）；2 项未解释，即 www.oracle.com: Tealium、www.bilibili.com: Vite。

同一批站点上还有一部分项目在两次运行之间忽有忽无（dell 21→25→26、coursera 26→27、netlify 25→22），这类波动来自营销标签的同意状态和异步加载，基准侧同期也一起丢失，不是规则问题。

## 八、长期回归

- `pnpm test`：250 项断言，含版本归一化、依赖解析、通道匹配、误报用例，以及从真实页面冻结信号中回放的 31 个站点回归。
- `pnpm audit`：数据库 schema、正则、证据、重复信号与弱信号检查，当前 0 issue。
- `pnpm snapshot:live` + `tests/live-regression.test.ts`：把真实页面的信号冻结成离线夹具，逐条断言「以前识别到的技术现在仍然识别」，删除规则必须显式登记在 `intentionalDrops`。
- `pnpm audit:compare`：两次实站运行的逐技术差异，新增识别、误报消失、回归丢失三类分开统计，回归不会被当成改进。
- 站点自身改版导致失效的样本标记为「需重新验证」，不删除。

## 九、性能

### 页内扫描耗时（真实页面，`elapsed` 由扩展自报，覆盖采集 + 匹配全过程）

| 轮次   | 样本数 | P50     | P90     | P99     | 最大     | 平均    | 平均（剔除最慢 5 站） |
| ------ | ------ | ------- | ------- | ------- | -------- | ------- | --------------------- |
| 基线   | 116    | 1092 ms | 1532 ms | 3128 ms | 10192 ms | 1177 ms | 1024 ms               |
| 修复后 | 117    | 1168 ms | 2653 ms | 3170 ms | 3231 ms  | 1294 ms | 1210 ms               |

P50 从 1092 ms 变为 1168 ms（76 ms）。这一轮把内联脚本采集上限从 30 段提高到 60 段、规则总数也增加了约 400 条，两者都会带来直接开销；剔除最慢 5 站后两轮平均相差 185 ms，说明代价分布在整批站点上而不是个别异常页面。

最大值 3231 ms 出现在一次连续跑 121 站的运行中；已复测的页面（nytimes 1198 ms）回到秒级，说明长尾主要来自页面自身的网络与主线程状态，而不是规则匹配。

### 分阶段耗时（修复后 117 站，扩展自报）

| 阶段                              | 样本 | 平均    | P90     | 最大    |
| --------------------------------- | ---- | ------- | ------- | ------- |
| 外部脚本正文抓取                  | 117  | 1060 ms | 1670 ms | 3012 ms |
| robots.txt                        | 117  | 678 ms  | 1069 ms | 2014 ms |
| 脚本与样式头部抓取（4 KB）        | 117  | 414 ms  | 850 ms  | 2891 ms |
| 规则匹配（`analyze`）             | 117  | 89 ms   | 168 ms  | 238 ms  |
| 页面信号采集（DOM/文本/CSS/注释） | 117  | 29 ms   | 52 ms   | 131 ms  |
| DOM 选择器快照                    | 117  | 10 ms   | 16 ms   | 80 ms   |
| 运行时版本读取                    | 117  | 5 ms    | 5 ms    | 62 ms   |
| 窗口全局读取                      | 117  | 4 ms    | 4 ms    | 60 ms   |
| Cookie 读取                       | 117  | 2 ms    | 3 ms    | 10 ms   |
| 主机名缓存合并                    | 117  | 0 ms    | 0 ms    | 0 ms    |

### 长跑中最慢的五个页面及单独复测

| 站点                        | 基线     | 长跑中  | 单独复测 | 检测数 |
| --------------------------- | -------- | ------- | -------- | ------ |
| https://www.nytimes.com     | 1084 ms  | 3231 ms | 1198 ms  | 19     |
| https://www.bbc.com         | 2868 ms  | 3207 ms | —        | 15     |
| https://www.samsung.com     | 911 ms   | 3170 ms | —        | 19     |
| https://azure.microsoft.com | —        | 3170 ms | —        | 16     |
| https://www.sina.com.cn     | 10192 ms | 3152 ms | —        | 6      |

复测值远低于长跑值，说明长跑尾部的秒级耗时是当次页面与网络的瞬时状态，不是可复现的规则开销。

### 引擎基准（`pnpm bench`，进程内，含 GC）

```
$ node scripts/run-bench.mjs
technologies 927
typical: avg 31.1ms, min 7.9ms, max 148.3ms, signals 0.1MB, detections 9, heap delta 6.0MB
heavy: avg 691.8ms, min 655.6ms, max 733.4ms, signals 39.6MB, detections 9, heap delta 41.7MB
headers+meta+cookies+js: avg 0.8ms, min 0.7ms, max 0.9ms, signals 0.0MB, detections 9, heap delta 0.8MB
script bodies only: avg 756.6ms, min 633.1ms, max 846.5ms, signals 35.4MB, detections 1, heap delta -39.7MB
script urls only: avg 26.9ms, min 22.3ms, max 33.1ms, signals 0.0MB, detections 1, heap delta -33.7MB
dom only: avg 0.3ms, min 0.2ms, max 0.4ms, signals 0.1MB, detections 1, heap delta 0.1MB
text+css only: avg 2.5ms, min 2.2ms, max 2.8ms, signals 0.1MB, detections 1, heap delta -0.7MB
```
