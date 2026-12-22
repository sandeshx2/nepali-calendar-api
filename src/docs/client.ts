// Enhancements only. The reference, code samples and example response ship as HTML.
export const client = String.raw`
const root = document.documentElement;
const theme = document.querySelector(".theme");
function setTheme(dark) {
  root.dataset.theme = dark ? "dark" : "light";
  theme.setAttribute("aria-pressed", String(dark));
  document.querySelector('meta[name="theme-color"]').content = dark ? "#0e1220" : "#ffffff";
}
setTheme(root.dataset.theme === "dark");
theme.addEventListener("click", () => {
  setTheme(root.dataset.theme !== "dark");
  try { localStorage.setItem("docs-theme", root.dataset.theme); } catch {}
});

const languages = [...document.querySelectorAll(".langs button")];
function selectLanguage(id) {
  for (const button of languages) {
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    panel.hidden = panel.id !== id;
    button.setAttribute("aria-pressed", String(!panel.hidden));
  }
}
for (const button of languages) {
  button.addEventListener("click", () => {
    const id = button.getAttribute("aria-controls");
    selectLanguage(id);
    const url = new URL(location.href);
    url.searchParams.set("lang", id.slice(8));
    url.hash = "quickstart";
    history.replaceState(null, "", url);
  });
}

const nav = document.querySelector("nav");
const links = [...nav.querySelectorAll("a")];
const navigation = document.querySelector("#navigation");
const search = document.querySelector("#search");
const query = search.querySelector("input");
const results = search.querySelector(".results");

document.querySelector(".menu").addEventListener("click", () => {
  navigation.append(nav);
  navigation.showModal();
});
navigation.addEventListener("close", () => document.querySelector("aside").append(nav));
for (const dialog of [navigation, search]) {
  dialog.addEventListener("click", event => {
    if (event.target === dialog || event.target.closest("button, a")) dialog.close();
  });
}

const index = links.map(link => {
  const section = document.querySelector(link.hash);
  const result = link.cloneNode(true);
  result.removeAttribute("aria-current");
  const path = section.querySelector("[name=path]")?.value || "";
  const name = link.textContent.toLowerCase();
  return { result, name, path, text: (name + " " + path + " " + section.textContent).toLowerCase() };
});
function filter() {
  const terms = query.value.toLowerCase().trim().split(/\s+/);
  const matches = text => terms.every(term => text.includes(term));
  const rank = item => matches(item.name) ? 0 : matches(item.path) ? 1 : 2;
  const found = index.filter(item => matches(item.text)).sort((a, b) => rank(a) - rank(b));
  results.replaceChildren(...found.map(item => item.result));
  search.querySelector("p").hidden = !!found.length;
  search.scrollTop = 0;
}
function openSearch() {
  query.value = "";
  filter();
  search.showModal();
  query.focus();
}
if (/Mac|iPhone|iPad/.test(navigator.platform)) document.querySelector("kbd").textContent = "⌘\u00a0K";
document.querySelector(".search").addEventListener("click", openSearch);
query.addEventListener("input", filter);
document.addEventListener("keydown", event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    navigation.close();
    openSearch();
  }
});
search.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    event.preventDefault();
    search.close();
    return;
  }
  const matches = [...results.children];
  if (event.key === "Enter" && event.target === query) matches[0]?.click();
  if (!matches.length || !["ArrowDown", "ArrowUp"].includes(event.key)) return;
  event.preventDefault();
  const items = [query, ...matches];
  const step = event.key === "ArrowDown" ? 1 : -1;
  const next = (items.indexOf(document.activeElement) + step + items.length) % items.length;
  items[next].focus();
});

// Preserve links to the old grouped reference and its individual examples.
function restoreLink() {
  const id = location.hash.slice(1);
  const selected = id.startsWith("example-") ? id : "example-" + new URLSearchParams(location.search).get("lang");
  if (languages.some(button => button.getAttribute("aria-controls") === selected)) selectLanguage(selected);
  const previous = { dates: "today", calendars: "month", "date-math": "date-shifts", examples: "quickstart" };
  const target = id.startsWith("example-") ? "quickstart" : previous[id];
  if (target) document.getElementById(target)?.scrollIntoView();
}
restoreLink();
window.addEventListener("hashchange", restoreLink);

const sections = links.map(link => document.querySelector(link.hash));
const visible = new Set();
const footer = document.querySelector("footer");
function updateNavigation() {
  const first = visible.has(footer) ? sections.length - 1 : sections.findIndex(section => visible.has(section));
  if (first === -1 || links[first].hasAttribute("aria-current")) return;
  nav.querySelector("[aria-current]")?.removeAttribute("aria-current");
  links[first].setAttribute("aria-current", "location");
  if (!navigation.open) links[first].scrollIntoView({ block: "nearest", container: "nearest" });
}
const tracker = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) visible.add(entry.target);
    else visible.delete(entry.target);
  }
  updateNavigation();
}, { rootMargin: "-95px 0px -40px 0px" });
sections.forEach(section => tracker.observe(section));
tracker.observe(footer);

const notice = document.querySelector(".notice");
let timer;
function notify(message) {
  clearTimeout(timer);
  notice.textContent = message;
  timer = setTimeout(() => { notice.textContent = ""; }, 2400);
}

// Copy and Run must agree when a reader pastes a full URL from the README.
function requestUrl(input) {
  const value = input.value.trim();
  let url;
  try { url = new URL(value, location.origin); } catch { /* Show the same guidance for malformed URLs. */ }
  const feedback = input.form.querySelector(".feedback");
  if (!url || url.origin !== location.origin || url.username || url.password || url.hash ||
      /[\r\n]/.test(value) || !(url.pathname.startsWith("/v1/") || url.pathname === "/health")) {
    feedback.textContent = "Use a /v1/ path or /health on " + location.origin + ".";
    input.focus();
    return null;
  }
  feedback.textContent = "";
  return url.href;
}

for (const copy of document.querySelectorAll(".copy")) {
  copy.addEventListener("click", async () => {
    const box = copy.closest(".base, .route, .editor, .output, .payload");
    const input = box.querySelector("textarea");
    const text = input?.name === "path" ? requestUrl(input) :
      input?.value.trim() ?? box.querySelector(".base code, pre:not([hidden]) code").textContent;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      copy.classList.add("copied");
      notify("Copied to clipboard");
      setTimeout(() => copy.classList.remove("copied"), 1800);
    } catch {
      notify("Copy unavailable. Select the text and copy it manually.");
    }
  });
}

// Highlight live JSON using text nodes only, including values echoed in errors.
function renderJson(container, value) {
  const tokens = JSON.stringify(value, null, 2).split(/("(?:\\.|[^"\\])*"|true|false|null|-?\d+(?:\.\d+)?)/g);
  const fragment = document.createDocumentFragment();
  tokens.forEach((token, i) => {
    if (i % 2 === 0) { fragment.append(token); return; }
    const span = document.createElement("span");
    span.className = token.startsWith('"') ? (tokens[i + 1].startsWith(":") ? "tok-p" : "tok-s") : "tok-n";
    span.textContent = token;
    fragment.append(span);
  });
  container.replaceChildren(fragment);
}

for (const form of document.forms) {
  const path = form.elements.namedItem("path");
  const body = form.elements.namedItem("body");
  path?.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.isComposing) {
      event.preventDefault();
      form.requestSubmit();
    }
  });
  form.addEventListener("input", () => {
    form.querySelector(".output").hidden = true;
    form.querySelector(".feedback").textContent = "";
  });
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const button = form.querySelector(".run");
    if (button.disabled) return;
    const output = form.querySelector(".output");
    const feedback = form.querySelector(".feedback");
    const endpoint = form.dataset.path || requestUrl(path);
    if (!endpoint) return;
    if (body) {
      try { JSON.parse(body.value); }
      catch {
        feedback.textContent = "Enter valid JSON. Check quotes, brackets and commas.";
        body.focus();
        return;
      }
    }
    feedback.textContent = "";
    button.disabled = true;
    button.querySelector("span").textContent = "Running…";
    if (path) path.readOnly = true;
    if (body) body.readOnly = true;
    try {
      const response = await fetch(endpoint, {
        method: form.method, cache: "no-store", signal: AbortSignal.timeout(15000),
        headers: body ? { "Content-Type": "application/json" } : {},
        body: body?.value,
      });
      const data = await response.json();
      renderJson(output.querySelector("code"), data);
      output.querySelector("summary span").textContent = "Response";
      const status = output.querySelector(".status");
      status.textContent = (response.status + " " + response.statusText).trim();
      status.classList.toggle("failed", !response.ok);
      output.hidden = false;
      output.open = true;
      output.querySelector("pre").scrollTop = 0;
      if (response.ok) notify("Request complete · " + status.textContent);
      else feedback.textContent = (data.error?.message || "Request failed.") + " Check the request and try again.";
    } catch {
      output.hidden = true;
      feedback.textContent = "Couldn’t load the response. Check your connection and run the request again.";
    } finally {
      button.disabled = false;
      button.querySelector("span").textContent = "Run";
      if (path) path.readOnly = false;
      if (body) body.readOnly = false;
    }
  });
}
`;
