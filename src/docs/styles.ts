export const styles = `
:root {
  color-scheme: light;
  --bg: #fff;
  --sidebar: #fafbfe;
  --line: #e4e7ef;
  --field: #f7f8fc;
  --text: #151b2d;
  --body: #475067;
  --muted: #626c83;
  --accent: #5145da;
  --selected: #ececff;
  --hover: #f0f2f8;
  --code: #161b2b;
  --code-line: #323749;
  --green: #087652;
  --get: #def7ec;
  --orange: #a14c09;
  --post: #ffecd8;
  --red: #bb203e;
  --bar: 68px;
  --side: clamp(250px, 20vw, 288px);
  --gutter: clamp(36px, 4.5vw, 80px);
  --mono: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
  font: 15px/1.65 Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}
:root[data-theme=dark] {
  color-scheme: dark;
  --bg: #0e1220;
  --sidebar: #111524;
  --line: #2a3043;
  --field: #171c2c;
  --text: #f6f7ff;
  --body: #c1c9de;
  --muted: #a4aec8;
  --accent: #aca6ff;
  --selected: #26284c;
  --hover: #20263a;
  --green: #64e9bc;
  --get: #113b38;
  --orange: #ffc792;
  --post: #432f25;
  --red: #ff97ac;
}
* { box-sizing: border-box }
@media (pointer:fine) { html { overscroll-behavior: none } }
html { background: var(--bg); scroll-padding-top: calc(var(--bar) + 20px) }
body { color: var(--text); margin: 0; -webkit-tap-highlight-color: #6155ff22; overflow-wrap: anywhere }
[hidden] { display: none !important }
button, input, textarea { font: inherit; color: inherit; background: transparent; border: 0; min-width: 0; padding: 0 }
button, summary, a { cursor: pointer; touch-action: manipulation }
button, .tools, .actions, .toolbar, .langs, .brand, .github, .base, .route, .topbar, .facts, .dialog-bar, summary { display: flex; align-items: center }
button { justify-content: center }
a { color: var(--accent); text-underline-offset: 3px }
a:hover { color: var(--text) }
:focus-visible { outline: 3px solid #8173ff; outline-offset: 3px }
/* Use the existing row border as the focus indicator for text fields. */
:is(.route, .payload, .dialog-bar):focus-within { border-color: #818187 }
:is(.route, .payload, .dialog-bar) :is(input, textarea):focus-visible { outline-color: transparent }
svg { display: block; flex-shrink: 0 }
.icon { flex: none; width: 36px; height: 36px; color: var(--body); border-radius: 7px }
.icon:hover, .icon:active { background: var(--hover); color: var(--accent) }
.copy .i-check, .copy.copied .i-copy, .theme .i-sun, [data-theme=dark] .i-moon, .menu { display: none }
.copy.copied .i-check, [data-theme=dark] .i-sun { display: block }
.copy.copied { color: var(--green) }
.skip-link { position: fixed; top: 12px; left: 16px; z-index: 3; padding: 6px 16px; border-radius: 7px; background: var(--bg); transform: translateY(-170%) }
.skip-link:focus-visible { transform: translateY(0) }

/* Site navigation */
header { background: var(--bg); border-bottom: 1px solid var(--line); position: sticky; top: 0; z-index: 2 }
.topbar, .layout { max-width: 1512px; margin-inline: auto }
.topbar { height: calc(var(--bar) - 1px); gap: 24px; padding: 0 32px; justify-content: space-between; position: relative }
.brand { gap: 11px; font-size: 17px; font-weight: 700; color: var(--text); text-decoration: none; letter-spacing: -.04em }
.brand:hover, .github:hover, h2 a:hover { color: var(--accent) }
.brand span { color: var(--muted); background: var(--field); border: 1px solid var(--line); padding: 1px 7px; font-size: 11px; font-weight: 550; letter-spacing: 0; border-radius: 6px; font-variant-numeric: tabular-nums }
.search {
  position: absolute; left: 50%; transform: translateX(-50%); width: min(30vw, 374px); height: 37px;
  color: var(--muted); background: var(--field); border: 1px solid var(--line); border-radius: 9px;
  padding: 0 9px 0 12px; gap: 10px; font-size: 13.5px;
}
.search:hover { border-color: var(--muted); color: var(--text) }
kbd { margin-left: auto; border: 1px solid var(--line); background: var(--bg); border-radius: 5px; padding: 2px 6px; font-family: inherit; font-weight: 500; font-size: 11px; line-height: 1.35 }
.github { color: var(--text); font-weight: 550; font-size: 14px; gap: 8px; text-decoration: none; min-height: 40px }
.github .i-arrow { color: var(--muted); margin-left: -3px }
.github:after { content: ""; margin: 0 13px 0 11px; height: 20px; width: 1px; background: var(--line) }
.layout { display: grid; grid-template-columns: var(--side) minmax(0, 1fr); align-items: start }
aside {
  scroll-padding-block: 50px 16px;
  position: sticky; top: var(--bar); height: calc(100dvh - var(--bar)); overflow: auto; scrollbar-width: thin;
  padding: 30px 19px; border-right: 1px solid var(--line); background: var(--sidebar);
}
nav, .results { display: grid; gap: 2px }
nav a, .results a {
  display: flex; align-items: center; padding: 7px 13px; gap: 12px; min-height: 37px;
  border-radius: 7px; color: var(--body); text-decoration: none; font-size: 14px; font-weight: 480;
  letter-spacing: -.012em; line-height: 1.45;
}
nav a:hover, .results a:hover { color: var(--text); background: var(--hover) }
nav a[aria-current] { background: var(--selected); color: var(--accent); font-weight: 600 }
.group { font-size: 11px; text-transform: uppercase; letter-spacing: .085em; color: var(--muted); font-weight: 680; padding: 0 13px 8px }
nav a + .group { margin-top: 24px }
.method {
  flex: none; text-align: center; font: bold 11px/20px var(--mono); border-radius: 5px;
  min-width: 39px; background: var(--get); color: var(--green);
}
.method.post { color: var(--orange); background: var(--post) }

/* Page and overview */
main { width: 100%; min-width: 0; max-width: calc(1000px + 2 * var(--gutter)); padding: 36px var(--gutter) 60px; margin-inline: auto }
section, h1, h2 { scroll-margin-top: 12px }
section + section { margin-top: 40px; padding-top: 36px; border-top: 1px solid var(--line) }
#quickstart { margin-top: 35px; padding: 0; border: 0 }
h1, h2 { margin: 0; line-height: 1.24; font-weight: 700; text-wrap: balance; letter-spacing: -.04em }
h1 { font-size: clamp(32px, 3.15vw, 44px); letter-spacing: -.05em }
h2 { font-size: 26px }
h2 a { display: inline-flex; gap: 12px; align-items: center; color: inherit; text-decoration: none }
h2 svg { color: var(--accent); stroke-width: 1.9 }
p { margin: 12px 0 18px; color: var(--body); text-wrap: pretty }
p:last-child { margin-bottom: 0 }
code, pre, dt { font-family: var(--mono); font-variant-numeric: tabular-nums }
p code, dd code { font-size: .89em; background: var(--hover); padding: .14em .35em; border-radius: 5px; color: var(--text) }
.hero {
  position: relative; isolation: isolate; padding: 36px; overflow: hidden;
  background: #eff3ff; border-radius: 16px; color: #111a38;
}
.hero:after { content: ""; position: absolute; inset: 0; border: 1px solid #2535830d; pointer-events: none; border-radius: inherit }
.landscape { position: absolute; right: 0; bottom: 0; z-index: -1; height: 100%; width: 63% }
.hero p { width: min(53%, 475px); font-size: 16px; line-height: 1.65; color: #404c6b; margin: 12px 0 25px; letter-spacing: -.01em }
.facts { gap: 22px; flex-wrap: wrap; font-size: 13px; line-height: 20px; font-weight: 520; color: #364365 }
.facts span, .base span { display: flex; align-items: center; gap: 7px }
.facts svg { color: #504bca; stroke-width: 2 }
.base {
  background: var(--field); border: 1px solid var(--line); margin-top: 18px; padding: 9px 11px 9px 18px;
  gap: 17px; font-size: 14px; border-radius: 10px;
}
.base span { flex: none; padding-right: 17px; gap: 9px; font-weight: 600; border-right: 1px solid var(--line) }
.base span svg { color: var(--muted) }
.base code { font-size: 13.5px; color: var(--body); min-width: 0 }
.copy { margin-left: auto }
[data-theme=dark] .hero { background: #1b2442; color: var(--text) }
.stars { display: none }
[data-theme=dark] .landscape { filter: brightness(.83) saturate(1.12) }
[data-theme=dark] #sky stop:first-child { stop-color: #182553 }
[data-theme=dark] #sky stop:nth-child(2) { stop-color: #515dae }
[data-theme=dark] #sky stop:last-child { stop-color: #ab96e6 }
[data-theme=dark] .landscape circle { fill: #fff4ce }
[data-theme=dark] .stars { display: block }
[data-theme=dark] .birds { display: none }
[data-theme=dark] .clouds { opacity: .2 }
[data-theme=dark] #haze stop:nth-child(2) { stop-opacity: 0 }
[data-theme=dark] .hero p, [data-theme=dark] .facts { color: #e1e8ff }
[data-theme=dark] .facts svg { color: #b3bcff }

/* Requests and examples */
.example, .request { border-radius: 12px; box-shadow: 0 2px 4px #1b234207; min-width: 0 }
.editor { color-scheme: dark; border-radius: 12px; background: var(--code); color: #e6ecfc }
.example .editor { border-radius: 12px 12px 0 0 }
.toolbar { border-bottom: 1px solid var(--code-line); padding: 0 16px 0 10px; gap: 8px; justify-content: space-between }
.langs { flex-wrap: wrap }
.langs button {
  font-size: 13px; font-weight: 500; gap: 8px; color: #b9c1d4; height: 54px; position: relative;
  padding-inline: clamp(10px, 1vw, 16px); letter-spacing: -.01em;
}
.langs button[aria-pressed=true], .langs button:hover { color: #fff; background: #ffffff05 }
.langs button[aria-pressed=true]:after { content: ""; position: absolute; inset: auto 8px -1px; height: 2px; background: #9586ff }
.js-logo, .ts-logo { display: block; text-align: right; width: 15px; height: 15px; padding: 5px 1px 0; background: #f8de53; color: #141728; border-radius: 2px; font: bold 9px/10px Arial,sans-serif }
.ts-logo { color: white; background: #3478c7 }
.go-logo { font: italic 900 12px/1 Arial,sans-serif; letter-spacing: -.08em; color: #44d7f5 }
.actions { gap: 12px }
.actions .copy { color: #c1c7d6 }
.actions .copy:hover { color: white; background: #ffffff14 }
.run {
  background: #5a4dea; border: 1px solid #ffffff26; color: white; gap: 7px; border-radius: 7px; min-width: 78px;
  height: 34px; padding-inline: 13px; font-size: 13px; font-weight: 600; line-height: 1.2;
}
.run svg { stroke-width: 2.2 }
.run:hover { background: #4934d2 }
.run:disabled { cursor: wait }
.run:disabled svg { border-radius: 50%; border: 2px solid #ffffff69; border-top-color: white; animation: spin .8s linear infinite }
.run:disabled path { display: none }
@keyframes spin { to { transform: rotate(1turn) } }
pre {
  font-size: 13.5px; line-height: 1.8; padding: 20px 24px; margin: 0; white-space: pre-wrap;
  overflow: auto; overflow-wrap: anywhere; text-align: left; tab-size: 2;
}
pre code { font: inherit }
pre:focus-visible { outline-offset: -3px }
.tok-k { color: #c2a2ff }
.tok-s { color: #9fe8bc }
.tok-n { color: #92c9ff }
.tok-c { color: #9ca8bf }
.tok-f { color: #97d1ff }
.tok-t, .tok-v { color: #ffc78f }
.tok-p { color: #9bc6ff }
.output { position: relative; border: 1px solid var(--line); background: var(--field); border-radius: 0 0 12px 12px }
.output pre { max-height: 364px; padding-top: 15px; scrollbar-width: thin }
.output .tok-p { color: #4e4ac9 }
.output .tok-s { color: #06704d }
.output .tok-n, .output .tok-k { color: #ad3c1a }
[data-theme=dark] .output .tok-p { color: #b9b5ff }
[data-theme=dark] .output .tok-s { color: #92e0bb }
[data-theme=dark] .output .tok-n, [data-theme=dark] .output .tok-k { color: #ffc696 }
summary {
  gap: 9px; font-weight: 600; font-size: 13px; padding: 13px 56px 13px 20px; min-height: 50px;
  list-style: none; background: var(--bg); border-radius: inherit;
}
summary::-webkit-details-marker { display: none }
summary:hover { background: var(--hover) }
details[open] summary { border-bottom: 1px solid var(--line); border-radius: 0 }
details:not([open]) summary svg { transform: rotate(-90deg) }
.output .copy { position: absolute; top: 7px; right: 14px }
.status { color: var(--green); background: var(--get); font: 600 11.5px/20px var(--mono); padding: 0 7px; border-radius: 5px }
.status.failed { color: var(--red); background: var(--field) }
.feedback:not(:empty) { padding: 12px 16px; font-size: 14px; color: var(--red) }
.route { background: var(--field); padding: 9px 12px 9px 16px; gap: 10px; border-radius: inherit; border: 1px solid var(--line) }
.route textarea {
  font: 14px/1.5 var(--mono); flex: 1; padding: 3px; color: var(--text); field-sizing: content;
  resize: none; min-height: 1.5em; max-height: 6em; overflow-wrap: anywhere;
}
.route:has(~ .payload, ~ .output:not([hidden])) { border-radius: 12px 12px 0 0 }
.payload { display: grid; grid-template-columns: 1fr auto; align-items: center; padding: 6px 12px 12px 16px; border: 1px solid var(--line); border-top: 0 }
.payload:not(:has(~ .output:not([hidden]))) { border-radius: 0 0 12px 12px }
.payload label { font-size: 13px; font-weight: 600 }
.payload textarea { grid-column: 1 / -1; resize: vertical; font: 14px/1.5 var(--mono); width: 100%; margin: 6px 0 }
dl { margin: 18px 0 0; font-size: 14px }
dl div { display: grid; grid-template-columns: 30% minmax(0, 1fr); gap: 24px; padding: 12px 0; border-bottom: 1px solid var(--line) }
dl div:last-child { border-bottom: 0; padding-bottom: 0 }
dt { font-size: 13px; font-weight: 600; padding-block: 1px }
dd { margin: 0; color: var(--body) }
footer { margin-top: 48px; padding-top: 20px; display: flex; justify-content: space-between; border-top: 1px solid var(--line) }
footer a { display: flex; align-items: center; gap: 6px; text-decoration: none; font-size: 14px }

/* Search, mobile menu and feedback */
body:has(dialog[open]) { overflow: hidden }
dialog {
  scroll-padding-top: 66px; padding: 0; color: var(--text); background: var(--bg); width: min(540px, 92vw); max-height: 75dvh;
  border: 1px solid var(--line); border-radius: 14px; box-shadow: 0 12px 50px #0b163639; overscroll-behavior: contain;
}
dialog::backdrop { background: #0a122770 }
.dialog-bar { font-weight: 650; border-bottom: 1px solid var(--line); justify-content: space-between; padding: 10px 12px 10px 20px; gap: 12px; position: sticky; top: 0; background: var(--bg) }
.dialog-bar input { flex: 1; font-weight: 400; font-size: 16px }
dialog nav, .results { padding: 12px }
#search { margin-top: 12dvh }
#search p { padding: 10px 24px 24px }
.results a { padding-block: 11px }
.results a:focus-visible, dialog button:focus-visible { outline-offset: -2px }
.notice:not(:empty) { position: fixed; bottom: max(24px, env(safe-area-inset-bottom)); left: 50%; transform: translateX(-50%); background: var(--text); color: var(--bg); font-size: 14px; padding: 9px 18px; border-radius: 8px; z-index: 4; box-shadow: 0 4px 20px #17245a30 }

@media (max-height: 850px) and (min-width: 961px) {
  aside { padding-block: 20px }
  nav a { min-height: 33px; padding-block: 5px }
  nav a + .group { margin-top: 18px }
}
@media (max-width: 1190px) {
  :root { --gutter: 30px; --side: 234px }
  aside { padding-inline: 12px }
  .topbar { padding-inline: 24px }
  .hero { padding: 28px }
  .hero p { width: 50%; font-size: 15px; margin-bottom: 20px }
  .facts { gap: 14px; font-size: 12px }
  .landscape { width: 60% }
  .langs button { padding-inline: 9px }
}
@media (max-width: 960px) {
  :root { --bar: 60px }
  .layout { display: block }
  aside { display: none }
  .menu { display: flex }
  .topbar { padding-inline: 16px; gap: 12px }
  .search { position: static; margin-left: auto; width: min(31vw, 300px); transform: none }
  main { padding-top: 28px }
  .brand span { display: none }
  .github span, .github .i-arrow { display: none }
  .github { justify-content: center; width: 36px }
  .github:after { display: none }
  #navigation { margin: 0; width: min(330px, 90vw); height: 100dvh; max-height: 100dvh; border: 0; border-radius: 0 }
  nav a { min-height: 43px }
  .tools { gap: 6px }
}
@media (max-width: 760px) {
  :root { --gutter: 20px }
  .brand { font-size: 16px; gap: 8px }
  .brand svg { width: 30px; height: 30px }
  .search { padding: 0; border: 0; background: none; width: 36px; color: var(--text) }
  .search span { position: absolute; clip-path: inset(50%); width: 1px; height: 1px; overflow: hidden }
  kbd { display: none }
  .topbar { gap: 5px; padding-inline: 10px }
  .tools { gap: 2px }
  .hero { padding: 24px }
  .hero p { max-width: 335px; width: 59% }
  .landscape { width: 57%; height: 82% }
  .hero:before { content: ""; position: absolute; inset: 0; z-index: 0; background: linear-gradient(var(--hero-bg, #eff3ff) 18%, transparent 40%) }
  .hero > :not(.landscape) { position: relative }
  [data-theme=dark] .hero { --hero-bg: #1b2442 }
  .facts span:last-child { display: none }
  .langs button { font-size: 12px; gap: 5px; padding-inline: 7px }
  .actions { gap: 4px }
  .run { min-width: 68px; padding-inline: 10px }
  .toolbar { padding-inline: 8px }
  .base { flex-wrap: wrap; gap: 4px 12px; padding: 8px 12px 12px }
  .base span { border: 0 }
  .base code { width: 100%; order: 3; font-size: 13px }
  dl div { grid-template-columns: 1fr; gap: 5px }
  pre { padding: 16px; font-size: 13px }
}
@media (max-width: 640px) {
  :root { --gutter: 16px }
  main { padding-top: 18px }
  h1 { font-size: clamp(24px, 7vw, 34px) }
  h2 { font-size: 23px }
  .hero { padding: 22px 20px clamp(130px, 37vw, 190px); border-radius: 12px; --hero-bg: #eff3ff }
  .hero p { width: auto; max-width: 410px; margin: 9px 0 14px; line-height: 1.55; font-size: 14px }
  .hero:before { display: none }
  .facts { gap: 14px }
  .landscape { width: 124%; height: clamp(125px, 37vw, 190px); mask-image: linear-gradient(transparent, black 25%) }
  .base { margin-top: 12px }
  #quickstart { margin-top: 26px }
  .toolbar { flex-wrap: wrap; padding: 0; gap: 0 }
  .langs { width: 100%; justify-content: space-evenly; border-bottom: 1px solid var(--code-line) }
  .langs button { height: 44px; padding-inline: 4px }
  .langs button span { display: none }
  .actions { margin-left: auto; padding: 6px 12px; gap: 10px }
  .editor pre { padding-top: 12px }
  .route { gap: 6px; padding: 8px; flex-wrap: wrap }
  .route textarea { font-size: 16px; order: 4; flex: 100%; padding: 0 4px }
  .payload { padding-inline: 10px }
  summary { padding-left: 12px; gap: 6px }
  .output .copy { right: 8px }
}
@media (max-width: 410px) {
  .brand { font-size: 14px }
  .brand svg { width: 26px; height: 26px }

  .hero { padding-inline: 16px }
}
@media (max-width: 355px) { .github { display: none } }
@media (prefers-reduced-motion: reduce) {
  .run:disabled svg { animation: none }
}
`;
