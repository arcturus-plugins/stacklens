// Library, not a command: imported by audit-analysis.mjs and diagnose-misses.mjs.
// Cross-vendor naming equivalences used only when comparing StackLens against
// an external baseline. These are comparison helpers, never rule data: nothing
// here changes what StackLens detects, it only stops the report from listing the
// same product twice under two vendor spellings.
//
// Keys and values are normalised the same way the reports normalise names:
// lower-case, alphanumerics only.

const GROUPS = [
  ["vuejs", "vue"],
  ["reactjs", "react"],
  ["nextjs", "next"],
  ["nuxtjs", "nuxt"],
  ["angularjs", "angular"],
  ["nodejs", "node"],
  ["microsoftaspnet", "aspnet"],
  ["apachehttpserver", "apache"],
  ["springboot", "spring"],
  ["adobeexperiencemanager", "aem"],
  ["metapixel", "facebookpixel"],
  ["linkedininsighttag", "linkedininsight"],
  ["xpixel", "twitterpixel", "twitterads"],
  ["webappmanifest", "pwa"],
  ["human", "perimeterx"],
  ["googleads", "googleadsconversiontracking", "googleadsconversion"],
  ["googlefontapi", "googlefonts"],
  ["binguet", "microsoftadvertising"],
  ["pinteresttag", "pinterestconversiontag", "pinterestads"],
  ["snapchatpixel", "snappixel"],
  ["redditpixel", "redditads"],
  ["newrelicbrowser", "newrelic"],
  ["adobeexperienceplatformlaunch", "adobelaunch"],
  ["onetrust", "onetrustcookieconsent"],
  ["microsoftclarity", "clarity"],
  ["cloudflarewebanalytics", "cloudflarebrowserinsights"],
  ["googleidentity", "googlesignin"],
  ["googleadmanager", "googlepublishertag"],
  ["snowplow", "snowplowanalytics"],
  ["datadogrum", "datadog"],
  ["adobetarget", "adobetargeting"],
];

export const ALIASES = new Map<string, string[]>();
for (const group of GROUPS) {
  for (const key of group) ALIASES.set(key, group);
}

/** All normalised names that should be treated as the same product. */
export function keysFor(name: string): string[] {
  const key = String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  return ALIASES.get(key) ?? [key];
}

/** Pick the equivalent name StackLens would use, if the baseline name differs. */
export function aliasOf(name: string): string[] | null {
  const keys = keysFor(name);
  return keys.length > 1 ? keys : null;
}
