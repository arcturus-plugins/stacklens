# 漏报归因报告

数据源：D:\Code\StackLens\docs\live-audit-raw.json
有效站点：116；漏报条目：795

## 归因口径

Wappalyzer 的原始检测对象带有命中通道（headers / scripts / js / dom / …）和命中片段。据此把每条漏报归为五类，而不是笼统地“加正则”。
`implied-by-wappalyzer` 表示该技术是 Wappalyzer 通过 `implies` 由其他技术推断出来的，页面上没有直接证据。这类不应算作 StackLens 的检测缺陷。

## 归因汇总（按条目）

| 原因                                        | 条目数 |
| ------------------------------------------- | ------ |
| 无签名（数据库里没有这项技术）              | 362    |
| 有签名且通道相同，但模式不匹配              | 315    |
| 有签名，但没用上 Wappalyzer 命中的那条通道  | 65     |
| Wappalyzer 由其他技术推断得出（非直接证据） | 53     |

## Wappalyzer 命中通道分布

这决定补规则应该优先补哪条通道。

| 通道      | 漏报条目数 | StackLens 是否采集 |
| --------- | ---------- | ------------------ |
| js        | 245        | 是                 |
| dom       | 222        | 是                 |
| scriptSrc | 107        | 是                 |
| headers   | 58         | 是                 |
| scripts   | 45         | 是                 |
| css       | 24         | 是                 |
| cookies   | 18         | 是                 |
| xhr       | 14         | 是                 |
| meta      | 8          | 是                 |
| url       | 1          | 是                 |

## 漏报技术 Top 50（按出现站点数）

| 技术                                       | 站点数 | 主要原因                                    | 命中通道             | 示例                       |
| ------------------------------------------ | ------ | ------------------------------------------- | -------------------- | -------------------------- |
| Open Graph                                 | 81     | 无签名（数据库里没有这项技术）              | dom                  | https://www.amazon.com     |
| Priority Hints                             | 47     | 无签名（数据库里没有这项技术）              | dom                  | https://www.walmart.com    |
| HTTP/3                                     | 25     | 有签名且通道相同，但模式不匹配              | headers              | https://www.amazon.com     |
| Amazon Web Services                        | 24     | 有签名且通道相同，但模式不匹配              | scripts,headers      | https://www.amazon.com     |
| Sentry                                     | 18     | 有签名且通道相同，但模式不匹配              | js                   | https://www.salesforce.com |
| DoubleClick Floodlight                     | 16     | 有签名且通道相同，但模式不匹配              | scriptSrc            | https://www.target.com     |
| Cart Functionality                         | 14     | 无签名（数据库里没有这项技术）              | dom                  | https://www.amazon.com     |
| React                                      | 14     | 有签名且通道相同，但模式不匹配              | scripts,dom          | https://www.ebay.com       |
| Tailwind CSS                               | 13     | 有签名且通道相同，但模式不匹配              | css                  | https://www.shopify.com    |
| Java                                       | 11     | Wappalyzer 由其他技术推断得出（非直接证据） | —                    | https://www.samsung.com    |
| Amazon Advertising                         | 10     | 有签名且通道相同，但模式不匹配              | xhr,dom,scriptSrc    | https://www.amazon.com     |
| Turbopack                                  | 10     | 无签名（数据库里没有这项技术）              | js                   | https://www.bbc.com        |
| Boomerang                                  | 9      | 有签名且通道相同，但模式不匹配              | js                   | https://www.nike.com       |
| Framer Motion                              | 9      | 有签名且通道相同，但模式不匹配              | js                   | https://www.salesforce.com |
| Akamai mPulse                              | 8      | 有签名，但没用上 Wappalyzer 命中的那条通道  | js,dom               | https://www.nike.com       |
| Google Analytics                           | 8      | 有签名且通道相同，但模式不匹配              | js,cookies,scriptSrc | https://www.nike.com       |
| Preact                                     | 8      | 有签名，但没用上 Wappalyzer 命中的那条通道  | dom                  | https://www.apple.com      |
| Hammer.js                                  | 8      | 有签名且通道相同，但模式不匹配              | js,scriptSrc         | https://www.sap.com        |
| GSAP                                       | 7      | 有签名且通道相同，但模式不匹配              | js                   | https://www.salesforce.com |
| Statsig                                    | 7      | 有签名且通道相同，但模式不匹配              | js                   | https://www.nytimes.com    |
| Python                                     | 7      | Wappalyzer 由其他技术推断得出（非直接证据） | —                    | https://www.notion.so      |
| Adobe Experience Platform Identity Service | 6      | 有签名且通道相同，但模式不匹配              | js                   | https://www.target.com     |
| Linkedin Insight Tag                       | 6      | 有签名，但没用上 Wappalyzer 命中的那条通道  | headers,scripts      | https://www.intel.com      |
| PyScript                                   | 6      | 无签名（数据库里没有这项技术）              | cookies              | https://www.notion.so      |
| Adobe Client Data Layer                    | 5      | 有签名且通道相同，但模式不匹配              | js                   | https://www.target.com     |
| Radix UI                                   | 5      | 有签名且通道相同，但模式不匹配              | css,dom              | https://www.nike.com       |
| Adobe Analytics                            | 5      | 有签名且通道相同，但模式不匹配              | js                   | https://www.apple.com      |
| ServiceNow                                 | 5      | 有签名且通道相同，但模式不匹配              | js                   | https://www.apple.com      |
| Kaltura                                    | 5      | 有签名且通道相同，但模式不匹配              | scripts              | https://www.ibm.com        |
| Qualified                                  | 5      | 无签名（数据库里没有这项技术）              | js,scriptSrc         | https://www.salesforce.com |
| Swiper                                     | 5      | 有签名且通道相同，但模式不匹配              | dom                  | https://www.lenovo.com     |
| web-vitals                                 | 5      | 无签名（数据库里没有这项技术）              | js,scriptSrc,scripts | https://www.wired.com      |
| React Router                               | 5      | 有签名且通道相同，但模式不匹配              | js                   | https://substack.com       |
| Lucide                                     | 5      | 有签名且通道相同，但模式不匹配              | dom                  | https://substack.com       |
| OpenAI Ads Measurement Pixel               | 5      | 无签名（数据库里没有这项技术）              | js,scriptSrc         | https://www.notion.so      |
| VideoJS                                    | 4      | 有签名且通道相同，但模式不匹配              | css                  | https://www.amazon.com     |
| Envoy                                      | 4      | 有签名且通道相同，但模式不匹配              | headers              | https://www.ebay.com       |
| Akamai Bot Manager                         | 4      | 有签名且通道相同，但模式不匹配              | cookies              | https://www.walmart.com    |
| Cloudflare                                 | 4      | Wappalyzer 由其他技术推断得出（非直接证据） | —                    | https://www.nike.com       |
| crypto-js                                  | 4      | 有签名且通道相同，但模式不匹配              | js,scriptSrc         | https://www.samsung.com    |
| Adobe Experience Platform Launch           | 4      | 有签名且通道相同，但模式不匹配              | js                   | https://www.magento.com    |
| Adobe Target                               | 4      | 有签名且通道相同，但模式不匹配              | js                   | https://www.ibm.com        |
| Google Tag Manager                         | 4      | 有签名且通道相同，但模式不匹配              | js,scriptSrc,scripts | https://www.bbc.com        |
| comScore                                   | 4      | 有签名且通道相同，但模式不匹配              | js,scriptSrc         | https://www.wired.com      |
| Parse.ly                                   | 4      | 有签名且通道相同，但模式不匹配              | js                   | https://www.wired.com      |
| Plausible                                  | 4      | 有签名且通道相同，但模式不匹配              | js                   | https://ghost.org          |
| AngularJS                                  | 4      | 有签名且通道相同，但模式不匹配              | js                   | https://medium.com         |
| Transcend                                  | 4      | 无签名（数据库里没有这项技术）              | js                   | https://www.notion.so      |
| Goober                                     | 4      | 无签名（数据库里没有这项技术）              | dom                  | https://www.hubspot.com    |
| Quora Pixel                                | 4      | 有签名且通道相同，但模式不匹配              | js,scriptSrc         | https://www.datadoghq.com  |

