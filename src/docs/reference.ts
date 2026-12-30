import { BS_MAX_YEAR, BS_MIN_YEAR } from "../bs-data.ts";
import { escapeHtml, output, runButton } from "./code.ts";
import { copyButton } from "./icons.ts";

type Fields = [string, string][];

interface Endpoint {
  id: string;
  title: string;
  path: string;
  description: string;
  parameters?: Fields;
  body?: unknown;
}

export const endpoints: Endpoint[] = [
  {
    id: "today", title: "Today in Nepal", path: "/v1/today",
    description: 'Get today’s BS and AD dates. Read <code translate="no">npDateTime</code> for the local time in Kathmandu (UTC+05:45).',
    parameters: [["date", 'Optional AD date. For a lookup such as <code translate="no">?date=2025-03-29</code>, <code translate="no">npDateTime</code> is <code translate="no">null</code>.']],
  },
  {
    id: "conversions", title: "Convert by query", path: "/v1/conversions?ad=2025-04-14",
    description: 'Edit the date and select <strong>Run</strong>. Use one of these inputs to get the <a href="#response">date in both calendars</a>.',
    parameters: [
      ["ad", 'Gregorian date, for example <code translate="no">2025-04-14</code>.'],
      ["bs", 'Bikram Sambat date, for example <code translate="no">2082-01-01</code>.'],
      ["year, month, day", 'BS numbers. Month and day default to 1, so <code translate="no">?year=2082</code> gives the first day of BS 2082.'],
    ],
  },
  {
    id: "convert-date", title: "Convert by path", path: "/v1/dates/ad/2025-04-14",
    description: 'Put the calendar and date in the path. You get the same fields as a <a href="#conversions">query</a>.',
    parameters: [
      ["calendar", 'Use <code translate="no">ad</code> or <code translate="no">bs</code> for the input calendar.'],
      ["date", 'Use <code translate="no">YYYY-MM-DD</code>, as in <code translate="no">/v1/dates/bs/2082-01-01</code>.'],
    ],
  },
  {
    id: "batch", title: "Batch conversion", path: "/v1/conversions",
    description: 'Send 1–200 dates with <code translate="no">Content-Type: application/json</code>. You can mix BS and AD dates in the same batch.',
    body: { requests: [{ bs: "2082-01-01" }, { ad: "2025-10-02" }] },
    parameters: [
      ["requests", 'Send the array in <code translate="no">requests</code> or as the entire request body.'],
      ["results", 'Results follow the input order. Check each item’s <code translate="no">ok</code> field even on HTTP 200. Read <code translate="no">data</code> for a valid date or <a href="#errors">error</a> for a failed conversion.'],
      ["Single date", 'Send one object, such as <code translate="no">{"bs":"2082-01-01"}</code> or <code translate="no">{"year":2082}</code>, to get the <a href="#response">date fields</a> without a results array.'],
    ],
  },
  {
    id: "month", title: "Month grid", path: "/v1/calendars/2082/1?weekStart=0",
    description: 'Use <code translate="no">weeks</code> to draw a calendar. Each row has seven cells. A <code translate="no">null</code> cell falls outside the month.',
    parameters: [
      ["bsYear, bsMonth", "Use a BS year and a month from 1 (Baishakh) to 12 (Chaitra)."],
      ["weekStart", "Use 0 (Sunday) through 6 (Saturday). The default is 0. Set weekStart=1 for Monday."],
      ["Date cells", 'Each date includes <code translate="no">bs</code>, <code translate="no">ad</code>, <a href="#tithi">tithi</a> and <code translate="no">isSaturday</code>. On holidays, <code translate="no">holidays</code> lists the names.'],
    ],
  },
  {
    id: "year", title: "Year summary", path: "/v1/calendars/2082",
    description: 'Read <code translate="no">daysInYear</code> for the total. Each entry in <code translate="no">months</code> gives the month’s English and Nepali names, day count, and first and last AD dates.',
    parameters: [["bsYear", `Choose a BS year from ${BS_MIN_YEAR} to ${BS_MAX_YEAR}.`]],
  },
  {
    id: "holidays", title: "Holidays", path: "/v1/holidays/2082?type=public&limit=5",
    description: 'List holidays by date. This example returns the first five public holidays in BS 2082.',
    parameters: [
      ["bsYear", 'Use <code translate="no">/v1/holidays/2082</code> or <code translate="no">/v1/holidays?year=2082</code>. Omit the year for the current BS year.'],
      ["type", 'Filter by <code translate="no">public</code>, <code translate="no">optional</code> or <code translate="no">local</code>. Omit this filter for all types.'],
      ["limit, offset", 'Set the page size (1–366) and the number of matches to skip (default 0). Try <code translate="no">limit=5&amp;offset=5</code> for the next five.'],
      ["count", 'The number of holidays on this page. Use <code translate="no">pagination.totalItems</code> for the total across all pages.'],
      ["coverage", 'Fixed holidays cover all supported years. Lunar festivals such as Dashain and Tihar cover January 1, 2025 through April 13, 2027. <code translate="no">coverage.isInRange</code> is true even if only part of the BS year falls in that period.'],
    ],
  },
  {
    id: "date-shifts", title: "Add or subtract days", path: "/v1/date-shifts?bs=2082-01-01&days=7",
    description: 'Read <code translate="no">result</code> for the new date. Adding seven days to 2082-01-01 BS gives 2082-01-08 BS (April 21, 2025).',
    parameters: [
      ["bs or ad", 'Starting date in <code translate="no">YYYY-MM-DD</code> format.'],
      ["days", 'An integer from −100,000 to 100,000. Use a negative number to subtract days. Both dates must be in the <a href="#basics">supported range</a>.'],
    ],
  },
  {
    id: "date-differences", title: "Days between dates", path: "/v1/date-differences?fromAd=2025-04-14&toAd=2025-04-24",
    description: 'April 14 to April 24 is 10 days. The response splits this into <code translate="no">weeks: 1</code> and <code translate="no">remainderDays: 3</code>. Swap the dates to get <code translate="no">days: -10</code>.',
    parameters: [
      ["fromAd, toAd", "Start and end dates in AD."],
      ["fromBs, toBs", "Start and end dates in BS. Use the same calendar for both dates."],
    ],
  },
  {
    id: "health", title: "Health check", path: "/health",
    description: 'Check <code translate="no">ok</code>, <code translate="no">version</code> and the time in Nepal (<code translate="no">timeNp</code>). For a list of routes, send <code translate="no">GET /</code> with <code translate="no">Accept: application/json</code>.',
  },
];

