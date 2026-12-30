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
    <div class="group">Getting started</div>
    ${link("overview", "book", "Overview")}
    ${link("quickstart", "rocket", "Convert a date")}
    ${link("basics", "layers", "Date format and range")}
    <div class="group">Endpoints</div>
    ${endpoints.map(entry => `<a href="#${entry.id}">${method(entry)}${entry.title}</a>`).join("")}
    <div class="group">Reference</div>
    ${link("response", "code", "Date fields")}
    ${link("errors", "warning", "Errors")}
    ${link("caching", "database", "Caching")}
    ${link("offline", "terminal", "Offline package")}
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
<meta name="description" content="Convert Bikram Sambat and Gregorian dates, build Nepali calendars, and look up tithi and holidays. Try the API or use the offline JavaScript package.">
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
        <p>Convert dates between Bikram Sambat (BS) and Gregorian (AD). Look up the tithi and holidays for a day or a month.</p>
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
      ${heading("quickstart", "rocket", "Convert a date")}
      <p>Select <strong>Run</strong> to convert Nepali New Year (2082-01-01 BS). The <code translate="no">ad</code> field gives the Gregorian date, <code translate="no">2025-04-14</code>.</p>
      ${quickstart(baseUrl)}
      <p><a href="#conversions">Convert back to BS</a> or <a href="#offline">use the offline JavaScript package</a>.</p>
    </section>

    <section id="basics">
      ${heading("basics", "layers", "Date format and range")}
      ${fields([
        ["YYYY-MM-DD", 'Use two digits for the month and day, as in <code translate="no">bs=2082-01-01</code> or <code translate="no">ad=2025-04-14</code>.'],
        ["Supported dates", `BS ${BS_MIN_YEAR}–${BS_MAX_YEAR} covers ${AD_MIN} through ${AD_MAX} AD.`],
        ["Provisional dates", `Dates from BS ${BS_PUBLISHED_MAX_YEAR + 1} onward are estimates. Look for <code translate="no">isProvisional: true</code> in conversions and calendars.`],
      ])}
    </section>

    ${endpoints.map(endpoint).join("\n")}

    <section id="response">
      ${heading("response", "code", "Date fields")}
      <p>Look for these fields in a <a href="#quickstart">conversion</a>, in <a href="#today">today’s date</a>, or under <code translate="no">result</code> when you <a href="#date-shifts">add or subtract days</a>.</p>
      ${fields([
        ["bs, ad", 'The same day in both calendars, in <code translate="no">YYYY-MM-DD</code> format.'],
        ["bsDate", 'BS year, month and day as numbers, plus the month names in <code translate="no">monthEn</code> and <code translate="no">monthNe</code>.'],
        ["formattedEn, formattedNe", 'The BS date in English and Nepali, such as “1 Baishakh 2082” and <span lang="ne">“१ वैशाख २०८२”</span>.'],
        ["weekday", 'A number from 0 (Sunday) to 6 (Saturday). Use <code translate="no">weekdayEn</code> or <code translate="no">weekdayNe</code> for the name.'],
        ["isSaturday", 'True when <code translate="no">weekday</code> is 6.'],
        ["isProvisional", `True for <a href="#basics">estimated dates</a> from BS ${BS_PUBLISHED_MAX_YEAR + 1} onward.`],
        ["tithi", 'The lunar day at sunrise in Kathmandu. You can also find it in each date cell of a <a href="#month">month grid</a>.'],
      ])}
      <h3 id="tithi">Tithi at sunrise</h3>
      <p>Each half of the lunar month (paksha) has 15 tithis. When <code translate="no">number</code> is 15, the name depends on <code translate="no">pakshaEn</code>. Shukla ends with Purnima and Krishna ends with Ausi. Use <code translate="no">nameNe</code> and <code translate="no">pakshaNe</code> for the Nepali names.</p>
      <p>For <a href="/v1/conversions?ad=2025-03-29">March 29, 2025</a>, <code translate="no">nameEn</code> stays Ausi (<span lang="ne">औँसी</span>) all day. A published panchang may differ if the tithi changes near sunrise.</p>
    </section>

    <section id="errors">
      ${heading("errors", "warning", "Errors")}
      <p>Handle failures by <code translate="no">error.code</code>. Read <code translate="no">error.message</code> for the reason. Some errors include <code translate="no">error.details</code>.</p>
      <p>For example, <a href="/v1/conversions?ad=2025-02-29">February 29, 2025</a> returns HTTP 400 because 2025 was not a leap year.</p>
      <pre class="editor" tabindex="0" aria-label="Example error response"><code translate="no">${highlight(JSON.stringify(errorExample, null, 2), "json")}</code></pre>
      ${fields([
        ["400 INVALID_DATE", "Check the date format and number of days in the month."],
        ["400 OUT_OF_RANGE", 'Choose a date within the <a href="#basics">supported range</a>.'],
        ["400 MISSING_PARAMETER", 'Supply the missing field. For a <a href="#date-differences">date difference</a>, use a matching pair of BS or AD dates.'],
        ["400 INVALID_PARAMETER", "Check the parameter’s type and allowed values."],
        ["400 INVALID_JSON", "Send valid JSON with double quotes and no trailing commas."],
        ["400 INVALID_REQUEST", "Send 1–200 dates per batch."],
        ["404 NOT_FOUND", 'Check the path and the <code translate="no">/v1</code> prefix.'],
        ["405 METHOD_NOT_ALLOWED", 'Use a method listed in the <code translate="no">Allow</code> response header.'],
        ["413 PAYLOAD_TOO_LARGE", "Limit each request body to 64&nbsp;KiB."],
        ["500 INTERNAL_ERROR", 'Check <a href="#health">service health</a> and try again later.'],
      ])}
    </section>
    <section id="caching">
      ${heading("caching", "database", "Caching")}
      <p>Check <code translate="no">Cache-Control</code> for how long to keep a response. Cache today’s date for 60 seconds. For a single conversion, cache published dates for 24 hours and provisional dates for 1 hour.</p>
      <p>To check for changes, send the previous <code translate="no">ETag</code> in the <code translate="no">If-None-Match</code> header. On <code translate="no">304 Not Modified</code>, reuse the saved response.</p>
    </section>
    <section id="offline">
      ${heading("offline", "terminal", "Offline package")}
      <p>Install the JavaScript package from GitHub. It includes TypeScript types and the calendar data, so you can convert dates without a network connection.</p>
      <pre class="editor" tabindex="0"><code translate="no">npm install github:sandeshx2/nepali-calendar-api#v${version}</code></pre>
      <p>Pass the year, month and day as numbers. Months start at 1.</p>
      <pre class="editor" tabindex="0"><code translate="no">${highlight('import { convertBs, convertAd } from "nepali-calendar-api";\n\nconsole.log(convertBs(2082, 1, 1).ad);   // "2025-04-14"\nconsole.log(convertAd(2025, 4, 14).bs);  // "2082-01-01"', "typescript")}</code></pre>
      <p>See the <a href="https://github.com/sandeshx2/nepali-calendar-api#install-from-github">README</a> for browser imports and more examples.</p>
    </section>
    <footer><a href="#overview">Back to top ↑</a><a href="/health">Service health ${icon("arrow", 14)}</a></footer>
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
