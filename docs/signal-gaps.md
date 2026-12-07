# Unexplained signals

Generated: 2026-12-07T14:26:25.283Z
Snapshots: tests/fixtures/live-snapshots.json (captured 2026-12-06T12:44:39.531Z)
Sites: 31 · response headers no rule reads: 155 · cookies no rule reads: 40 · script paths no rule reads: 32 · build markers no rule reads: 2

A technology reaches a page in one of three shapes, and the library has to name all three:
a package loaded from a public CDN, build output the site serves itself, and a server or a
platform that only leaves a trace in the response. The registry can prove the first. The
second and the third only exist on real pages, which is what this file is for.

A header, a cookie or a script path that no rule mentions is where coverage goes missing.
Pick an entry, confirm it on the site, then write a `headers`, `cookies`, `scriptSrc` or
`scripts` rule with that value as the pattern. Do not write a rule from the name alone — a
header name that appears on one host may be that host's own invention.

## Response headers

| Header | Sites | Sample value | Hosts |
| --- | --- | --- | --- |
| `x-cache` | 12 | Error from cloudfront | www.amazon.com, www.alibabagroup.com, techcrunch.com, www.whitehouse.gov |
| `x-amz-cf-pop` | 6 | FRA60-P16 | www.amazon.com, european-union.europa.eu, www.airtable.com, www.datadoghq.com |
| `cf-cache-status` | 4 | DYNAMIC | techcrunch.com, www.freecodecamp.org, codesandbox.io, www.digitalocean.com |
| `akamai-grn` | 3 | 0.a0823417.1796560974.1054a901 | www.bestbuy.com, business.adobe.com, www.mit.edu |
| `eagleeye-traceid` | 2 | b65bf81517965609984811913e | www.alibabagroup.com, www.youku.com |
| `ohc-cache-hit` | 2 | wh4ix63 [2], xiangyix101 [2] | www.163.com, www.thepaper.cn |
| `ohc-global-saved-time` | 2 | Sun, 06 Dec 2026 12:42:56 GMT | www.163.com, www.thepaper.cn |
| `origin-agent-cluster` | 2 | ?0 | www.jd.com, www.salesforce.com |
| `speculation-rules` | 2 | "/cdn-cgi/speculation" | techcrunch.com, www.freecodecamp.org |
| `x-cache-hits` | 2 | 0, 38, 0 | business.adobe.com, developer.mozilla.org |
| `x-cache-status` | 2 | HIT | www.163.com, www.thepaper.cn |
| `x-matched-path` | 2 | /[[...slug]] | www.airtable.com, vercel.com |
| `x-nextjs-cache` | 2 | HIT | codesandbox.io, www.digitalocean.com |
| `x-nextjs-prerender` | 2 | 1 | vercel.com, www.digitalocean.com |
| `x-nextjs-stale-time` | 2 | 300 | vercel.com, www.digitalocean.com |
| `x-pathname` | 2 | / | www.airtable.com, vercel.com |
| `x-rq` | 2 | bur8 0 30 9980 | techcrunch.com, www.whitehouse.gov |
| `x-timer` | 2 | S1796141630.010754,VS0,VE0 | business.adobe.com, developer.mozilla.org |
| `x-vercel-cache` | 2 | MISS | www.airtable.com, vercel.com |
| `ak-uuid` | 1 | 0.90f02017.1796560986.1d3015d3 | www.salesforce.com |
| `akamai-request-bc` | 1 | on | www.bestbuy.com |
| `cache-status` | 1 | "Netlify Edge"; hit; ttl=31531083 | ghost.org |
| `cdn-cache` | 1 | HIT | www.php.net |
| `cdn-cachedat` | 1 | 12/06/2026 12:41:04 | www.php.net |
| `cdn-edgestorageid` | 1 | 1215 | www.php.net |
| `cdn-ip` | 1 | 2408:874e:1001:3110::dcca:423 | www.163.com |
| `cdn-proxyver` | 1 | 1.75 | www.php.net |
| `cdn-pullzone` | 1 | 5992589 | www.php.net |
| `cdn-requestcountrycode` | 1 | CN | www.php.net |
| `cdn-requestid` | 1 | de605af20ee864e00e920bc0998fb3a0 | www.php.net |
| `cdn-requestpullcode` | 1 | 200 | www.php.net |
| `cdn-requestpullsuccess` | 1 | True | www.php.net |
| `cdn-requesttime` | 1 | 0 | www.php.net |
| `cdn-source` | 1 | bdcloud | www.163.com |
| `cdn-status` | 1 | 200 | www.php.net |
| `cdn-user-ip` | 1 | 2408:8361:a041:17f0:f4d5:33a0:3fa6:ab88 | www.163.com |
| `critical-ch` | 1 | Sec-CH-Prefers-Color-Scheme | vercel.com |
| `do-upstream-service-time` | 1 | 123 | www.digitalocean.com |
| `eagleid` | 1 | b65bf81517965609984811913e | www.alibabagroup.com |
| `eo-cache-status` | 1 | MISS | www.halo.run |
| `eo-log-uuid` | 1 | 16044873157333181643 | www.halo.run |
| `feature-policy` | 1 | fullscreen 'self' https://www.youtube.com https://www.youtub | vercel.com |
| `host-header` | 1 | a9130478a60e5f9135f765b23f26593b | techcrunch.com |
| `init-worker-backup-config` | 1 | on | www.jd.com |
| `init-worker-burial-point-new-switch` | 1 | on | www.jd.com |
| `init-worker-double-cookie-switch` | 1 | on | www.jd.com |
| `init-worker-double-cookie-white-list` | 1 | on | www.jd.com |
| `init-worker-feed-tab-icon-list` | 1 | on | www.jd.com |
| `init-worker-firstscreen` | 1 | off | www.jd.com |
| `init-worker-floor-config` | 1 | on | www.jd.com |
| `init-worker-floor-degrade-config` | 1 | on | www.jd.com |
| `init-worker-forbid-method` | 1 | on | www.jd.com |
| `init-worker-frontend-new-switch` | 1 | on | www.jd.com |
| `init-worker-image-layer-switch` | 1 | on | www.jd.com |
| `init-worker-jsfboxrate` | 1 | on | www.jd.com |
| `init-worker-jsfboxswitch-background` | 1 | on | www.jd.com |
| `init-worker-jsfboxswitch-backgroundenterprise` | 1 | on | www.jd.com |
| `init-worker-jsfboxswitch-datadowngrade` | 1 | on | www.jd.com |
| `init-worker-jsfboxswitch-floorswitch` | 1 | on | www.jd.com |
| `init-worker-jsfboxswitch-focusbak` | 1 | on | www.jd.com |
| `init-worker-jsfboxswitch-focusbaknew` | 1 | on | www.jd.com |
| `init-worker-jsfboxswitch-frontend` | 1 | on | www.jd.com |
| `init-worker-jsfboxswitch-horizontalnav` | 1 | on | www.jd.com |
| `init-worker-jsfboxswitch-leftnav` | 1 | on | www.jd.com |
| `init-worker-jsfboxswitch-lifeservice` | 1 | on | www.jd.com |
| `init-worker-jsfboxswitch-logo` | 1 | on | www.jd.com |
| `init-worker-jsfboxswitch-mobile` | 1 | on | www.jd.com |
| `init-worker-jsfboxswitch-pageconfig` | 1 | on | www.jd.com |
| `init-worker-jsfboxswitch-postagetop` | 1 | on | www.jd.com |
| `init-worker-jsfboxswitch-promotion` | 1 | on | www.jd.com |
| `init-worker-jsfboxswitch-promotion2020` | 1 | on | www.jd.com |
| `init-worker-jsfboxswitch-rightsidebar` | 1 | on | www.jd.com |
| `init-worker-jsfboxswitch-seo` | 1 | on | www.jd.com |
| `init-worker-jsfboxswitch-throughtrain` | 1 | on | www.jd.com |
| `init-worker-jsfboxswitch-today` | 1 | on | www.jd.com |
| `init-worker-jsfboxswitch-topswitch` | 1 | on | www.jd.com |
| `init-worker-jsfboxswitch-treasureb` | 1 | on | www.jd.com |
| `init-worker-jsfboxswitch-treasureenterprise` | 1 | on | www.jd.com |
| `init-worker-jsfboxswitch-unifiedhashrange` | 1 | on | www.jd.com |
| `init-worker-jsversion-new` | 1 | on | www.jd.com |
| `init-worker-leftnav-icon-list` | 1 | on | www.jd.com |
| `init-worker-manifest-url` | 1 | on | www.jd.com |
| `init-worker-miaosharefreshtime` | 1 | on | www.jd.com |
| `init-worker-mobile-ua-check` | 1 | on | www.jd.com |
| `init-worker-mobile-ua-check-rate` | 1 | on | www.jd.com |
| `init-worker-myhome-icon-list` | 1 | on | www.jd.com |
| `init-worker-navitems-hide-switch` | 1 | on | www.jd.com |
| `init-worker-open-weixin-ios-js` | 1 | on | www.jd.com |
| `init-worker-page-maxage` | 1 | on | www.jd.com |
| `init-worker-pageconfig` | 1 | on | www.jd.com |
| `init-worker-pc-wxua-switch` | 1 | on | www.jd.com |
| `init-worker-shortcut-hash` | 1 | on | www.jd.com |
| `init-worker-shortcut-version` | 1 | on | www.jd.com |
| `init-worker-static-js-version` | 1 | on | www.jd.com |
| `init-worker-ump-reffer` | 1 | on | www.jd.com |
| `netlify-vary` | 1 | header=x-forwarded-proto | ghost.org |
| `ohc-file-size` | 1 | 55639 | www.163.com |
| `reporting-endpoints` | 1 | csp-main="https://slackb.com/report-to" | slack.com |
| `req-arrive-time` | 1 | 1796561062343 | www.youku.com |
| `req-cost-time` | 1 | 320 | www.youku.com |
| `resp-start-time` | 1 | 1796561062663 | www.youku.com |
| `s-rt` | 1 | 321 | www.youku.com |
| `ser` | 1 | 161.239 | www.jd.com |
| `ss` | 1 | s | www.ndrc.gov.cn |
| `traceresponse` | 1 | 00-b0d616dd616297a23f939edf5b8eddf9-34c41b1b31bd0032-00 | www.coursera.org |
| `x-adobe-content` | 1 | AEM DA BACOM | business.adobe.com |
| `x-age` | 1 | 53493 | european-union.europa.eu |
| `x-akamai-cache-status` | 1 | HIT | www.bestbuy.com |
| `x-amz-meta-md5chksum` | 1 | f0e2916a2ebb89649eed49d659541417 | www.datadoghq.com |
| `x-amz-server-side-encryption` | 1 | AES256 | www.discourse.org |
| `x-amz-version-id` | 1 | DBENCEsCLVqXPh26_piXS4FtkRmJXHyP | www.datadoghq.com |
| `x-amzn-waf-action` | 1 | challenge | www.amazon.com |
| `x-apiserver-hostname` | 1 | alifaas-api-server033065065216.center.na610 | www.alibabagroup.com |
| `x-backend` | 1 | main_normal | slack.com |
| `x-cache-remote` | 1 | HIT | www.163.com |
| `x-cloud-trace-context` | 1 | 09c057a9f9330e2eb02be423c8e0a088 | developer.mozilla.org |
| `x-coursera-appname` | 1 | front-page | www.coursera.org |
| `x-coursera-render-mode` | 1 | html | www.coursera.org |
| `x-coursera-render-version` | 1 | v2 | www.coursera.org |
| `x-coursera-request-id` | 1 | uGXJDPFyEfGIUxL_xM7EaQ | www.coursera.org |
| `x-coursera-trace-id-hex` | 1 | 6c7b2a03aa03d2d6 | www.coursera.org |
| `x-edge-backend` | 1 | envoy-www | slack.com |
| `x-fc-function-version` | 1 | 23 | www.alibabagroup.com |
| `x-fc-gray-flag` | 1 | release | www.alibabagroup.com |
| `x-fc-instance-id` | 1 | ali-home-site.ae339320.89608.0 | www.alibabagroup.com |
| `x-fc-pod-ip` | 1 | 11.80.235.113:50051 | www.alibabagroup.com |
| `x-fc-request-id` | 1 | b65bf81517965609984811913e:6666cd761f68ySme | www.alibabagroup.com |
| `x-fc-rpc-latency` | 1 | 1 | www.alibabagroup.com |
| `x-fpfis` | 1 | 2830320 65539 | european-union.europa.eu |
| `x-goog-generation` | 1 | 1796517867362523 | developer.mozilla.org |
| `x-goog-hash` | 1 | crc32c=9n+QMQ==, md5=vGNNiAUrZSM6BvUQLJW2yw== | developer.mozilla.org |
| `x-goog-meta-goog-reserved-file-mtime` | 1 | 1796517053 | developer.mozilla.org |
| `x-goog-metageneration` | 1 | 1 | developer.mozilla.org |
| `x-goog-stored-content-encoding` | 1 | identity | developer.mozilla.org |
| `x-goog-stored-content-length` | 1 | 117657 | developer.mozilla.org |
| `x-guploader-uploadid` | 1 | AFy3sg0Os5HxVM8Ob6p6KRYaKwWRocmDnFK5bE2yRlJYP2-MRwK-m6oehQJR | developer.mozilla.org |
| `x-hacker` | 1 | If you're reading this, you should visit https://join.a8c.co | techcrunch.com |
| `x-readtime` | 1 | 279 | www.youku.com |
| `x-request-id` | 1 | 6c5f84e503ffeb0811793ef3e330973e | www.ndrc.gov.cn |
| `x-ser` | 1 | i27285_c18667, i36088_c30159 | www.ndrc.gov.cn |
| `x-server` | 1 | slack-www-hhvm-main-iad-py8a782m5qup | slack.com |
| `x-server-id` | 1 | a46426e25423c4a14dc4da128ebb4951ef06afe4d5ab0597936ce8e67d78 | www.youku.com |
| `x-sfdc-agent-cohort-apply-experiment` | 1 | true | www.salesforce.com |
| `x-sfdc-agent-cohort-decision` | 1 | qualified | www.salesforce.com |
| `x-sfdc-agent-cohort-source` | 1 | header-fallback | www.salesforce.com |
| `x-sfdc-content-source` | 1 | contentful | www.salesforce.com |
| `x-sfdc-page-render-type` | 1 | nunjuckspbc | www.salesforce.com |
| `x-slack-edge-shared-secret-outcome` | 1 | no-match | slack.com |
| `x-slack-shared-secret-outcome` | 1 | no-match | slack.com |
| `x-slack-unique-id` | 1 | 81b50596-5053-4f56-a05e-b8fdae1f85d0 | slack.com |
| `x-sqd-ctime` | 1 | 3600 | www.alibabagroup.com |
| `x-sqd-gstime` | 1 | 1796561000 | www.alibabagroup.com |
| `x-sqd-stime` | 1 | Sun, 06 Dec 2026 12:43:20 GMT | www.alibabagroup.com |
| `x-trace` | 1 | 200-1796560962923-0-0-2-6-6;200;200-1796560969890-0-0-0-1-1; | www.jd.com |
| `x-waf-uuid` | 1 | 12aad1550680753100231681c8198e88-50e4770671016904ab8ff80b72c | www.thepaper.cn |

