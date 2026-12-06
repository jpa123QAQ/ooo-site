const marks = {
  'arrow-down': '<path d="M12 4v12m-5-5 5 5 5-5M5 20h14"/>',
  'arrow-right': '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  'arrow-left': '<path d="M19 12H5m6-6-6 6 6 6"/>',
  'arrow-up-right': '<path d="M7 17 17 7M7 7h10v10"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  reset: '<path d="M4 8a8 8 0 1 1 .8 9M4 4v5h5"/>',
  caret: '<path d="m6 9 6 6 6-6"/>',
  message: '<path d="M21 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.5-3.2A7.5 7.5 0 0 1 12 4h1.5a7.5 7.5 0 0 1 7.5 7.5Z"/><path d="M9 11.5h8"/>',
  file: '<path d="M8 3h6l5 5v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M14 3v5h5M9 13h7m-7 4h7"/>',
  search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4.5 4.5"/>',
  calendar: '<rect x="4" y="6" width="16" height="14" rx="2"/><path d="M4 10h16M8 4v4m8-4v4m-1 6h-6m0 3h3"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8" cy="9" r="1.3"/><path d="m5 17 4-4 3 3 4-5 4 5"/>',
  chart: '<path d="M4 4v16h16M9 15v-4m5 4V7m5 8v-6"/>',
  shield: '<path d="M12 3c2 2 4 3 7 3v5c0 4-2.4 7.5-7 10-4.6-2.5-7-6-7-10V6c3 0 5-1 7-3Z"/><path d="m9 12 2 2 4-4"/>',
  windows: '<path d="M3 4h8v7H3zm10 0h8v7h-8zM3 13h8v7H3zm10 0h8v7h-8z"/>',
  apple: '<path d="M15.6 3c.1 1.4-.8 2.8-2.2 3.2.1-1.4.9-2.5 2.2-3.2ZM18.9 16c-.7 1.7-1.8 3.9-3.6 3.9-1.1 0-1.4-.8-3.2-.8-1.6 0-2 .8-3.1.8-1.7 0-2.9-2-3.7-3.8-1.2-3-.7-5.9 1-7.4 1.7-1.4 3.5-.8 4.8-.4.8.3 1.2.3 1.8 0 1.7-.6 3.8-.8 5.4.7-1.8 1.2-2.1 3.8.6 5.5Z"/>',
  terminal: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m7 9 3 3-3 3m6 0h4"/>',
  monitor: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  expand: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
  spark: '<path d="M12 3c0 6-3 9-9 9 6 0 9 3 9 9 0-6 3-9 9-9-6 0-9-3-9-9Z"/>',
  lock: '<rect x="6" y="10" width="12" height="10" rx="2"/><path d="M9 10V7a3 3 0 1 1 6 0v3"/>',
  info: '<circle cx="12" cy="12" r="8"/><path d="M12 11v5m0-8h.01"/>'
}

export function icon(name, css = '') {
  if (!marks[name]) throw new Error(`Unknown icon: ${name}`)
  return `<svg class="ui-icon ${css}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${marks[name]}</svg>`
}
