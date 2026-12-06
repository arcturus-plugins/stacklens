# StackLens 修复前后实站对比

- 修复前数据：`D:\Code\StackLens\docs\live-audit-raw.json`
- 修复后数据：`D:\Code\StackLens\docs\live-audit-raw-after.json`
- 两次运行共同的站点：115

## 总体

| 指标                | 修复前  | 修复后  |
| ------------------- | ------- | ------- |
| 有效站点            | 116     | 117     |
| StackLens 检测总数  | 1352    | 1513    |
| 平均每站检测数      | 11.66   | 12.93   |
| Wappalyzer 检测总数 | 1530    | 1554    |
| 共同站点上的检测数  | 1335    | 1488    |
| 页内扫描耗时均值    | 1177 ms | 1294 ms |

## 因修复而新增识别（Wappalyzer 有 → 我们也识别）

| 技术                                       | 修复的站点数 |
| ------------------------------------------ | ------------ |
| HTTP/3                                     | 24           |
| Amazon Web Services                        | 18           |
| Sentry                                     | 18           |
| Tailwind CSS                               | 13           |
| Google Analytics                           | 8            |
| LinkedIn Insight Tag                       | 3            |
| Envoy                                      | 4            |
| React                                      | 7            |
| Boomerang                                  | 8            |
| GSAP                                       | 7            |
| Hammer.js                                  | 8            |
| Amazon Advertising                         | 8            |
| Kaltura                                    | 3            |
| Lucide                                     | 5            |
| VideoJS                                    | 3            |
| Tealium                                    | 1            |
| Adobe Client Data Layer                    | 5            |
| Adobe Experience Platform Identity Service | 5            |
| Adobe Analytics                            | 3            |
| Adobe Experience Platform Launch           | 3            |
| Swiper                                     | 5            |
| comScore                                   | 4            |
| React Router                               | 5            |
| Quora Pixel                                | 4            |
| Alibaba Cloud CDN                          | 3            |
| Akamai mPulse                              | 4            |
| crypto-js                                  | 4            |
| Adobe Target                               | 4            |
| Parse.ly                                   | 4            |
| Shopify                                    | 1            |
| Plausible                                  | 4            |
| Radix UI                                   | 3            |
| React Aria                                 | 3            |
| PerimeterX                                 | 3            |
| Akamai Bot Manager                         | 3            |
| Prebid                                     | 3            |
| Partytown                                  | 2            |
| Alimama                                    | 1            |
| Kasada                                     | 2            |
| Yoast SEO                                  | 1            |
| shadcn/ui                                  | 1            |
| Redux                                      | 1            |
| AOS                                        | 1            |
| Select2                                    | 1            |
| Pinia                                      | 1            |
| mParticle                                  | 1            |
| parcel                                     | 1            |

## 因修复而消失的误报（只有我们识别 → 不再识别）

| 技术               | 消失的站点数 |
| ------------------ | ------------ |
| JSON-LD            | 57           |
| Stencil            | 16           |
| Google Analytics   | 1            |
| Google AdSense     | 12           |
| Vue.js             | 11           |
| Inter              | 11           |
| styled-components  | 10           |
| Stimulus           | 8            |
| Roboto             | 8            |
| Element Plus       | 7            |
| Element UI         | 6            |
| Tealium            | 1            |
| Tealium iQ         | 5            |
| webpack            | 4            |
| Vuetify            | 4            |
| Segment            | 3            |
| Google Identity    | 1            |
| Core-js            | 1            |
| Google Tag Manager | 1            |
| Meta Pixel         | 1            |
| YouTube            | 1            |
| TrustArc           | 1            |
| jQuery             | 1            |
| X Pixel            | 1            |
| Hugo               | 1            |
| RSS                | 1            |
| DPlayer            | 1            |
| Emotion            | 1            |
| Pardot             | 1            |
| Bing UET           | 1            |
| Module Federation  | 1            |
| OneTrust           | 1            |
| OpenSearch         | 1            |
| Svelte             | 1            |

## 回归（修复前识别、修复后丢失）

| 技术      | 丢失站点数 |
| --------- | ---------- |
| Tealium   | 1          |
| Segment   | 1          |
| YouTube   | 1          |
| TrustArc  | 1          |
| Hugo      | 1          |
| RSS       | 1          |
| Vite      | 1          |
| Amazon S3 | 1          |
