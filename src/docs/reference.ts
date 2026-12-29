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

const year = `BS year from ${BS_MIN_YEAR} to ${BS_MAX_YEAR}.`;

export const endpoints: Endpoint[] = [
  {
    id: "today", title: "Today’s Date", path: "/v1/today",
    description: 'Get the date in Nepal in both calendars. The response adds the local time in <code translate="no">npDateTime</code> and the <code translate="no">timezone</code> (Asia/Kathmandu, UTC+05:45).',
    parameters: [["date", 'Optional AD date. Try <code translate="no">?date=2025-04-14</code> to look up a specific day. The API sets <code translate="no">npDateTime</code> to <code translate="no">null</code> for lookups.']],
  },
  {
    id: "convert-date", title: "Convert a Date", path: "/v1/dates/ad/2025-04-14",
    description: 'Put the calendar and date in the URL path. Read <code translate="no">bs</code> for the Nepali date or <code translate="no">ad</code> for the Gregorian date.',
    parameters: [["/v1/dates/{calendar}/{date}", 'Use <code translate="no">ad</code> or <code translate="no">bs</code> for the input calendar. For the reverse conversion, try <code translate="no">/v1/dates/bs/2082-01-01</code>.']],
  },
  {
    id: "conversions", title: "Convert by Query", path: "/v1/conversions?bs=2082-01-01",
    description: "Use query parameters when you already have a date string or separate date fields. Choose one of these inputs.",
    parameters: [
      ["bs", 'A Bikram Sambat date, such as <code translate="no">2082-01-01</code>.'],
      ["ad", 'A Gregorian date, such as <code translate="no">2025-04-14</code>.'],
      ["year, month, day", 'BS numbers. Both month and day default to 1, so <code translate="no">?year=2082</code> converts New Year’s Day.'],
    ],
  },
  {
    id: "batch", title: "Batch Conversion", path: "/v1/conversions",
    description: 'Send 1–200 dates as a JSON array or wrap the array in <code translate="no">requests</code>. You can mix both calendars. Set <code translate="no">Content-Type</code> to <code translate="no">application/json</code>.',
    body: { requests: [{ bs: "2082-01-01" }, { ad: "2025-10-02" }] },
    parameters: [
      ["Single date", 'Send one object like <code translate="no">{"bs":"2082-01-01"}</code> for a single date response. You can also send numeric <code translate="no">year</code>, <code translate="no">month</code> and <code translate="no">day</code> fields.'],
      ["Batch results", 'Check <code translate="no">ok</code> on each item in <code translate="no">results</code>, even on HTTP 200. Each item has either <code translate="no">data</code> or <code translate="no">error</code>. The order matches your input.'],
    ],
  },
  {
    id: "month", title: "Month Calendar", path: "/v1/calendars/2082/1?weekStart=0",
    description: 'Build a calendar grid from <code translate="no">weeks</code>. Each row has 7 entries. Days outside the month are <code translate="no">null</code>. Each date has a tithi at Kathmandu sunrise, a Saturday flag and, when applicable, holiday names.',
    parameters: [
      ["/v1/calendars/{bsYear}/{bsMonth}", "Use a BS year and month number from 1 (Baishakh) to 12 (Chaitra)."],
      ["weekStart", "Optional first weekday. Use 0 for Sunday (default), 1 for Monday, through 6 for Saturday."],
    ],
  },
  {
    id: "year", title: "Year Calendar", path: "/v1/calendars/2082",
    description: 'Get <code translate="no">daysInYear</code> and a list of 12 months. Each month includes its English and Nepali names, day count, and first and last AD dates.',
    parameters: [["/v1/calendars/{bsYear}", year]],
  },
  {
    id: "holidays", title: "Holidays", path: "/v1/holidays/2082?type=public&limit=5",
    description: 'List holidays in date order. Fixed holidays cover all supported years. Lunar festivals such as Dashain and Tihar cover January 1, 2025 through April 13, 2027. Check <code translate="no">coverage</code> before treating the list as complete.',
    parameters: [
      ["/v1/holidays/{bsYear}", 'You can also pass <code translate="no">?year=2082</code> or call <code translate="no">/v1/holidays</code> for the current BS year.'],
      ["type", 'Optional filter. Choose <code translate="no">public</code>, <code translate="no">optional</code> or <code translate="no">local</code>.'],
      ["limit, offset", 'Request 1–366 entries and skip the first <code translate="no">offset</code> matches (default 0). Compare <code translate="no">count</code> with <code translate="no">pagination.totalItems</code>.'],
    ],
  },
  {
    id: "date-shifts", title: "Shift a Date", path: "/v1/date-shifts?bs=2082-01-01&days=7",
    description: 'Add or subtract days. The response includes the original <code translate="no">input</code>, the signed offset in <code translate="no">daysAdded</code> and the new date in <code translate="no">result</code>.',
    parameters: [
      ["bs or ad", "Starting date in one calendar."],
      ["days", "An integer from −100,000 to 100,000. Use a negative number to go back. Both dates must be in range."],
    ],
  },
  {
    id: "date-differences", title: "Date Difference", path: "/v1/date-differences?fromAd=2025-04-14&toAd=2025-04-24",
    description: 'Count the days from one date to another. The result is negative if the end comes first. For example, 10 days gives <code translate="no">weeks: 1</code> and <code translate="no">remainderDays: 3</code>.',
    parameters: [["fromAd, toAd", "Start and end dates in AD."], ["fromBs, toBs", "Use this pair instead for two BS dates. Both dates must use the same calendar."]],
  },
  {
    id: "health", title: "Health Check", path: "/health",
    description: 'Check <code translate="no">ok</code>, the running API version and the current time in Nepal (<code translate="no">timeNp</code>). To get service metadata and the route list, request <code translate="no">GET /</code> with <code translate="no">Accept: application/json</code>.',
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
        <label for="${id}-body">JSON Request Body</label>${copyButton("request body")}
        <textarea id="${id}-body" name="body" rows="10" autocomplete="off" autocapitalize="none" spellcheck="false" translate="no" required>${JSON.stringify(body, null, 2)}</textarea>
      </div>` : ""}
      ${output()}
    </form>
    ${parameters ? fields(parameters) : ""}
  </section>`;
}
