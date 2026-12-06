# StackLens 真实站点验收报告

生成时间：2026-12-06T13:37:51.341Z

## 运行概况

| 指标                       | 数值  |
| -------------------------- | ----- |
| 测试站点                   | 121   |
| 有效结果                   | 116   |
| 无效/失败                  | 5     |
| 页面加载超时（仍取得结果） | 8     |
| StackLens 检出总数         | 1352  |
| Wappalyzer 检出总数        | 1530  |
| StackLens 每站平均         | 11.66 |
| Wappalyzer 每站平均        | 13.19 |
| 双方共有技术（去重）       | 104   |
| StackLens 独有（去重）     | 121   |
| Wappalyzer 独有（去重）    | 299   |
| StackLens 带版本检出       | 118   |
| Wappalyzer 带版本检出      | 268   |

## 检测耗时（StackLens 自身 elapsed）

| 指标                                 | 毫秒  |
| ------------------------------------ | ----- |
| 样本数                               | 116   |
| 最小                                 | 230   |
| 中位数                               | 1092  |
| P90                                  | 1532  |
| P99                                  | 3128  |
| 最大                                 | 10192 |
| 页面加载 20 秒内未完成（仍取到结果） | 8     |

## Wappalyzer 有、StackLens 无（按出现站点数排序）

这些是漏报候选。逐项原因需要结合页面证据判断，不能一律加正则。

| 技术                                       | 站点数 | 示例站点                                                                        |
| ------------------------------------------ | ------ | ------------------------------------------------------------------------------- |
| Open Graph                                 | 81     | https://www.amazon.com, https://www.walmart.com, https://www.target.com         |
| Priority Hints                             | 47     | https://www.walmart.com, https://www.jd.com, https://www.samsung.com            |
| HTTP/3                                     | 25     | https://www.amazon.com, https://www.etsy.com, https://www.bestbuy.com           |
| Amazon Web Services                        | 24     | https://www.amazon.com, https://www.nike.com, https://www.dell.com              |
| Sentry                                     | 18     | https://www.salesforce.com, https://www.theverge.com, https://www.notion.so     |
| DoubleClick Floodlight                     | 16     | https://www.target.com, https://www.cnn.com, https://www.nytimes.com            |
| Cart Functionality                         | 14     | https://www.amazon.com, https://www.walmart.com, https://www.target.com         |
| React                                      | 14     | https://www.ebay.com, https://www.salesforce.com, https://www.alibabagroup.com  |
| Tailwind CSS                               | 13     | https://www.shopify.com, https://www.theverge.com, https://ghost.org            |
| Java                                       | 11     | https://www.samsung.com, https://www.ibm.com, https://www.oracle.com            |
| Amazon Advertising                         | 10     | https://www.amazon.com, https://www.dell.com, https://www.bbc.com               |
| Turbopack                                  | 10     | https://www.bbc.com, https://www.theverge.com, https://www.notion.so            |
| Boomerang                                  | 9      | https://www.nike.com, https://www.samsung.com, https://www.oracle.com           |
| Framer Motion                              | 9      | https://www.salesforce.com, https://www.figma.com, https://www.airtable.com     |
| Akamai mPulse                              | 8      | https://www.nike.com, https://www.samsung.com, https://www.oracle.com           |
| Google Analytics                           | 8      | https://www.nike.com, https://www.shopify.com, https://www.salesforce.com       |
| Preact                                     | 8      | https://www.apple.com, https://www.shopify.com, https://www.wired.com           |
| Hammer.js                                  | 8      | https://www.sap.com, https://www.huawei.com, https://www.163.com                |
| GSAP                                       | 7      | https://www.salesforce.com, https://www.huawei.com, https://www.tencent.com     |
| Statsig                                    | 7      | https://www.nytimes.com, https://www.notion.so, https://www.figma.com           |
| Python                                     | 7      | https://www.notion.so, https://www.airtable.com, https://www.datadoghq.com      |
| Adobe Experience Platform Identity Service | 6      | https://www.target.com, https://www.oracle.com, https://www.sap.com             |
| Linkedin Insight Tag                       | 6      | https://www.intel.com, https://zoom.us, https://www.atlassian.com               |
| PyScript                                   | 6      | https://www.notion.so, https://www.airtable.com, https://www.datadoghq.com      |
| Adobe Client Data Layer                    | 5      | https://www.target.com, https://www.ibm.com, https://www.sap.com                |
| Radix UI                                   | 5      | https://www.nike.com, https://vercel.com, https://www.cloudflare.com            |
| Adobe Analytics                            | 5      | https://www.apple.com, https://www.oracle.com, https://www.sap.com              |
| ServiceNow                                 | 5      | https://www.apple.com, https://www.oracle.com, https://www.sap.com              |
| Kaltura                                    | 5      | https://www.ibm.com, https://www.oracle.com, https://www.bbc.com                |
| Qualified                                  | 5      | https://www.salesforce.com, https://www.airtable.com, https://mixpanel.com      |
| Swiper                                     | 5      | https://www.lenovo.com, https://www.qq.com, https://www.halo.run                |
| web-vitals                                 | 5      | https://www.wired.com, https://techcrunch.com, https://www.163.com              |
| React Router                               | 5      | https://substack.com, https://www.twitch.tv, https://www.spotify.com            |
| Lucide                                     | 5      | https://substack.com, https://www.airtable.com, https://www.cloudflare.com      |
| OpenAI Ads Measurement Pixel               | 5      | https://www.notion.so, https://mixpanel.com, https://segment.com                |
| VideoJS                                    | 4      | https://www.amazon.com, https://www.nike.com, https://www.oracle.com            |
| Envoy                                      | 4      | https://www.ebay.com, https://mailchimp.com, https://slack.com                  |
| Akamai Bot Manager                         | 4      | https://www.walmart.com, https://www.nike.com, https://www.magento.com          |
| Cloudflare                                 | 4      | https://www.nike.com, https://www.theverge.com, https://www.datadoghq.com       |
| crypto-js                                  | 4      | https://www.samsung.com, https://www.qq.com, https://www.datadoghq.com          |
| Adobe Experience Platform Launch           | 4      | https://www.magento.com, https://www.sap.com, https://www.intel.com             |
| Adobe Target                               | 4      | https://www.ibm.com, https://www.dell.com, https://www.lenovo.com               |
| Google Tag Manager                         | 4      | https://www.bbc.com, https://www.cnn.com, https://www.halo.run                  |
| comScore                                   | 4      | https://www.wired.com, https://techcrunch.com, https://www.theverge.com         |
| Parse.ly                                   | 4      | https://www.wired.com, https://techcrunch.com, https://www.whitehouse.gov       |
| Plausible                                  | 4      | https://ghost.org, https://discourse.org, https://pypi.org                      |
| AngularJS                                  | 4      | https://medium.com, https://www.phpbb.com, https://www.v2ex.com                 |
| Transcend                                  | 4      | https://www.notion.so, https://www.airtable.com, https://www.datadoghq.com      |
| Goober                                     | 4      | https://www.hubspot.com, https://www.netlify.com, https://www.spotify.com       |
| Quora Pixel                                | 4      | https://www.datadoghq.com, https://www.coursera.org, https://www.codecademy.com |
| Adobe Dynamic Media Classic                | 3      | https://www.target.com, https://www.intel.com, https://www.lenovo.com           |
| Alibaba Cloud CDN                          | 3      | https://www.aliexpress.com, https://www.thepaper.cn, https://www.youku.com      |
| Brightcove                                 | 3      | https://www.samsung.com, https://www.dell.com, https://www.intercom.com         |
| Schema App                                 | 3      | https://www.sap.com, https://slack.com, https://www.digitalocean.com            |
| Bootstrap                                  | 3      | https://www.dell.com, https://www.joomla.org, https://www.typecho.org           |
| Integral Ad Science                        | 3      | https://www.bbc.com, https://www.cnn.com, https://www.wired.com                 |
| Font Awesome                               | 3      | https://www.bbc.com, https://www.stanford.edu, https://www.freecodecamp.org     |
| Google Sign-in                             | 3      | https://www.cnn.com, https://www.nytimes.com, https://www.wired.com             |
| Prebid                                     | 3      | https://www.cnn.com, https://www.nytimes.com, https://www.wired.com             |
| RSS                                        | 3      | https://www.halo.run, https://www.php.net, https://code.visualstudio.com        |