export function method(endpoint: Endpoint): string {
  return endpoint.body
    ? '<span class="method post" translate="no">POST</span>'
    : '<span class="method" translate="no">GET</span>';
}

export function fields(rows: Fields): string {
  return `<dl>${rows.map(([key, value]) =>
    `<div><dt translate="no">${key}</dt><dd>${value}</dd></div>`
  ).join("")}</dl>`;
}

export function endpoint(entry: Endpoint): string {
  const { id, title, path, description, body, parameters } = entry;
  return `<section id="${id}" aria-labelledby="${id}-title">
    <h2 id="${id}-title"><a href="#${id}">${title}</a></h2>
    <p>${description}</p>
    <form class="request" method="${body ? "post" : "get"}">
      <div class="route">${method(entry)}
        <textarea name="path" rows="1" aria-label="${title} request path" autocomplete="off" autocapitalize="none" spellcheck="false" required translate="no">${escapeHtml(path)}</textarea>
        ${copyButton("request URL")}${runButton()}
      </div>
      ${body ? `<div class="payload">
        <label for="${id}-body">JSON request body</label>${copyButton("request body")}
        <textarea id="${id}-body" name="body" rows="10" autocomplete="off" autocapitalize="none" spellcheck="false" translate="no" required>${JSON.stringify(body, null, 2)}</textarea>
      </div>` : ""}
      ${output()}
    </form>
    ${parameters ? fields(parameters) : ""}
  </section>`;
}
