import { AD_MAX, AD_MIN } from "./calendar.ts";
import { BS_MAX_YEAR, BS_MIN_YEAR, BS_PUBLISHED_MAX_YEAR } from "./bs-data.ts";
import { escapeHtml, highlight, quickstart } from "./docs/code.ts";
import { client } from "./docs/client.ts";
import { copyButton, icon, type Icon } from "./docs/icons.ts";
import { landscape } from "./docs/landscape.ts";
import { endpoint, endpoints, fields, method } from "./docs/reference.ts";
import { styles } from "./docs/styles.ts";

const logo = `<svg width="34" height="34" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36">
  <rect x="1" y="4" width="34" height="31" rx="7" fill="#5146e5"/>
  <path stroke="#5146e5" stroke-width="4" stroke-linecap="round" d="M10 3v5m16-5v5"/>
  <path stroke="white" stroke-width="2.3" stroke-linecap="round" d="M10 5v3m16-3v3"/>
  <path fill="#fff" d="m4.5 28 8-12 3.2 4.3 6-9.3 10 17h-4.5l-5.6-9.5-2.1 3.3 1.8 3-2.1 3.2-6.7-6.1L8.7 28z"/>
</svg>`;
const errorExample = {
  error: {
    code: "INVALID_DATE",
    message: "Invalid AD date 2025-02-29",
    details: { calendar: "AD", year: 2025, month: 2, day: 29 },
  },
};

function link(id: string, glyph: Icon, label: string): string {
  return `<a href="#${id}"${id === "overview" ? ' aria-current="location"' : ""}>${icon(glyph)}${label}</a>`;
}

function navigation(): string {
  return `<nav aria-label="Documentation">
    <div class="group">Getting Started</div>
    ${link("overview", "book", "Overview")}
    ${link("quickstart", "rocket", "Quickstart")}
    ${link("basics", "layers", "API Basics")}
    <div class="group">API Reference</div>
    ${endpoints.map(entry => `<a href="#${entry.id}">${method(entry)}${entry.title}</a>`).join("")}
    <div class="group">Resources</div>
    ${link("response", "code", "Response Fields")}
    ${link("errors", "warning", "Error Handling")}
    ${link("caching", "database", "Caching")}
  </nav>`;
}

function heading(id: string, glyph: Icon, label: string): string {
  return `<h2><a href="#${id}">${icon(glyph, 24)}${label}</a></h2>`;
}

export function docsPage(baseUrl: string, version: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#ffffff">
<meta name="description" content="Try the Nepali Calendar API. Convert Bikram Sambat and Gregorian dates, get monthly calendars, look up holidays and calculate date differences.">
<title>Nepali Calendar API Documentation</title>
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(logo)}">
<script>try { if (localStorage.getItem("docs-theme") === "dark") document.documentElement.dataset.theme = "dark" } catch {}</script>
<style>${styles}</style>
<noscript><style>
button,.langs,.toolbar,.feedback{display:none!important}
.example pre[hidden]{display:block!important}
.editor pre:before{content:attr(aria-label);display:block;color:white}
@media(max-width:960px){.layout aside{display:block;position:static;height:auto;width:auto}.layout nav{display:flex;flex-wrap:wrap}.group{width:100%}}
</style></noscript>
</head>
<body>
<a class="skip-link" href="#content">Skip to content</a>
<header><div class="topbar">
  <button class="icon menu" aria-label="Open navigation" aria-haspopup="dialog">${icon("menu", 22)}</button>
  <a class="brand" href="#overview" translate="no">${logo}Nepali Calendar API<span>v${version}</span></a>
  <button class="search" aria-keyshortcuts="Control+k Meta+k" aria-haspopup="dialog">${icon("search")}<span>Search docs…</span><kbd aria-hidden="true">Ctrl&nbsp;K</kbd></button>
  <div class="tools">
    <a href="https://github.com/sandeshx2/nepali-calendar-api" class="github" aria-label="GitHub repository">${icon("github", 20)}<span translate="no">GitHub</span>${icon("arrow", 14)}</a>
    <button class="icon theme" aria-label="Dark mode" aria-pressed="false">${icon("moon", 20)}${icon("sun", 20)}</button>
  </div>
