# scripts 速查

`scripts/` 不参与扩展运行。扩展只加载 `src/`，脚本全部是开发期的工具，删掉任何一个都不会影响用户装上后的行为。

## 先记三句

1. 平时只需要 `pnpm dev`、`pnpm build`、`pnpm test`。
2. 改了 `src/signatures/data/*.json` 之后跑 `pnpm audit`；改了名称或分类再跑 `pnpm report` 和 `pnpm tech-icons`。
3. 名字带 `audit:`、`snapshot:`、`probe:`、`bench` 的，都属于"对标 Wappalyzer 的验收流水线"，只在做大版本验收时用，平时可以完全无视。

## 全部脚本

### 1. 日常与发布

| 命令                 | 脚本                                 | 读 → 写                                                                                                                                                   | 联网 / 浏览器 |
| -------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| `pnpm test`          | `run-tests.ts` + `check-manifest.ts` | `tests/*.test.ts` → 打包到 `.tmp/` 后运行；随后校验 `.output/*/manifest.json` 与 `package.json`、changelog、商店要求；失败退出码 1                        | 否            |
| `pnpm bench`         | `run-bench.ts`                       | `tests/bench.ts` → 同上，打印各场景耗时（毫秒）；`typical`、`script urls only`、`dom only` 超过 `BENCH_MAX_MS`（默认 150）退出码 1                        | 否            |
| `pnpm manifest`      | `check-manifest.ts`                  | `.output/chrome-mv3/manifest.json`、`.output/firefox-mv3/manifest.json`、`package.json`、`docs/changelog.md` → 只打印；`.output` 不存在时跳过（退出码 2） | 否            |
| `pnpm check:release` | 组合命令                             | build 两个浏览器 → `check` → `manifest` → `bench` → 三个 zip                                                                                              | 否            |
| `pnpm icons`         | `make-icons.ts`                      | `assets/icon.png` → `public/icon/*.png`（16/32/48/96/128）                                                                                                | 否            |
| `pnpm tech-icons`    | `build-tech-icons.ts`                | `src/signatures/data` 里的名称 + `simple-icons` 包 → `public/tech-icons.json.gz`                                                                          | 否            |
| `pnpm licenses`      | `licenses.ts`                        | `package.json` + 已安装依赖 → `docs/licenses.md`                                                                                                          | 否            |

### 2. 改规则时的检查和取证

| 命令                             | 脚本                                  | 读 → 写                                                                                                           | 联网 / 浏览器              |
| -------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | -------------------------- |
| `pnpm audit`                     | `audit-db.ts` + `check-signatures.ts` | `src/signatures/data/*.json` → 只打印：结构、正则、重名、悬空 implies、覆盖率；有问题退出码 1                     | 否                         |
| `pnpm verify`                    | `verify-live.ts`                      | 硬编码的站点列表 → 用普通 HTTP 抓页面，打印命中了什么，顺带写 `.tmp/live-check.json`                              | 联网，无浏览器             |
| `pnpm candidates <signals.json>` | `find-candidates.ts`                  | 一份 `PageSignals`（结构见 `src/engine/types.ts`）→ 打印数据库里没有的脚本域名/全局变量/cookie，可 `--out` 存队列 | 否                         |
| `pnpm probe:globals <url...>`    | `probe-globals.ts`                    | 真实页面 → 打印 window 上候选全局变量的实际值，用来给新规则找证据                                                 | 联网 + 无头 Edge，不写文件 |
| `pnpm updates`                   | `check-updates.ts`                    | npm registry → 打印依赖的上游最新版本，供人工比对                                                                 | 联网                       |
| `pnpm rules:signals`             | `analyze-signals.ts`                  | 真实站点快照 → `docs/signal-gaps.md`，列出没有任何规则读取的响应头和 cookie                                       | 否                         |
| `pnpm rules:discover`            | `discover-rules.ts`                   | jsDelivr 月榜 + npm 分类检索（浏览器/服务端两条通道）+ 各包 manifest/bundle → `docs/rule-candidates.json`         | 联网                       |
| `pnpm rules:draft`               | `draft-rules.ts`                      | 候选队列 → `docs/rule-discovery.md`；加 `--apply` 才追加 `src/signatures/data/discovered.json`                    | 否                         |
| `pnpm rules:monthly`             | 组合命令                              | signals → discover → draft `--apply` → 格式化新分片 → `pnpm run audit` → `pnpm test`                              | 联网                       |

`candidates` 和 `probe:globals` 是一对：前者从一次真实扫描里找出"我们还没覆盖的信号"，后者去页面上确认这个信号是否真的存在。两者都不改任何文件，结论要靠人写进 `src/signatures/data`。

`rules:*` 是另一条独立的入口：它不从扫描出发，而是从"这个月网页实际加载了哪些包、真实站点上有哪些没人解释的响应头"出发，自动补 CDN 路径类规则，并把后端侧的缺口单列成待取证清单。细节见 [规则库自动更新](./rules-automation.md)。

