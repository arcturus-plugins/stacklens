# Rules pending verification

A rule is listed here when it is shipped but was **not** confirmed against a real page during this run. The full sample that was verified is: wordpress.org, drupal.org, getbootstrap.com, tailwindcss.com, jquery.com, cn.vuejs.org, element-plus.org, naiveui.com, react.dev, angular.dev, svelte.dev, nextjs.org, nuxt.com, astro.build, vite.dev, bilibili.com, aliyun.com, tencent.com, shopify.com, gitee.com, oschina.net, php.net, python.org, docs.djangoproject.com and laravel.com.

Everything outside that list should be treated as "written from documentation, not yet seen live".

## Chinese enterprise software (`servers2.json`)

No public sample was reachable for these, and most only expose their fingerprints inside an authenticated console. They are kept because the paths and cookie names are documented by the vendors, but each one needs a real deployment before it can be trusted:

- Weaver E-cology, Weaver E-office, Seeyon A8, Landray EKP, Tongda OA, Wanhu OA
- Kingdee EAS, Kingdee K3 Cloud, Yonyou NC, Yonyou U8 Cloud
- FineReport, FineBI, Smartbi, Forguncy, Jiandaoyun, Mingdao Cloud, H3Yun, Aliwork Yida
- TongWeb, Apusic, BES, InforSuite

## Domestic CDN and WAF vendors (`infra2.json`, `security.json`)

Header names are documented but the exact spelling varies between product generations:

- Wangsu (`Server: WangSu`), ChinaCache, Yunjiasu, Jiasule, 360 Website Guard, Anquanbao, BT WAF
- Alibaba Cloud WAF (`acw_tc` is also used by other products in the same family), Dingxiang, Shumei, Tencent Captcha, Alibaba Cloud Captcha

`Alibaba Cloud WAF` was seen live on aliyun.com and is confirmed; the others are not.

## Business SDKs and players (`media.json`)

- Agora, TRTC, Aliyun RTS, NetEase NIM, Easemob, RongCloud, ZEGO, Janus
- Aliplayer (path verified against the documented `prismplayer/<version>` layout), TCPlayer, XGPlayer, Qiniu Player, DPlayer, ArtPlayer
- Bilibili Player, Tencent Video, Youku, iQIYI iframe embeds
- WeCom JS-SDK, DingTalk JSAPI, Feishu SDK, WeChat JS-SDK, Alipay JSAPI, UnionPay, JD Pay
- SuperMap, Tianditu, ArcGIS, Cesium, OpenLayers

## Design systems and admin templates (`libs2.json`)

Shoelace, Onsen UI, Framework7, Nebular, Clarity, CoreUI, AdminLTE, Carbon Design System, Blueprint, Mantine, Vaadin, Syncfusion, Wijmo, Pico CSS, OpenUI5, ZK Framework, PrimeFaces, JSF, GWT.

GWT, JSF and Vaadin are structurally reliable (generated file names, `javax.faces.ViewState`), the class-prefix ones are not: a project can ship `cds--` or `clr-` classes without using the whole kit.

## SaaS and marketing tags (`apps.json`)

Loader domains change. These were taken from current vendor documentation and should be re-checked periodically:

- Adobe Analytics, Adobe Experience Platform Launch, Tealium, mParticle, RudderStack, Snowplow, Ensighten, PostHog, Lucky Orange, Qualtrics, SurveyMonkey, Bing UET, Azure Application Insights
- Ocean Engine, Tencent Ads, Alimama, Baidu Union
- Yotpo, Trustpilot, Bazaarvoice, Attentive, Privy, OptinMonster, Sumo, Hello Bar, Unbounce, Instapage, Leadpages, Typeform, Jotform, Wufoo, Calendly, Chili Piper, Oracle Eloqua, Salesforce Marketing Cloud
- Help Scout, Gorgias, Kustomer, LivePerson, Zoho SalesIQ, Salesforce Embedded Service
- Shopline, Shoplazza, Haravan, Shop Pay, Recharge, Amazon Pay, Google Pay, Apple Pay, Affirm, Sezzle, Paystack, Flutterwave
- SuperTokens, Logto, Casdoor

## Self-hosted tooling (`ops.json`)

