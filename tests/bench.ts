// Engine performance benchmark. Runs the real analyze() against synthetic
// signal sets shaped like a typical page and a heavy page.
import { analyze } from "@/engine";
import { loadDatabase } from "@/engine";
import type { PageSignals } from "@/engine";

const database = loadDatabase();

const SNIPPET = `
/*! library v3.4.1 | (c) vendor */
(function(global,factory){var modules={};function define(n,d){modules[n]=d}
define("core",function(){return {version:"3.4.1",name:"core"}});
var app={config:{debug:false,api:"https://api.example.com/v2"},boot:function(){return modules}};
global.App=app;})(window,function(){return {}});
`;

function scriptBody(times: number): string {
  return SNIPPET.repeat(times);
}

function signals(overrides: Partial<PageSignals>): PageSignals {
  return {
    url: "https://example.com/",
    meta: {},
    cookies: {},
    headers: {},
    scriptSrc: [],
    styleSrc: [],
    styleText: [],
    scriptText: [],
    scripts: [],
    protocol: "h2",
    js: {},
    runtime: {},
    dom: {},
    ...overrides,
  };
}

const typical = signals({
  headers: {
    server: ["nginx/1.24.0"],
    "x-powered-by": ["PHP/8.2.1"],
    "content-type": ["text/html; charset=utf-8"],
    "x-frame-options": ["SAMEORIGIN"],
  },
  meta: { generator: ["WordPress 6.5.2"], viewport: ["width=device-width"] },
  cookies: { wordpress_logged_in: [""], _ga: ["GA1.1.123"], PHPSESSID: [""] },
  scriptSrc: Array.from({ length: 40 }, (_, i) => `https://cdn.example.com/static/chunk-${i}.js`),
  styleSrc: Array.from({ length: 12 }, (_, i) => `https://cdn.example.com/static/style-${i}.css`),
  scriptText: Array.from({ length: 20 }, () => scriptBody(8)),
  styleText: Array.from({ length: 8 }, () => ".btn{color:red}.nav{display:flex}".repeat(60)),
  js: { "jQuery.fn.jquery": "3.7.1", "Vue.version": "3.4.29", "React.version": "18.2.0" },
  runtime: { vue: "3.4.29" },
  dom: { "#app": [{ attributes: { id: "app" }, text: "hello", properties: {} }] },
  text: "Welcome to our site. Powered by WordPress.",
  css: Array.from({ length: 200 }, (_, i) => `.c${i}{margin:0}`),
  xhr: ["api.example.com", "analytics.example.net"],
  comments: ["This site is built with WordPress"],
  robots: "User-agent: *\nDisallow: /admin",
});

const heavy = signals({
  headers: { server: ["nginx/1.24.0"], "x-powered-by": ["PHP/8.2.1"] },
  meta: { generator: ["WordPress 6.5.2"] },
  cookies: { wordpress_logged_in: [""], _ga: ["GA1.1.123"] },
  scriptSrc: Array.from({ length: 300 }, (_, i) => `https://cdn.example.com/a/b/c/chunk-${i}.js`),
  styleSrc: Array.from({ length: 80 }, (_, i) => `https://cdn.example.com/static/style-${i}.css`),
  // 50 bodies x ~300k chars: the cap the background worker enforces.
  scripts: Array.from({ length: 50 }, () => scriptBody(2200)),
  scriptText: Array.from({ length: 30 }, () => scriptBody(400)),
  styleText: Array.from({ length: 20 }, () => ".btn{color:red}.nav{display:flex}".repeat(400)),
  js: { "jQuery.fn.jquery": "3.7.1", "Vue.version": "3.4.29", "React.version": "18.2.0" },
  runtime: { vue: "3.4.29" },
  dom: Object.fromEntries(Array.from({ length: 120 }, (_, i) => [`#node-${i}`, [{ attributes: { id: `node-${i}` }, text: "x".repeat(400), properties: {} }]])),
  text: "lorem ipsum ".repeat(2000),
  css: Array.from({ length: 1500 }, (_, i) => `.c${i}{margin:0;padding:2px}`),
  xhr: Array.from({ length: 60 }, (_, i) => `api${i}.example.net`),
  comments: Array.from({ length: 40 }, () => "built with some platform"),
  robots: "User-agent: *\nDisallow: /admin",
});

function time(label: string, input: PageSignals, runs = 5) {
  const times: number[] = [];
  const before = process.memoryUsage().heapUsed;
  let last: ReturnType<typeof analyze> = [];
  for (let i = 0; i < runs; i += 1) {
    const start = performance.now();
    last = analyze(input, database);
    times.push(performance.now() - start);
  }
  const after = process.memoryUsage().heapUsed;
  const min = Math.min(...times);
  const max = Math.max(...times);
  const avg = times.reduce((a, b) => a + b, 0) / times.length;
  const payload = JSON.stringify(input).length;
  console.log(
    `${label}: avg ${avg.toFixed(1)}ms, min ${min.toFixed(1)}ms, max ${max.toFixed(1)}ms, ` +
      `signals ${(payload / 1024 / 1024).toFixed(1)}MB, detections ${last.length}, ` +
      `heap delta ${((after - before) / 1024 / 1024).toFixed(1)}MB`,
  );
  return { label, avg, min, max, payload, detections: last.length, heapDelta: after - before };
}

console.log(`technologies ${database.technologies.length}`);
time("typical", typical, 7);
time("heavy", heavy, 5);

// Matching cost isolated per channel.
const channels: Array<[string, PageSignals]> = [
  ["headers+meta+cookies+js", signals({ headers: heavy.headers, meta: heavy.meta, cookies: heavy.cookies, js: heavy.js })],
  ["script bodies only", signals({ scripts: heavy.scripts })],
  ["script urls only", signals({ scriptSrc: heavy.scriptSrc })],
  ["dom only", signals({ dom: heavy.dom })],
  ["text+css only", signals({ text: heavy.text, css: heavy.css })],
];
for (const [label, input] of channels) time(label, input, 5);
