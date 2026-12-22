const paths = {
  book: '<path d="M12 6c-2-2-6-2.5-10-1v14c4-1.5 8-1 10 1 2-2 6-2.5 10-1V5c-4-1.5-8-1-10 1Zm0 0v14"/>',
  rocket: '<path d="M6 14c3-8 9-12 16-12 0 7-4 13-12 16zM8 10H2l4-4 6-2m2 12v6l4-4 2-6M6 18c-2-1-3 1-4 4 3-1 5-2 4-4Z"/><circle cx="15.5" cy="8.5" r="2"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  code: '<path d="M8 3H6a2 2 0 0 0-2 2v4l-2 3 2 3v4a2 2 0 0 0 2 2h2m8 0h2a2 2 0 0 0 2-2v-4l2-3-2-3V5a2 2 0 0 0-2-2h-2"/>',
  warning: '<path d="M10.3 4a2 2 0 0 1 3.4 0l8 14a2 2 0 0 1-1.7 3H4a2 2 0 0 1-1.7-3zM12 10v4m0 3h.01"/>',
  database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5m0 7a9 3 0 0 1-18 0"/>',
  globe: '<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  key: '<circle cx="16" cy="8" r="6"/><path d="M14 14l-8 8H2v-4l8-8M5 16l3 3m9-12h.01"/>',
  moon: '<path d="M21 13A9.3 9.3 0 0 1 11 3a9.3 9.3 0 1 0 10 10Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  arrow: '<path d="M5 19 19 5M6 5h13v13"/>',
  copy: '<rect x="8.5" y="8.5" width="12" height="13" rx="2"/><path d="M15.5 5V4a2 2 0 0 0-2-2h-9a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2H5"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  menu: '<path d="M3 5h18M3 12h18M3 19h18"/>',
  close: '<path d="M5 5l14 14M19 5 5 19"/>',
  play: '<path d="M6 4a1 1 0 0 1 1.5-.9l13 8a1.1 1.1 0 0 1 0 1.8l-13 8A1 1 0 0 1 6 20z"/>',
  terminal: '<path d="m4 5 7 7-7 7m9 0h8"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  github: '<path fill="currentColor" stroke="none" d="M12 .8a11.5 11.5 0 0 0-3.64 22.4c.58.1.79-.25.79-.55v-2.16c-3.2.7-3.88-1.35-3.88-1.35-.53-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.18 1.77 1.18 1.03 1.76 2.7 1.25 3.36.95.1-.74.4-1.25.73-1.54-2.55-.29-5.23-1.27-5.23-5.68 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.16 1.18a11 11 0 0 1 5.76 0C17.11 5.21 18.08 5.52 18.08 5.52c.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.66.8.55A11.5 11.5 0 0 0 12 .8"/>',
};

export type Icon = keyof typeof paths;

export function icon(name: Icon, size = 18): string {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="i-${name}">${paths[name]}</svg>`;
}

export function copyButton(label: string): string {
  return `<button class="icon copy" type="button" title="Copy ${label}" aria-label="Copy ${label}">${icon("copy", 17)}${icon("check", 17)}</button>`;
}