## StackLens 有、Wappalyzer 无（按出现站点数排序）

这些是误报嫌疑，也可能是 Wappalyzer 规则库更保守。需要逐个核对页面证据。

| 技术                  | 站点数 | 命中通道 | 示例站点                                                 |
| --------------------- | ------ | -------- | -------------------------------------------------------- |
| HTTP/2                | 106    | —        | https://www.amazon.com, https://www.ebay.com             |
| JSON-LD               | 58     | —        | https://www.walmart.com, https://www.target.com          |
| webpack               | 52     | —        | https://www.amazon.com, https://www.ebay.com             |
| Google Ads            | 19     | —        | https://www.ibm.com, https://www.dell.com                |
| Stencil               | 17     | —        | https://www.target.com, https://www.samsung.com          |
| Snapchat Pixel        | 17     | —        | https://www.shopify.com, https://www.ibm.com             |
| styled-components     | 16     | —        | https://www.samsung.com, https://www.salesforce.com      |
| OpenSearch            | 15     | —        | https://www.target.com, https://www.joomla.org           |
| Vue.js                | 13     | —        | https://www.amazon.com, https://www.nike.com             |
| Google Ads Conversion | 13     | —        | https://www.ibm.com, https://www.lenovo.com              |
| Google AdSense        | 13     | —        | https://www.ibm.com, https://www.lenovo.com              |
| Inter                 | 11     | —        | https://www.cisco.com, https://wordpress.org             |
| Cloudflare            | 11     | —        | https://substack.com, https://www.notion.so              |
| Lit                   | 9      | —        | https://www.amazon.com, https://www.ibm.com              |
| Stimulus              | 9      | —        | https://www.amazon.com, https://www.dell.com             |
| Nginx                 | 9      | —        | https://www.aliexpress.com, https://www.alibabagroup.com |
| Universal Analytics   | 8      | —        | https://www.ibm.com, https://www.joomla.org              |
| Roboto                | 8      | —        | https://www.dell.com, https://www.usa.gov                |
| Element Plus          | 7      | —        | https://www.amazon.com, https://www.huawei.com           |
| Element UI            | 6      | —        | https://www.huawei.com, https://www.cnn.com              |
| Amazon CloudFront     | 6      | —        | https://www.figma.com, https://www.airtable.com          |
| Tealium iQ            | 5      | —        | https://www.ebay.com, https://www.shopify.com            |
| Vite                  | 5      | —        | https://www.ebay.com, https://www.salesforce.com         |
| DOMPurify             | 5      | —        | https://www.walmart.com, https://www.ibm.com             |
| Vuetify               | 5      | —        | https://www.nike.com, https://www.intel.com              |
| Vercel                | 5      | —        | https://www.notion.so, https://www.airtable.com          |
| jQuery                | 4      | —        | https://www.ebay.com, https://www.drupal.org             |
| D3.js                 | 4      | —        | https://www.walmart.com, https://www.atlassian.com       |
| Core-js               | 4      | —        | https://www.samsung.com, https://www.dell.com            |
| Next.js               | 4      | —        | https://www.shopify.com, https://techcrunch.com          |
| Parcel                | 4      | —        | https://www.magento.com, https://www.atlassian.com       |
| Microsoft Clarity     | 4      | —        | https://www.ibm.com, https://www.intel.com               |
| Baidu Tongji          | 4      | —        | https://www.huawei.com, https://www.thepaper.cn          |
| Emotion               | 4      | —        | https://www.nytimes.com, https://www.cloudflare.com      |
| Netlify Edge          | 4      | —        | https://ghost.org, https://www.figma.com                 |
| Atom                  | 4      | —        | https://www.halo.run, https://gitlab.com                 |
| Google Cloud CDN      | 4      | —        | https://mixpanel.com, https://vimeo.com                  |
| Apollo Client         | 4      | —        | https://www.coursera.org, https://www.khanacademy.org    |
| Bing UET              | 3      | —        | https://www.samsung.com, https://www.ibm.com             |
| React                 | 3      | —        | https://www.shopify.com, https://techcrunch.com          |

