# 规则库自动更新

规则库每月自动跑一次"查缺口 → 发现 → 草稿 → 校验"，把当月真正被网页加载的技术补进 `discovered.json`，同时把后端侧没人解释的信号单独列出来。它解决的是"规则库靠人想起来才更新"的问题，不改变误报优先于漏报的原则。

## 一次月更做什么

```
pnpm rules:monthly
```

四步，任何一步失败都会以非零退出码结束：

1. **查缺口**（`scripts/analyze-signals.ts`）：读 `tests/fixtures/live-snapshots.json` 里真实站点的响应头和 cookie，找出没有任何规则去读的那些，写进 `docs/signal-gaps.md`。后端、CDN、WAF、缓存基本只在这一层露面。
2. **发现**（`scripts/discover-rules.ts`）：两条通道并行。
   - 浏览器通道：抓 jsDelivr 月榜和 npm 分类检索，剔除库里已有的技术，逐个取 npm manifest 和 jsDelivr 文件列表，确认它有一个真实可加载的浏览器构建。
   - 服务端通道：用 `web-framework`、`server`、`database`、`cache`、`cdn`、`waf`、`hosting`、`smtp`、`graphql-server`、`oauth` 这类关键词检索 npm，按周下载排序，要求有厂商主页。这些包没有 script 标签，**一律不自动入库**，只列进报告的"服务端待取证"表。
3. **起草**（`scripts/draft-rules.ts --apply`）：把通过门槛的浏览器候选转成规则条目，追加到 `src/signatures/data/discovered.json`，并把包名记进 `scripts/rules/decisions.json`，以后不再重复提议。
4. **校验**：`prettier` 格式化新分片 → `pnpm run audit` → `pnpm test`。

产物：

- `docs/signal-gaps.md`：真实站点上没被任何规则读取的响应头与 cookie，带样本值和来源站点。
- `docs/rule-candidates.json`：本轮完整候选队列，带月 CDN 命中、周下载、许可证、bundle 地址，以及服务端候选的取证建议。
- `docs/rule-discovery.md`：可读报告，分"已入库 / 待复核 / 服务端待取证"三张表。

## 两个信号，缺一不可

| 信号                       | 回答的问题                                 | 用在哪                         |
| -------------------------- | ------------------------------------------ | ------------------------------ |
| jsDelivr 月榜 / 单包命中量 | 这个包真的被网页加载过吗？                 | 过滤掉只在 lockfile 里存在的包 |
| npm 周下载量               | 它是不是一个被广泛采用的、还在维护的产品？ | 排序，以及自动入库的第二道门槛 |

只看 npm 下载会捞进一堆内部工具包（`is-map`、`@jridgewell/gen-mapping` 之类）；只看 CDN 命中会把某些构建产物也当成产品。两个都过，才是"网页上看得见的技术"。

## 自动入库的门槛

`draft-rules.ts` 里全部满足才写盘：

- 月 CDN 命中 ≥ 200 万，周下载 ≥ 10 万；
- 有主页或仓库，有许可证，且关键词落在 `productKeywords` 词表里（`ui`、`widget`、`sdk`、`captcha`、`tracking` 之类），用来挡住 `utils`、`mapping` 这类内部工具包；
- 名称不在 `internalPartPattern` 里（`-utils`、`-helpers`、`-mapping`、`-timer` 这类 monorepo 零件）；
- 名称、规则在库里都不重复，分类是已定义的分类，正则能编译；
- 单次最多 12 条（`--limit` 可调）。超出名额的不丢，进报告并注明"超过本轮自动入库名额"。

不满足的不会丢，而是进报告里的"待复核"，原因是写明的（例如"周下载低于自动入库阈值"）。

## 后端和其他分类怎么覆盖

前端技术能被 CDN 路径证明，后端不能：Express、Nginx、Redis、Cloudflare 都不会出现在 `script` 标签里。所以后端走两件事：

1. **`docs/signal-gaps.md`**——缺口清单。表里每行是一个真实站点上出现、但没有规则读取的头或 cookie，比如 `x-amz-cf-pop`、`cf-cache-status`、`akamai-grn`、`x-matched-path`。取舍标准是"能不能在站点上再验证一次"，能，才写 `headers` 或 `cookies` 规则；只有名字、没有复现的，不写。
2. **服务端待取证表**——报告里那张表给出包名、周下载、分类和该探什么信号（响应头、cookie、CNAME、错误页），复核时按这一列去站点上看，看到什么写什么。

两条都不会自动写盘。原因很直接：响应头的语义只能靠看，不能靠推——`x-cache` 在 CloudFront 上是 CloudFront，在别处可能是自建 Nginx 的变量。

## 生成的规则长什么样

每条自动规则只带 `scriptSrc`，指向这个包在公共 CDN 上的专属路径：

```
jsdelivr\.net/npm/<包名>@([\d.]+)
unpkg\.com/<包名>@([\d.]+)
esm\.sh/<包名>@([\d.]+)
```

这类规则只有在该页面真的从这个 CDN 加载了该包时才会命中，不会因为文案里出现产品名而误报。代价是拿不到 `js` 全局变量那类信号——所以它是覆盖面补充，不是替代手写规则。

`evidence.verification` 一律是 `documented`：证据来自 npm 和 jsDelivr 的公开元数据。在真实站点上验证过之后，应该手动升级为 `reviewed`。

## 复核与拒绝

- 待复核的候选：确认后手写进对应分片（或按报告里的字段直接搬），比自动生成的规则更精确。
- 永久拒绝：把包名写进 `scripts/rules/decisions.json` 的 `rejected`，值写原因。之后所有月更都会跳过它。
- 回滚：`discovered.json` 是唯一被自动改写的文件，`git revert` 一次提交即可；手写分片不会被脚本碰。

## 为什么不让 AI 直接写规则

自动链路能确定的事实只有三件：这个包存在、它被网页加载过、它在 CDN 上的路径是什么。名称怎么写、该归哪一类、除了 CDN 路径还有没有更强的信号（全局变量、cookie、响应头），需要看厂商文档和真实页面——这部分留给复核环节，而不是猜。

## 和现有流程的关系

- `pnpm candidates` 仍然是从**实际扫描**反推缺口的入口，适合补长尾和中文站点；`signal-gaps` 是它的近亲，只是把范围限定在响应头和 cookie。
- 月更补的是**行业整体在用什么**，两者产出的候选都进同一套规范（`docs/signature-contribution.md`）。
- 三个 CDN 路径规则天然只覆盖公开 CDN；站点自托管打包的库仍然要靠 `scriptText`、`js`、`dom` 这类手写规则。
