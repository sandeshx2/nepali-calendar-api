import { convertBs } from "../calendar.ts";
import { icon, copyButton } from "./icons.ts";

export const escapeHtml = (value: string): string =>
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
export function highlight(code: string, lang: HighlightLang): string {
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


const sample = convertBs(2082, 1, 1);
const path = "/v1/conversions?bs=" + sample.bs;

const languages = [
  ["javascript", "JavaScript", '<span class="js-logo">JS</span>'],
  ["typescript", "TypeScript", '<span class="ts-logo">TS</span>'],
  ["python", "Python", '<svg width="16" height="16" viewBox="0 0 24 24"><path fill="#5aaaf3" d="M11.8 1C6 1 6 3 6 6h6v1H4c-5 0-5 11 0 11h1v-3a4 4 0 0 1 4-4h6a3 3 0 0 0 3-3V4c0-2-2-3-6.2-3Z"/><path fill="#ffda4c" d="M12.2 23C18 23 18 21 18 18h-6v-1h8c5 0 5-11 0-11h-1v3a4 4 0 0 1-4 4H9a3 3 0 0 0-3 3v4c0 2 2 3 6.2 3Z"/><path stroke="#1a2031" stroke-width="2" stroke-linecap="round" d="M9 4h.01M15 20h.01"/></svg>'],
  ["go", "Go", '<span class="go-logo">GO</span>'],
  ["curl", "cURL", icon("terminal", 16)],
] as const;

function snippets(url: string): Record<typeof languages[number][0], string> {
  const fetchCode = `const response = await fetch(
  "${url}"
);
if (!response.ok) throw new Error(\`HTTP \${response.status}\`);`;
  return {
    javascript: `${fetchCode}
const date = await response.json();
console.log(date.ad); // "${sample.ad}"`,
    typescript: `${fetchCode}
const date: { bs: string; ad: string } = await response.json();
console.log(date.ad); // "${sample.ad}"`,
    python: `import json
from urllib.request import urlopen

url = "${url}"
with urlopen(url) as response:
    date = json.load(response)
print(date["ad"])  # ${sample.ad}`,
    go: `package main

import (
  "encoding/json"
  "fmt"
  "log"
  "net/http"
)

func main() {
  resp, err := http.Get("${url}")
  if err != nil { log.Fatal(err) }
  defer resp.Body.Close()
  if resp.StatusCode != http.StatusOK { log.Fatal(resp.Status) }

  var conversion map[string]any
  if err := json.NewDecoder(resp.Body).Decode(&conversion); err != nil {
    log.Fatal(err)
  }
  fmt.Println(conversion["ad"])
}`,
    curl: `curl --fail-with-body "${url}"`,
  };
}

export function runButton(): string {
  return `<button type="submit" class="run">${icon("play", 14)}<span>Run</span></button>`;
}

export function output(data?: unknown): string {
  return `<div role="status" aria-live="polite" class="feedback"></div>
    <details class="output"${data ? " open" : " hidden"}>
      <summary>${icon("down", 16)}<span>Example Response</span><span class="status">200 OK</span></summary>
      ${copyButton("JSON response")}
      <pre tabindex="0" aria-label="JSON response"><code translate="no">${data ? highlight(JSON.stringify(data, null, 2), "json") : ""}</code></pre>
    </details>`;
}

export function quickstart(baseUrl: string): string {
  const code = snippets(baseUrl + path);
  const buttons = languages.map(([id, label, glyph]) =>
    `<button type="button" aria-controls="example-${id}" aria-pressed="${id === "javascript"}"><span aria-hidden="true">${glyph}</span>${label}</button>`
  ).join("");
  const panels = languages.map(([id, label]) =>
    `<pre tabindex="0" id="example-${id}" aria-label="${label} request"${id === "javascript" ? "" : " hidden"}><code translate="no">${highlight(code[id], id === "javascript" ? "typescript" : id)}</code></pre>`
  ).join("");
  return `<form class="example" data-path="${path}">
    <div class="editor">
      <div class="toolbar">
        <div class="langs" role="group" aria-label="Code language" translate="no">${buttons}</div>
        <div class="actions">${copyButton("request code")}${runButton()}</div>
      </div>
      ${panels}
    </div>
    ${output(sample)}
  </form>`;
}
