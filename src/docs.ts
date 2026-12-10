// Plain API reference served at /. Keep this page focused on the HTTP contract.
import { AD_MAX, AD_MIN } from "./calendar.ts";
import { BS_MAX_YEAR, BS_MIN_YEAR, BS_PUBLISHED_MAX_YEAR } from "./bs-data.ts";

const escapeHtml = (value: string): string =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;").replace(/'/g, "&#39;");

type HighlightLang = "typescript" | "python" | "go" | "curl" | "json";

const KEYWORDS: Record<HighlightLang, ReadonlySet<string>> = {
  typescript: new Set(["const", "let", "var", "await", "async", "if", "else", "throw", "new", "return", "interface", "type", "import", "from", "export", "true", "false", "null", "undefined"]),
  python: new Set(["import", "from", "as", "with", "if", "else", "return", "def", "class", "for", "in", "True", "False", "None", "not", "and", "or"]),
  go: new Set(["package", "import", "func", "var", "const", "if", "else", "return", "defer", "for", "range", "type", "struct", "nil", "true", "false"]),
  curl: new Set(["curl"]),
  json: new Set(["true", "false", "null"]),
};

const TYPES: Record<HighlightLang, ReadonlySet<string>> = {
  typescript: new Set(["unknown", "string", "number", "boolean", "Error", "Response", "JSON"]),
  python: new Set(["json", "urlopen"]),
  go: new Set(["string", "any", "error", "int", "bool", "byte", "http", "json", "fmt", "log"]),
  curl: new Set(),
  json: new Set(),
};

/**
 * Tiny server-side highlighter for the snippets on this page. No dependency:
 * the examples are fixed strings, so a scanner for comments, strings, numbers
 * and identifiers is enough. Output is HTML-safe (every token is escaped).
 */
