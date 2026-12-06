# 特征库维护规范

这份规范约束 `src/signatures/data/*.json` 的所有新增和修改。目标是让规则库可以持续、可验证地增长，而不是靠一次性批量灌入。

## 首要原则

**误报比漏报更糟。** 一条错误的规则会让不使用某技术的站点被标成使用该技术，比干脆识别不出来更伤害信任。任何没有证据的签名宁可不写。

## 硬性要求

1. **每条新增技术必须带 `sources`**，至少两个可访问的 http(s) URL：厂商文档、厂商自己的站点，或真实使用该技术的页面。`sources` 会由 `pnpm run audit` 校验格式，由 `node scripts/check-signatures.mjs` 校验数量与信号质量。
2. **每条模式必须指向技术本身**：它自己的域名、自己命名的全局变量、cookie、meta、header、属性或 class。只写 `/v1/events` 这种通用路径、`class="form-panel"` 这种通用类名、`cee` 这种短变量名，都不接受。
3. **不猜。** 只在真实站点或厂商文档里见过的字符串可以写。域名听起来像品牌不等于属于该品牌，写进去之前要核实归属（厂商文档、WHOIS 或厂商官网）。
4. **先查重再新增。** 搜索技术名、域名、JS 全局变量、cookie 和 meta 值。若已有条目，扩展它而不是新建一条。本次检查就发现 `frontend-longtail.json` 的 "Hotwire Turbo" 与 `frontend.json` 已有的 "Turbo" 共用 `Turbo` 全局变量，最终合并进已有条目。
5. **`requires` / `implies` 只表达真实依赖**，不表达"经常一起出现"。WordPress 插件依赖 WordPress；同时在 Shopify 和独立站都能用的产品不依赖 Shopify。仅靠共现推断的依赖会让弱规则在不相关的站点上误触发。
6. **一次只改一项技术**，不重写整个文件，不动无关条目。
7. **规则必须有至少一条强信号**：厂商专属域名、带命名空间的属性路径，或足够长的专有字符串。弱信号（短全局变量、通用路径）只能作为同一条目里的辅助信号，或用 `requires` 门控。
8. **证据元数据要完整**：`sources` 至少两个 URL；`evidence` 记录 `author`、`created`、`license`、`verification`（`documented` / `observed` / `reviewed`），并尽量给出 `positives` 与 `negatives`。只有真实页面上核对过的规则才能标 `reviewed`。
9. **提交前跑 `pnpm format`**。分片和代码用同一套 Prettier 规则（2 空格、200 列、双引号、LF），整个 `src/signatures/data` 已按该规则格式化过。不跑的话 `pnpm format:check` 会在 CI 或本地报错，而重新排版整个文件会盖掉真正的规则改动，让 review 无从看起。

## 可用证据通道

18 类信号：`url`、`protocol`、`headers`、`cookies`、`meta`、`scriptSrc`、`styleSrc`、`styleText`、`scriptText`、`scripts`、`js`、`runtime`、`dom`、`text`、`css`、`xhr`、`comments`、`robots`。

- `comments` 来自页面 HTML 注释（最多 40 条、每条 500 字符）。
- `robots` 来自后台对同源 `/robots.txt` 的一次缓存抓取（2 秒超时、10 万字符上限）；它只是辅助证据，不能单独作为强信号。
- 版本证据会记录来源通道与置信度；`runtime` > `js` > 脚本/样式正文 > 资源 URL > 响应头/meta。冲突时按该顺序仲裁，而不是取最后一条匹配。

## 开发期上游检查

`pnpm updates` 只查询 npm 等公开包平台并输出候选版本，**不会**被浏览器插件在运行时调用，也不会直接改规则库。包版本更新只说明有新版本存在，不等于某个网站正在运行它；必须在真实页面上确认后才能入库。

## 证据不足时怎么办

无法从浏览器观察到、或找不到可验证签名的技术，写进 `docs/unverified-rules.md`，不要编造指纹。规则库里 45 项 Wappalyzer 条目是零规则的纯标签，这种条目不计入我们的覆盖目标。

## 增量维护流程

规则库靠真实站点反哺，不靠一次性头脑风暴：

1. 加载扩展，对目标站点执行扫描。
2. 导出采集到的信号，运行 `node scripts/find-candidates.mjs <signals.json>`，得到未被现有规则覆盖的域名、全局变量、header、cookie 等待验证候选。
3. 对每个候选找证据：打开真实页面确认是谁在用，或查厂商文档、加载脚本地址。
4. 按上面的硬性要求写规则，附 `sources`，一次一条提交。
5. 运行 `pnpm run audit`、`node scripts/check-signatures.mjs`、`pnpm test`，全部通过后再合并。
6. 用 `pnpm verify` 确认该站点识别结果正确，且没有引入新的误报。

## 授权边界

`enthec/webappanalyzer` 与 Wappalyzer 均为 GPL-3.0。它们的结构和维护方法可以参考，**规则数据、字段内容、技术描述一律不得复制**。本库所有签名都是从厂商文档、公开加载地址和真实页面独立推导的原创内容。