</div></header>
<div class="layout">
  <aside>${navigation()}</aside>
  <main id="content" tabindex="-1">
    <section id="overview" aria-labelledby="page-title">
      <div class="hero">
        ${landscape}
        <h1 id="page-title" translate="no">Nepali Calendar API</h1>
        <p>Convert between Bikram Sambat (BS) and Gregorian (AD) dates, get calendars, and find holidays in Nepal.</p>
        <div class="facts">
          <span>${icon("key", 16)}No API key</span>
          <span>${icon("code", 16)}JSON responses</span>
          <span>${icon("globe", 16)}CORS enabled</span>
        </div>
      </div>
      <div class="base">
        <span>${icon("globe", 17)}Base URL</span>
        <code translate="no">${escapeHtml(baseUrl)}</code>
        ${copyButton("base URL")}
      </div>
    </section>

    <section id="quickstart">
      ${heading("quickstart", "rocket", "Quickstart")}
      <p>Send <code translate="no">2082-01-01</code> BS to <code translate="no">/v1/conversions</code> and read the Gregorian date from <code translate="no">ad</code>.</p>
      ${quickstart(baseUrl)}
      <h3>Offline JavaScript and TypeScript</h3>
      <p>Install the same calendar functions from GitHub to run them locally. Python, Go and other HTTP clients can use the examples above without installing a package.</p>
      <div class="editor"><pre tabindex="0"><code translate="no">npm install github:sandeshx2/nepali-calendar-api#v${version}</code></pre></div>
      <div class="editor"><pre tabindex="0"><code translate="no">${highlight('import { convertBs } from "nepali-calendar-api";\nconsole.log(convertBs(2082, 1, 1).ad); // "2025-04-14"', "typescript")}</code></pre></div>
      <p><a href="https://github.com/sandeshx2/nepali-calendar-api#install-from-github">Package and browser examples</a></p>
    </section>

    <section id="basics">
      ${heading("basics", "layers", "API Basics")}
      <p>Use the base URL above with any path below. You can edit a request and select <strong>Run</strong> to see the JSON response.</p>
      ${fields([
        ["Dates", 'Use <code translate="no">YYYY-MM-DD</code> with two digits for the month and day. Use <code translate="no">bs</code> for Bikram Sambat or <code translate="no">ad</code> for Gregorian.'],
        ["Supported range", `BS ${BS_MIN_YEAR}–${BS_MAX_YEAR} covers AD ${AD_MIN} to ${AD_MAX}. Years after BS ${BS_PUBLISHED_MAX_YEAR} are projections. Check <code translate="no">isProvisional</code> before relying on those dates.`],
        ["Browser access", "You can call the API from any origin without signing in. Use GET for lookups and POST for JSON conversions."],
      ])}
    </section>

    ${endpoints.map(endpoint).join("\n")}

    <section id="response">
      ${heading("response", "code", "Response Fields")}
      <p>A single conversion returns both calendars. See the <a href="#quickstart">Quickstart response</a> for a complete example.</p>
      ${fields([
        ["bs, ad", 'The same day in both calendars, formatted as <code translate="no">YYYY-MM-DD</code>.'],
        ["bsDate", 'Numeric year, month and day with English and Nepali month names in <code translate="no">monthEn</code> and <code translate="no">monthNe</code>.'],
        ["weekday", 'Sunday is 0 and Saturday is 6. Use <code translate="no">weekdayEn</code> and <code translate="no">weekdayNe</code> for the names.'],
        ["tithi", "Lunar day at Kathmandu sunrise. Includes number (1–15), nameEn, nameNe, pakshaEn and pakshaNe. Day 15 is Purnima in Shukla and Ausi in Krishna."],
        ["formattedEn, formattedNe", 'BS date in English and Nepali, such as “1 Baishakh 2082” and <span lang="ne">“१ वैशाख २०८२”</span>.'],
        ["isSaturday", "True when the date falls on Saturday."],
        ["isProvisional", `True for conversions after BS ${BS_PUBLISHED_MAX_YEAR}. The published calendar may change these dates.`],
      ])}
    </section>

    <section id="errors">
      ${heading("errors", "warning", "Error Handling")}
      <p>Check the HTTP status, then use <code translate="no">error.code</code> to handle the failure. For example, sending <code translate="no">?ad=2025-02-29</code> returns HTTP 400. The <code translate="no">details</code> field is optional.</p>
      <pre class="editor" tabindex="0" aria-label="Example error response"><code translate="no">${highlight(JSON.stringify(errorExample, null, 2), "json")}</code></pre>
      ${fields([
        ["400 INVALID_DATE", "Check the date format and number of days in the month."],
        ["400 OUT_OF_RANGE", 'Choose a date within the <a href="#basics">supported range</a>.'],
        ["400 MISSING_PARAMETER", "Include all required fields. For differences, send both dates in the same calendar."],
        ["400 INVALID_PARAMETER", "Check the parameter type, spelling and allowed values."],
        ["400 INVALID_JSON", "Send valid JSON with double quotes and no trailing commas."],
        ["400 INVALID_REQUEST", "Send at least 1 and at most 200 dates per batch."],
        ["404 NOT_FOUND", 'Check the path and the <code translate="no">/v1</code> prefix.'],
        ["405 METHOD_NOT_ALLOWED", 'Use a method listed in the <code translate="no">Allow</code> response header.'],
        ["413 PAYLOAD_TOO_LARGE", "Split the body into requests of at most 64&nbsp;KiB each."],
        ["500 INTERNAL_ERROR", 'Retry later. If the problem persists, check <a href="#health">service health</a>.'],
      ])}
    </section>
    <section id="caching">
      ${heading("caching", "database", "Caching")}
      <p>Follow the <code translate="no">Cache-Control</code> header for each response. For example, today’s date stays fresh for 60 seconds. A single conversion stays fresh for 24 hours for published dates or 1 hour for provisional dates.</p>
      <p>To revalidate a cached response, send its <code translate="no">ETag</code> in the <code translate="no">If-None-Match</code> header. If the API returns <code translate="no">304 Not Modified</code>, reuse your saved body.</p>
    </section>
    <footer><a href="#overview">Back to Overview ↑</a><a href="/health">Service Health ${icon("arrow", 14)}</a></footer>
  </main>
</div>
<dialog id="navigation" aria-label="Navigation">
  <div class="dialog-bar">Documentation<button class="icon" aria-label="Close navigation">${icon("close")}</button></div>
</dialog>
<dialog id="search" aria-label="Search documentation">
  <div class="dialog-bar">${icon("search", 21)}<input type="search" name="search" aria-label="Search documentation" placeholder="Search docs, e.g. holidays…" autocomplete="off" spellcheck="false"><button class="icon" aria-label="Close search">${icon("close")}</button></div>
  <div class="results"></div>
  <p role="status" aria-live="polite" hidden>No matches. Try a date, calendar or endpoint name.</p>
</dialog>
<div class="notice" role="status" aria-live="polite"></div>
<script>${client}</script>
</body>
</html>`;
}
