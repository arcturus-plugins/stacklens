# StackLens 真实站点验收报告

生成时间：2026-12-06T13:37:51.693Z

## 运行概况

| 指标                       | 数值  |
| -------------------------- | ----- |
| 测试站点                   | 121   |
| 有效结果                   | 117   |
| 无效/失败                  | 4     |
| 页面加载超时（仍取得结果） | 12    |
| StackLens 检出总数         | 1513  |
| Wappalyzer 检出总数        | 1554  |
| StackLens 每站平均         | 12.93 |
| Wappalyzer 每站平均        | 13.28 |
| 双方共有技术（去重）       | 139   |
| StackLens 独有（去重）     | 126   |
| Wappalyzer 独有（去重）    | 265   |
| StackLens 带版本检出       | 188   |
| Wappalyzer 带版本检出      | 287   |

## 检测耗时（StackLens 自身 elapsed）

| 指标                                 | 毫秒 |
| ------------------------------------ | ---- |
| 样本数                               | 117  |
| 最小                                 | 239  |
| 中位数                               | 1168 |
| P90                                  | 2653 |
| P99                                  | 3170 |
| 最大                                 | 3231 |
| 页面加载 20 秒内未完成（仍取到结果） | 12   |

## Wappalyzer 有、StackLens 无（按出现站点数排序）

这些是漏报候选。逐项原因需要结合页面证据判断，不能一律加正则。

| 技术                           | 站点数 | 示例站点                                                                          |
| ------------------------------ | ------ | --------------------------------------------------------------------------------- |
| Open Graph                     | 82     | https://www.amazon.com, https://www.walmart.com, https://www.target.com           |
| Priority Hints                 | 48     | https://www.walmart.com, https://www.jd.com, https://www.samsung.com              |
| DoubleClick Floodlight         | 18     | https://www.target.com, https://www.ibm.com, https://www.bbc.com                  |
| Cart Functionality             | 14     | https://www.amazon.com, https://www.walmart.com, https://www.target.com           |
| Java                           | 10     | https://www.samsung.com, https://www.ibm.com, https://www.sap.com                 |
| Turbopack                      | 10     | https://www.bbc.com, https://www.theverge.com, https://www.notion.so              |
| Preact                         | 9      | https://www.apple.com, https://www.shopify.com, https://www.theguardian.com       |
| Framer Motion                  | 8      | https://www.salesforce.com, https://www.figma.com, https://www.intercom.com       |
| React                          | 7      | https://www.salesforce.com, https://www.alibabagroup.com, https://www.nytimes.com |
| Statsig                        | 7      | https://www.nytimes.com, https://www.notion.so, https://www.figma.com             |
| Python                         | 7      | https://www.notion.so, https://www.airtable.com, https://www.datadoghq.com        |
| Amazon Web Services            | 6      | https://www.nike.com, https://www.dell.com, https://www.bbc.com                   |
| PyScript                       | 6      | https://www.notion.so, https://www.airtable.com, https://www.datadoghq.com        |
| Qualified                      | 5      | https://www.salesforce.com, https://www.airtable.com, https://mixpanel.com        |
| web-vitals                     | 5      | https://www.wired.com, https://techcrunch.com, https://www.163.com                |
| AngularJS                      | 5      | https://medium.com, https://www.phpbb.com, https://stackoverflow.com              |
| Cloudflare                     | 4      | https://www.nike.com, https://www.theverge.com, https://www.datadoghq.com         |
| ServiceNow                     | 4      | https://www.apple.com, https://www.sap.com, https://www.dell.com                  |
| Akamai mPulse                  | 4      | https://www.samsung.com, https://www.dell.com, https://www.lenovo.com             |
| theTradeDesk                   | 4      | https://www.ibm.com, https://www.wired.com, https://www.cloudflare.com            |
| Demandbase                     | 4      | https://www.ibm.com, https://slack.com, https://www.cloudflare.com                |
| Google Tag Manager             | 4      | https://www.bbc.com, https://www.cnn.com, https://www.halo.run                    |
| OpenAI Ads Measurement Pixel   | 4      | https://www.notion.so, https://mixpanel.com, https://segment.com                  |
| Goober                         | 4      | https://www.hubspot.com, https://www.netlify.com, https://www.spotify.com         |
| Brightcove                     | 3      | https://www.samsung.com, https://www.dell.com, https://www.intercom.com           |
| ID5                            | 3      | https://www.ibm.com, https://www.bbc.com, https://www.cnn.com                     |
| Schema App                     | 3      | https://www.sap.com, https://slack.com, https://www.digitalocean.com              |
| Bootstrap                      | 3      | https://www.dell.com, https://www.joomla.org, https://www.typecho.org             |
| Integral Ad Science            | 3      | https://www.bbc.com, https://www.cnn.com, https://www.wired.com                   |
| Font Awesome                   | 3      | https://www.bbc.com, https://www.stanford.edu, https://www.freecodecamp.org       |
| Permutive                      | 3      | https://www.bbc.com, https://www.cnn.com, https://www.wired.com                   |
| RSS                            | 3      | https://www.halo.run, https://www.php.net, https://code.visualstudio.com          |
| Transcend                      | 3      | https://www.notion.so, https://www.datadoghq.com, https://vimeo.com               |
| Azure                          | 3      | https://zoom.us, https://code.visualstudio.com, https://azure.microsoft.com       |
| Contentsquare                  | 3      | https://slack.com, https://www.stanford.edu, https://gitlab.com                   |
| Algolia                        | 3      | https://www.atlassian.com, https://segment.com, https://bitbucket.org             |
| Amazon S3                      | 3      | https://www.atlassian.com, https://www.datadoghq.com, https://bitbucket.org       |
| 6sense                         | 3      | https://mixpanel.com, https://segment.com, https://gitlab.com                     |
| Adobe Dynamic Media Classic    | 2      | https://www.target.com, https://www.lenovo.com                                    |
| Radix UI                       | 2      | https://www.nike.com, https://www.cloudflare.com                                  |
| Google Ads                     | 2      | https://www.nike.com, https://www.samsung.com                                     |
| Yahoo Advertising              | 2      | https://www.nike.com, https://segment.com                                         |
| Google Ads Conversion Tracking | 2      | https://www.nike.com, https://www.samsung.com                                     |
| Underscore.js                  | 2      | https://www.bestbuy.com, https://www.sohu.com                                     |
| WordPress                      | 2      | https://www.salesforce.com, https://www.theverge.com                              |
| MySQL                          | 2      | https://www.salesforce.com, https://www.theverge.com                              |
| PHP                            | 2      | https://www.salesforce.com, https://www.theverge.com                              |
| WordPress Multisite            | 2      | https://www.salesforce.com, https://www.theverge.com                              |
| Handlebars                     | 2      | https://www.sap.com, https://azure.microsoft.com                                  |
| Loadable-Components            | 2      | https://www.sap.com, https://www.alibabagroup.com                                 |
| Amazon Webstore                | 2      | https://www.dell.com, https://www.hubspot.com                                     |
| Animate.css                    | 2      | https://www.alibabagroup.com, https://european-union.europa.eu                    |
| Element UI                     | 2      | https://www.lenovo.com, https://www.bilibili.com                                  |
| Piano                          | 2      | https://www.bbc.com, https://www.cnn.com                                          |
| Taboola                        | 2      | https://www.bbc.com, https://www.sohu.com                                         |
| Chartbeat                      | 2      | https://www.cnn.com, https://www.nytimes.com                                      |
| Wunderkind                     | 2      | https://www.cnn.com, https://www.wired.com                                        |
| Rubicon Project                | 2      | https://www.cnn.com, https://www.nytimes.com                                      |
| Sailthru                       | 2      | https://www.wired.com, https://techcrunch.com                                     |
| Twitter Emoji (Twemoji)        | 2      | https://techcrunch.com, https://wordpress.org                                     |