## 版本识别差异

共 135 条。

| 站点                         | 技术              | StackLens  | Wappalyzer | 类型              |
| ---------------------------- | ----------------- | ---------- | ---------- | ----------------- |
| https://www.amazon.com       | Core-js           | —          | 3.17.3     | StackLens 无版本  |
| https://www.walmart.com      | Next.js           | —          | 14.2.33    | StackLens 无版本  |
| https://www.target.com       | Next.js           | —          | 16.4.5     | StackLens 无版本  |
| https://www.target.com       | styled-components | —          | 6.1.14     | StackLens 无版本  |
| https://www.etsy.com         | Varnish           | —          | 1.1        | StackLens 无版本  |
| https://www.jd.com           | Core-js           | —          | 3.36.1     | StackLens 无版本  |
| https://www.nike.com         | Core-js           | —          | 3.47.0     | StackLens 无版本  |
| https://www.nike.com         | Next.js           | —          | 15.5.11    | StackLens 无版本  |
| https://www.bestbuy.com      | Core-js           | —          | 2.6.5      | StackLens 无版本  |
| https://www.shopify.com      | Core-js           | —          | 3.32.2     | StackLens 无版本  |
| https://www.ibm.com          | jQuery            | 1.12.4-aem | 1.12.4     | 版本不同          |
| https://www.sap.com          | jQuery            | 1.12.4-aem | 1.12.4     | 版本不同          |
| https://www.cisco.com        | jQuery            | 1.12.4-aem | 1.12.4     | 版本不同          |
| https://www.cisco.com        | Video.js          | —          | 8.23.4     | StackLens 无版本  |
| https://www.huawei.com       | Bootstrap         | 3.3.7      | 3.4.1      | 版本不同          |
| https://www.huawei.com       | Core-js           | —          | 3.49.0     | StackLens 无版本  |
| https://www.huawei.com       | Fancybox          | —          | 3.5.7      | StackLens 无版本  |
| https://www.huawei.com       | Video.js          | —          | 7.10.2     | StackLens 无版本  |
| https://www.alibabagroup.com | Core-js           | —          | 3.50.0     | StackLens 无版本  |
| https://www.tencent.com      | jQuery Migrate    | —          | 3.4.1      | StackLens 无版本  |
| https://www.lenovo.com       | Bootstrap         | 5.3.2      | —          | Wappalyzer 无版本 |
| https://www.lenovo.com       | Core-js           | —          | 3.35.0     | StackLens 无版本  |
| https://www.lenovo.com       | Vue.js            | 3.4.5      | —          | Wappalyzer 无版本 |
| https://www.bbc.com          | Core-js           | —          | 3.10.2     | StackLens 无版本  |
| https://www.bbc.com          | Next.js           | —          | 16.2.6     | StackLens 无版本  |
| https://www.bbc.com          | styled-components | —          | 6.1.19     | StackLens 无版本  |
| https://www.cnn.com          | Stripe            | —          | dahlia     | StackLens 无版本  |
| https://www.cnn.com          | Varnish           | —          | 1.1        | StackLens 无版本  |
| https://www.nytimes.com      | Core-js           | —          | 3.49.0     | StackLens 无版本  |
| https://www.theguardian.com  | Core-js           | —          | 3.10.2     | StackLens 无版本  |
| https://www.wired.com        | Core-js           | —          | 3.35.1     | StackLens 无版本  |
| https://www.wired.com        | Google Analytics  | —          | GA4        | StackLens 无版本  |
| https://www.wired.com        | styled-components | —          | 6.3.8      | StackLens 无版本  |
| https://techcrunch.com       | Core-js           | —          | 3.38.0     | StackLens 无版本  |
| https://techcrunch.com       | Google Analytics  | —          | GA4        | StackLens 无版本  |
| https://www.theverge.com     | Core-js           | —          | 2.5.7      | StackLens 无版本  |
| https://www.theverge.com     | Next.js           | —          | 16.3.0     | StackLens 无版本  |
| https://www.163.com          | Core-js           | —          | 3.40.0     | StackLens 无版本  |
| https://www.sohu.com         | Vue.js            | 2.7.16     | —          | Wappalyzer 无版本 |
| https://www.thepaper.cn      | Core-js           | —          | 3.51.0     | StackLens 无版本  |
| https://www.thepaper.cn      | Next.js           | —          | 14.2.35    | StackLens 无版本  |
| https://wordpress.org        | Google Analytics  | —          | GA4        | StackLens 无版本  |
| https://www.drupal.org       | Varnish           | —          | 1.1        | StackLens 无版本  |
| https://www.joomla.org       | Font Awesome      | 6.7.2      | —          | Wappalyzer 无版本 |
| https://www.joomla.org       | Google Analytics  | —          | GA4        | StackLens 无版本  |
| https://substack.com         | Google Analytics  | —          | GA4        | StackLens 无版本  |
| https://dev.to               | Google Analytics  | —          | GA4        | StackLens 无版本  |
| https://dev.to               | Varnish           | —          | 1.1        | StackLens 无版本  |
| https://www.typecho.org      | Google Analytics  | —          | UA         | StackLens 无版本  |
| https://www.typecho.org      | Typecho           | —          | 1.2.1      | StackLens 无版本  |
| https://www.halo.run         | Google Analytics  | —          | GA4        | StackLens 无版本  |
| https://www.gov.cn           | Core-js           | —          | 3.32.0     | StackLens 无版本  |
| https://www.gov.cn           | Swiper            | 2.7.6      | —          | Wappalyzer 无版本 |
| https://www.whitehouse.gov   | Google Analytics  | —          | GA4        | StackLens 无版本  |
| https://www.usa.gov          | Google Analytics  | —          | GA4        | StackLens 无版本  |
| https://www.un.org           | Google Analytics  | —          | GA4        | StackLens 无版本  |
| https://www.beijing.gov.cn   | Core-js           | —          | 3.32.0     | StackLens 无版本  |
| https://www.beijing.gov.cn   | Swiper            | 3.4.2      | —          | Wappalyzer 无版本 |
| https://www.ndrc.gov.cn      | Swiper            | 4.4.6      | —          | Wappalyzer 无版本 |
| https://www.notion.so        | Core-js           | —          | 3.45.1     | StackLens 无版本  |
| https://www.notion.so        | Google Analytics  | —          | GA4        | StackLens 无版本  |
| https://www.notion.so        | Next.js           | —          | 16.4.6     | StackLens 无版本  |
| https://www.figma.com        | Next.js           | —          | 15.5.24    | StackLens 无版本  |
| https://www.airtable.com     | Marketo           | —          | 165        | StackLens 无版本  |
| https://www.airtable.com     | Next.js           | —          | 16.4.1     | StackLens 无版本  |
| https://stripe.com           | Core-js           | —          | 3.6.5      | StackLens 无版本  |
| https://stripe.com           | Next.js           | —          | 14.2.32    | StackLens 无版本  |
| https://www.intercom.com     | Core-js           | —          | 3.47.0     | StackLens 无版本  |
| https://www.intercom.com     | Next.js           | —          | 16.4.6     | StackLens 无版本  |
| https://www.hubspot.com      | Core-js           | —          | 3.25.0     | StackLens 无版本  |
| https://www.hubspot.com      | Google Analytics  | —          | GA4        | StackLens 无版本  |
| https://slack.com            | Google Analytics  | —          | GA4        | StackLens 无版本  |
| https://www.dropbox.com      | Core-js           | —          | 3.45.1     | StackLens 无版本  |
| https://www.atlassian.com    | Core-js           | —          | 2.6.12     | StackLens 无版本  |
| https://www.netlify.com      | Astro             | —          | 7.3.8      | StackLens 无版本  |
| https://www.netlify.com      | Google Analytics  | —          | GA4        | StackLens 无版本  |
| https://www.cloudflare.com   | Astro             | —          | 6.3.7      | StackLens 无版本  |
| https://www.datadoghq.com    | Core-js           | —          | 3.32.2     | StackLens 无版本  |
| https://www.datadoghq.com    | Google Analytics  | —          | GA4        | StackLens 无版本  |
| https://www.datadoghq.com    | Marketo           | —          | 165        | StackLens 无版本  |
| https://mixpanel.com         | Core-js           | —          | 3.32.2     | StackLens 无版本  |
| https://mixpanel.com         | Google Analytics  | —          | GA4        | StackLens 无版本  |
| https://segment.com          | Core-js           | —          | 3.32.2     | StackLens 无版本  |
| https://segment.com          | Google Analytics  | —          | GA4        | StackLens 无版本  |
| https://segment.com          | jQuery            | 1.12.4-aem | 1.12.4     | 版本不同          |
| https://segment.com          | Marketo           | —          | 165        | StackLens 无版本  |
| https://segment.com          | Segment           | —          | 5.2.0      | StackLens 无版本  |
| https://www.coursera.org     | Core-js           | —          | 3.22.8     | StackLens 无版本  |
| https://www.edx.org          | Next.js           | —          | 15.2.9     | StackLens 无版本  |
| https://www.edx.org          | Segment           | —          | 5.2.0      | StackLens 无版本  |
| https://www.udemy.com        | Google Analytics  | —          | GA4        | StackLens 无版本  |
| https://www.tsinghua.edu.cn  | GSAP              | —          | .          | StackLens 无版本  |
| https://www.mit.edu          | Core-js           | —          | 2.5.3      | StackLens 无版本  |
| https://www.mit.edu          | Google Analytics  | —          | GA4        | StackLens 无版本  |
| https://www.mit.edu          | Vue.js            | 2.5.13     | —          | Wappalyzer 无版本 |
| https://www.stanford.edu     | Core-js           | —          | 3.32.2     | StackLens 无版本  |
| https://www.stanford.edu     | Google Analytics  | —          | GA4        | StackLens 无版本  |
| https://www.stanford.edu     | Next.js           | —          | 16.2.9     | StackLens 无版本  |
| https://www.codecademy.com   | Core-js           | —          | 3.32.2     | StackLens 无版本  |
| https://www.codecademy.com   | Next.js           | —          | 16.4.6     | StackLens 无版本  |
| https://www.freecodecamp.org | Core-js           | —          | 3.51.0     | StackLens 无版本  |
| https://www.freecodecamp.org | Gatsby            | —          | 5.16.1     | StackLens 无版本  |
| https://www.freecodecamp.org | Stripe            | —          | 3          | StackLens 无版本  |
| https://www.zhihu.com        | Core-js           | —          | 3.49.0     | StackLens 无版本  |
| https://www.reddit.com       | Varnish           | —          | 1.1        | StackLens 无版本  |
| https://discourse.org        | Core-js           | —          | 3.0.1      | StackLens 无版本  |
| https://gitee.com            | Next.js           | —          | 15.5.29    | StackLens 无版本  |
| https://www.youtube.com      | Polymer           | —          | 3.5.0      | StackLens 无版本  |
| https://www.bilibili.com     | Core-js           | —          | 3.33.3     | StackLens 无版本  |
| https://www.bilibili.com     | Vue.js            | 3.4.29     | —          | Wappalyzer 无版本 |
| https://www.twitch.tv        | Core-js           | —          | 3.42.0     | StackLens 无版本  |
| https://www.twitch.tv        | styled-components | —          | 6.1.24     | StackLens 无版本  |
| https://www.spotify.com      | Core-js           | —          | 3.50.0     | StackLens 无版本  |
| https://www.spotify.com      | Google Analytics  | —          | GA4        | StackLens 无版本  |
| https://www.spotify.com      | Varnish           | —          | 1.1        | StackLens 无版本  |
| https://www.iqiyi.com        | Core-js           | —          | 3.48.0     | StackLens 无版本  |
| https://www.youku.com        | Core-js           | —          | 2.6.12     | StackLens 无版本  |
| https://vimeo.com            | Next.js           | —          | 15.5.7     | StackLens 无版本  |
| https://gitlab.com           | Vue.js            | 3.5.29     | —          | Wappalyzer 无版本 |
| https://bitbucket.org        | Core-js           | —          | 2.6.12     | StackLens 无版本  |
| …                            | 其余 15 条见 JSON |            |            |                   |

