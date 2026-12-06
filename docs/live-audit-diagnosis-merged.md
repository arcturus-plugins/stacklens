# 漏报归因报告

数据源：D:\Code\StackLens\.tmp\after-merged.json
有效站点：116；漏报条目：559

## 归因口径

Wappalyzer 的原始检测对象带有命中通道（headers / scripts / js / dom / …）和命中片段。据此把每条漏报归为五类，而不是笼统地“加正则”。
`implied-by-wappalyzer` 表示该技术是 Wappalyzer 通过 `implies` 由其他技术推断出来的，页面上没有直接证据。这类不应算作 StackLens 的检测缺陷。

## 归因汇总（按条目）

| 原因                                        | 条目数 |
| ------------------------------------------- | ------ |
| 无签名（数据库里没有这项技术）              | 353    |
| 有签名且通道相同，但模式不匹配              | 101    |
| 有签名，但没用上 Wappalyzer 命中的那条通道  | 65     |
| Wappalyzer 由其他技术推断得出（非直接证据） | 40     |

## Wappalyzer 命中通道分布

这决定补规则应该优先补哪条通道。

| 通道      | 漏报条目数 | StackLens 是否采集 |
| --------- | ---------- | ------------------ |
| dom       | 199        | 是                 |
| js        | 150        | 是                 |
| scriptSrc | 87         | 是                 |
| headers   | 26         | 是                 |
| scripts   | 23         | 是                 |
| cookies   | 13         | 是                 |
| xhr       | 8          | 是                 |
| css       | 7          | 是                 |
| meta      | 5          | 是                 |
| url       | 1          | 是                 |

## 漏报技术 Top 50（按出现站点数）

| 技术                           | 站点数 | 主要原因                                    | 命中通道             | 示例                             |
| ------------------------------ | ------ | ------------------------------------------- | -------------------- | -------------------------------- |
| Open Graph                     | 81     | 无签名（数据库里没有这项技术）              | dom                  | https://www.amazon.com           |
| Priority Hints                 | 46     | 无签名（数据库里没有这项技术）              | dom                  | https://www.walmart.com          |
| Cart Functionality             | 14     | 无签名（数据库里没有这项技术）              | dom                  | https://www.amazon.com           |
| DoubleClick Floodlight         | 12     | 有签名且通道相同，但模式不匹配              | scriptSrc            | https://www.target.com           |
| Java                           | 10     | Wappalyzer 由其他技术推断得出（非直接证据） | —                    | https://www.samsung.com          |
| Preact                         | 8      | 有签名，但没用上 Wappalyzer 命中的那条通道  | dom                  | https://www.apple.com            |
| Framer Motion                  | 8      | 有签名且通道相同，但模式不匹配              | js                   | https://www.salesforce.com       |
| React                          | 8      | 有签名且通道相同，但模式不匹配              | dom,scripts          | https://www.alibabagroup.com     |
| Turbopack                      | 8      | 无签名（数据库里没有这项技术）              | js                   | https://www.theverge.com         |
| GSAP                           | 6      | 有签名且通道相同，但模式不匹配              | js                   | https://www.salesforce.com       |
| Statsig                        | 6      | 有签名且通道相同，但模式不匹配              | js                   | https://www.nytimes.com          |
| web-vitals                     | 6      | 无签名（数据库里没有这项技术）              | scriptSrc,js,scripts | https://www.wired.com            |
| React Router                   | 6      | 有签名，但没用上 Wappalyzer 命中的那条通道  | js                   | https://substack.com             |
| Akamai Bot Manager             | 5      | 有签名且通道相同，但模式不匹配              | cookies              | https://www.ebay.com             |
| Qualified                      | 5      | 无签名（数据库里没有这项技术）              | js,scriptSrc         | https://www.salesforce.com       |
| Python                         | 5      | Wappalyzer 由其他技术推断得出（非直接证据） | —                    | https://www.airtable.com         |
| Envoy                          | 4      | 有签名且通道相同，但模式不匹配              | headers              | https://www.ebay.com             |
| Amazon Web Services            | 4      | 有签名且通道相同，但模式不匹配              | scripts              | https://www.nike.com             |
| Cloudflare                     | 4      | Wappalyzer 由其他技术推断得出（非直接证据） | —                    | https://www.nike.com             |
| ServiceNow                     | 4      | 有签名且通道相同，但模式不匹配              | js                   | https://www.apple.com            |
| theTradeDesk                   | 4      | 无签名（数据库里没有这项技术）              | js,scriptSrc         | https://www.samsung.com          |
| Google Tag Manager             | 4      | 有签名且通道相同，但模式不匹配              | js,scriptSrc,scripts | https://www.bbc.com              |
| Plausible                      | 4      | 有签名，但没用上 Wappalyzer 命中的那条通道  | js                   | https://ghost.org                |
| AngularJS                      | 4      | 有签名且通道相同，但模式不匹配              | js                   | https://medium.com               |
| PyScript                       | 4      | 无签名（数据库里没有这项技术）              | cookies              | https://www.airtable.com         |
| OpenAI Ads Measurement Pixel   | 4      | 无签名（数据库里没有这项技术）              | scriptSrc,js         | https://mixpanel.com             |
| Adobe Dynamic Media Classic    | 3      | 无签名（数据库里没有这项技术）              | dom                  | https://www.target.com           |
| Radix UI                       | 3      | 有签名，但没用上 Wappalyzer 命中的那条通道  | css                  | https://www.nike.com             |
| Demandbase                     | 3      | 无签名（数据库里没有这项技术）              | scriptSrc,js         | https://www.ibm.com              |
| Integral Ad Science            | 3      | 无签名（数据库里没有这项技术）              | scriptSrc,dom        | https://www.bbc.com              |
| Font Awesome                   | 3      | 有签名，但没用上 Wappalyzer 命中的那条通道  | js,dom               | https://www.bbc.com              |
| Permutive                      | 3      | 无签名（数据库里没有这项技术）              | js                   | https://www.bbc.com              |
| RSS                            | 3      | 有签名且通道相同，但模式不匹配              | dom                  | https://www.halo.run             |
| Matomo Analytics               | 3      | 无签名（数据库里没有这项技术）              | js,scriptSrc         | https://european-union.europa.eu |
| Goober                         | 3      | 无签名（数据库里没有这项技术）              | dom                  | https://www.hubspot.com          |
| Algolia                        | 3      | 有签名，但没用上 Wappalyzer 命中的那条通道  | headers,cookies      | https://www.atlassian.com        |
| Amazon Advertising             | 2      | 有签名，但没用上 Wappalyzer 命中的那条通道  | dom                  | https://www.amazon.com           |
| jQuery                         | 2      | 有签名且通道相同，但模式不匹配              | scriptSrc            | https://www.amazon.com           |
| Google Ads                     | 2      | Wappalyzer 由其他技术推断得出（非直接证据） | —                    | https://www.nike.com             |
| Yahoo Advertising              | 2      | 无签名（数据库里没有这项技术）              | js                   | https://www.nike.com             |
| Google Ads Conversion Tracking | 2      | 有签名且通道相同，但模式不匹配              | js                   | https://www.nike.com             |
| Underscore.js                  | 2      | 有签名，但没用上 Wappalyzer 命中的那条通道  | js                   | https://www.bestbuy.com          |
| Akamai mPulse                  | 2      | 有签名，但没用上 Wappalyzer 命中的那条通道  | js                   | https://www.samsung.com          |
| ID5                            | 2      | 无签名（数据库里没有这项技术）              | js,xhr               | https://www.ibm.com              |
| WordPress                      | 2      | 有签名且通道相同，但模式不匹配              | meta                 | https://www.salesforce.com       |
| MySQL                          | 2      | Wappalyzer 由其他技术推断得出（非直接证据） | —                    | https://www.salesforce.com       |
| PHP                            | 2      | Wappalyzer 由其他技术推断得出（非直接证据） | —                    | https://www.salesforce.com       |
| WordPress Multisite            | 2      | 无签名（数据库里没有这项技术）              | dom                  | https://www.salesforce.com       |
| Schema App                     | 2      | 无签名（数据库里没有这项技术）              | js,scriptSrc         | https://www.sap.com              |
| Loadable-Components            | 2      | 无签名（数据库里没有这项技术）              | js                   | https://www.sap.com              |