function highlight(code: string, lang: HighlightLang): string {
  const keywords = KEYWORDS[lang];
  const types = TYPES[lang];
  let html = "";
  let i = 0;
  const span = (cls: string, text: string): void => { html += `<span class="${cls}">${escapeHtml(text)}</span>`; };
  while (i < code.length) {
    const ch = code[i] ?? "";
    const rest = code.slice(i);
    // Comments: // in TS/Go, # in Python/curl.
    if ((lang === "typescript" || lang === "go") && rest.startsWith("//")) {
      const end = code.indexOf("\n", i);
      const stop = end === -1 ? code.length : end;
      span("tok-c", code.slice(i, stop));
      i = stop;
      continue;
    }
    if ((lang === "python" || lang === "curl") && ch === "#") {
      const end = code.indexOf("\n", i);
      const stop = end === -1 ? code.length : end;
      span("tok-c", code.slice(i, stop));
      i = stop;
      continue;
    }
    // Shell variables and curl flags.
    if (lang === "curl" && ch === "$") {
      const m = /^\$[A-Za-z_][A-Za-z0-9_]*/.exec(rest);
      if (m) { span("tok-v", m[0]); i += m[0].length; continue; }
    }
    if (lang === "curl" && rest.startsWith("--")) {
      const m = /^--[A-Za-z-]+/.exec(rest);
      if (m) { span("tok-v", m[0]); i += m[0].length; continue; }
    }
    // Strings (and template literals in the TS snippet).
    if (ch === '"' || ch === "'" || (ch === "`" && lang === "typescript")) {
      let j = i + 1;
      while (j < code.length && code[j] !== ch) { if (code[j] === "\\") j++; j++; }
      const stop = Math.min(j + 1, code.length);
      const text = code.slice(i, stop);
      const after = code.slice(stop).match(/^\s*:/);
      span(lang === "json" && after !== null ? "tok-p" : "tok-s", text);
      i = stop;
      continue;
    }
    // Numbers.
    const num = /^\d+(?:\.\d+)?/.exec(rest);
    if (num && !/[A-Za-z0-9_$]/.test(code[i - 1] ?? "")) {
      span("tok-n", num[0]);
      i += num[0].length;
      continue;
    }
    // Identifiers: keyword, type/builtin, function call, or plain.
    const ident = /^[A-Za-z_$][A-Za-z0-9_$]*/.exec(rest);
    if (ident) {
      const word = ident[0];
      const after = code.slice(i + word.length);
      if (keywords.has(word)) {
        if (lang === "curl") span("tok-f", word); else span("tok-k", word);
      } else if (types.has(word) || /^[A-Z]/.test(word)) {
        span("tok-t", word);
      } else if (/^\s*\(/.test(after)) {
        span("tok-f", word);
      } else {
        html += escapeHtml(word);
      }
      i += word.length;
      continue;
    }
    html += escapeHtml(ch);
    i++;
  }
  return html;
}

const conversionExample = (baseUrl: string): string => [
  'const apiBase = "' + baseUrl + '";',
  'const response = await fetch(apiBase + "/v1/conversions?bs=2081-01-01");',
  "if (!response.ok) throw new Error(`HTTP ${response.status}`);",
  "const conversion: unknown = await response.json();",
  "console.log(conversion);",
].join("\n");

const pythonExample = (baseUrl: string): string => [
  "import json",
  "from urllib.request import urlopen",
  "",
  'api_base = "' + baseUrl + '"',
  'url = api_base + "/v1/conversions?bs=2081-01-01"',
  "with urlopen(url) as response:",
  "    conversion = json.load(response)",
  'print(conversion["bs"], conversion["ad"])',
].join("\n");

const goExample = (baseUrl: string): string => [
  "package main",
  "",
  "import (",
  '\t"encoding/json"',
  '\t"fmt"',
  '\t"log"',
  '\t"net/http"',
  ")",
  "",
  "func main() {",
  '\tapiBase := "' + baseUrl + '"',
  '\tresp, err := http.Get(apiBase + "/v1/conversions?bs=2081-01-01")',
  '\tif err != nil { log.Fatal(err) }',
  "\tdefer resp.Body.Close()",
  '\tif resp.StatusCode != http.StatusOK { log.Fatalf("HTTP %s", resp.Status) }',
  "\tvar conversion map[string]any",
  "\tif err := json.NewDecoder(resp.Body).Decode(&conversion); err != nil { log.Fatal(err) }",
  '\tfmt.Println(conversion["bs"], conversion["ad"])',
  "}",
].join("\n");

const curlExample = (baseUrl: string): string => [
  'API_BASE="' + baseUrl + '"',
  'curl --fail-with-body "$API_BASE/v1/conversions?bs=2081-01-01"',
  "",
  `curl --fail-with-body -X POST "$API_BASE/v1/conversions" -H "content-type: application/json" -d '{"requests":[{"bs":"2081-01-01"},{"ad":"2024-04-13"}]}'`,
].join("\n");

function endpoint(method: "GET" | "POST", path: string, description: string, extra = ""): string {
  return `<article class="endpoint">` +
    `<h3><span class="method ${method.toLowerCase()}">${method}</span><code translate="no">${escapeHtml(path)}</code></h3>` +
    `<p>${description}</p>${extra}` +
    `</article>`;
}

function exampleBlock(id: string, language: string, code: string, lang: HighlightLang): string {
  return `<section class="example" id="${id}" aria-labelledby="${id}-title" hidden>` +
    `<h3 id="${id}-title">${language}</h3>` +
    `<pre tabindex="0" aria-label="${language} example"><code translate="no">${highlight(code, lang)}</code></pre></section>`;
}

const LANG_TABS: ReadonlyArray<readonly [id: string, label: string]> = [
  ["example-typescript", "TypeScript"],
  ["example-python", "Python"],
  ["example-go", "Go"],
  ["example-curl", "curl"],
];

function languageTabs(): string {
  const buttons = LANG_TABS.map(([id, label]) =>
    `<button type="button" class="lang-tab" aria-expanded="false" aria-controls="${id}">${label}</button>`,
  ).join("");
  return `<div class="lang-tabs" role="group" aria-label="Example language">${buttons}</div>`;
}

const dateResponse = {
  bs: "2081-01-01",
  bsDate: { year: 2081, month: 1, day: 1, monthEn: "Baishakh", monthNe: "वैशाख" },
  ad: "2024-04-13",
  weekday: 6,
  weekdayEn: "Saturday",
  weekdayNe: "शनिबार",
  formattedEn: "1 Baishakh 2081",
  formattedNe: "१ वैशाख २०८१",
  isSaturday: true,
  isProvisional: false,
};

const errorExample = [
  "{",
  '  "error": {',
  '    "code": "INVALID_DATE",',
  '    "message": "Date is outside the supported range",',
  '    "details": { "calendar": "BS" }',
  "  }",
  "}",
].join("\n");

export function docsPage(baseUrl: string): string {
  const dateJson = highlight(JSON.stringify(dateResponse, null, 2), "json");
  const lastAdDay = escapeHtml(AD_MAX);
  const firstAdDay = escapeHtml(AD_MIN);
  const bsMin = String(BS_MIN_YEAR);
  const bsMax = String(BS_MAX_YEAR);
  const publishedMax = String(BS_PUBLISHED_MAX_YEAR);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#0b0e13">
<meta name="description" content="Nepali Calendar API reference for Bikram Sambat and Gregorian date conversion, calendars, holidays, and date arithmetic.">
<title>Nepali Calendar API — Reference</title>
<style>
:root{color-scheme:dark;--bg:#0b0e13;--surface:#10151c;--line:#29313b;--text:#e5e9ef;--muted:#a1aab7;--link:#b4c7ff;--code:#c9d7f3;--green:#a6d6bd;--amber:#e5c889;font:15px/1.65 ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;scroll-behavior:smooth}
*{box-sizing:border-box}
html{background:var(--bg);scroll-padding-top:24px}
body{margin:0;background:var(--bg);color:var(--text);overflow-wrap:break-word;-webkit-tap-highlight-color:rgba(180,199,255,.18)}
a{color:var(--link);text-underline-offset:3px}
a:hover{color:#d7e1ff}
a:focus-visible,button:focus-visible,pre:focus-visible{outline:2px solid #b4c7ff;outline-offset:3px;border-radius:3px}
.skip-link{position:absolute;left:12px;top:-60px;padding:8px 12px;background:#e5e9ef;color:#0b0e13;z-index:2}
.skip-link:focus{top:12px}
.topbar{border-bottom:1px solid var(--line)}
.topbar-inner{max-width:1120px;margin:auto;padding:15px 24px;display:flex;align-items:center;justify-content:space-between;gap:20px}
.brand{display:flex;align-items:center;gap:11px;color:var(--text);text-decoration:none;font-weight:650}
.brand-mark{width:25px;height:25px;border:1px solid #66758e;border-radius:5px;display:grid;place-items:center;color:var(--link);font:600 13px/1 ui-monospace,SFMono-Regular,Consolas,monospace}
.top-meta{color:var(--muted);font-size:13px}
.layout{max-width:1120px;margin:0 auto;padding:38px 24px 80px;display:grid;grid-template-columns:190px minmax(0,760px);gap:58px;align-items:start}
.side{position:sticky;top:24px;padding-top:8px}
.side-label{margin:0 0 9px;color:var(--muted);font-size:11px;font-weight:700;letter-spacing:.09em;text-transform:uppercase}
.side nav{display:grid;gap:2px}
.side a{display:block;min-height:36px;padding:6px 9px;border-left:1px solid var(--line);color:var(--muted);font-size:13px;text-decoration:none}
.side a:hover{color:var(--text);border-left-color:var(--link)}
main{min-width:0}
h1,h2,h3{line-height:1.3;text-wrap:balance}
h1{font-size:32px;letter-spacing:-.035em;margin:0 0 8px}
h2{font-size:21px;letter-spacing:-.02em;margin:0 0 12px;padding-top:34px;scroll-margin-top:20px}
h3{font-size:15px;margin:0}
p{margin:8px 0 14px;color:#c1c8d2}
.intro{margin:0 0 24px;color:var(--muted)}
.base{padding:13px 15px;border:1px solid var(--line);border-radius:6px;background:var(--surface);margin:0 0 18px}
.base-label{display:block;color:var(--muted);font-size:12px;margin-bottom:4px}
code,pre{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.9em}
.base code{color:var(--code);overflow-wrap:anywhere}
.range{font-size:13px;color:var(--muted);margin:0}
.endpoint-list{border-top:1px solid var(--line)}
.endpoint{padding:15px 0;border-bottom:1px solid var(--line)}
.endpoint h3{display:flex;align-items:baseline;gap:10px;min-width:0}
.endpoint h3 code{min-width:0;color:var(--code);overflow-wrap:anywhere}
.endpoint p{margin:7px 0 0;color:var(--muted);font-size:14px}
.method{flex:none;min-width:43px;color:var(--green);font:700 11px/1.5 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.04em}
.method.post{color:var(--amber)}
.param-note{margin:8px 0 0 53px;color:var(--muted);font-size:13px}
.param-note code{color:var(--code)}
.note{border-left:2px solid #66758e;padding:8px 13px;margin:14px 0;color:var(--muted);font-size:13px}
.schema{margin:14px 0 0}
pre{margin:0;padding:15px;max-width:100%;overflow:auto;border:1px solid var(--line);border-radius:6px;background:var(--surface);color:var(--code);line-height:1.6;tab-size:2}
pre code{font-size:12.5px;white-space:pre}
.examples{display:grid;gap:14px}
.example h3{font-size:13px;color:var(--muted);font-weight:650;margin:0 0 7px}
.example[hidden]{display:none}
.lang-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}
.lang-tab{min-height:44px;padding:8px 18px;border:1px solid var(--line);border-radius:999px;background:var(--surface);color:var(--muted);font:inherit;font-size:13.5px;font-weight:600;cursor:pointer;touch-action:manipulation;transition:background-color 140ms ease,border-color 140ms ease,color 140ms ease}
.lang-tab:hover{background:#182030;color:var(--text);border-color:#3a465c}
.lang-tab:active{background:#1e2a3d}
.lang-tab.is-active,.lang-tab[aria-expanded="true"]{background:#24314a;border-color:#4a5a78;color:#fff}
.tok-k{color:#ff7b72}
.tok-s{color:#a5d6ff}
.tok-p{color:#7ee787}
.tok-n{color:#79c0ff}
.tok-c{color:#8b949e;font-style:italic}
.tok-f{color:#d2a8ff}
.tok-t{color:#ffa657}
.tok-v{color:#ffab70}
.field-table{width:100%;border-collapse:collapse;font-size:13px}
.field-table th,.field-table td{text-align:left;vertical-align:top;padding:8px 10px;border-bottom:1px solid var(--line)}
.field-table th{color:var(--muted);font-weight:600}
.field-table td:first-child{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:var(--code)}
.errors{margin-top:10px}
.footer{margin-top:36px;padding-top:14px;border-top:1px solid var(--line);color:var(--muted);font-size:12px}
.footer a{color:var(--muted)}
@media(max-width:760px){.layout{display:block;padding:24px 18px 56px}.side{position:static;padding:0 0 18px;border-bottom:1px solid var(--line)}.side nav{display:flex;flex-wrap:wrap;gap:4px 12px}.side a{padding:7px 0;border:0}.side-label{margin-bottom:4px}.topbar-inner{padding:12px 18px}h1{font-size:28px}}
@media(prefers-reduced-motion:reduce){:root{scroll-behavior:auto}.lang-tab{transition:none}}
</style>
</head>
<body>
<a class="skip-link" href="#content">Skip to content</a>
<header class="topbar"><div class="topbar-inner"><a class="brand" href="#top"><span class="brand-mark" aria-hidden="true">न</span><span>Nepali Calendar API</span></a><span class="top-meta">API Reference · v1</span></div></header>
<div class="layout" id="top">
<aside class="side"><p class="side-label">On this page</p><nav aria-label="Documentation sections">
<a href="#overview">Overview</a><a href="#dates">Dates</a><a href="#calendars">Calendars</a><a href="#holidays">Holidays</a><a href="#date-math">Date math</a><a href="#health">Health</a><a href="#response">Response</a><a href="#errors">Errors</a><a href="#examples">Examples</a>
</nav></aside>
<main id="content" tabindex="-1">
<section id="overview" aria-labelledby="page-title">
<h1 id="page-title">API Reference</h1>
<p class="intro">Convert Bikram Sambat (BS) and Gregorian (AD) dates, retrieve calendars and holidays, and calculate date differences.</p>
<div class="base"><span class="base-label">Base URL</span><code translate="no">${escapeHtml(baseUrl)}</code></div>
<p class="range">Date coverage: BS ${bsMin}–${bsMax}; AD ${firstAdDay}–${lastAdDay}. Calendar data is published through BS ${publishedMax}; later BS years are marked <code>isProvisional: true</code>.</p>
<p class="note">Requests and responses use JSON. Dates use <code>YYYY-MM-DD</code>. The API allows cross-origin requests and returns an ETag for cacheable responses.</p>
</section>

<section id="dates" aria-labelledby="dates-title"><h2 id="dates-title">Dates &amp; conversions</h2><div class="endpoint-list">
${endpoint("GET", "/v1/today", "Returns today in Nepal (Asia/Kathmandu, UTC+05:45), including <code>npDateTime</code>. Add <code>?date=YYYY-MM-DD</code> to look up an AD date; that response sets <code>npDateTime</code> to null.")}
${endpoint("GET", "/v1/dates/{bs|ad}/{YYYY-MM-DD}", "Converts one date. Set the calendar segment to <code>bs</code> or <code>ad</code>.")}
${endpoint("GET", "/v1/conversions", "Converts one date from query parameters. Use exactly one of <code>bs=YYYY-MM-DD</code>, <code>ad=YYYY-MM-DD</code>, or <code>year=…&amp;month=…&amp;day=…</code> (BS; month and day default to 1).")}
${endpoint("POST", "/v1/conversions", "Convert one date from <code>{\"bs\":\"2081-01-01\"}</code> or <code>{\"ad\":\"2024-04-13\"}</code>, or send a batch of 1–200 items using <code>{\"requests\":[{\"bs\":\"2081-01-01\"},{\"ad\":\"2024-04-13\"}]}</code>. Batch results are returned per item as <code>{ok:true,data}</code> or <code>{ok:false,error}</code>.")}
</div></section>

<section id="calendars" aria-labelledby="calendars-title"><h2 id="calendars-title">Calendars</h2><div class="endpoint-list">
${endpoint("GET", "/v1/calendars/{bsYear}", "Returns the 12 BS months with day counts and AD start/end dates. The response includes <code>daysInYear</code> and <code>isProvisional</code>.")}
${endpoint("GET", "/v1/calendars/{bsYear}/{bsMonth}", "Returns a month grid with BS and AD dates, Saturday flags, and holiday names. Weeks start Sunday by default.", '<p class="param-note"><code>weekStart</code>: 0–6, where 0 is Sunday and 6 is Saturday.</p>')}
</div></section>

<section id="holidays" aria-labelledby="holidays-title"><h2 id="holidays-title">Holidays</h2><div class="endpoint-list">
${endpoint("GET", "/v1/holidays/{bsYear}", "Returns holidays for a BS year, with <code>period</code>, <code>coverage</code>, and <code>pagination</code> metadata. <code>/v1/holidays?year={bsYear}</code> is also supported; without a year, the current BS year is used.", '<p class="param-note"><code>type</code>: public, optional, or local. <code>limit</code>: 1–366. <code>offset</code>: 0 or greater. Pagination returns <code>limit</code>, <code>offset</code>, and <code>totalItems</code>.</p>')}
</div><p class="note">Fixed-date holidays are computed across the supported range. Lunar festival dates are included only for the verified AD 2025–2027 period; check the response <code>coverage</code> field.</p></section>

<section id="date-math" aria-labelledby="date-math-title"><h2 id="date-math-title">Date math</h2><div class="endpoint-list">
${endpoint("GET", "/v1/date-shifts?bs={date}&days={n}", "Adds or subtracts days. Use <code>ad={date}</code> instead of <code>bs={date}</code> for an AD input. The response contains <code>input</code>, <code>daysAdded</code>, and <code>result</code>. The offset must be between −100000 and 100000.")}
${endpoint("GET", "/v1/date-differences?fromBs={date}&toBs={date}", "Returns the signed day difference, plus <code>weeks</code> and <code>remainderDays</code>. Use <code>fromAd</code> and <code>toAd</code> for AD dates.")}
</div></section>

<section id="health" aria-labelledby="health-title"><h2 id="health-title">Health</h2><div class="endpoint-list">
${endpoint("GET", "/health", "Returns service status, version, and current Nepal time.")}
</div><p class="note"><code>GET /</code> returns service metadata as JSON when the request does not accept HTML; a browser receives this documentation page.</p></section>

<section id="response" aria-labelledby="response-title"><h2 id="response-title">Date response</h2><p>Conversion endpoints return a date description. <code>/v1/today</code> adds <code>npDateTime</code> and <code>timezone</code>.</p><pre class="schema" tabindex="0" aria-label="Example date conversion response"><code>${dateJson}</code></pre>
<table class="field-table"><thead><tr><th>Field</th><th>Meaning</th></tr></thead><tbody>
<tr><td>bsDate</td><td>Numeric BS year, month, and day, plus English and Nepali month names.</td></tr>
<tr><td>weekday</td><td>Weekday number, where Sunday is 0 and Saturday is 6.</td></tr>
<tr><td>isSaturday</td><td>Whether the date is Saturday.</td></tr>
<tr><td>isProvisional</td><td>Whether the BS year is beyond the latest published year.</td></tr>
</tbody></table></section>

<section id="errors" aria-labelledby="errors-title"><h2 id="errors-title">Errors &amp; caching</h2><p>Errors use one JSON shape:</p><pre tabindex="0" aria-label="Example API error"><code translate="no">${highlight(errorExample, "json")}</code></pre>
<table class="field-table errors"><thead><tr><th>Status</th><th>Error codes</th><th>Meaning</th></tr></thead><tbody>
<tr><td>400</td><td><code>INVALID_DATE</code>, <code>INVALID_PARAMETER</code>, <code>MISSING_PARAMETER</code>, <code>INVALID_JSON</code>, <code>INVALID_REQUEST</code>, <code>OUT_OF_RANGE</code></td><td>Invalid or unsupported input.</td></tr><tr><td>404</td><td><code>NOT_FOUND</code></td><td>Unknown route.</td></tr><tr><td>405</td><td><code>METHOD_NOT_ALLOWED</code></td><td>Check the <code>Allow</code> header.</td></tr><tr><td>413</td><td><code>PAYLOAD_TOO_LARGE</code></td><td>Request body exceeds 64 KiB.</td></tr><tr><td>500</td><td><code>INTERNAL_ERROR</code></td><td>Internal error.</td></tr>
</tbody></table>
<p>Historical responses include <code>Cache-Control</code> and <code>ETag</code> headers. Send <code>If-None-Match</code> to revalidate; unchanged responses return <code>304</code>.</p></section>

<section id="examples" aria-labelledby="examples-title"><h2 id="examples-title">Examples</h2><p>Each example converts BS 2081-01-01 to AD. Choose a language to view its code.</p>
${languageTabs()}
<div class="examples">
${exampleBlock("example-typescript", "TypeScript", conversionExample(baseUrl), "typescript")}
${exampleBlock("example-python", "Python", pythonExample(baseUrl), "python")}
${exampleBlock("example-go", "Go", goExample(baseUrl), "go")}
${exampleBlock("example-curl", "curl", curlExample(baseUrl), "curl")}
</div></section>
<footer class="footer">Nepali Calendar API · <a href="/health">Service health</a></footer>
</main></div>
<noscript><style>.example[hidden]{display:block}.lang-tabs{display:none}</style></noscript>
<script>
(function () {
  var buttons = Array.prototype.slice.call(document.querySelectorAll(".lang-tab"));
  function setOpen(button, open) {
    var panel = document.getElementById(button.getAttribute("aria-controls"));
    button.setAttribute("aria-expanded", open ? "true" : "false");
    button.classList.toggle("is-active", open);
    if (panel) { panel.hidden = !open; }
  }
  function closeAll() {
    buttons.forEach(function (b) { setOpen(b, false); });
  }
  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      var wasOpen = button.getAttribute("aria-expanded") === "true";
      closeAll();
      if (!wasOpen) {
        setOpen(button, true);
        if (window.history && history.replaceState) {
          history.replaceState(null, "", "#" + button.getAttribute("aria-controls"));
        }
      } else if (window.history && history.replaceState) {
        history.replaceState(null, "", "#examples");
      }
    });
  });
  // Deep link: #example-python opens that snippet on load.
  var hash = (window.location.hash || "").slice(1);
  buttons.forEach(function (b) {
    if (b.getAttribute("aria-controls") === hash) { closeAll(); setOpen(b, true); }
  });
})();
</script>
</body>
</html>`;
}
