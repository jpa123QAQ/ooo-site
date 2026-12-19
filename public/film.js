(() => {
  const trigger = document.querySelector('[data-echo-play]')
  const dialog = document.querySelector('#echo-film')
  if (!trigger || !dialog?.showModal) return
  const player = dialog.querySelector('video')
  const error = dialog.querySelector('[role=status]')
  function open(autoplay) {
    if (dialog.open) return
    error.hidden = true
    dialog.showModal()
    player.src = trigger.href
    if (autoplay) player.play().catch(() => {
      if (player.error && dialog.open) error.hidden = false
    })
  }
  trigger.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return
    event.preventDefault()
    open(true)
  })
  dialog.querySelector('[data-echo-close]').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close() })
  player.addEventListener('error', () => {
    if (dialog.open && player.hasAttribute('src')) error.hidden = false
  })
  dialog.addEventListener('close', () => {
    player.pause()
    player.removeAttribute('src')
    player.load()
    trigger.focus({preventScroll:true})
    if (location.hash === '#film') history.replaceState(null, '', location.pathname + location.search)
  })
  const deepLink = () => { if (location.hash === '#film') open(false) }
  window.addEventListener('hashchange',deepLink)
  deepLink()
})()