## 可直接补规则的高价值漏报

筛选条件：有直接命中通道、StackLens 没有该技术或缺少该通道、且出现 ≥2 个站点。

| 技术                             | 站点数 | 原因                                       | 命中通道  | 命中片段示例                              |
| -------------------------------- | ------ | ------------------------------------------ | --------- | ----------------------------------------- |
| Cart Functionality               | 14     | 无签名（数据库里没有这项技术）             | dom       |                                           |
| Amazon Advertising               | 2      | 有签名，但没用上 Wappalyzer 命中的那条通道 | dom       |                                           |
| Open Graph                       | 81     | 无签名（数据库里没有这项技术）             | dom       |                                           |
| Priority Hints                   | 46     | 无签名（数据库里没有这项技术）             | dom       |                                           |
| Adobe Dynamic Media Classic      | 3      | 无签名（数据库里没有这项技术）             | dom       |                                           |
| Radix UI                         | 3      | 有签名，但没用上 Wappalyzer 命中的那条通道 | css       | --radix-accordion-content-height          |
| Yahoo Advertising                | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Preact                           | 8      | 有签名，但没用上 Wappalyzer 命中的那条通道 | dom       |                                           |
| Underscore.js                    | 2      | 有签名，但没用上 Wappalyzer 命中的那条通道 | js        | 3.10.1                                    |
| theTradeDesk                     | 4      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Akamai mPulse                    | 2      | 有签名，但没用上 Wappalyzer 命中的那条通道 | js        |                                           |
| ID5                              | 2      | 无签名（数据库里没有这项技术）             | js        | 1.0.104                                   |
| Demandbase                       | 3      | 无签名（数据库里没有这项技术）             | js        |                                           |
| WordPress Multisite              | 2      | 无签名（数据库里没有这项技术）             | dom       | wp-content/uploads/sites/4                |
| Qualified                        | 5      | 无签名（数据库里没有这项技术）             | js        | qualified                                 |
| Schema App                       | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Loadable-Components              | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Animate.css                      | 2      | 无签名（数据库里没有这项技术）             | dom       |                                           |
| Taboola                          | 2      | 有签名，但没用上 Wappalyzer 命中的那条通道 | js        |                                           |
| Integral Ad Science              | 3      | 无签名（数据库里没有这项技术）             | dom       |                                           |
| Permutive                        | 3      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Wunderkind                       | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Chartbeat                        | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Rubicon Project                  | 2      | 无签名（数据库里没有这项技术）             | scriptSrc | https://micro.rubiconproject.com          |
| web-vitals                       | 6      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Sailthru                         | 2      | 无签名（数据库里没有这项技术）             | scriptSrc | ak.sail-horizon.com                       |
| Twitter Emoji (Twemoji)          | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| DoubleClick for Publishers (DFP) | 2      | 无签名（数据库里没有这项技术）             | scriptSrc | googletagservices.com/tag/js/gpt.js       |
| Turbopack                        | 8      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Headless UI                      | 2      | 有签名，但没用上 Wappalyzer 命中的那条通道 | dom       |                                           |
| Amazon ALB                       | 2      | 无签名（数据库里没有这项技术）             | cookies   |                                           |
| SWFObject                        | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| LottieFiles                      | 2      | 无签名（数据库里没有这项技术）             | dom       |                                           |
| Plausible                        | 4      | 有签名，但没用上 Wappalyzer 命中的那条通道 | js        |                                           |
| React Router                     | 6      | 有签名，但没用上 Wappalyzer 命中的那条通道 | js        | 7.18.5                                    |
| Matomo Analytics                 | 3      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Sanity                           | 2      | 有签名，但没用上 Wappalyzer 命中的那条通道 | dom       |                                           |
| PyScript                         | 4      | 无签名（数据库里没有这项技术）             | cookies   |                                           |
| Base UI                          | 2      | 无签名（数据库里没有这项技术）             | scripts   | base-ui.com                               |
| Amazon Webstore                  | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Innovid Advertising Measurement  | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Impact                           | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Goober                           | 3      | 无签名（数据库里没有这项技术）             | dom       |                                           |
| HubSpot Analytics                | 2      | 无签名（数据库里没有这项技术）             | scriptSrc | js.hs-analytics.net/analytics             |
| Azure                            | 2      | 无签名（数据库里没有这项技术）             | cookies   |                                           |
| PayPal                           | 2      | 有签名，但没用上 Wappalyzer 命中的那条通道 | headers   | .paypal.com                               |
| Uniform Digital Experience       | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Algolia                          | 3      | 有签名，但没用上 Wappalyzer 命中的那条通道 | headers   | .algolia                                  |
| Linkedin Insight Tag             | 2      | 有签名，但没用上 Wappalyzer 命中的那条通道 | headers   | .licdn.com                                |
| Sift                             | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| AdRoll CMP System                | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| Transcend                        | 2      | 无签名（数据库里没有这项技术）             | js        |                                           |
| OpenAI Ads Measurement Pixel     | 4      | 无签名（数据库里没有这项技术）             | scriptSrc | https://bzrcdn.openai.com/sdk/oaiq.min.js |
| Prism                            | 2      | 有签名，但没用上 Wappalyzer 命中的那条通道 | js        |                                           |
| Google Cloud Load Balancing      | 2      | 无签名（数据库里没有这项技术）             | headers   | Google Frontend                           |
| Google Cloud Trace               | 2      | 无签名（数据库里没有这项技术）             | headers   |                                           |