## Cookies

| Cookie | Sites | Hosts |
| --- | --- | --- |
| `__204u` | 1 | www.coursera.org |
| `_cfuvid` | 1 | codesandbox.io |
| `_fs_ch_st_fsbmuei20mquijb9` | 1 | www.khanacademy.org |
| `_v-consent` | 1 | vercel.com |
| `_v-visitor-id` | 1 | vercel.com |
| `_v-visitor-id-renewed` | 1 | vercel.com |
| `accesstoken` | 1 | www.target.com |
| `adscriptdata` | 1 | www.target.com |
| `ak_loc` | 1 | www.salesforce.com |
| `akacd_homepage_split_prod_prospect_1` | 1 | www.salesforce.com |
| `akacd_pr_www_bestbuy_com` | 1 | www.bestbuy.com |
| `aslbsa` | 1 | code.visualstudio.com |
| `aslbsacors` | 1 | code.visualstudio.com |
| `b` | 1 | slack.com |
| `bby_rdp` | 1 | www.bestbuy.com |
| `bm_s` | 1 | www.bestbuy.com |
| `bm_so` | 1 | www.bestbuy.com |
| `bp` | 1 | www.bestbuy.com |
| `brw` | 1 | www.airtable.com |
| `cdnmodcanaryrouter` | 1 | www.target.com |
| `csrf3-token` | 1 | www.coursera.org |
| `ctt` | 1 | www.bestbuy.com |
| `egssessionid` | 1 | www.target.com |
| `ew_qualified_exp` | 1 | www.salesforce.com |
| `googleonetapnonce` | 1 | www.airtable.com |
| `guestlocation` | 1 | www.target.com |
| `idtoken` | 1 | www.target.com |
| `marketing-homepage-e4-segment` | 1 | www.airtable.com |
| `msfpc` | 1 | code.visualstudio.com |
| `onboardingguest` | 1 | www.target.com |
| `prorigin` | 1 | www.salesforce.com |
| `refreshtoken` | 1 | www.target.com |
| `sapphire` | 1 | www.target.com |
| `sfdc_agent_cohort` | 1 | www.salesforce.com |
| `sid` | 1 | www.bestbuy.com |
| `tealeafakasid` | 1 | www.target.com |
| `utm` | 1 | slack.com |
| `visitorid` | 1 | www.target.com |
| `vt` | 1 | www.bestbuy.com |
| `x` | 1 | slack.com |