## 可直接补规则的高价值漏报

筛选条件：有直接命中通道、StackLens 没有该技术或缺少该通道、且出现 ≥2 个站点。

| 技术                                          | 站点数 | 原因                                       | 命中通道  | 命中片段示例                              |
| --------------------------------------------- | ------ | ------------------------------------------ | --------- | ----------------------------------------- |
| Cart Functionality                            | 14     | 无签名（数据库里没有这项技术）             | dom       |                                           |
| Amazon Web Services                           | 24     | 有签名，但没用上 Wappalyzer 命中的那条通道 | headers   |                                           |
| Amazon Advertising                            | 10     | 有签名，但没用上 Wappalyzer 命中的那条通道 | dom       |                                           |
| Open Graph                                    | 81     | 无签名（数据库里没有这项技术）             | dom       |                                           |
| Priority Hints                                | 47     | 无签名（数据库里没有这项技术）             | dom       |                                           |
| Adobe Dynamic Media Classic                   | 3      | 无签名（数据库里没有这项技术）             | dom       |                                           |
| Yahoo Advertising                             | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Akamai mPulse                                 | 8      | 有签名，但没用上 Wappalyzer 命中的那条通道 | js        |                                           |
| Preact                                        | 8      | 有签名，但没用上 Wappalyzer 命中的那条通道 | dom       |                                           |
| Underscore.js                                 | 2      | 有签名，但没用上 Wappalyzer 命中的那条通道 | js        | 3.10.1                                    |
| ID5                                           | 2      | 无签名（数据库里没有这项技术）             | xhr       | id5-sync.com                              |
| Eloqua                                        | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| WordPress Multisite                           | 2      | 无签名（数据库里没有这项技术）             | dom       | wp-content/uploads/sites/4                |
| Qualified                                     | 5      | 无签名（数据库里没有这项技术）             | js        | qualified                                 |
| Schema App                                    | 3      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Loadable-Components                           | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Animate.css                                   | 2      | 无签名（数据库里没有这项技术）             | dom       |                                           |
| Yoast SEO                                     | 2      | 有签名，但没用上 Wappalyzer 命中的那条通道 | dom       |                                           |
| Turbopack                                     | 10     | 无签名（数据库里没有这项技术）             | js        |                                           |
| Piano                                         | 2      | 无签名（数据库里没有这项技术）             | scriptSrc | .tinypass.com                             |
| Integral Ad Science                           | 3      | 无签名（数据库里没有这项技术）             | dom       |                                           |
| Wunderkind                                    | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Rubicon Project                               | 2      | 无签名（数据库里没有这项技术）             | scriptSrc | https://micro.rubiconproject.com          |
| Permutive                                     | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| web-vitals                                    | 5      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Sailthru                                      | 2      | 无签名（数据库里没有这项技术）             | scriptSrc | ak.sail-horizon.com                       |
| Twitter Emoji (Twemoji)                       | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| DoubleClick for Publishers (DFP)              | 2      | 无签名（数据库里没有这项技术）             | scriptSrc | googletagservices.com/tag/js/gpt.js       |
| Headless UI                                   | 2      | 有签名，但没用上 Wappalyzer 命中的那条通道 | dom       |                                           |
| Amazon ALB                                    | 2      | 无签名（数据库里没有这项技术）             | cookies   |                                           |
| SWFObject                                     | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Transcend                                     | 4      | 无签名（数据库里没有这项技术）             | js        |                                           |
| OpenAI Ads Measurement Pixel                  | 5      | 无签名（数据库里没有这项技术）             | scriptSrc | https://bzrcdn.openai.com/sdk/oaiq.min.js |
| PyScript                                      | 6      | 无签名（数据库里没有这项技术）             | cookies   |                                           |
| Sanity                                        | 3      | 有签名，但没用上 Wappalyzer 命中的那条通道 | dom       |                                           |
| Base UI                                       | 2      | 无签名（数据库里没有这项技术）             | dom       |                                           |
| Amazon Webstore                               | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Impact                                        | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Goober                                        | 4      | 无签名（数据库里没有这项技术）             | dom       |                                           |
| HubSpot Analytics                             | 2      | 无签名（数据库里没有这项技术）             | scriptSrc | js.hs-analytics.net/analytics             |
| Azure                                         | 2      | 无签名（数据库里没有这项技术）             | cookies   |                                           |
| Salesforce Marketing Cloud Account Engagement | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Demandbase                                    | 2      | 无签名（数据库里没有这项技术）             | scriptSrc | .demandbase.com/                          |
| PayPal                                        | 2      | 有签名，但没用上 Wappalyzer 命中的那条通道 | headers   | .paypal.com                               |
| Uniform Digital Experience                    | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Algolia                                       | 3      | 有签名，但没用上 Wappalyzer 命中的那条通道 | headers   | .algolia                                  |
| Sift                                          | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| 6sense                                        | 2      | 无签名（数据库里没有这项技术）             | scriptSrc | .6sc.co/                                  |
| Prism                                         | 2      | 有签名，但没用上 Wappalyzer 命中的那条通道 | js        |                                           |
| Google Cloud Load Balancing                   | 2      | 无签名（数据库里没有这项技术）             | headers   | Google Frontend                           |
| Google Cloud Trace                            | 2      | 无签名（数据库里没有这项技术）             | headers   |                                           |

