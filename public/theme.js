(() => {
  const key = 'ooo-site-appearance'
  const choices = new Set(['system', 'light', 'dark'])
  let initial = 'system'
  try { initial = localStorage.getItem(key) ?? 'system' } catch { /* Storage may be unavailable. */ }

  const apply = value => {
    const theme = choices.has(value) ? value : 'system'
    document.documentElement.dataset.theme = theme
    // Keep browser chrome aligned with explicit theme overrides on mobile.
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
      const scheme = meta.dataset.scheme
      meta.media = theme === 'system' ? '(prefers-color-scheme: '+scheme+')' : theme === scheme ? 'all' : 'not all'
    }
    if (document.querySelector('[data-theme-control]')) document.querySelector('[data-theme-control]').value = theme
    return theme
  }

  apply(initial)
  document.addEventListener('DOMContentLoaded', () => {
    apply(document.documentElement.dataset.theme)
    document.querySelector('[data-theme-control]')?.addEventListener('change', event => {
      const theme = apply(event.target.value)
      try { localStorage.setItem(key, theme) } catch { /* Current page still honors the selection. */ }
    })
  })
  window.addEventListener('storage', event => {
    if (event.key === key) apply(event.newValue ?? 'system')
  })
})()