Jenkins, GitLab, Gitea, Grafana, Kibana, Zabbix, phpMyAdmin, Adminer, Nextcloud, ownCloud, Harbor. These fire on admin consoles rather than content sites, so the automated sample never touches them.

## Confirmed by the 121-site acceptance pass

The live acceptance run (`pnpm audit:live`, results in `docs/live-acceptance.md`) confirmed these rules on real pages, including the ones added during the pass itself: HTTP/3 (`alt-svc`), Amazon Web Services, Tailwind CSS (`--tw-`), Sentry (`__SENTRY__`), Adobe Target (`adobe.target`), Adobe Analytics, Adobe Experience Platform Launch (`_satellite`), Adobe Client Data Layer, Tealium (`utag`), Kaltura, Brightcove, Hammer.js, crypto-js, comScore, Parse.ly, Prebid, Quora Pixel, Lucide, Swiper, Radix UI, Kasada, PerimeterX, Google Fonts, Next.js (`next.version`), styled-components (`data-styled-version`), jQuery Migrate (`?ver=`), Marketo (`munchkin/<n>/`), Astro and Typecho generator meta.

Not covered by that pass: the remaining rules in `servers2.json`, `infra2.json` and `security.json` still have no public sample (see below), and the long tail the benchmark detected but we deliberately do not ship is listed in `docs/live-audit-diagnosis.md`.

## Domestic frontend candidates checked but not written (2026-12-06)

Each of these was probed on a live page; the expected marker never appeared, so no rule was invented.

- **Taro** — taro-ui.jd.com and nutui.jd.com both render custom classes only; neither `taro_page` / `taro-tabbar` nor `__taroAppConfig` showed up.
- **ice.js** — v3.ice.work is a Docusaurus site and ice.alibaba.com now serves an error interstitial; `__ICE_APP_CONTEXT__` was not observed anywhere.
- **Mint UI, Cube UI, Amaze UI, Frozen UI** — the surviving docs domains no longer ship the libraries' own classes (`mint-*`, `cube-*`, `am-*`, `fz-*`); Amaze UI's domain serves an expired-certificate interstitial.
- **Ant Design Mobile** — `mobile.ant.design` renders its demos in iframes, so the top document only contains the docs shell (`adm-doc-*`), not `.adm-button`.
- **Streamlit** — no public app answered during the run; the candidate markers are `.stApp` / `data-testid="stApp"`.
- **Django REST framework** — the browsable API's `#api-root` needs a reachable public deployment.
- **Sinatra** — `rack.session` is set by any Rack app, so it cannot stand on its own.

## Technologies deliberately absent

These belong to the requested ecosystem but expose nothing a browser can observe, so no rule was invented for them. They are still reported indirectly when a detectable product implies them:

- Persistence and ORM: MyBatis, MyBatis-Plus, Hibernate, JPA
- RPC and messaging: Dubbo, gRPC, Kafka, RocketMQ, RabbitMQ (only the management console path is detected), Seata
- Governance: Nacos (console path only), Sentinel, Spring Cloud, Spring Cloud Alibaba
- Frameworks with no client surface: JFinal, RuoYi, JeecgBoot (only its asset prefix and `/jeecg-boot/` path), ThinkPHP (only when it echoes `X-Powered-By`)
- Build-time only tools: Sass, Less (unless `less.js` runs in the browser), PostCSS, Autoprefixer, SWC, Turbopack, TypeScript
- Languages: Rust, Kotlin, Scala, Elixir, Clojure, C#, Dart — a page cannot disclose its backend language reliably

Adding a rule for any of these would mean guessing, which the project forbids.

## Signatures deliberately not broadened

A live comparison against the benchmark produced four cases where the wider signature would have raised coverage but lowered correctness. Each was checked against the page itself and left narrow; the evidence is in `docs/false-positive-cases.md` §7.

- Floodlight is `doubleclick.net/activity[;?]`, not the whole `.doubleclick.net` domain — that domain also serves Google Ads conversion, GA4 collect and Ad Manager.
- AngularJS needs `angular.version.full` or an `ng-*` attribute; a bare, empty `window.angular` was observed on four sites and is not AngularJS.
- Underscore stays on its own asset names plus `_.VERSION`, which lodash also defines.
- Akamai mPulse stays on `go-mpulse.net` assets; `BOOMR` alone is Boomerang, which has its own entry.