## StackLens 有、Wappalyzer 无（按出现站点数排序）

这些是误报嫌疑，也可能是 Wappalyzer 规则库更保守。需要逐个核对页面证据。

| 技术                             | 站点数 | 命中通道                    | 示例站点                                                 |
| -------------------------------- | ------ | --------------------------- | -------------------------------------------------------- |
| HTTP/2                           | 106    | protocol×106                | https://www.amazon.com, https://www.ebay.com             |
| webpack                          | 49     | scriptSrc×12 scripts×47     | https://www.amazon.com, https://www.ebay.com             |
| Google Ads                       | 20     | scriptSrc×20                | https://www.ebay.com, https://www.dell.com               |
| Snapchat Pixel                   | 18     | js×3 scriptSrc×16           | https://www.ebay.com, https://www.shopify.com            |
| OpenSearch                       | 15     | dom×15                      | https://www.target.com, https://www.joomla.org           |
| Google Ads Conversion            | 14     | scriptSrc×14                | https://www.ebay.com, https://www.lenovo.com             |
| HTTP/3                           | 12     | headers×12                  | https://www.bbc.com, https://www.theverge.com            |
| LinkedIn Insight Tag             | 11     | js×1 scriptSrc×2 scripts×10 | https://www.salesforce.com, https://www.airtable.com     |
| Cloudflare                       | 11     | headers×22                  | https://substack.com, https://www.notion.so              |
| Lit                              | 10     | js×18                       | https://www.amazon.com, https://www.ibm.com              |
| Universal Analytics              | 10     | js×10 scriptSrc×6           | https://www.ibm.com, https://www.drupal.org              |
| Nginx                            | 9      | headers×5 implies×4         | https://www.aliexpress.com, https://www.alibabagroup.com |
| Amazon Web Services              | 8      | implies×3 scripts×5         | https://www.figma.com, https://www.airtable.com          |
| cdnjs                            | 7      | scripts×7                   | https://substack.com, https://www.whitehouse.gov         |
| Google Analytics                 | 6      | cookies×1 js×5 scriptSrc×2  | https://www.ebay.com, https://www.intercom.com           |
| Vite                             | 6      | scripts×6                   | https://www.ebay.com, https://www.salesforce.com         |
| Envoy                            | 6      | headers×10                  | https://www.walmart.com, https://www.nytimes.com         |
| Amazon CloudFront                | 6      | headers×12                  | https://www.figma.com, https://www.airtable.com          |
| Core-js                          | 5      | js×5                        | https://www.ebay.com, https://www.samsung.com            |
| Next.js                          | 5      | scripts×5                   | https://www.ebay.com, https://www.shopify.com            |
| styled-components                | 5      | dom×2 scripts×4             | https://techcrunch.com, https://www.hubspot.com          |
| Vercel                           | 5      | headers×8                   | https://www.notion.so, https://www.airtable.com          |
| Meta Pixel                       | 4      | js×4 scriptSrc×4            | https://www.ebay.com, https://www.samsung.com            |
| Reddit Pixel                     | 4      | js×4 scriptSrc×4            | https://www.ebay.com, https://www.dell.com               |
| D3.js                            | 4      | scriptSrc×4                 | https://www.walmart.com, https://www.atlassian.com       |
| DOMPurify                        | 4      | js×4                        | https://www.walmart.com, https://www.ibm.com             |
| React                            | 4      | implies×3 scripts×1         | https://www.jd.com, https://www.shopify.com              |
| Shopify                          | 4      | scriptSrc×1 scripts×4       | https://www.shopify.com, https://techcrunch.com          |
| Parcel                           | 4      | scripts×4                   | https://www.magento.com, https://www.atlassian.com       |
| Baidu Tongji                     | 4      | js×4 scriptSrc×3            | https://www.huawei.com, https://www.thepaper.cn          |
| Kaltura                          | 4      | scripts×4                   | https://www.nytimes.com, https://www.hubspot.com         |
| Netlify Edge                     | 4      | headers×4                   | https://ghost.org, https://www.figma.com                 |
| Atom                             | 4      | dom×4                       | https://www.halo.run, https://gitlab.com                 |
| Emotion                          | 4      | dom×1 scripts×3             | https://www.intercom.com, https://www.cloudflare.com     |
| Google Cloud CDN                 | 4      | headers×4                   | https://mixpanel.com, https://vimeo.com                  |
| Apollo Client                    | 4      | js×4                        | https://www.coursera.org, https://www.khanacademy.org    |
| Snap Pixel                       | 3      | js×3 scriptSrc×3            | https://www.ebay.com, https://www.wired.com              |
| Adobe Experience Platform        | 3      | xhr×3                       | https://www.target.com, https://aws.amazon.com           |
| Adobe Experience Platform Launch | 3      | scriptSrc×1 scripts×3       | https://www.cisco.com, https://www.dropbox.com           |
| Fastly                           | 3      | headers×3                   | https://www.bbc.com, https://www.nytimes.com             |