## Script paths

70 of 165 script URLs on these sites match no `scriptSrc` rule. A page
that compiles its own bundle never touches jsDelivr, so a CDN-path rule cannot see it; what it
leaves is a directory layout (`/_next/static/chunks/`, `/assets/`, `/static/js/`) and a hashed
filename. Write the rule against the layout, not against a package name — a path that only this
build tool produces is the same strength of evidence a CDN path gives.

| Directory | Unread URLs | All URLs | Own assets | Example |
| --- | --- | --- | --- | --- |
| `/bv1-13-br/` | 15 | 15 | yes | `a.slack-edge.com/bv1-13-br/manifest.a0960cfc24e86a56.marketing.min.js` |
| `/(root)` | 11 | 14 | yes | `techcrunch.com/_static/??-eJzTLy/QzcxLzilNSS3WzwKiwtLUokoopZebmaeXVayjj0+Rbm5melFiSSpUsX2ubVqaia` |
| `/digital/@sfdc-www-emu/digital-qualified/` | 8 | 8 | yes | `a.sfdcstatic.com/digital/@sfdc-www-emu/digital-qualified/v1-stable/qualified_identify.js` |
| `/~assets/bby/_com/` | 2 | 2 | yes | `www.bestbuy.com/~assets/bby/_com/cacheable-gvp-66138ea0147dd17ecdc9dc0ac1b86344.min.js` |
| `/163/f2e/modules/` | 2 | 2 | yes | `static.ws.126.net/163/f2e/modules/adtracker2022/adtracker2022.be06f843.js` |
| `/akam/13/` | 2 | 2 | yes | `www.bestbuy.com/akam/13/513c72bb` |
| `/digital/@sfdc-www/xsf-nav/` | 2 | 2 | yes | `a.sfdcstatic.com/digital/@sfdc-www/xsf-nav/v1-stable/nav/www/prod/en_us/prospect/config.js` |
| `/~assets/bby/_intl/` | 1 | 2 | yes | `www.bestbuy.com/~assets/bby/_intl/landing_page/js/app.min.js` |
| `/163/f2e/common/` | 1 | 1 | yes | `static.ws.126.net/163/f2e/common/wza230620/aria.js?appid=a6655141bab6921b58446b4b806b9fbf` |
| `/163/f2e/commonnav2019/` | 1 | 1 | yes | `static.ws.126.net/163/f2e/commonnav2019/js/commonnav_headjs-8e9e7c8602.js` |
| `/163/f2e/libs/` | 1 | 1 | yes | `static.ws.126.net/163/f2e/libs/jquery.min.js` |
| `/163/f2e/www/` | 1 | 1 | yes | `static.ws.126.net/163/f2e/www/index20250101/static/js/main.56dc28fe.js` |
| `/163/frontend/antnest/` | 1 | 1 | yes | `static.ws.126.net/163/frontend/antnest/NTM-KFGT6I8U-30.js` |
| `/163/frontend/libs/` | 1 | 1 | yes | `static.ws.126.net/163/frontend/libs/antanalysis.min.js` |
| `/analytics-dotcom/` | 1 | 1 | no | `assets.bbystatic.com/analytics-dotcom/analyticsInit-f7791796aa580255fd28610903e3089e.js` |
| `/analytics/` | 1 | 1 | no | `www.dubcdn.com/analytics/script.js` |
| `/api/` | 1 | 1 | yes | `track.halo.run/api/script.js` |
| `/assets/0.1.129/js/` | 1 | 1 | yes | `assets.alibabagroup.com/assets/0.1.129/js/index.js` |
| `/digital/@sfdc-www/open-blade-libs/` | 1 | 1 | yes | `a.sfdcstatic.com/digital/@sfdc-www/open-blade-libs/pr/596/agentic-php/v0.0.18/index.js` |
| `/keys/whitehouse.gov/` | 1 | 1 | no | `cdn.parsely.com/keys/whitehouse.gov/p.js?ver=3.26.1` |
| `/mscc/lib/v2/` | 1 | 1 | no | `consentdeliveryfd.azurefd.net/mscc/lib/v2/wcp-consent.js` |
| `/partner/163965/163966/` | 1 | 1 | no | `public.servenobid.com/partner/163965/163966/wrapup_1.0.0.js?ver=e43b34e7ffccfc0ac09f` |
| `/PXGWPp4wUS/` | 1 | 1 | no | `client.px-cloud.net/PXGWPp4wUS/main.min.js` |
| `/retail-mall/lib/` | 1 | 1 | no | `storage.360buyimg.com/retail-mall/lib/emiter.js` |
| `/scripts/c/` | 1 | 1 | no | `js.monitor.azure.com/scripts/c/ms.analytics-web-4.min.js` |
| `/ssx/` | 1 | 1 | yes | `assets.targetimg1.com/ssx/ssx.mod.js?async` |
| `/v1/companies/` | 1 | 1 | no | `reveal.clearbit.com/v1/companies/reveal?variable=reveal&authorization=pk_7144fadb90a8fdd9c89e139` |
| `/webapps/r2-builds/br/` | 1 | 2 | no | `d3njjcbhbojbot.cloudfront.net/webapps/r2-builds/br/front-page/allStyles.1da19d4854c87960a79e.js` |
| `/webui/scripts/humansecurity/` | 1 | 1 | yes | `assets.targetimg1.com/webui/scripts/humansecurity/enforcer-jsref.prod.20260709-01.js` |
| `/webzj_cdn101/` | 1 | 1 | no | `urswebzj.nosdn.127.net/webzj_cdn101/message.js` |
| `/wel/surveys/wr_survey01/` | 1 | 1 | yes | `ec.europa.eu/wel/surveys/wr_survey01/wr_survey.js` |

The directories below are too generic to carry a rule — a pattern for `/js/` would fire on
half the web. They are listed only so the count above is not mistaken for a to-do list:
`/js/` (4).

A directory can stay unread while the technology is already detected through another signal.
That is not double coverage: the path rule earns its place only when a site exposes nothing
else — a Slack build under `/bv1-13-br/` or a Salesforce asset under `/digital/@sfdc-www/`
is often the only evidence a scan can pull from a static file.

## Build markers

Bundler runtimes announce themselves in inline script text, even when every file is
first-party: `webpackChunk` on a webpack build, `__vite__` on Vite, `_app/immutable` on
SvelteKit. A marker that appears on several sites and that no rule reads is a cheap, precise
`scripts` rule.

| Marker | Sites | In the library |
| --- | --- | --- |
| `__webpack_require__` | 1 | yes |
| `turbopack` | 1 | **no** |
| `__apollo_state__` | 1 | **no** |