## 全部漏报明细（前 300 条）

| 站点                         | 技术                                       | 原因                  | 通道      | 命中片段                                                               |
| ---------------------------- | ------------------------------------------ | --------------------- | --------- | ---------------------------------------------------------------------- |
| https://www.amazon.com       | Cart Functionality                         | missing-signature     | dom       |                                                                        |
| https://www.amazon.com       | VideoJS                                    | pattern-mismatch      | css       | .video-js                                                              |
| https://www.amazon.com       | Amazon Web Services                        | rule-lacks-channel    | headers   |                                                                        |
| https://www.amazon.com       | Amazon Advertising                         | rule-lacks-channel    | dom       |                                                                        |
| https://www.amazon.com       | jQuery                                     | pattern-mismatch      | scriptSrc | jQuery                                                                 |
| https://www.amazon.com       | Open Graph                                 | missing-signature     | dom       |                                                                        |
| https://www.amazon.com       | HTTP/3                                     | pattern-mismatch      | headers   | h3                                                                     |
| https://www.ebay.com         | Envoy                                      | pattern-mismatch      | headers   |                                                                        |
| https://www.ebay.com         | React                                      | pattern-mismatch      | scripts   | https://react.dev/errors/"+e;if(1<arguments.length){t+="?args[]="+enco |
| https://www.walmart.com      | Cart Functionality                         | missing-signature     | dom       |                                                                        |
| https://www.walmart.com      | Priority Hints                             | missing-signature     | dom       |                                                                        |
| https://www.walmart.com      | Partytown                                  | pattern-mismatch      | js        |                                                                        |
| https://www.walmart.com      | Akamai Bot Manager                         | pattern-mismatch      | cookies   |                                                                        |
| https://www.walmart.com      | Open Graph                                 | missing-signature     | dom       |                                                                        |
| https://www.target.com       | Cart Functionality                         | missing-signature     | dom       |                                                                        |
| https://www.target.com       | Adobe Client Data Layer                    | pattern-mismatch      | js        | 3.0.1                                                                  |
| https://www.target.com       | DoubleVerify                               | missing-signature     | dom       |                                                                        |
| https://www.target.com       | Adobe Dynamic Media Classic                | missing-signature     | dom       |                                                                        |
| https://www.target.com       | Pushly                                     | missing-signature     | js        |                                                                        |
| https://www.target.com       | Medallia                                   | missing-signature     | js        |                                                                        |
| https://www.target.com       | Adobe Experience Platform Identity Service | pattern-mismatch      | js        | Visitor                                                                |
| https://www.target.com       | DoubleClick Floodlight                     | pattern-mismatch      | scriptSrc | .doubleclick.net                                                       |
| https://www.target.com       | Attentive                                  | pattern-mismatch      | scriptSrc | cdn.attn.tv                                                            |
| https://www.target.com       | Open Graph                                 | missing-signature     | dom       |                                                                        |
| https://www.etsy.com         | HTTP/3                                     | pattern-mismatch      | headers   | h3                                                                     |
| https://www.aliexpress.com   | Alibaba Cloud Verification Code            | missing-signature     | scriptSrc | cf.aliyun.com/                                                         |
| https://www.aliexpress.com   | Alibaba Cloud CDN                          | pattern-mismatch      | scriptSrc | .alicdn.com/                                                           |
| https://www.aliexpress.com   | Alimama                                    | pattern-mismatch      | scripts   | .alimama.com                                                           |
| https://www.jd.com           | Cart Functionality                         | missing-signature     | dom       |                                                                        |
| https://www.jd.com           | Priority Hints                             | missing-signature     | dom       |                                                                        |
| https://www.nike.com         | Cart Functionality                         | missing-signature     | dom       |                                                                        |
| https://www.nike.com         | Radix UI                                   | pattern-mismatch      | css       | --radix-accordion-content-height                                       |
| https://www.nike.com         | VideoJS                                    | pattern-mismatch      | css       | .video-js                                                              |
| https://www.nike.com         | Amazon Web Services                        | pattern-mismatch      | scripts   | .amazonaws.com                                                         |
| https://www.nike.com         | Cloudflare                                 | implied-by-wappalyzer | —         |                                                                        |
| https://www.nike.com         | Google Ads                                 | implied-by-wappalyzer | —         |                                                                        |
| https://www.nike.com         | cdnjs                                      | rule-lacks-channel    | dom       |                                                                        |
| https://www.nike.com         | Yahoo Advertising                          | missing-signature     | js        |                                                                        |
| https://www.nike.com         | Kasada                                     | pattern-mismatch      | js        |                                                                        |
| https://www.nike.com         | Google Ads Conversion Tracking             | pattern-mismatch      | js        |                                                                        |
| https://www.nike.com         | Boomerang                                  | pattern-mismatch      | js        |                                                                        |
| https://www.nike.com         | Akamai mPulse                              | rule-lacks-channel    | js        |                                                                        |
| https://www.nike.com         | Google Analytics                           | pattern-mismatch      | cookies   |                                                                        |
| https://www.nike.com         | Akamai Bot Manager                         | pattern-mismatch      | cookies   |                                                                        |
| https://www.nike.com         | Open Graph                                 | missing-signature     | dom       |                                                                        |
| https://www.apple.com        | Cart Functionality                         | missing-signature     | dom       |                                                                        |
| https://www.apple.com        | Apple MapKit JS                            | missing-signature     | headers   | .apple-mapkit.com                                                      |
| https://www.apple.com        | Preact                                     | rule-lacks-channel    | dom       |                                                                        |
| https://www.apple.com        | Adobe Analytics                            | pattern-mismatch      | js        | s_c                                                                    |
| https://www.apple.com        | Open Graph                                 | missing-signature     | dom       |                                                                        |
| https://www.apple.com        | ServiceNow                                 | pattern-mismatch      | js        |                                                                        |
| https://www.bestbuy.com      | Redux                                      | pattern-mismatch      | js        |                                                                        |
| https://www.bestbuy.com      | Underscore.js                              | rule-lacks-channel    | js        | 3.10.1                                                                 |
| https://www.bestbuy.com      | HTTP/3                                     | pattern-mismatch      | headers   | h3                                                                     |
| https://www.samsung.com      | Cart Functionality                         | missing-signature     | dom       |                                                                        |
| https://www.samsung.com      | Java                                       | implied-by-wappalyzer | —         |                                                                        |
| https://www.samsung.com      | Brightcove                                 | pattern-mismatch      | scripts   | players.brightcove.net/                                                |
| https://www.samsung.com      | Priority Hints                             | missing-signature     | dom       |                                                                        |
| https://www.samsung.com      | crypto-js                                  | pattern-mismatch      | js        |                                                                        |
| https://www.samsung.com      | Boomerang                                  | pattern-mismatch      | js        |                                                                        |
| https://www.samsung.com      | Akamai mPulse                              | rule-lacks-channel    | js        |                                                                        |
| https://www.samsung.com      | Beusable                                   | missing-signature     | scriptSrc | .beusable.net/                                                         |
| https://www.samsung.com      | Open Graph                                 | missing-signature     | dom       |                                                                        |
| https://www.samsung.com      | HTTP/3                                     | pattern-mismatch      | headers   | h3                                                                     |
| https://www.shopify.com      | Cart Functionality                         | missing-signature     | dom       |                                                                        |
| https://www.shopify.com      | Tailwind CSS                               | pattern-mismatch      | css       | --tw-translate                                                         |
| https://www.shopify.com      | Priority Hints                             | missing-signature     | dom       |                                                                        |
| https://www.shopify.com      | Preact                                     | rule-lacks-channel    | dom       |                                                                        |
| https://www.shopify.com      | Google Analytics                           | pattern-mismatch      | js        |                                                                        |
| https://www.shopify.com      | Open Graph                                 | missing-signature     | dom       |                                                                        |
| https://www.shopify.com      | HTTP/3                                     | pattern-mismatch      | headers   | h3                                                                     |
| https://www.magento.com      | Priority Hints                             | missing-signature     | dom       |                                                                        |
| https://www.magento.com      | Adobe Experience Platform Launch           | pattern-mismatch      | js        |                                                                        |
| https://www.magento.com      | Akamai Bot Manager                         | pattern-mismatch      | cookies   |                                                                        |
| https://www.magento.com      | Open Graph                                 | missing-signature     | dom       |                                                                        |
| https://www.magento.com      | HTTP/3                                     | pattern-mismatch      | headers   | h3                                                                     |
| https://www.ibm.com          | Java                                       | implied-by-wappalyzer | —         |                                                                        |
| https://www.ibm.com          | IBM Carbon Design System                   | missing-signature     | scriptSrc | www.s81c.com/common/                                                   |
| https://www.ibm.com          | Adobe Client Data Layer                    | pattern-mismatch      | js        | 2.0.2                                                                  |
| https://www.ibm.com          | ID5                                        | missing-signature     | xhr       | id5-sync.com                                                           |
| https://www.ibm.com          | Priority Hints                             | missing-signature     | dom       |                                                                        |
| https://www.ibm.com          | Adobe Target                               | pattern-mismatch      | js        |                                                                        |
| https://www.ibm.com          | Kaltura                                    | pattern-mismatch      | scripts   | KalturaPlayer                                                          |
| https://www.ibm.com          | Open Graph                                 | missing-signature     | dom       |                                                                        |
| https://www.oracle.com       | Java                                       | implied-by-wappalyzer | —         |                                                                        |
| https://www.oracle.com       | VideoJS                                    | pattern-mismatch      | css       | .video-js                                                              |
| https://www.oracle.com       | Oracle WebLogic Server                     | implied-by-wappalyzer | —         |                                                                        |
| https://www.oracle.com       | Eloqua                                     | missing-signature     | js        |                                                                        |
| https://www.oracle.com       | Boomerang                                  | pattern-mismatch      | js        |                                                                        |
| https://www.oracle.com       | Akamai mPulse                              | rule-lacks-channel    | js        |                                                                        |
| https://www.oracle.com       | Adobe Experience Platform Identity Service | pattern-mismatch      | js        | Visitor                                                                |
| https://www.oracle.com       | Adobe Analytics                            | pattern-mismatch      | js        | s_c                                                                    |
| https://www.oracle.com       | Kaltura                                    | pattern-mismatch      | scripts   | kalturaPlayer                                                          |
| https://www.oracle.com       | Open Graph                                 | missing-signature     | dom       |                                                                        |
| https://www.oracle.com       | ServiceNow                                 | pattern-mismatch      | js        |                                                                        |
| https://www.oracle.com       | Oracle Dynamic Monitoring Service          | missing-signature     | headers   |                                                                        |
| https://www.salesforce.com   | WordPress                                  | pattern-mismatch      | meta      | /wp-content/uploads/                                                   |
| https://www.salesforce.com   | Contentful                                 | pattern-mismatch      | scripts   | www.contentful.com                                                     |
| https://www.salesforce.com   | Sentry                                     | pattern-mismatch      | js        |                                                                        |
| https://www.salesforce.com   | MySQL                                      | implied-by-wappalyzer | —         |                                                                        |
| https://www.salesforce.com   | PHP                                        | implied-by-wappalyzer | —         |                                                                        |
| https://www.salesforce.com   | Salesforce Experience Cloud                | missing-signature     | js        |                                                                        |
| https://www.salesforce.com   | Bitmovin                                   | missing-signature     | scripts   | bitmovin.com                                                           |
| https://www.salesforce.com   | GSAP                                       | pattern-mismatch      | js        |                                                                        |
| https://www.salesforce.com   | React                                      | pattern-mismatch      | scripts   | react.js                                                               |
| https://www.salesforce.com   | Google Analytics                           | pattern-mismatch      | js        |                                                                        |
| https://www.salesforce.com   | WordPress Multisite                        | missing-signature     | dom       | wp-content/uploads/sites/4                                             |
| https://www.salesforce.com   | Salesforce Audience Studio                 | missing-signature     | dom       |                                                                        |
| https://www.salesforce.com   | Google Font API                            | pattern-mismatch      | dom       | fonts.googleapis.com                                                   |
| https://www.salesforce.com   | Qualified                                  | missing-signature     | js        | qualified                                                              |
| https://www.salesforce.com   | Framer Motion                              | pattern-mismatch      | js        |                                                                        |
| https://www.salesforce.com   | Boomerang                                  | pattern-mismatch      | js        |                                                                        |
| https://www.salesforce.com   | Akamai mPulse                              | rule-lacks-channel    | js        |                                                                        |
| https://www.salesforce.com   | Open Graph                                 | missing-signature     | dom       |                                                                        |
| https://www.sap.com          | Java                                       | implied-by-wappalyzer | —         |                                                                        |
| https://www.sap.com          | Schema App                                 | missing-signature     | js        |                                                                        |
| https://www.sap.com          | Handlebars                                 | missing-signature     | js        |                                                                        |
| https://www.sap.com          | Adobe Client Data Layer                    | pattern-mismatch      | js        | 3.0.1                                                                  |
| https://www.sap.com          | Priority Hints                             | missing-signature     | dom       |                                                                        |
| https://www.sap.com          | Loadable-Components                        | missing-signature     | js        |                                                                        |
| https://www.sap.com          | Hammer.js                                  | pattern-mismatch      | js        |                                                                        |
| https://www.sap.com          | Adobe Experience Platform Launch           | pattern-mismatch      | js        |                                                                        |
| https://www.sap.com          | Adobe Experience Platform Identity Service | pattern-mismatch      | js        | Visitor                                                                |
| https://www.sap.com          | Adobe Analytics                            | pattern-mismatch      | js        | s_c                                                                    |
| https://www.sap.com          | Open Graph                                 | missing-signature     | dom       |                                                                        |
| https://www.sap.com          | ServiceNow                                 | pattern-mismatch      | js        |                                                                        |
| https://www.cisco.com        | Java                                       | implied-by-wappalyzer | —         |                                                                        |
| https://www.cisco.com        | Adobe Client Data Layer                    | pattern-mismatch      | js        | 2.0.2                                                                  |
| https://www.cisco.com        | Boomerang                                  | pattern-mismatch      | js        |                                                                        |
| https://www.cisco.com        | Akamai mPulse                              | rule-lacks-channel    | js        |                                                                        |
| https://www.cisco.com        | AOS                                        | pattern-mismatch      | js        |                                                                        |
| https://www.cisco.com        | Open Graph                                 | missing-signature     | dom       |                                                                        |
| https://www.intel.com        | Java                                       | implied-by-wappalyzer | —         |                                                                        |
| https://www.intel.com        | Linkedin Insight Tag                       | pattern-mismatch      | scripts   | _linkedin_partner_id                                                   |
| https://www.intel.com        | Adobe Dynamic Media Classic                | missing-signature     | dom       |                                                                        |
| https://www.intel.com        | Adobe Experience Platform Launch           | pattern-mismatch      | js        |                                                                        |
| https://www.intel.com        | Akamai Bot Manager                         | pattern-mismatch      | cookies   |                                                                        |
| https://www.intel.com        | Open Graph                                 | missing-signature     | dom       |                                                                        |
| https://www.intel.com        | HTTP/3                                     | pattern-mismatch      | headers   | h3                                                                     |
| https://www.dell.com         | Cart Functionality                         | missing-signature     | dom       |                                                                        |
| https://www.dell.com         | Bootstrap                                  | pattern-mismatch      | scriptSrc | Bootstrap.js                                                           |
| https://www.dell.com         | Brightcove                                 | pattern-mismatch      | scripts   | players.brightcove.net/                                                |
| https://www.dell.com         | Amazon Web Services                        | pattern-mismatch      | scripts   | .amazonaws.com                                                         |
| https://www.dell.com         | Amazon Advertising                         | pattern-mismatch      | xhr       | .amazon-adsystem.com                                                   |
| https://www.dell.com         | Oracle Infinity                            | missing-signature     | scriptSrc | c.oracleinfinity.io                                                    |
| https://www.dell.com         | Priority Hints                             | missing-signature     | dom       |                                                                        |
| https://www.dell.com         | Akamai mPulse                              | rule-lacks-channel    | dom       |                                                                        |
| https://www.dell.com         | Qualtrics                                  | pattern-mismatch      | js        |                                                                        |
| https://www.dell.com         | Eloqua                                     | missing-signature     | js        |                                                                        |
| https://www.dell.com         | Boomerang                                  | pattern-mismatch      | js        |                                                                        |
| https://www.dell.com         | Adobe Target                               | pattern-mismatch      | js        |                                                                        |
| https://www.dell.com         | Adobe Experience Platform Identity Service | pattern-mismatch      | js        | Visitor                                                                |
| https://www.dell.com         | Adobe Analytics                            | pattern-mismatch      | js        | s_c                                                                    |
| https://www.dell.com         | Open Graph                                 | missing-signature     | dom       |                                                                        |
| https://www.dell.com         | ServiceNow                                 | pattern-mismatch      | js        |                                                                        |
| https://www.dell.com         | HTTP/3                                     | pattern-mismatch      | headers   | h3                                                                     |
| https://www.huawei.com       | Microsoft ASP.NET                          | implied-by-wappalyzer | —         |                                                                        |
| https://www.huawei.com       | GSAP                                       | pattern-mismatch      | js        |                                                                        |
| https://www.huawei.com       | Tealium                                    | pattern-mismatch      | js        |                                                                        |
| https://www.huawei.com       | Hammer.js                                  | pattern-mismatch      | scriptSrc | hammer.min.js                                                          |
| https://www.huawei.com       | Open Graph                                 | missing-signature     | dom       |                                                                        |
| https://www.alibabagroup.com | Animate.css                                | missing-signature     | dom       |                                                                        |
| https://www.alibabagroup.com | React                                      | pattern-mismatch      | dom       |                                                                        |
| https://www.alibabagroup.com | Loadable-Components                        | missing-signature     | js        |                                                                        |
| https://www.alibabagroup.com | Open Graph                                 | missing-signature     | dom       |                                                                        |
| https://www.tencent.com      | Yoast SEO                                  | rule-lacks-channel    | dom       |                                                                        |
| https://www.tencent.com      | GSAP                                       | pattern-mismatch      | js        |                                                                        |
| https://www.tencent.com      | Priority Hints                             | missing-signature     | dom       |                                                                        |
| https://www.tencent.com      | Select2                                    | pattern-mismatch      | js        |                                                                        |
| https://www.tencent.com      | Open Graph                                 | missing-signature     | dom       |                                                                        |
| https://www.tencent.com      | HTTP/3                                     | pattern-mismatch      | headers   | h3                                                                     |
| https://www.lenovo.com       | Cart Functionality                         | missing-signature     | dom       |                                                                        |
| https://www.lenovo.com       | Java                                       | implied-by-wappalyzer | —         |                                                                        |
| https://www.lenovo.com       | Element UI                                 | pattern-mismatch      | dom       | el-container                                                           |
| https://www.lenovo.com       | VideoJS                                    | pattern-mismatch      | css       | .video-js                                                              |
| https://www.lenovo.com       | Adobe Client Data Layer                    | pattern-mismatch      | js        | 2.0.2                                                                  |
| https://www.lenovo.com       | Pinia                                      | pattern-mismatch      | js        |                                                                        |
| https://www.lenovo.com       | Nagich                                     | missing-signature     | scriptSrc | .nagich.com/core/4.2.1/accessibility.js                                |
| https://www.lenovo.com       | Adform                                     | missing-signature     | scriptSrc | .adform.net/                                                           |
| https://www.lenovo.com       | Swiper                                     | pattern-mismatch      | dom       |                                                                        |
| https://www.lenovo.com       | Priority Hints                             | missing-signature     | dom       |                                                                        |
| https://www.lenovo.com       | Adobe Dynamic Media Classic                | missing-signature     | dom       |                                                                        |
| https://www.lenovo.com       | CrownPeak Universal Consent Platform       | missing-signature     | js        |                                                                        |
| https://www.lenovo.com       | Boomerang                                  | pattern-mismatch      | js        |                                                                        |
| https://www.lenovo.com       | Akamai mPulse                              | rule-lacks-channel    | js        |                                                                        |
| https://www.lenovo.com       | Adobe Target                               | pattern-mismatch      | js        |                                                                        |
| https://www.lenovo.com       | Open Graph                                 | missing-signature     | dom       |                                                                        |
| https://www.bbc.com          | Shopify                                    | pattern-mismatch      | scripts   | cdn.shopify.com                                                        |
| https://www.bbc.com          | CUE                                        | missing-signature     | scripts   | .cue.cloud                                                             |
| https://www.bbc.com          | Fourthwall                                 | missing-signature     | meta      | web-3.31.1-1                                                           |
| https://www.bbc.com          | Turbopack                                  | missing-signature     | js        |                                                                        |
| https://www.bbc.com          | Amazon Web Services                        | pattern-mismatch      | scripts   | .amazonaws.com                                                         |
| https://www.bbc.com          | Kaltura                                    | pattern-mismatch      | scripts   | KalturaPlayer                                                          |
| https://www.bbc.com          | AdRoll                                     | pattern-mismatch      | scripts   | s.adroll.com/                                                          |
| https://www.bbc.com          | Amazon Advertising                         | pattern-mismatch      | xhr       | .amazon-adsystem.com                                                   |
| https://www.bbc.com          | Piano                                      | missing-signature     | scriptSrc | .tinypass.com                                                          |
| https://www.bbc.com          | Cxense                                     | missing-signature     | meta      |                                                                        |
| https://www.bbc.com          | Integral Ad Science                        | missing-signature     | dom       |                                                                        |
| https://www.bbc.com          | Font Awesome                               | pattern-mismatch      | dom       | fa-DACi                                                                |
| https://www.bbc.com          | mParticle                                  | pattern-mismatch      | js        |                                                                        |
| https://www.bbc.com          | Google Tag Manager                         | pattern-mismatch      | js        |                                                                        |
| https://www.bbc.com          | Open Graph                                 | missing-signature     | dom       |                                                                        |
| https://www.cnn.com          | Google Sign-in                             | pattern-mismatch      | scriptSrc | accounts.google.com/gsi/client                                         |
| https://www.cnn.com          | Amazon Web Services                        | pattern-mismatch      | scripts   | .amazonaws.com                                                         |
| https://www.cnn.com          | ID5                                        | missing-signature     | xhr       | id5-sync.com                                                           |
| https://www.cnn.com          | AppNexus                                   | missing-signature     | dom       |                                                                        |
| https://www.cnn.com          | Wunderkind                                 | missing-signature     | js        |                                                                        |
| https://www.cnn.com          | PubSubJS                                   | missing-signature     | js        |                                                                        |
| https://www.cnn.com          | Prebid                                     | pattern-mismatch      | js        |                                                                        |
| https://www.cnn.com          | Nativo                                     | missing-signature     | js        |                                                                        |
| https://www.cnn.com          | Google Tag Manager                         | pattern-mismatch      | js        |                                                                        |
| https://www.cnn.com          | Chartbeat                                  | missing-signature     | js        |                                                                        |
| https://www.cnn.com          | Adobe Experience Platform Launch           | pattern-mismatch      | js        |                                                                        |
| https://www.cnn.com          | Kaltura                                    | pattern-mismatch      | scripts   | KalturaPlayer                                                          |
| https://www.cnn.com          | Rubicon Project                            | missing-signature     | scriptSrc | https://micro.rubiconproject.com                                       |
| https://www.cnn.com          | Quantcast Measure                          | missing-signature     | scriptSrc | .quantserve.com/quant.js                                               |
| https://www.cnn.com          | Piano                                      | missing-signature     | scriptSrc | .piano.io                                                              |
| https://www.cnn.com          | Integral Ad Science                        | missing-signature     | scriptSrc | .adsafeprotected.com/                                                  |
| https://www.cnn.com          | DoubleClick Floodlight                     | pattern-mismatch      | scriptSrc | .doubleclick.net                                                       |
| https://www.cnn.com          | Open Graph                                 | missing-signature     | dom       |                                                                        |
| https://www.cnn.com          | Permutive                                  | missing-signature     | js        |                                                                        |
| https://www.cnn.com          | HTTP/3                                     | pattern-mismatch      | headers   | h3                                                                     |
| https://www.nytimes.com      | Google Sign-in                             | pattern-mismatch      | scriptSrc | accounts.google.com/gsi/client                                         |
| https://www.nytimes.com      | Google Pay                                 | pattern-mismatch      | scriptSrc | pay.google.com/gp/p/js/pay.js                                          |
| https://www.nytimes.com      | React                                      | pattern-mismatch      | scripts   | https://react.dev/errors/`+e;if(1<arguments.length){t+=`?args[]=`+enco |
| https://www.nytimes.com      | Iterate                                    | missing-signature     | scriptSrc | .iteratehq.com/                                                        |
| https://www.nytimes.com      | PubMatic                                   | missing-signature     | xhr       | .pubmatic.com                                                          |
| https://www.nytimes.com      | TripleLift                                 | missing-signature     | xhr       | .3lift.com                                                             |
| https://www.nytimes.com      | Index Exchange                             | missing-signature     | xhr       | .casalemedia.com                                                       |
| https://www.nytimes.com      | Rubicon Project                            | missing-signature     | xhr       | .rubiconproject.com                                                    |
| https://www.nytimes.com      | Prebid                                     | pattern-mismatch      | js        |                                                                        |
| https://www.nytimes.com      | Priority Hints                             | missing-signature     | dom       |                                                                        |
| https://www.nytimes.com      | Statsig                                    | pattern-mismatch      | js        |                                                                        |
| https://www.nytimes.com      | Media.net                                  | missing-signature     | scriptSrc | .media.net/                                                            |
| https://www.nytimes.com      | DoubleClick Floodlight                     | pattern-mismatch      | scriptSrc | .doubleclick.net                                                       |
| https://www.nytimes.com      | Amazon Advertising                         | pattern-mismatch      | scriptSrc | .amazon-adsystem.com                                                   |
| https://www.nytimes.com      | Open Graph                                 | missing-signature     | dom       |                                                                        |
| https://www.theguardian.com  | Cart Functionality                         | missing-signature     | dom       |                                                                        |
| https://www.theguardian.com  | Priority Hints                             | missing-signature     | dom       |                                                                        |
| https://www.theguardian.com  | Adjust                                     | missing-signature     | dom       |                                                                        |
| https://www.theguardian.com  | Polyfill                                   | missing-signature     | scriptSrc | polyfill.io/v3                                                         |
| https://www.theguardian.com  | HTTP/3                                     | pattern-mismatch      | headers   | h3                                                                     |
| https://www.reuters.com      | Amazon Web Services                        | implied-by-wappalyzer | —         |                                                                        |
| https://www.wired.com        | Google Sign-in                             | rule-lacks-channel    | meta      |                                                                        |
| https://www.wired.com        | Amazon Web Services                        | implied-by-wappalyzer | —         |                                                                        |
| https://www.wired.com        | web-vitals                                 | missing-signature     | js        |                                                                        |
| https://www.wired.com        | Firework                                   | missing-signature     | js        |                                                                        |
| https://www.wired.com        | comScore                                   | pattern-mismatch      | js        |                                                                        |
| https://www.wired.com        | Priority Hints                             | missing-signature     | dom       |                                                                        |
| https://www.wired.com        | Preact                                     | rule-lacks-channel    | dom       |                                                                        |
| https://www.wired.com        | Prebid                                     | pattern-mismatch      | js        |                                                                        |
| https://www.wired.com        | Parse.ly                                   | pattern-mismatch      | js        |                                                                        |
| https://www.wired.com        | Boomerang                                  | pattern-mismatch      | js        |                                                                        |
| https://www.wired.com        | Wunderkind                                 | missing-signature     | scriptSrc | .bounceexchange.com                                                    |
| https://www.wired.com        | theTradeDesk                               | missing-signature     | scriptSrc | .adsrvr.org/                                                           |
| https://www.wired.com        | Treasure Data                              | missing-signature     | scriptSrc | cdn.treasuredata.com/                                                  |
| https://www.wired.com        | Skimlinks                                  | missing-signature     | scriptSrc | .skimresources.com                                                     |
| https://www.wired.com        | Rokt                                       | missing-signature     | scriptSrc | .rokt.com/                                                             |
| https://www.wired.com        | Integral Ad Science                        | missing-signature     | scriptSrc | .adsafeprotected.com/                                                  |
| https://www.wired.com        | Gladly                                     | missing-signature     | scriptSrc | cdn.gladly.com                                                         |
| https://www.wired.com        | DoubleClick Floodlight                     | pattern-mismatch      | scriptSrc | .doubleclick.net                                                       |
| https://www.wired.com        | Amazon Advertising                         | pattern-mismatch      | scriptSrc | .amazon-adsystem.com                                                   |
| https://www.wired.com        | Sailthru                                   | missing-signature     | scriptSrc | ak.sail-horizon.com                                                    |
| https://www.wired.com        | SWC                                        | implied-by-wappalyzer | —         |                                                                        |
| https://www.wired.com        | Open Graph                                 | missing-signature     | dom       |                                                                        |
| https://www.wired.com        | parcel                                     | pattern-mismatch      | js        |                                                                        |
| https://www.wired.com        | Permutive                                  | missing-signature     | js        |                                                                        |
| https://www.wired.com        | HTTP/3                                     | pattern-mismatch      | headers   | h3                                                                     |
| https://techcrunch.com       | Yoast SEO                                  | rule-lacks-channel    | dom       |                                                                        |
| https://techcrunch.com       | WordPress VIP                              | missing-signature     | headers   | WordPress VIP                                                          |
| https://techcrunch.com       | Twitter Emoji (Twemoji)                    | missing-signature     | js        |                                                                        |
| https://techcrunch.com       | PerimeterX                                 | rule-lacks-channel    | js        |                                                                        |
| https://techcrunch.com       | ip-api                                     | missing-signature     | xhr       | ip-api.com                                                             |
| https://techcrunch.com       | LiveIntent                                 | missing-signature     | xhr       | .liadm.com                                                             |
| https://techcrunch.com       | Amazon Advertising                         | pattern-mismatch      | xhr       | .amazon-adsystem.com                                                   |
| https://techcrunch.com       | Priority Hints                             | missing-signature     | dom       |                                                                        |
| https://techcrunch.com       | Preact                                     | rule-lacks-channel    | dom       |                                                                        |
| https://techcrunch.com       | Parse.ly                                   | pattern-mismatch      | js        |                                                                        |
| https://techcrunch.com       | Bidmatic                                   | missing-signature     | js        | 1.3.4                                                                  |
| https://techcrunch.com       | web-vitals                                 | missing-signature     | scriptSrc | web-vitals@4/dist/web-vitals.iife.js                                   |
| https://techcrunch.com       | HubSpot                                    | pattern-mismatch      | scriptSrc | .hs-scripts.com/                                                       |
| https://techcrunch.com       | DoubleClick for Publishers (DFP)           | missing-signature     | scriptSrc | googletagservices.com/tag/js/gpt.js                                    |
| https://techcrunch.com       | DoubleClick Floodlight                     | pattern-mismatch      | scriptSrc | .doubleclick.net                                                       |
| https://techcrunch.com       | comScore                                   | pattern-mismatch      | scriptSrc | .scorecardresearch.com/beacon.js                                       |
| https://techcrunch.com       | Sailthru                                   | missing-signature     | scriptSrc | ak.sail-horizon.com                                                    |
| https://techcrunch.com       | Open Graph                                 | missing-signature     | dom       |                                                                        |
| https://techcrunch.com       | Admiral                                    | missing-signature     | js        |                                                                        |
| https://techcrunch.com       | HTTP/3                                     | pattern-mismatch      | headers   | h3                                                                     |
| https://www.theverge.com     | Vox Media                                  | missing-signature     | scriptSrc | .voxmedia.com/                                                         |
| https://www.theverge.com     | WordPress                                  | pattern-mismatch      | meta      | /wp-content/uploads/                                                   |
| https://www.theverge.com     | Turbopack                                  | missing-signature     | js        |                                                                        |
| https://www.theverge.com     | Sentry                                     | pattern-mismatch      | js        |                                                                        |
| https://www.theverge.com     | MySQL                                      | implied-by-wappalyzer | —         |                                                                        |
| https://www.theverge.com     | PHP                                        | implied-by-wappalyzer | —         |                                                                        |
| https://www.theverge.com     | Tailwind CSS                               | pattern-mismatch      | css       | --tw-content                                                           |
| https://www.theverge.com     | Headless UI                                | rule-lacks-channel    | dom       |                                                                        |
| https://www.theverge.com     | Amazon ALB                                 | missing-signature     | cookies   |                                                                        |
| https://www.theverge.com     | Amazon Web Services                        | pattern-mismatch      | scripts   | .amazonaws.com                                                         |
| https://www.theverge.com     | Cloudflare                                 | implied-by-wappalyzer | —         |                                                                        |
| https://www.theverge.com     | WordPress Multisite                        | missing-signature     | dom       | wp-content/uploads/sites/2                                             |
| …                            | 其余 495 条见 JSON                         |                       |           |                                                                        |