## 版本识别差异

共 134 条。

| 站点                         | 技术              | StackLens       | Wappalyzer | 类型              |
| ---------------------------- | ----------------- | --------------- | ---------- | ----------------- |
| https://www.amazon.com       | Core-js           | —               | 3.17.3     | StackLens 无版本  |
| https://www.ebay.com         | jQuery            | 3.7.1           | —          | Wappalyzer 无版本 |
| https://www.etsy.com         | Varnish           | —               | 1.1        | StackLens 无版本  |
| https://www.jd.com           | Core-js           | —               | 3.36.1     | StackLens 无版本  |
| https://www.nike.com         | Core-js           | —               | 3.47.0     | StackLens 无版本  |
| https://www.nike.com         | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://www.nike.com         | Microsoft Clarity | —               | 0.8.77     | StackLens 无版本  |
| https://www.bestbuy.com      | Core-js           | —               | 2.6.5      | StackLens 无版本  |
| https://www.shopify.com      | Core-js           | —               | 3.32.2     | StackLens 无版本  |
| https://www.shopify.com      | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://www.ibm.com          | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://www.ibm.com          | Microsoft Clarity | —               | 0.8.77     | StackLens 无版本  |
| https://www.salesforce.com   | GSAP              | 3.15.0          | —          | Wappalyzer 无版本 |
| https://www.dell.com         | Adobe Target      | —               | 2.11.9     | StackLens 无版本  |
| https://www.dell.com         | Core-js           | —               | 3.18.1     | StackLens 无版本  |
| https://www.dell.com         | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://www.dell.com         | Segment           | —               | 4.13.1     | StackLens 无版本  |
| https://www.huawei.com       | Bootstrap         | 3.3.7           | 3.4.1      | 版本不同          |
| https://www.huawei.com       | Core-js           | —               | 3.49.0     | StackLens 无版本  |
| https://www.huawei.com       | Fancybox          | —               | 3.5.7      | StackLens 无版本  |
| https://www.huawei.com       | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://www.huawei.com       | GSAP              | 3.13.0          | —          | Wappalyzer 无版本 |
| https://www.alibabagroup.com | Core-js           | —               | 3.50.0     | StackLens 无版本  |
| https://www.tencent.com      | GSAP              | 3.11.5          | —          | Wappalyzer 无版本 |
| https://www.lenovo.com       | Adobe Target      | —               | 1.5.0      | StackLens 无版本  |
| https://www.lenovo.com       | Bootstrap         | 5.3.2           | —          | Wappalyzer 无版本 |
| https://www.lenovo.com       | Core-js           | —               | 3.35.0     | StackLens 无版本  |
| https://www.lenovo.com       | Marketo           | 165             | —          | Wappalyzer 无版本 |
| https://www.lenovo.com       | Vue.js            | 3.4.5           | —          | Wappalyzer 无版本 |
| https://www.bbc.com          | Core-js           | —               | 3.10.2     | StackLens 无版本  |
| https://www.cnn.com          | Prebid            | —               | 11.48.0    | StackLens 无版本  |
| https://www.cnn.com          | Stripe            | —               | dahlia     | StackLens 无版本  |
| https://www.cnn.com          | Varnish           | —               | 1.1        | StackLens 无版本  |
| https://www.nytimes.com      | Core-js           | —               | 3.49.0     | StackLens 无版本  |
| https://www.nytimes.com      | Prebid            | —               | 11.22.0    | StackLens 无版本  |
| https://www.theguardian.com  | Core-js           | —               | 3.10.2     | StackLens 无版本  |
| https://www.wired.com        | Core-js           | —               | 3.35.1     | StackLens 无版本  |
| https://www.wired.com        | Prebid            | —               | 11.55.0    | StackLens 无版本  |
| https://techcrunch.com       | Core-js           | —               | 3.38.0     | StackLens 无版本  |
| https://techcrunch.com       | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://techcrunch.com       | Microsoft Clarity | —               | 0.8.77     | StackLens 无版本  |
| https://www.theverge.com     | Core-js           | —               | 2.5.7      | StackLens 无版本  |
| https://www.163.com          | Core-js           | —               | 3.40.0     | StackLens 无版本  |
| https://www.sohu.com         | Vue.js            | 2.7.16          | —          | Wappalyzer 无版本 |
| https://www.thepaper.cn      | Core-js           | —               | 3.51.0     | StackLens 无版本  |
| https://wordpress.org        | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://www.drupal.org       | Varnish           | —               | 1.1        | StackLens 无版本  |
| https://www.joomla.org       | Font Awesome      | 6.7.2           | —          | Wappalyzer 无版本 |
| https://www.joomla.org       | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://substack.com         | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://dev.to               | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://dev.to               | Varnish           | —               | 1.1        | StackLens 无版本  |
| https://www.typecho.org      | Google Analytics  | —               | UA         | StackLens 无版本  |
| https://www.halo.run         | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://www.gov.cn           | Core-js           | —               | 3.32.0     | StackLens 无版本  |
| https://www.gov.cn           | Swiper            | 2.7.6           | —          | Wappalyzer 无版本 |
| https://www.whitehouse.gov   | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://www.usa.gov          | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://www.gov.uk           | Core-js           | —               | 3.36.0     | StackLens 无版本  |
| https://www.gov.uk           | Varnish           | —               | 1.1        | StackLens 无版本  |
| https://www.un.org           | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://www.beijing.gov.cn   | Core-js           | —               | 3.32.0     | StackLens 无版本  |
| https://www.beijing.gov.cn   | Swiper            | 3.4.2           | —          | Wappalyzer 无版本 |
| https://www.ndrc.gov.cn      | Swiper            | 4.4.6           | —          | Wappalyzer 无版本 |
| https://www.notion.so        | Core-js           | —               | 3.45.1     | StackLens 无版本  |
| https://www.notion.so        | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://www.airtable.com     | Next.js           | 16.4.1          | —          | Wappalyzer 无版本 |
| https://stripe.com           | Core-js           | —               | 3.6.5      | StackLens 无版本  |
| https://www.intercom.com     | Core-js           | —               | 3.47.0     | StackLens 无版本  |
| https://www.hubspot.com      | Core-js           | —               | 3.25.0     | StackLens 无版本  |
| https://mailchimp.com        | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://zoom.us              | GSAP              | 3.13.0          | —          | Wappalyzer 无版本 |
| https://slack.com            | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://www.dropbox.com      | Core-js           | —               | 3.45.1     | StackLens 无版本  |
| https://www.atlassian.com    | Core-js           | —               | 2.6.12     | StackLens 无版本  |
| https://vercel.com           | Next.js           | 16.6.0-canary.1 | —          | Wappalyzer 无版本 |
| https://www.netlify.com      | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://www.netlify.com      | Segment           | —               | 4.15.2     | StackLens 无版本  |
| https://www.cloudflare.com   | GSAP              | 3.14.2          | —          | Wappalyzer 无版本 |
| https://www.cloudflare.com   | Marketo           | 165             | —          | Wappalyzer 无版本 |
| https://www.datadoghq.com    | Core-js           | —               | 3.32.2     | StackLens 无版本  |
| https://www.datadoghq.com    | crypto-js         | —               | 4.1.1      | StackLens 无版本  |
| https://www.datadoghq.com    | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://www.datadoghq.com    | Microsoft Clarity | —               | 0.8.77     | StackLens 无版本  |
| https://mixpanel.com         | Core-js           | —               | 3.32.2     | StackLens 无版本  |
| https://mixpanel.com         | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://mixpanel.com         | Microsoft Clarity | —               | 0.8.77     | StackLens 无版本  |
| https://segment.com          | Adobe Target      | —               | 2.11.7     | StackLens 无版本  |
| https://segment.com          | Core-js           | —               | 3.32.2     | StackLens 无版本  |
| https://segment.com          | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://segment.com          | Segment           | —               | 5.2.0      | StackLens 无版本  |
| https://www.coursera.org     | Core-js           | —               | 3.22.8     | StackLens 无版本  |
| https://www.coursera.org     | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://www.edx.org          | Segment           | —               | 5.2.0      | StackLens 无版本  |
| https://www.udemy.com        | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://www.udemy.com        | Next.js           | 16.1.5          | —          | Wappalyzer 无版本 |
| https://www.tsinghua.edu.cn  | GSAP              | —               | .          | StackLens 无版本  |
| https://www.mit.edu          | Core-js           | —               | 2.5.3      | StackLens 无版本  |
| https://www.mit.edu          | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://www.mit.edu          | Vue.js            | 2.5.13          | —          | Wappalyzer 无版本 |
| https://www.stanford.edu     | Core-js           | —               | 3.32.2     | StackLens 无版本  |
| https://www.stanford.edu     | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://www.codecademy.com   | Core-js           | —               | 3.32.2     | StackLens 无版本  |
| https://www.freecodecamp.org | Core-js           | —               | 3.51.0     | StackLens 无版本  |
| https://www.freecodecamp.org | Gatsby            | —               | 5.16.1     | StackLens 无版本  |
| https://www.freecodecamp.org | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://www.freecodecamp.org | Stripe            | —               | 3          | StackLens 无版本  |
| https://www.zhihu.com        | Core-js           | —               | 3.49.0     | StackLens 无版本  |
| https://www.reddit.com       | Varnish           | —               | 1.1        | StackLens 无版本  |
| https://discourse.org        | Core-js           | —               | 3.0.1      | StackLens 无版本  |
| https://www.youtube.com      | Polymer           | —               | 3.5.0      | StackLens 无版本  |
| https://www.bilibili.com     | Core-js           | —               | 3.33.3     | StackLens 无版本  |
| https://www.bilibili.com     | Vue.js            | 3.4.29          | —          | Wappalyzer 无版本 |
| https://www.twitch.tv        | Core-js           | —               | 3.42.0     | StackLens 无版本  |
| https://www.spotify.com      | Core-js           | —               | 3.50.0     | StackLens 无版本  |
| https://www.spotify.com      | Google Analytics  | —               | GA4        | StackLens 无版本  |
| https://www.spotify.com      | Varnish           | —               | 1.1        | StackLens 无版本  |
| https://www.iqiyi.com        | Core-js           | —               | 3.48.0     | StackLens 无版本  |
| https://www.youku.com        | Core-js           | —               | 2.6.12     | StackLens 无版本  |
| https://github.com           | GSAP              | 3.13.0          | —          | Wappalyzer 无版本 |
| …                            | 其余 14 条见 JSON |                 |            |                   |