## 全部漏报明细（前 300 条）

| 站点                             | 技术                                 | 原因                  | 通道      | 命中片段                                                               |
| -------------------------------- | ------------------------------------ | --------------------- | --------- | ---------------------------------------------------------------------- |
| https://www.amazon.com           | Cart Functionality                   | missing-signature     | dom       |                                                                        |
| https://www.amazon.com           | Amazon Advertising                   | rule-lacks-channel    | dom       |                                                                        |
| https://www.amazon.com           | jQuery                               | pattern-mismatch      | scriptSrc | jQuery                                                                 |
| https://www.amazon.com           | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.ebay.com             | Envoy                                | pattern-mismatch      | headers   |                                                                        |
| https://www.ebay.com             | Akamai Bot Manager                   | pattern-mismatch      | cookies   |                                                                        |
| https://www.walmart.com          | Cart Functionality                   | missing-signature     | dom       |                                                                        |
| https://www.walmart.com          | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://www.walmart.com          | Akamai Bot Manager                   | pattern-mismatch      | cookies   |                                                                        |
| https://www.walmart.com          | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.target.com           | Cart Functionality                   | missing-signature     | dom       |                                                                        |
| https://www.target.com           | DoubleVerify                         | missing-signature     | dom       |                                                                        |
| https://www.target.com           | Adobe Dynamic Media Classic          | missing-signature     | dom       |                                                                        |
| https://www.target.com           | Pushly                               | missing-signature     | js        |                                                                        |
| https://www.target.com           | Medallia                             | missing-signature     | js        |                                                                        |
| https://www.target.com           | DoubleClick Floodlight               | pattern-mismatch      | scriptSrc | .doubleclick.net                                                       |
| https://www.target.com           | Attentive                            | pattern-mismatch      | scriptSrc | cdn.attn.tv                                                            |
| https://www.target.com           | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.aliexpress.com       | Alibaba Cloud Verification Code      | missing-signature     | scriptSrc | cf.aliyun.com/                                                         |
| https://www.jd.com               | Cart Functionality                   | missing-signature     | dom       |                                                                        |
| https://www.jd.com               | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://www.nike.com             | Cart Functionality                   | missing-signature     | dom       |                                                                        |
| https://www.nike.com             | Radix UI                             | rule-lacks-channel    | css       | --radix-accordion-content-height                                       |
| https://www.nike.com             | Amazon Web Services                  | pattern-mismatch      | scripts   | .amazonaws.com                                                         |
| https://www.nike.com             | Cloudflare                           | implied-by-wappalyzer | —         |                                                                        |
| https://www.nike.com             | Google Ads                           | implied-by-wappalyzer | —         |                                                                        |
| https://www.nike.com             | cdnjs                                | rule-lacks-channel    | dom       |                                                                        |
| https://www.nike.com             | Yahoo Advertising                    | missing-signature     | js        |                                                                        |
| https://www.nike.com             | Google Ads Conversion Tracking       | pattern-mismatch      | js        |                                                                        |
| https://www.nike.com             | Akamai Bot Manager                   | pattern-mismatch      | cookies   |                                                                        |
| https://www.nike.com             | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.apple.com            | Cart Functionality                   | missing-signature     | dom       |                                                                        |
| https://www.apple.com            | Apple MapKit JS                      | missing-signature     | headers   | .apple-mapkit.com                                                      |
| https://www.apple.com            | Preact                               | rule-lacks-channel    | dom       |                                                                        |
| https://www.apple.com            | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.apple.com            | ServiceNow                           | pattern-mismatch      | js        |                                                                        |
| https://www.bestbuy.com          | Underscore.js                        | rule-lacks-channel    | js        | 3.10.1                                                                 |
| https://www.samsung.com          | Cart Functionality                   | missing-signature     | dom       |                                                                        |
| https://www.samsung.com          | Java                                 | implied-by-wappalyzer | —         |                                                                        |
| https://www.samsung.com          | Brightcove                           | pattern-mismatch      | scripts   | players.brightcove.net/                                                |
| https://www.samsung.com          | Google Ads                           | implied-by-wappalyzer | —         |                                                                        |
| https://www.samsung.com          | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://www.samsung.com          | theTradeDesk                         | missing-signature     | js        |                                                                        |
| https://www.samsung.com          | Riskified                            | missing-signature     | js        |                                                                        |
| https://www.samsung.com          | Google Ads Conversion Tracking       | pattern-mismatch      | js        |                                                                        |
| https://www.samsung.com          | Akamai mPulse                        | rule-lacks-channel    | js        |                                                                        |
| https://www.samsung.com          | Beusable                             | missing-signature     | scriptSrc | .beusable.net/                                                         |
| https://www.samsung.com          | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.shopify.com          | Cart Functionality                   | missing-signature     | dom       |                                                                        |
| https://www.shopify.com          | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://www.shopify.com          | Preact                               | rule-lacks-channel    | dom       |                                                                        |
| https://www.shopify.com          | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.magento.com          | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://www.magento.com          | Akamai Bot Manager                   | pattern-mismatch      | cookies   |                                                                        |
| https://www.magento.com          | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.ibm.com              | Java                                 | implied-by-wappalyzer | —         |                                                                        |
| https://www.ibm.com              | IBM Carbon Design System             | missing-signature     | scriptSrc | www.s81c.com/common/                                                   |
| https://www.ibm.com              | Fastly                               | rule-lacks-channel    | xhr       | .fastly.net                                                            |
| https://www.ibm.com              | Tealium AudienceStream               | missing-signature     | scriptSrc | .tealiumiq.com                                                         |
| https://www.ibm.com              | DoubleClick Floodlight               | pattern-mismatch      | scriptSrc | .doubleclick.net                                                       |
| https://www.ibm.com              | Decibel                              | missing-signature     | scriptSrc | cdn.decibelinsight.net                                                 |
| https://www.ibm.com              | theTradeDesk                         | missing-signature     | js        |                                                                        |
| https://www.ibm.com              | ID5                                  | missing-signature     | js        | 1.0.104                                                                |
| https://www.ibm.com              | Demandbase                           | missing-signature     | js        |                                                                        |
| https://www.ibm.com              | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://www.ibm.com              | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.salesforce.com       | WordPress                            | pattern-mismatch      | meta      | /wp-content/uploads/                                                   |
| https://www.salesforce.com       | Contentful                           | pattern-mismatch      | scripts   | www.contentful.com                                                     |
| https://www.salesforce.com       | MySQL                                | implied-by-wappalyzer | —         |                                                                        |
| https://www.salesforce.com       | PHP                                  | implied-by-wappalyzer | —         |                                                                        |
| https://www.salesforce.com       | Salesforce Experience Cloud          | missing-signature     | js        |                                                                        |
| https://www.salesforce.com       | Bitmovin                             | missing-signature     | scripts   | bitmovin.com                                                           |
| https://www.salesforce.com       | GSAP                                 | pattern-mismatch      | js        |                                                                        |
| https://www.salesforce.com       | WordPress Multisite                  | missing-signature     | dom       | wp-content/uploads/sites/4                                             |
| https://www.salesforce.com       | Salesforce Audience Studio           | missing-signature     | dom       |                                                                        |
| https://www.salesforce.com       | Qualified                            | missing-signature     | js        | qualified                                                              |
| https://www.salesforce.com       | Framer Motion                        | pattern-mismatch      | js        |                                                                        |
| https://www.salesforce.com       | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.sap.com              | Java                                 | implied-by-wappalyzer | —         |                                                                        |
| https://www.sap.com              | Schema App                           | missing-signature     | js        |                                                                        |
| https://www.sap.com              | Handlebars                           | missing-signature     | js        |                                                                        |
| https://www.sap.com              | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://www.sap.com              | Loadable-Components                  | missing-signature     | js        |                                                                        |
| https://www.sap.com              | Adobe Analytics                      | pattern-mismatch      | js        | s_c                                                                    |
| https://www.sap.com              | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.sap.com              | ServiceNow                           | pattern-mismatch      | js        |                                                                        |
| https://www.cisco.com            | Java                                 | implied-by-wappalyzer | —         |                                                                        |
| https://www.cisco.com            | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.intel.com            | Java                                 | implied-by-wappalyzer | —         |                                                                        |
| https://www.intel.com            | Adobe Dynamic Media Classic          | missing-signature     | dom       |                                                                        |
| https://www.intel.com            | Akamai Bot Manager                   | pattern-mismatch      | cookies   |                                                                        |
| https://www.intel.com            | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.dell.com             | Cart Functionality                   | missing-signature     | dom       |                                                                        |
| https://www.dell.com             | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://www.dell.com             | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.dell.com             | ServiceNow                           | pattern-mismatch      | js        |                                                                        |
| https://www.huawei.com           | Microsoft ASP.NET                    | implied-by-wappalyzer | —         |                                                                        |
| https://www.huawei.com           | GSAP                                 | pattern-mismatch      | js        |                                                                        |
| https://www.huawei.com           | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.alibabagroup.com     | Animate.css                          | missing-signature     | dom       |                                                                        |
| https://www.alibabagroup.com     | React                                | pattern-mismatch      | dom       |                                                                        |
| https://www.alibabagroup.com     | Loadable-Components                  | missing-signature     | js        |                                                                        |
| https://www.alibabagroup.com     | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.tencent.com          | Yoast SEO                            | rule-lacks-channel    | dom       |                                                                        |
| https://www.tencent.com          | GSAP                                 | pattern-mismatch      | js        |                                                                        |
| https://www.tencent.com          | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://www.tencent.com          | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.lenovo.com           | Cart Functionality                   | missing-signature     | dom       |                                                                        |
| https://www.lenovo.com           | Java                                 | implied-by-wappalyzer | —         |                                                                        |
| https://www.lenovo.com           | Element UI                           | pattern-mismatch      | dom       | el-container                                                           |
| https://www.lenovo.com           | Nagich                               | missing-signature     | scriptSrc | .nagich.com/core/4.2.1/accessibility.js                                |
| https://www.lenovo.com           | Adform                               | missing-signature     | scriptSrc | .adform.net/                                                           |
| https://www.lenovo.com           | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://www.lenovo.com           | Adobe Dynamic Media Classic          | missing-signature     | dom       |                                                                        |
| https://www.lenovo.com           | CrownPeak Universal Consent Platform | missing-signature     | js        |                                                                        |
| https://www.lenovo.com           | Akamai mPulse                        | rule-lacks-channel    | js        |                                                                        |
| https://www.lenovo.com           | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.bbc.com              | Shopify                              | pattern-mismatch      | scripts   | cdn.shopify.com                                                        |
| https://www.bbc.com              | CUE                                  | missing-signature     | scripts   | .cue.cloud                                                             |
| https://www.bbc.com              | Amazon Web Services                  | pattern-mismatch      | scripts   | .amazonaws.com                                                         |
| https://www.bbc.com              | Taboola                              | rule-lacks-channel    | js        |                                                                        |
| https://www.bbc.com              | Kaltura                              | pattern-mismatch      | scripts   | KalturaPlayer                                                          |
| https://www.bbc.com              | AdRoll                               | pattern-mismatch      | scripts   | s.adroll.com/                                                          |
| https://www.bbc.com              | Integral Ad Science                  | missing-signature     | dom       |                                                                        |
| https://www.bbc.com              | Font Awesome                         | pattern-mismatch      | dom       | fa-DACi                                                                |
| https://www.bbc.com              | Google Tag Manager                   | pattern-mismatch      | js        |                                                                        |
| https://www.bbc.com              | Permutive                            | missing-signature     | js        |                                                                        |
| https://www.bbc.com              | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.cnn.com              | ID5                                  | missing-signature     | xhr       | id5-sync.com                                                           |
| https://www.cnn.com              | AppNexus                             | missing-signature     | dom       |                                                                        |
| https://www.cnn.com              | Wunderkind                           | missing-signature     | js        |                                                                        |
| https://www.cnn.com              | PubSubJS                             | missing-signature     | js        |                                                                        |
| https://www.cnn.com              | Nativo                               | missing-signature     | js        |                                                                        |
| https://www.cnn.com              | Google Tag Manager                   | pattern-mismatch      | js        |                                                                        |
| https://www.cnn.com              | Chartbeat                            | missing-signature     | js        |                                                                        |
| https://www.cnn.com              | Rubicon Project                      | missing-signature     | scriptSrc | https://micro.rubiconproject.com                                       |
| https://www.cnn.com              | Quantcast Measure                    | missing-signature     | scriptSrc | .quantserve.com/quant.js                                               |
| https://www.cnn.com              | Piano                                | missing-signature     | scriptSrc | .piano.io                                                              |
| https://www.cnn.com              | Integral Ad Science                  | missing-signature     | scriptSrc | .adsafeprotected.com/                                                  |
| https://www.cnn.com              | DoubleClick Floodlight               | pattern-mismatch      | scriptSrc | .doubleclick.net                                                       |
| https://www.cnn.com              | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.cnn.com              | Permutive                            | missing-signature     | js        |                                                                        |
| https://www.nytimes.com          | Google Pay                           | pattern-mismatch      | scriptSrc | pay.google.com/gp/p/js/pay.js                                          |
| https://www.nytimes.com          | React                                | pattern-mismatch      | scripts   | https://react.dev/errors/`+e;if(1<arguments.length){t+=`?args[]=`+enco |
| https://www.nytimes.com          | Iterate                              | missing-signature     | scriptSrc | .iteratehq.com/                                                        |
| https://www.nytimes.com          | TripleLift                           | missing-signature     | xhr       | .3lift.com                                                             |
| https://www.nytimes.com          | Rubicon Project                      | missing-signature     | xhr       | .rubiconproject.com                                                    |
| https://www.nytimes.com          | PubMatic                             | missing-signature     | xhr       | .pubmatic.com                                                          |
| https://www.nytimes.com          | Index Exchange                       | missing-signature     | xhr       | .casalemedia.com                                                       |
| https://www.nytimes.com          | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://www.nytimes.com          | Statsig                              | pattern-mismatch      | js        |                                                                        |
| https://www.nytimes.com          | Chartbeat                            | missing-signature     | js        |                                                                        |
| https://www.nytimes.com          | Media.net                            | missing-signature     | scriptSrc | .media.net/                                                            |
| https://www.nytimes.com          | DoubleClick Floodlight               | pattern-mismatch      | scriptSrc | .doubleclick.net                                                       |
| https://www.nytimes.com          | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.theguardian.com      | Cart Functionality                   | missing-signature     | dom       |                                                                        |
| https://www.theguardian.com      | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://www.theguardian.com      | Adjust                               | missing-signature     | dom       |                                                                        |
| https://www.theguardian.com      | Polyfill                             | missing-signature     | scriptSrc | polyfill.io/v3                                                         |
| https://www.wired.com            | Google Sign-in                       | rule-lacks-channel    | meta      |                                                                        |
| https://www.wired.com            | Firework                             | missing-signature     | js        |                                                                        |
| https://www.wired.com            | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://www.wired.com            | Preact                               | rule-lacks-channel    | dom       |                                                                        |
| https://www.wired.com            | web-vitals                           | missing-signature     | js        |                                                                        |
| https://www.wired.com            | Boomerang                            | pattern-mismatch      | js        |                                                                        |
| https://www.wired.com            | Wunderkind                           | missing-signature     | scriptSrc | .bounceexchange.com                                                    |
| https://www.wired.com            | theTradeDesk                         | missing-signature     | scriptSrc | .adsrvr.org/                                                           |
| https://www.wired.com            | Treasure Data                        | missing-signature     | scriptSrc | cdn.treasuredata.com/                                                  |
| https://www.wired.com            | Skimlinks                            | missing-signature     | scriptSrc | .skimresources.com                                                     |
| https://www.wired.com            | Rokt                                 | missing-signature     | scriptSrc | .rokt.com/                                                             |
| https://www.wired.com            | Integral Ad Science                  | missing-signature     | scriptSrc | .adsafeprotected.com/                                                  |
| https://www.wired.com            | Gladly                               | missing-signature     | scriptSrc | cdn.gladly.com                                                         |
| https://www.wired.com            | DoubleClick Floodlight               | pattern-mismatch      | scriptSrc | .doubleclick.net                                                       |
| https://www.wired.com            | Sailthru                             | missing-signature     | scriptSrc | ak.sail-horizon.com                                                    |
| https://www.wired.com            | SWC                                  | implied-by-wappalyzer | —         |                                                                        |
| https://www.wired.com            | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.wired.com            | Permutive                            | missing-signature     | js        |                                                                        |
| https://techcrunch.com           | WordPress VIP                        | missing-signature     | headers   | WordPress VIP                                                          |
| https://techcrunch.com           | ip-api                               | missing-signature     | xhr       | ip-api.com                                                             |
| https://techcrunch.com           | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://techcrunch.com           | Preact                               | rule-lacks-channel    | dom       |                                                                        |
| https://techcrunch.com           | Twitter Emoji (Twemoji)              | missing-signature     | js        |                                                                        |
| https://techcrunch.com           | Bidmatic                             | missing-signature     | js        | 1.3.4                                                                  |
| https://techcrunch.com           | web-vitals                           | missing-signature     | scriptSrc | web-vitals@4/dist/web-vitals.iife.js                                   |
| https://techcrunch.com           | HubSpot                              | pattern-mismatch      | scriptSrc | .hs-scripts.com/                                                       |
| https://techcrunch.com           | DoubleClick for Publishers (DFP)     | missing-signature     | scriptSrc | googletagservices.com/tag/js/gpt.js                                    |
| https://techcrunch.com           | DoubleClick Floodlight               | pattern-mismatch      | scriptSrc | .doubleclick.net                                                       |
| https://techcrunch.com           | Sailthru                             | missing-signature     | scriptSrc | ak.sail-horizon.com                                                    |
| https://techcrunch.com           | LiveIntent                           | missing-signature     | xhr       | .liadm.com                                                             |
| https://techcrunch.com           | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://techcrunch.com           | Admiral                              | missing-signature     | js        |                                                                        |
| https://www.theverge.com         | Vox Media                            | missing-signature     | scriptSrc | .voxmedia.com/                                                         |
| https://www.theverge.com         | WordPress                            | pattern-mismatch      | meta      | /wp-content/uploads/                                                   |
| https://www.theverge.com         | Turbopack                            | missing-signature     | js        |                                                                        |
| https://www.theverge.com         | MySQL                                | implied-by-wappalyzer | —         |                                                                        |
| https://www.theverge.com         | PHP                                  | implied-by-wappalyzer | —         |                                                                        |
| https://www.theverge.com         | Headless UI                          | rule-lacks-channel    | dom       |                                                                        |
| https://www.theverge.com         | Amazon ALB                           | missing-signature     | cookies   |                                                                        |
| https://www.theverge.com         | Cloudflare                           | implied-by-wappalyzer | —         |                                                                        |
| https://www.theverge.com         | 33Across                             | missing-signature     | scriptSrc | .33across.com/                                                         |
| https://www.theverge.com         | Concert                              | missing-signature     | js        |                                                                        |
| https://www.theverge.com         | WordPress Multisite                  | missing-signature     | dom       | wp-content/uploads/sites/2                                             |
| https://www.theverge.com         | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://www.theverge.com         | MobX                                 | rule-lacks-channel    | js        |                                                                        |
| https://www.theverge.com         | DoubleClick for Publishers (DFP)     | missing-signature     | scriptSrc | googletagservices.com/tag/js/gpt.js                                    |
| https://www.theverge.com         | DoubleClick Floodlight               | pattern-mismatch      | scriptSrc | .doubleclick.net                                                       |
| https://www.theverge.com         | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.sina.com.cn          | Cart Functionality                   | missing-signature     | dom       |                                                                        |
| https://www.163.com              | AMP                                  | rule-lacks-channel    | js        |                                                                        |
| https://www.163.com              | reCAPTCHA                            | rule-lacks-channel    | dom       |                                                                        |
| https://www.163.com              | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://www.163.com              | web-vitals                           | missing-signature     | scripts   | 8999999999999*Math.random())+1e12)}},o=function(e,n){try{if(Performanc |
| https://www.163.com              | SWFObject                            | missing-signature     | js        |                                                                        |
| https://www.qq.com               | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.qq.com               | LottieFiles                          | missing-signature     | dom       |                                                                        |
| https://www.sohu.com             | Underscore.js                        | rule-lacks-channel    | js        | 1.8.3                                                                  |
| https://www.sohu.com             | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://www.sohu.com             | Taboola                              | rule-lacks-channel    | js        |                                                                        |
| https://www.sohu.com             | ClientJS                             | missing-signature     | scriptSrc | /ClientJs/                                                             |
| https://www.sohu.com             | SWFObject                            | missing-signature     | scriptSrc | swfobject.js                                                           |
| https://www.thepaper.cn          | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://wordpress.org            | Gutenberg                            | missing-signature     | scriptSrc | /wp-content/plugins/gutenberg/                                         |
| https://wordpress.org            | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://wordpress.org            | Preact                               | rule-lacks-channel    | dom       |                                                                        |
| https://wordpress.org            | Twitter Emoji (Twemoji)              | missing-signature     | js        |                                                                        |
| https://wordpress.org            | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://ghost.org                | Plausible                            | rule-lacks-channel    | js        |                                                                        |
| https://ghost.org                | FirstPromoter                        | missing-signature     | scriptSrc | cdn.firstpromoter.com/                                                 |
| https://ghost.org                | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.joomla.org           | Awesomplete                          | missing-signature     | js        |                                                                        |
| https://www.joomla.org           | Bootstrap                            | pattern-mismatch      | scriptSrc | bootstrap/js/collapse.min.js                                           |
| https://www.joomla.org           | LiteSpeed                            | pattern-mismatch      | headers   | LiteSpeed                                                              |
| https://www.joomla.org           | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://www.joomla.org           | Pingdom RUM                          | missing-signature     | scriptSrc | rum-static.pingdom.net                                                 |
| https://www.joomla.org           | hCaptcha                             | rule-lacks-channel    | headers   | //hcaptcha.com                                                         |
| https://www.joomla.org           | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://medium.com               | Node.js                              | implied-by-wappalyzer | —         |                                                                        |
| https://medium.com               | AngularJS                            | pattern-mismatch      | js        |                                                                        |
| https://substack.com             | Amazon Web Services                  | pattern-mismatch      | scripts   | .amazonaws.com                                                         |
| https://substack.com             | React Router                         | rule-lacks-channel    | js        | 7.18.5                                                                 |
| https://substack.com             | RxJS                                 | pattern-mismatch      | scriptSrc | rx.afad8f9f23.js                                                       |
| https://substack.com             | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://substack.com             | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://dev.to                   | Honeybadger                          | missing-signature     | js        |                                                                        |
| https://dev.to                   | InstantClick                         | missing-signature     | js        |                                                                        |
| https://dev.to                   | Ahoy                                 | missing-signature     | js        |                                                                        |
| https://dev.to                   | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.typecho.org          | Bootstrap                            | pattern-mismatch      | scriptSrc | bootstrap/collapse.js                                                  |
| https://www.halo.run             | Halo                                 | missing-signature     | headers   |                                                                        |
| https://www.halo.run             | Java                                 | implied-by-wappalyzer | —         |                                                                        |
| https://www.halo.run             | UnoCSS                               | rule-lacks-channel    | css       | --un-rotate                                                            |
| https://www.halo.run             | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://www.halo.run             | MingCute                             | missing-signature     | dom       | i-mingcute-rocket-line                                                 |
| https://www.halo.run             | Rybbit                               | missing-signature     | js        |                                                                        |
| https://www.halo.run             | Google Tag Manager                   | pattern-mismatch      | scriptSrc | .googletagmanager.com/                                                 |
| https://www.halo.run             | EdgeOne                              | missing-signature     | headers   | TencentEdgeOne                                                         |
| https://www.halo.run             | RSS                                  | pattern-mismatch      | dom       | application/atom+xml                                                   |
| https://www.halo.run             | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.phpbb.com            | AngularJS                            | pattern-mismatch      | js        |                                                                        |
| https://www.whitehouse.gov       | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://www.whitehouse.gov       | Preact                               | rule-lacks-channel    | dom       |                                                                        |
| https://www.whitehouse.gov       | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.usa.gov              | USWDS                                | missing-signature     | js        |                                                                        |
| https://www.usa.gov              | web-vitals                           | missing-signature     | js        |                                                                        |
| https://www.usa.gov              | Siteimprove                          | missing-signature     | scriptSrc | //siteimproveanalytics.com/js/siteanalyze                              |
| https://www.usa.gov              | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.gov.uk               | GOV.UK Toolkit                       | missing-signature     | js        |                                                                        |
| https://www.gov.uk               | GOV.UK Template                      | missing-signature     | js        |                                                                        |
| https://www.gov.uk               | GOV.UK Frontend                      | missing-signature     | js        |                                                                        |
| https://www.gov.uk               | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://european-union.europa.eu | Animate.css                          | missing-signature     | dom       |                                                                        |
| https://european-union.europa.eu | Matomo Analytics                     | missing-signature     | js        |                                                                        |
| https://european-union.europa.eu | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.un.org               | Amazon ALB                           | missing-signature     | cookies   |                                                                        |
| https://www.un.org               | Drupal Multisite                     | missing-signature     | dom       | /sites/un2.un.org/files/                                               |
| https://www.un.org               | jQuery CDN                           | missing-signature     | scriptSrc | code.jquery.com/                                                       |
| https://www.un.org               | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.beijing.gov.cn       | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.figma.com            | Sanity                               | rule-lacks-channel    | dom       |                                                                        |
| https://www.figma.com            | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://www.figma.com            | Statsig                              | pattern-mismatch      | js        |                                                                        |
| https://www.figma.com            | Framer Motion                        | pattern-mismatch      | js        |                                                                        |
| https://www.figma.com            | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.airtable.com         | Turbopack                            | missing-signature     | js        |                                                                        |
| https://www.airtable.com         | Python                               | implied-by-wappalyzer | —         |                                                                        |
| https://www.airtable.com         | Qualified                            | missing-signature     | scriptSrc | .qualified.com/                                                        |
| https://www.airtable.com         | PyScript                             | missing-signature     | cookies   |                                                                        |
| https://stripe.com               | Cart Functionality                   | missing-signature     | dom       |                                                                        |
| https://stripe.com               | Three.js                             | pattern-mismatch      | js        | 178                                                                    |
| https://stripe.com               | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://stripe.com               | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.intercom.com         | Sanity                               | rule-lacks-channel    | dom       |                                                                        |
| https://www.intercom.com         | Turbopack                            | missing-signature     | js        |                                                                        |
| https://www.intercom.com         | Base UI                              | missing-signature     | scripts   | base-ui.com                                                            |
| https://www.intercom.com         | Priority Hints                       | missing-signature     | dom       |                                                                        |
| https://www.intercom.com         | Framer Motion                        | pattern-mismatch      | js        |                                                                        |
| https://www.intercom.com         | Open Graph                           | missing-signature     | dom       |                                                                        |
| https://www.hubspot.com          | Amazon Webstore                      | missing-signature     | js        |                                                                        |
| https://www.hubspot.com          | HubSpot CMS Hub                      | missing-signature     | headers   |                                                                        |
| https://www.hubspot.com          | Innovid Advertising Measurement      | missing-signature     | js        |                                                                        |
| …                                | 其余 259 条见 JSON                   |                       |           |                                                                        |