## 逐站明细

| 站点                             | 类别       | 加载     | SL  | WA  | StackLens 独有                                                       | Wappalyzer 独有                                                                           |
| -------------------------------- | ---------- | -------- | --- | --- | -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| https://www.amazon.com           | ecommerce  | timeout  | 12  | 10  | Element Plus, HTTP/2, Lit, OpenLayers                                | Cart Functionality, VideoJS, Amazon Web Services, Amazon Advertising                      |
| https://www.ebay.com             | ecommerce  | complete | 6   | 3   | HTTP/2, jQuery, Tealium iQ, Vite                                     | Envoy, React                                                                              |
| https://www.walmart.com          | ecommerce  | complete | 9   | 9   | D3.js, DOMPurify, HTTP/2, JSON-LD                                    | Cart Functionality, Priority Hints, Partytown, Akamai Bot Manager                         |
| https://www.target.com           | ecommerce  | complete | 17  | 21  | Adobe Experience Platform, AntV G2, HTTP/2, JSON-LD                  | Cart Functionality, Adobe Client Data Layer, DoubleVerify, Adobe Dynamic Media Classic    |
| https://www.etsy.com             | ecommerce  | complete | 4   | 4   | HTTP/2                                                               | HTTP/3                                                                                    |
| https://www.aliexpress.com       | ecommerce  | complete | 3   | 4   | HTTP/2, Nginx                                                        | Alibaba Cloud Verification Code, Alibaba Cloud CDN, Alimama                               |
| https://www.jd.com               | ecommerce  | complete | 6   | 7   | jQuery UI                                                            | Cart Functionality, Priority Hints                                                        |
| https://www.nike.com             | ecommerce  | complete | 22  | 31  | HTTP/2, JSON-LD, Mailchimp, Vuetify                                  | Cart Functionality, Radix UI, VideoJS, Amazon Web Services                                |
| https://www.apple.com            | ecommerce  | complete | 2   | 6   | HTTP/2, JSON-LD                                                      | Cart Functionality, Apple MapKit JS, Preact, Adobe Analytics                              |
| https://www.bestbuy.com          | ecommerce  | complete | 10  | 10  | HTTP/2, SystemJS, webpack                                            | Redux, Underscore.js, HTTP/3                                                              |
| https://www.samsung.com          | ecommerce  | complete | 18  | 18  | Bing UET, Core-js, Criteo, HTTP/2                                    | Cart Functionality, Java, Brightcove, Priority Hints                                      |
| https://www.shopify.com          | ecommerce  | timeout  | 13  | 13  | HTTP/2, Next.js, Shopify, Snapchat Pixel                             | Cart Functionality, Tailwind CSS, Priority Hints, Preact                                  |
| https://www.magento.com          | ecommerce  | complete | 7   | 9   | HTTP/2, JSON-LD, Parcel                                              | Priority Hints, Adobe Experience Platform Launch, Akamai Bot Manager, Open Graph          |
| https://www.ibm.com              | enterprise | timeout  | 28  | 16  | Bing UET, Carbon Design System, DOMPurify, Google Ads                | Java, IBM Carbon Design System, Adobe Client Data Layer, ID5                              |
| https://www.oracle.com           | enterprise | complete | 7   | 16  | HTTP/2, Tealium iQ, webpack                                          | Java, VideoJS, Oracle WebLogic Server, Eloqua                                             |
| https://www.salesforce.com       | enterprise | complete | 12  | 22  | DPlayer, HTTP/2, JSON-LD, Salesforce                                 | WordPress, Contentful, Sentry, MySQL                                                      |
| https://www.sap.com              | enterprise | complete | 10  | 20  | HTTP/2, Lit                                                          | Java, Schema App, Handlebars, Adobe Client Data Layer                                     |
| https://www.cisco.com            | enterprise | complete | 16  | 15  | HTTP/2, Inter, JSON-LD, Lit                                          | Java, Adobe Client Data Layer, Boomerang, Akamai mPulse                                   |
| https://www.intel.com            | enterprise | complete | 17  | 15  | DOMPurify, HTTP/2, JSON-LD, Microsoft Clarity                        | Java, Linkedin Insight Tag, Adobe Dynamic Media Classic, Adobe Experience Platform Launch |
| https://www.dell.com             | enterprise | complete | 21  | 23  | Bing UET, Core-js, Google Ads, HTTP/2                                | Cart Functionality, Bootstrap, Brightcove, Amazon Web Services                            |
| https://www.huawei.com           | enterprise | complete | 21  | 19  | Baidu Tongji, Element Plus, Element UI, JSON-LD                      | Microsoft ASP.NET, GSAP, Tealium, Hammer.js                                               |
| https://www.alibabagroup.com     | enterprise | complete | 5   | 7   | HTTP/2, Nginx                                                        | Animate.css, React, Loadable-Components, Open Graph                                       |
| https://www.tencent.com          | enterprise | complete | 12  | 15  | HTTP/2, JSON-LD, webpack                                             | Yoast SEO, GSAP, Priority Hints, Select2                                                  |
| https://www.lenovo.com           | enterprise | complete | 22  | 34  | Google Ads, Google Ads Conversion, Google AdSense, HTTP/2            | Cart Functionality, Java, Element UI, VideoJS                                             |
| https://www.bbc.com              | news       | complete | 15  | 22  | Fastly, Google Ad Manager, HTTP/2, JSON-LD                           | Shopify, CUE, Fourthwall, Turbopack                                                       |
| https://www.cnn.com              | news       | timeout  | 13  | 27  | Element Plus, Element UI, HTTP/2, JSON-LD                            | Google Sign-in, Amazon Web Services, ID5, AppNexus                                        |
| https://www.nytimes.com          | news       | complete | 15  | 24  | Emotion, Envoy, Fastly, HTTP/2                                       | Google Sign-in, Google Pay, React, Iterate                                                |
| https://www.theguardian.com      | news       | complete | 7   | 10  | HTTP/2, webpack                                                      | Cart Functionality, Priority Hints, Adjust, Polyfill                                      |
| https://www.reuters.com          | news       | complete | 3   | 3   | HTTP/2                                                               | Amazon Web Services                                                                       |
| https://www.wired.com            | news       | timeout  | 31  | 44  | Google Ads, Google Ads Conversion, Google AdSense, HTTP/2            | Google Sign-in, Amazon Web Services, web-vitals, Firework                                 |
| https://techcrunch.com           | news       | timeout  | 29  | 38  | Google Ads, Google Ads Conversion, Google AdSense, HTTP/2            | Yoast SEO, WordPress VIP, Twitter Emoji (Twemoji), PerimeterX                             |
| https://www.theverge.com         | news       | complete | 14  | 31  | Fastly, HTTP/2, JSON-LD, Varnish                                     | Vox Media, WordPress, Turbopack, Sentry                                                   |
| https://www.sina.com.cn          | news       | complete | 6   | 3   | Alibaba Cloud CDN, HTTP/2, webpack, Nginx                            | Cart Functionality                                                                        |
| https://www.163.com              | news       | complete | 6   | 10  | HTTP/2, webpack                                                      | AMP, reCAPTCHA, Priority Hints, Hammer.js                                                 |
| https://www.qq.com               | news       | complete | 5   | 8   | webpack, WeChat Open Login                                           | Swiper, Hammer.js, crypto-js, Open Graph                                                  |
| https://www.sohu.com             | news       | complete | 8   | 13  | —                                                                    | Underscore.js, Priority Hints, Taboola, ClientJS                                          |
| https://www.thepaper.cn          | news       | complete | 10  | 5   | Alibaba Cloud Captcha, Baidu Analytics, Baidu Tongji, HTTP/2         | Alibaba Cloud CDN, Open Graph                                                             |
| https://wordpress.org            | cms        | complete | 10  | 11  | HTTP/2, Inter, JSON-LD, Nginx                                        | Gutenberg, Priority Hints, Preact, Twitter Emoji (Twemoji)                                |
| https://www.drupal.org           | cms        | complete | 8   | 5   | Google Tag Manager, HTTP/2, jQuery                                   | —                                                                                         |
| https://ghost.org                | cms        | complete | 7   | 7   | HTTP/2, Inter, JSON-LD, Netlify Edge                                 | Tailwind CSS, Plausible, FirstPromoter, Open Graph                                        |
| https://www.joomla.org           | cms        | complete | 12  | 16  | HTTP/2, OpenSearch, Universal Analytics                              | Awesomplete, Bootstrap, LiteSpeed, Priority Hints                                         |
| https://medium.com               | blog       | complete | 4   | 6   | HTTP/2                                                               | Node.js, AngularJS, HTTP/3                                                                |
| https://substack.com             | blog       | complete | 11  | 12  | Cloudflare, Express, HTTP/2, OpenSearch                              | React, Amazon Web Services, React Router, RxJS                                            |
| https://dev.to                   | blog       | complete | 9   | 11  | HTTP/2, OpenSearch                                                   | Honeybadger, InstantClick, Ahoy, Open Graph                                               |
| https://www.typecho.org          | cms        | complete | 9   | 9   | HTTP/2, Universal Analytics                                          | Bootstrap, HTTP/3                                                                         |
| https://www.halo.run             | cms        | complete | 11  | 19  | Atom, HTTP/2, JSON-LD, Lit                                           | Halo, Java, UnoCSS, Caddy                                                                 |
| https://www.phpbb.com            | forum      | complete | 3   | 3   | HTTP/2                                                               | AngularJS                                                                                 |
| https://www.gov.cn               | government | complete | 4   | 4   | webpack                                                              | Hammer.js                                                                                 |
| https://www.whitehouse.gov       | government | complete | 14  | 14  | HTTP/2, JSON-LD, Nginx, Vuetify                                      | Amazon Web Services, Priority Hints, Preact, Parse.ly                                     |
| https://www.usa.gov              | government | complete | 12  | 13  | HTTP/2, JSON-LD, Roboto, webpack                                     | USWDS, Amazon Web Services, web-vitals, Siteimprove                                       |
| https://european-union.europa.eu | government | complete | 10  | 8   | HTTP/2, Inter, JSON-LD, Matomo                                       | Animate.css, Amazon Web Services, Open Graph                                              |
| https://www.un.org               | government | complete | 14  | 15  | Bootstrap, HTTP/2, Roboto, Stencil                                   | Amazon ALB, Amazon Web Services, Drupal Multisite, jQuery CDN                             |
| https://www.beijing.gov.cn       | government | complete | 8   | 6   | JSON-LD, Vuetify, webpack, Vue.js                                    | Hammer.js, Open Graph                                                                     |
| https://www.ndrc.gov.cn          | government | complete | 4   | 3   | Baidu Tongji                                                         | —                                                                                         |
| https://www.notion.so            | saas       | complete | 19  | 22  | Cloudflare, Google Ads, Google Ads Conversion, Google AdSense        | Sentry, Turbopack, Python, Tailwind CSS                                                   |
| https://www.figma.com            | saas       | complete | 10  | 10  | Amazon CloudFront, HTTP/2, JSON-LD, Netlify                          | Sanity, Sentry, Priority Hints, Statsig                                                   |
| https://www.airtable.com         | saas       | complete | 11  | 20  | Amazon CloudFront, Google Ads, HTTP/2, Slick                         | Sanity, Turbopack, Sentry, Python                                                         |
| https://stripe.com               | saas       | complete | 7   | 8   | HTTP/2, JSON-LD, Nginx, webpack                                      | Cart Functionality, Sentry, Three.js, Priority Hints                                      |
| https://www.intercom.com         | saas       | complete | 16  | 16  | Amazon CloudFront, DOMPurify, HTTP/2, Inter                          | Sanity, Sentry, Turbopack, Base UI                                                        |
| https://www.hubspot.com          | saas       | timeout  | 16  | 24  | HTTP/2, JSON-LD, Snapchat Pixel, styled-components                   | Amazon Webstore, HubSpot CMS Hub, Podsights, Innovid Advertising Measurement              |
| https://mailchimp.com            | saas       | complete | 17  | 19  | Google Ads, Google Ads Conversion, Google AdSense, HTTP/2            | Envoy, Amazon Web Services, DoubleClick Floodlight, Microsoft Advertising                 |
| https://zoom.us                  | saas       | complete | 6   | 12  | HTTP/2, JSON-LD                                                      | Cart Functionality, GSAP, Azure, Priority Hints                                           |
| https://slack.com                | saas       | complete | 20  | 23  | Google Ads, Google Ads Conversion, Google AdSense, HTTP/2            | TechTarget, Salesforce, Envoy, Schema App                                                 |
| https://www.dropbox.com          | saas       | complete | 6   | 9   | gRPC-Web, HTTP/2, JSON-LD                                            | Sentry, React, PayPal, Priority Hints                                                     |
| https://www.atlassian.com        | saas       | complete | 14  | 20  | Confluence, D3.js, HTTP/2, Intercom Articles                         | Uniform Digital Experience, Atlassian Jira, Sentry, Algolia                               |
| https://vercel.com               | saas       | complete | 6   | 8   | HTTP/2, JSON-LD, Vercel, Web App Manifest                            | Sentry, Radix UI, Base UI, Sift                                                           |
| https://www.netlify.com          | saas       | timeout  | 25  | 22  | Google Ads, Google Ads Conversion, Google AdSense, HTTP/2            | Amplitude, Priority Hints, Goober, Preact                                                 |
| https://www.cloudflare.com       | saas       | complete | 8   | 17  | Emotion, HTTP/2, JSON-LD                                             | Radix UI, Tailwind CSS, GSAP, React                                                       |
| https://www.datadoghq.com        | saas       | complete | 33  | 37  | Element Plus, Element UI, Google Ads, Google Ads Conversion          | Typesense, Python, Tailwind CSS, Amazon Web Services                                      |
| https://mixpanel.com             | saas       | complete | 26  | 24  | Framer, Google Ads, Google Ads Conversion, Google AdSense            | Framer Sites, Onsen UI, DoubleClick Floodlight, 6sense                                    |
| https://segment.com              | saas       | complete | 21  | 37  | Google Ads, HTTP/2, Snapchat Pixel                                   | Adobe Experience Manager, Algolia, Java, Python                                           |
| https://www.coursera.org         | education  | complete | 26  | 24  | Amazon CloudFront, Apollo Client, D3.js, Envoy                       | TypeScript, GraphQL, JSS, Amazon Web Services                                             |
| https://www.edx.org              | education  | complete | 17  | 15  | Amazon CloudFront, Cloudflare, Element Plus, Element UI              | Tailwind CSS, shadcn/ui, Plyr, Radix UI                                                   |
| https://www.udemy.com            | education  | complete | 20  | 10  | Amplitude, Cloudflare, Core-js, Element Plus                         | Turbopack, UpSellit                                                                       |
| https://www.khanacademy.org      | education  | complete | 4   | 3   | Apollo Client, HTTP/2, webpack                                       | Clever, Amazon Web Services                                                               |
| https://www.tsinghua.edu.cn      | education  | complete | 6   | 4   | HTTP/2, Spring                                                       | —                                                                                         |
| https://www.pku.edu.cn           | education  | complete | 3   | 3   | —                                                                    | —                                                                                         |
| https://www.mit.edu              | education  | complete | 9   | 10  | SystemJS                                                             | Open Graph, Babel                                                                         |
| https://www.stanford.edu         | education  | complete | 12  | 19  | Emotion, HTTP/2, Netlify Edge                                        | Shopify, Storyblok, Turbopack, Tailwind CSS                                               |
| https://www.codecademy.com       | education  | complete | 23  | 23  | Apollo Client, Cloudflare, HTTP/2, JSON-LD                           | Zone.js, React Aria, Sprig, Quora Pixel                                                   |
| https://www.freecodecamp.org     | education  | complete | 12  | 16  | HTTP/2, Stencil, styled-components                                   | Monaco Editor, Tailwind CSS, React, Font Awesome                                          |
| https://www.zhihu.com            | community  | complete | 11  | 10  | Baidu Tongji, FileSaver, HTTP/2, Module Federation                   | Sentry, React Native for Web, Hammer.js, Open Graph                                       |
| https://www.douban.com           | community  | complete | 6   | 4   | HTTP/2, Matomo, Matomo Tag Manager, Module Federation                | Matomo Analytics, Google Analytics, Douban                                                |
| https://www.reddit.com           | community  | complete | 2   | 4   | HTTP/2                                                               | Reddit, Python, Tailwind CSS                                                              |
| https://news.ycombinator.com     | community  | complete | 3   | 2   | HTTP/2                                                               | —                                                                                         |
| https://stackoverflow.com        | community  | complete | 12  | 2   | Google Analytics, Google Identity, Google Tag Manager, HTTP/2        | X-Clacks-Overhead                                                                         |
| https://discourse.org            | community  | complete | 13  | 16  | Google Ads, HTTP/2, Inter, JSON-LD                                   | Ruby, Amazon Web Services, Priority Hints, Lucide                                         |
| https://www.v2ex.com             | community  | complete | 3   | 4   | HTTP/2                                                               | AngularJS, HTTP/3                                                                         |
| https://gitee.com                | community  | complete | 6   | 6   | Ant Design, Ant Design Vue, JSON-LD, Vue.js                          | Sentry, Turbopack, Swiper, Open Graph                                                     |
| https://www.youtube.com          | video      | complete | 6   | 9   | HTTP/2, OpenSearch, Roboto                                           | YouTube, XRegExp, Hammer.js, DoubleClick Floodlight                                       |
| https://www.bilibili.com         | video      | complete | 8   | 7   | HTTP/2, Lit, webpack                                                 | Element UI, crypto-js                                                                     |
| https://www.netflix.com          | video      | complete | 9   | 8   | HTTP/2, Stencil, styled-components, webpack                          | Jscrambler, Zipkin, Open Graph                                                            |
| https://www.twitch.tv            | video      | complete | 8   | 8   | HTTP/2, Inter, JSON-LD, OpenSearch                                   | React, React Router, Amazon Advertising, Kasada                                           |
| https://www.spotify.com          | video      | complete | 12  | 18  | HTTP/2, OpenSearch, Universal Analytics                              | Sentry, React, React Router, Spotify Widgets                                              |
| https://www.iqiyi.com            | video      | complete | 7   | 6   | HTTP/2, JSON-LD, webpack                                             | Alibaba Cloud Object Storage Service, FingerprintJS                                       |
| https://www.youku.com            | video      | complete | 8   | 10  | Django, HTTP/2, Nginx, Python                                        | Envoy, React, Tanx, Swiper                                                                |
| https://vimeo.com                | video      | complete | 12  | 7   | Cloudflare, DOMPurify, Google Cloud CDN, Google Fonts                | Transcend, Salesforce Marketing Cloud Account Engagement, Google Tag Manager, Elfsight    |
| https://github.com               | developer  | complete | 9   | 9   | GitHub Pages, HTTP/2, Lit, OpenSearch                                | Three.js, React, React Router, GSAP                                                       |
| https://gitlab.com               | developer  | complete | 25  | 16  | Atom, Cloudflare, Core-js, Google Ads                                | Sentry, GitLab, Ruby, Ruby on Rails                                                       |
| https://bitbucket.org            | developer  | complete | 12  | 15  | Confluence, D3.js, HTTP/2, Intercom Articles                         | Uniform Digital Experience, Sentry, Algolia, Amazon Web Services                          |
| https://www.npmjs.com            | developer  | complete | 3   | 3   | HTTP/2                                                               | AngularJS                                                                                 |
| https://pypi.org                 | developer  | complete | 10  | 9   | HTTP/2, OpenSearch, Statuspage, Stimulus                             | Plausible, EthicalAds, Open Graph                                                         |
| https://developer.mozilla.org    | developer  | complete | 13  | 11  | Google Cloud CDN, HTTP/2, Inter, Lit                                 | Google Cloud Load Balancing, Google Cloud, Priority Hints, Google Cloud Trace             |
| https://docs.python.org          | developer  | complete | 6   | 7   | highlight.js, HTTP/2, OpenSearch                                     | Sphinx, Plausible, Pygments, Open Graph                                                   |
| https://nodejs.org               | developer  | complete | 6   | 8   | Cloudflare, HTTP/2, Vercel                                           | Turbopack, Tailwind CSS, Radix UI, Priority Hints                                         |
| https://www.php.net              | developer  | complete | 9   | 4   | Atom, Docusaurus, Font Awesome, HTTP/2                               | Bunny, RSS, Open Graph                                                                    |
| https://go.dev                   | developer  | complete | 7   | 7   | HTTP/2, Material Icons, Universal Analytics                          | Google Cloud Load Balancing, Google Cloud, Google Cloud Trace                             |
| https://www.rust-lang.org        | developer  | complete | 5   | 6   | HTTP/2                                                               | Highlight.js, Open Graph                                                                  |
| https://code.visualstudio.com    | developer  | complete | 11  | 7   | Atom, HTTP/2, jQuery, JSON-LD                                        | Azure, Azure Monitor, RSS, Open Graph                                                     |
| https://www.jetbrains.com        | developer  | complete | 24  | 27  | Amazon CloudFront, Google Ads, Google Ads Conversion, Google AdSense | Amazon Webstore, Sentry, Python, React                                                    |
| https://replit.com               | developer  | complete | 14  | 13  | Apollo Client, Cloudflare, Element Plus, Element UI                  | Sentry, Turbopack, Tailwind CSS, React Aria                                               |
| https://codesandbox.io           | developer  | complete | 8   | 7   | Cloudflare, Emotion, Google Cloud CDN, HTTP/2                        | Stitches, Priority Hints, Goober, Open Graph                                              |
| https://aws.amazon.com           | developer  | complete | 10  | 15  | Adobe Experience Platform, HTTP/2, JSON-LD, Parcel                   | Adobe Experience Manager, Java, Python, Amazon Web Services                               |
| https://cloud.google.com         | developer  | complete | 5   | 6   | Google Analytics, HTTP/2, Roboto                                     | PayPal, Priority Hints, Closure Library, Open Graph                                       |
| https://www.digitalocean.com     | developer  | complete | 21  | 14  | Cloudflare, Google Ads, HTTP/2, Inter                                | Sentry, Schema App, Pocus                                                                 |
| https://www.heroku.com           | developer  | complete | 23  | 23  | HTTP/2, JSON-LD, Stencil, styled-components                          | Cloudflare, Priority Hints, Parse.ly, Masonry                                             |

## 失败与无效记录

| 站点                        | 错误                                         | 备注       |
| --------------------------- | -------------------------------------------- | ---------- |
| https://www.microsoft.com   | Error: Frame with ID 0 is showing error page | 未完成加载 |
| https://www.discuz.net      | Error: Frame with ID 0 is showing error page | 已加载     |
| https://www.gov.uk          | Error: Frame with ID 0 is showing error page | 已加载     |
| https://www.moe.gov.cn      | Error: Frame with ID 0 is showing error page | 已加载     |
| https://azure.microsoft.com | Error: cdp timeout Runtime.evaluate          | 未完成加载 |