## 逐站明细

| 站点                             | 类别       | 加载     | SL  | WA  | StackLens 独有                                                                      | Wappalyzer 独有                                                                        |
| -------------------------------- | ---------- | -------- | --- | --- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| https://www.amazon.com           | ecommerce  | timeout  | 13  | 11  | HTTP/2, Lit, OpenLayers, SuperMap                                                   | Cart Functionality, Amazon Advertising, jQuery, Open Graph                             |
| https://www.ebay.com             | ecommerce  | complete | 21  | 5   | Core-js, Criteo, Google Ads, Google Ads Conversion                                  | —                                                                                      |
| https://www.walmart.com          | ecommerce  | complete | 12  | 9   | D3.js, DOMPurify, Envoy, HTTP/2                                                     | Cart Functionality, Priority Hints, Open Graph                                         |
| https://www.target.com           | ecommerce  | complete | 18  | 21  | Adobe Experience Platform, AntV G2, HTTP/2, OpenSearch                              | Cart Functionality, DoubleVerify, Adobe Dynamic Media Classic, Pushly                  |
| https://www.etsy.com             | ecommerce  | complete | 5   | 4   | HTTP/2                                                                              | —                                                                                      |
| https://www.aliexpress.com       | ecommerce  | complete | 5   | 4   | HTTP/2, Nginx                                                                       | Alibaba Cloud Verification Code                                                        |
| https://www.jd.com               | ecommerce  | complete | 7   | 8   | React                                                                               | Cart Functionality, Priority Hints                                                     |
| https://www.nike.com             | ecommerce  | complete | 25  | 31  | HTTP/2, Mailchimp, webpack                                                          | Cart Functionality, Radix UI, Amazon Web Services, Cloudflare                          |
| https://www.apple.com            | ecommerce  | complete | 2   | 6   | HTTP/2                                                                              | Cart Functionality, Apple MapKit JS, Preact, Open Graph                                |
| https://www.bestbuy.com          | ecommerce  | complete | 12  | 10  | HTTP/2, SystemJS, webpack                                                           | Underscore.js                                                                          |
| https://www.samsung.com          | ecommerce  | complete | 19  | 22  | Adobe Analytics, Bing UET, Core-js, HTTP/2                                          | Cart Functionality, Java, Brightcove, Google Ads                                       |
| https://www.shopify.com          | ecommerce  | timeout  | 16  | 13  | HTTP/2, Next.js, Shopify, Snapchat Pixel                                            | Cart Functionality, Priority Hints, Preact, Open Graph                                 |
| https://www.magento.com          | ecommerce  | complete | 9   | 9   | HTTP/2, Parcel                                                                      | Priority Hints, Open Graph                                                             |
| https://www.ibm.com              | enterprise | timeout  | 29  | 32  | Carbon Design System, DOMPurify, HTTP/2, Lit                                        | Java, IBM Carbon Design System, Fastly, Tealium AudienceStream                         |
| https://www.oracle.com           | enterprise | complete | 3   | 2   | HTTP/2                                                                              | —                                                                                      |
| https://www.salesforce.com       | enterprise | complete | 15  | 22  | HTTP/2, LinkedIn Insight Tag, Salesforce, Vidyard                                   | WordPress, Contentful, MySQL, PHP                                                      |
| https://www.sap.com              | enterprise | complete | 15  | 20  | HTTP/2, Lit                                                                         | Java, Schema App, Handlebars, Priority Hints                                           |
| https://www.cisco.com            | enterprise | complete | 17  | 15  | Adobe Experience Platform Launch, HTTP/2, Lit, webpack                              | Java, Open Graph                                                                       |
| https://www.dell.com             | enterprise | complete | 25  | 29  | Google Ads, HTTP/2, Owl Carousel, Reddit Pixel                                      | Cart Functionality, Amazon Webstore, Brightcove, Bootstrap                             |
| https://www.huawei.com           | enterprise | complete | 19  | 19  | Baidu Tongji, webpack                                                               | Microsoft ASP.NET, Open Graph                                                          |
| https://www.alibabagroup.com     | enterprise | complete | 6   | 7   | Alibaba Cloud CDN, HTTP/2, Nginx                                                    | Animate.css, React, Loadable-Components, Open Graph                                    |
| https://www.tencent.com          | enterprise | complete | 14  | 15  | HTTP/2, webpack                                                                     | Yoast SEO, Priority Hints, Open Graph                                                  |
| https://www.lenovo.com           | enterprise | complete | 28  | 34  | Adobe Analytics, Google Ads, Google Ads Conversion, HTTP/2                          | Cart Functionality, Java, Element UI, Nagich                                           |
| https://www.bbc.com              | news       | timeout  | 15  | 28  | Fastly, HTTP/2, HTTP/3, Varnish                                                     | Fourthwall, Shopify, CUE, Turbopack                                                    |
| https://www.cnn.com              | news       | timeout  | 17  | 28  | HTTP/2, jQuery, webpack                                                             | AppNexus, PubSubJS, Nativo, Google Tag Manager                                         |
| https://www.nytimes.com          | news       | timeout  | 19  | 25  | comScore, Envoy, Fastly, HTTP/2                                                     | Google Pay, React, Iterate, PubMatic                                                   |
| https://www.theguardian.com      | news       | complete | 8   | 11  | HTTP/2, webpack                                                                     | Cart Functionality, Priority Hints, Adjust, Preact                                     |
| https://www.reuters.com          | news       | complete | 4   | 3   | HTTP/2                                                                              | —                                                                                      |
| https://www.wired.com            | news       | timeout  | 34  | 43  | Google Ads, Google Ads Conversion, HTTP/2, jQuery                                   | Google Sign-in, Firework, Priority Hints, Preact                                       |
| https://techcrunch.com           | news       | timeout  | 35  | 38  | Google Ads, Google Ads Conversion, Google AdSense, HTTP/2                           | WordPress VIP, ip-api, Priority Hints, Preact                                          |
| https://www.theverge.com         | news       | complete | 21  | 31  | AdRoll, Fastly, HTTP/2, HTTP/3                                                      | Vox Media, WordPress, Turbopack, MySQL                                                 |
| https://www.sina.com.cn          | news       | complete | 6   | 3   | Alibaba Cloud CDN, HTTP/2, webpack, Nginx                                           | Cart Functionality                                                                     |
| https://www.163.com              | news       | complete | 7   | 10  | HTTP/2, webpack                                                                     | AMP, reCAPTCHA, Priority Hints, web-vitals                                             |
| https://www.qq.com               | news       | complete | 8   | 8   | webpack, WeChat Open Login                                                          | Open Graph, LottieFiles                                                                |
| https://www.sohu.com             | news       | complete | 9   | 13  | Google AdSense                                                                      | Underscore.js, Priority Hints, Taboola, ClientJS                                       |
| https://www.thepaper.cn          | news       | complete | 10  | 5   | Alibaba Cloud Captcha, Baidu Analytics, Baidu Tongji, HTTP/2                        | Open Graph                                                                             |
| https://wordpress.org            | cms        | complete | 8   | 11  | HTTP/2, Nginx                                                                       | Gutenberg, Priority Hints, Preact, Twitter Emoji (Twemoji)                             |
| https://www.drupal.org           | cms        | complete | 10  | 9   | HTTP/2, Universal Analytics                                                         | Open Graph                                                                             |
| https://ghost.org                | cms        | complete | 7   | 7   | HTTP/2, Netlify Edge                                                                | FirstPromoter, Open Graph                                                              |
| https://www.joomla.org           | cms        | complete | 12  | 16  | HTTP/2, OpenSearch, Universal Analytics                                             | Awesomplete, Bootstrap, LiteSpeed, Priority Hints                                      |
| https://medium.com               | blog       | complete | 5   | 6   | HTTP/2                                                                              | Node.js, AngularJS                                                                     |
| https://substack.com             | blog       | complete | 16  | 12  | cdnjs, Cloudflare, Express, HTTP/2                                                  | Amazon Web Services, RxJS, Priority Hints, Open Graph                                  |
| https://dev.to                   | blog       | complete | 9   | 11  | HTTP/2, OpenSearch                                                                  | Honeybadger, InstantClick, Ahoy, Open Graph                                            |
| https://www.typecho.org          | cms        | complete | 10  | 9   | HTTP/2, Universal Analytics                                                         | Bootstrap                                                                              |
| https://www.halo.run             | cms        | complete | 12  | 19  | Atom, HTTP/2, Lit, Vite                                                             | Halo, Java, UnoCSS, Caddy                                                              |
| https://www.phpbb.com            | forum      | complete | 3   | 3   | HTTP/2                                                                              | AngularJS                                                                              |
| https://www.gov.cn               | government | complete | 5   | 4   | webpack                                                                             | —                                                                                      |
| https://www.whitehouse.gov       | government | complete | 14  | 14  | cdnjs, HTTP/2, Nginx                                                                | Priority Hints, Preact, Open Graph                                                     |
| https://www.usa.gov              | government | complete | 11  | 13  | HTTP/2, webpack                                                                     | USWDS, web-vitals, Siteimprove, Open Graph                                             |
| https://www.gov.uk               | government | complete | 9   | 11  | HTTP/2, OpenSearch                                                                  | GOV.UK Toolkit, GOV.UK Template, GOV.UK Frontend, Open Graph                           |
| https://european-union.europa.eu | government | complete | 8   | 8   | HTTP/2, Matomo                                                                      | Animate.css, Open Graph                                                                |
| https://www.un.org               | government | complete | 13  | 15  | Bootstrap, HTTP/2                                                                   | Amazon ALB, Drupal Multisite, jQuery CDN, Open Graph                                   |
| https://www.beijing.gov.cn       | government | complete | 6   | 6   | webpack                                                                             | Open Graph                                                                             |
| https://www.ndrc.gov.cn          | government | complete | 4   | 3   | Baidu Tongji                                                                        | —                                                                                      |
| https://www.notion.so            | saas       | complete | 20  | 22  | Cloudflare, Contentful, Google Ads, Google Ads Conversion                           | Turbopack, Python, Amazon Web Services, Priority Hints                                 |
| https://www.figma.com            | saas       | complete | 12  | 10  | Amazon CloudFront, HTTP/2, HTTP/3, Netlify                                          | Sanity, Priority Hints, Statsig, Framer Motion                                         |
| https://www.airtable.com         | saas       | complete | 17  | 11  | Amazon CloudFront, Amazon Web Services, Google Ads, GSAP                            | Turbopack, Python, Qualified, PyScript                                                 |
| https://stripe.com               | saas       | complete | 8   | 9   | HTTP/2, Nginx, webpack                                                              | Cart Functionality, Three.js, Priority Hints, Open Graph                               |
| https://www.intercom.com         | saas       | complete | 20  | 16  | Amazon CloudFront, DOMPurify, Emotion, Google Analytics                             | Sanity, Turbopack, Brightcove, Base UI                                                 |
| https://www.hubspot.com          | saas       | timeout  | 17  | 23  | HTTP/2, Kaltura, Snapchat Pixel, styled-components                                  | Amazon Webstore, HubSpot CMS Hub, Innovid Advertising Measurement, Impact              |
| https://mailchimp.com            | saas       | complete | 20  | 19  | cdnjs, Google Ads, Google Ads Conversion, HTTP/2                                    | DoubleClick Floodlight, Microsoft Advertising, Priority Hints, BugSnag                 |
| https://zoom.us                  | saas       | complete | 8   | 12  | HTTP/2                                                                              | Cart Functionality, Azure, Priority Hints, Optimizely                                  |
| https://slack.com                | saas       | timeout  | 21  | 24  | Amazon Web Services, Google Ads, Google Ads Conversion, HTTP/2                      | TechTarget, Salesforce, Schema App, Priority Hints                                     |
| https://www.dropbox.com          | saas       | complete | 10  | 9   | Adobe Experience Platform Launch, gRPC-Web, HTTP/2, Kaltura                         | React, PayPal, Priority Hints, Lenis                                                   |
| https://www.atlassian.com        | saas       | complete | 17  | 20  | Confluence, D3.js, Google Analytics, HTTP/2                                         | Uniform Digital Experience, Atlassian Jira, Algolia, Java                              |
| https://vercel.com               | saas       | complete | 10  | 8   | Contentful, HTTP/2, React Aria, Tailwind CSS                                        | Base UI, Sift, Rudderstack, Vercel Analytics                                           |
| https://www.netlify.com          | saas       | complete | 23  | 22  | cdnjs, Google Ads, Google Ads Conversion, HTTP/2                                    | DoubleClick Floodlight, Amplitude, Priority Hints, Goober                              |
| https://www.cloudflare.com       | saas       | complete | 19  | 21  | Emotion, Google Ads, Google Ads Conversion, HTTP/2                                  | Radix UI, theTradeDesk, Demandbase, Cloudflare Zaraz                                   |
| https://www.datadoghq.com        | saas       | complete | 28  | 36  | Google Ads, Google Ads Conversion, HTTP/2, Snapchat Pixel                           | Typesense, Python, Astro, Cloudflare                                                   |
| https://mixpanel.com             | saas       | complete | 24  | 26  | Framer, Google Ads, Google Ads Conversion, Google Cloud CDN                         | Framer Sites, Onsen UI, DoubleClick Floodlight, 6sense                                 |
| https://segment.com              | saas       | complete | 25  | 37  | Google Ads, HTTP/2, Shopify, Snapchat Pixel                                         | Adobe Experience Manager, Algolia, Python, Java                                        |
| https://www.coursera.org         | education  | complete | 27  | 24  | Amazon CloudFront, Apollo Client, D3.js, Envoy                                      | TypeScript, GraphQL, JSS, Impact                                                       |
| https://www.edx.org              | education  | complete | 21  | 14  | Amazon CloudFront, cdnjs, Cloudflare, Contentful                                    | Plyr, Priority Hints, Open Graph                                                       |
| https://www.udemy.com            | education  | complete | 12  | 6   | Amplitude, Cloudflare, Google Ads, HTTP/2                                           | Turbopack                                                                              |
| https://www.khanacademy.org      | education  | timeout  | 9   | 6   | Apollo Client, cdnjs, HTTP/2, LinkedIn Insight Tag                                  | Clever, Open Graph                                                                     |
| https://www.tsinghua.edu.cn      | education  | complete | 6   | 4   | HTTP/2, Spring                                                                      | —                                                                                      |
| https://www.pku.edu.cn           | education  | complete | 3   | 3   | —                                                                                   | —                                                                                      |
| https://www.mit.edu              | education  | complete | 9   | 10  | SystemJS                                                                            | Open Graph, Babel                                                                      |
| https://www.stanford.edu         | education  | complete | 14  | 18  | Emotion, HTTP/2, Netlify, Netlify Edge                                              | Storyblok, Turbopack, Headless UI, Priority Hints                                      |
| https://www.codecademy.com       | education  | complete | 24  | 23  | Apollo Client, Cloudflare, HTTP/2, Reddit Pixel                                     | Zone.js, Sprig, Pepperjam, Framer Motion                                               |
| https://www.freecodecamp.org     | education  | complete | 12  | 16  | HTTP/2                                                                              | Monaco Editor, React, Font Awesome, Open Graph                                         |
| https://www.zhihu.com            | community  | complete | 13  | 10  | Baidu Tongji, FileSaver, HTTP/2, OpenSearch                                         | React Native for Web, Open Graph                                                       |
| https://www.douban.com           | community  | complete | 7   | 4   | HTTP/2, Matomo, Matomo Tag Manager, Module Federation                               | Matomo Analytics, Douban                                                               |
| https://www.reddit.com           | community  | complete | 4   | 4   | HTTP/2, shadcn/ui                                                                   | Reddit, Python                                                                         |
| https://news.ycombinator.com     | community  | complete | 3   | 2   | HTTP/2                                                                              | —                                                                                      |
| https://stackoverflow.com        | community  | complete | 3   | 3   | HTTP/2                                                                              | AngularJS                                                                              |
| https://discourse.org            | community  | complete | 16  | 16  | Google Ads, HTTP/2, LinkedIn Insight Tag, styled-components                         | Ruby, Priority Hints, Ahrefs, Open Graph                                               |
| https://www.v2ex.com             | community  | complete | 4   | 4   | HTTP/2                                                                              | AngularJS                                                                              |
| https://gitee.com                | community  | complete | 7   | 6   | Ant Design, Ant Design Vue, Vue.js                                                  | Turbopack, Open Graph                                                                  |
| https://www.youtube.com          | video      | complete | 7   | 9   | HTTP/2, OpenSearch                                                                  | YouTube, XRegExp, DoubleClick Floodlight, Open Graph                                   |
| https://www.bilibili.com         | video      | complete | 8   | 7   | HTTP/2, Lit, webpack                                                                | Element UI, Vite                                                                       |
| https://www.netflix.com          | video      | complete | 7   | 8   | HTTP/2, webpack                                                                     | Jscrambler, Zipkin, Open Graph                                                         |
| https://www.twitch.tv            | video      | complete | 10  | 7   | Amazon Web Services, HTTP/2, OpenSearch, webpack                                    | Open Graph                                                                             |
| https://www.spotify.com          | video      | complete | 16  | 18  | HTTP/2, OpenSearch, Universal Analytics                                             | Spotify Widgets, Goober, Snap Pixel, Spotify Web API                                   |
| https://www.iqiyi.com            | video      | complete | 7   | 6   | HTTP/2, Tailwind CSS, webpack                                                       | Alibaba Cloud Object Storage Service, FingerprintJS                                    |
| https://www.youku.com            | video      | complete | 13  | 10  | Alimama, Django, HTTP/2, Shopify                                                    | React, Tanx, Open Graph                                                                |
| https://vimeo.com                | video      | complete | 14  | 7   | cdnjs, Cloudflare, DOMPurify, Google Cloud CDN                                      | Transcend, Salesforce Marketing Cloud Account Engagement, Google Tag Manager, Elfsight |
| https://github.com               | developer  | complete | 11  | 9   | GitHub Pages, HTTP/2, Lit, OpenSearch                                               | Three.js, Priority Hints, Open Graph                                                   |
| https://gitlab.com               | developer  | complete | 24  | 17  | Amazon Web Services, Atom, Cloudflare, Core-js                                      | GitLab, Ruby, Ruby on Rails, DoubleClick Floodlight                                    |
| https://bitbucket.org            | developer  | complete | 13  | 15  | Confluence, D3.js, Google Analytics, HTTP/2                                         | Uniform Digital Experience, Algolia, Amazon Web Services, Priority Hints               |
| https://www.npmjs.com            | developer  | complete | 3   | 3   | HTTP/2                                                                              | AngularJS                                                                              |
| https://pypi.org                 | developer  | complete | 11  | 9   | HTTP/2, OpenSearch, Statuspage, Stimulus                                            | EthicalAds, Open Graph                                                                 |
| https://developer.mozilla.org    | developer  | complete | 12  | 11  | Google Cloud CDN, HTTP/2, Lit, OpenSearch                                           | Google Cloud Load Balancing, Google Cloud, Priority Hints, Google Cloud Trace          |
| https://docs.python.org          | developer  | complete | 7   | 7   | highlight.js, HTTP/2, OpenSearch                                                    | Sphinx, Pygments, Open Graph                                                           |
| https://nodejs.org               | developer  | complete | 8   | 8   | Cloudflare, HTTP/2, Vercel                                                          | Turbopack, Priority Hints, Open Graph                                                  |
| https://www.php.net              | developer  | complete | 9   | 5   | Atom, Docusaurus, Font Awesome, HTTP/2                                              | Matomo Analytics, Bunny, RSS, Open Graph                                               |
| https://go.dev                   | developer  | complete | 7   | 7   | HTTP/2, Material Icons, Universal Analytics                                         | Google Cloud Load Balancing, Google Cloud, Google Cloud Trace                          |
| https://www.rust-lang.org        | developer  | complete | 5   | 6   | HTTP/2                                                                              | Highlight.js, Open Graph                                                               |
| https://code.visualstudio.com    | developer  | complete | 7   | 7   | Atom, HTTP/2, jQuery, webpack                                                       | Azure, Azure Monitor, RSS, Open Graph                                                  |
| https://www.jetbrains.com        | developer  | complete | 27  | 16  | Amazon CloudFront, Core-js, Google Ads, Google Ads Conversion                       | Python, Priority Hints, PyScript, Open Graph                                           |
| https://replit.com               | developer  | complete | 14  | 13  | Apollo Client, Cloudflare, Envoy, Express                                           | Turbopack, Statsig, Framer Motion, Datadog                                             |
| https://codesandbox.io           | developer  | complete | 11  | 7   | Cloudflare, Emotion, Google Cloud CDN, HTTP/2                                       | Stitches, Priority Hints, Goober, Open Graph                                           |
| https://aws.amazon.com           | developer  | complete | 12  | 15  | Adobe Experience Platform, HTTP/2, Parcel, webpack                                  | Adobe Experience Manager, Java, Python, Snowplow Analytics                             |
| https://cloud.google.com         | developer  | complete | 5   | 5   | Google Analytics, Google Tag Manager, HTTP/2, HTTP/3                                | PayPal, Priority Hints, Closure Library, Open Graph                                    |
| https://azure.microsoft.com      | developer  | timeout  | 16  | 18  | Adobe Experience Platform, Adobe Experience Platform Launch, Lit, Microsoft Clarity | Java, ZURB Foundation, Azure, Handlebars                                               |
| https://www.digitalocean.com     | developer  | complete | 22  | 12  | Amazon Web Services, Cloudflare, Core-js, Envoy                                     | Schema App, Hermes, Pocus                                                              |
| https://www.heroku.com           | developer  | complete | 24  | 23  | Google Analytics, HTTP/2, LinkedIn Insight Tag, webpack                             | Cloudflare, Priority Hints, Masonry, Open Graph                                        |

## 失败与无效记录

| 站点                      | 错误                                         | 备注       |
| ------------------------- | -------------------------------------------- | ---------- |
| https://www.microsoft.com | Error: cdp timeout Runtime.evaluate          | 未完成加载 |
| https://www.intel.com     | Error: Frame with ID 0 is showing error page | 已加载     |
| https://www.discuz.net    | Error: Frame with ID 0 is showing error page | 已加载     |
| https://www.moe.gov.cn    | Error: Frame with ID 0 is showing error page | 已加载     |