### 3. 对标 Wappalyzer 的验收流水线

这条链只在做大版本验收时跑一次，产物全部落在 `docs/`。

| 命令                  | 脚本                  | 读 → 写                                                             | 前置条件                                                 |
| --------------------- | --------------------- | ------------------------------------------------------------------- | -------------------------------------------------------- |
| `pnpm audit:live`     | `live-audit.ts`       | `tests/sites/live-sites.json`（121 站）→ `docs/live-audit-raw.json` | 先 `pnpm build`；装 Edge；准备一份解包的 Wappalyzer 目录 |
| `pnpm audit:analyze`  | `audit-analysis.ts`   | raw → `docs/live-audit-report.md` + `docs/live-audit-diff.json`     | 无                                                       |
| `pnpm audit:diagnose` | `diagnose-misses.ts`  | raw → `docs/live-audit-diagnosis.md` + `.json`，把每条漏报归因      | 无                                                       |
| `pnpm audit:compare`  | `audit-compare.ts`    | 两次 raw → `docs/live-audit-compare.md` + JSON，看一次修复改了什么  | 两次运行                                                 |
| `pnpm audit:merge`    | `merge-audit.ts`      | 几个跑到一半的 raw → 一个完整 raw，省得重跑                         | 无                                                       |
| `pnpm snapshot:live`  | `snapshot-live.ts`    | 真实页面 → `tests/fixtures/live-snapshots.json`，冻结成离线回归测试 | 联网，无浏览器                                           |
| （无 alias）          | `write-acceptance.ts` | 上面所有产物 → `docs/live-acceptance.md` 验收文档                   | 前面的产物齐了                                           |

数据怎么流：

```
live-audit        打开浏览器，同时装 StackLens 和 Wappalyzer，各记一份结果
    ↓ raw.json
audit:analyze     两份结果做差集 → 人看的报告
audit:diagnose    逐条解释差异：没规则 / 通道没采集 / 采集了但规则没写
    ↓ 改 src/signatures/data
audit:live 再跑   → raw-after.json
audit:compare     前后两次对比，证明修复有效、没有新增误报
snapshot:live     把页面信号冻结成 fixture，进 pnpm test，防止以后改坏
write-acceptance  汇总成一份可交付的验收文档
```

`live-audit` 是唯一一个真的开浏览器的脚本。它把 Wappalyzer 当成外部基准，只读对方的检测结果，不读它的规则文件。

#### 两个环境变量

- `EDGE_PATH`：Edge 不在默认路径时用。
- `WAPPALYZER_PATH`：解包的 Wappalyzer 目录，默认写死在 `C:/Users/ice/Desktop/...`，换机器必须改。

### 4. 只在被别的脚本引用时出现的库

`aliases.ts` 不是命令，只是一张"同一产品的不同叫法"对照表（Vue.js ↔ Vue 之类），被 `audit-analysis` 和 `diagnose-misses` 引用，避免比对时把同一个东西算成两条。它不影响扩展的检测结果。

## 三个常见疑问

**跑 `pnpm audit` 报错就是规则写错了？**
多数是：正则不合法、同名技术定义了两遍、`implies` 指向不存在的名字。按输出里的行号改对应 JSON 即可。

**为什么有 20 个脚本，仓库却只有 900 多条规则？**
脚本里一半是"一次性验收"工具，随 3.x 版本验收一起进的仓库，留档是为了让报告里的数字可复现，不是每次开发都要跑。

**能不能只留常用的？**
可以。日常闭环只有 `test`、`audit`、`report`、`tech-icons` 四个；验收那组删掉只影响 `docs/` 里的验收文档能不能重生成。

## 脚本为什么是 `.ts` 又能被 `node` 直接跑

Node 22.18 起类型擦除默认开启，`node scripts/tech-icons.ts` 就是普通执行，没有构建步骤、没有 `ts-node`、没有 `tsc` 参与。因此脚本的扩展名和 `src/` 保持一致，但运行方式没变。

两条硬约束（`tsconfig.scripts.json` 里的 `erasableSyntaxOnly` + `allowImportingTsExtensions` 就是钉住这两条）：

1. 只能写可擦除语法，`enum`、`namespace`、构造函数参数属性、`import x = require()` 都会让 `node` 直接报错。
2. 脚本之间互相引用要写真实扩展名，`import { keysFor } from "./aliases.ts"`，Node 不会把 `.js` 猜成 `.ts`。

`pnpm typecheck:scripts` 是旁路检查，不参与 `pnpm test`，当前 0 error。它跑在自己的 `tsconfig.scripts.json` 上（`strict`、`noEmit`、`types: ["node"]`），而不是根 `tsconfig.json`——根配置会把 `.wxt` 的类型和浏览器 DOM 一起拉进来，脚本用不上。外部输入的边界在 `scripts/lib/json.ts` 与 `scripts/lib/audit.ts`：校验函数逐字段收窄 `unknown`，读自家产物才用真实领域类型（`TechnologyDefinition`、`PageSignals`、`AuditFile` 等）。
