(() => {
  const trigger = document.querySelector('[data-echo-play]')
  const dialog = document.querySelector('#echo-film')
  if (!trigger || !dialog?.showModal) return
  const player = dialog.querySelector('video')
  const error = dialog.querySelector('[role=status]')
  let alternate = ''
  let resume = false
  function load(src) {
    player.src = src
    if (resume) player.play().catch(() => {
      // Playback may require a new gesture. Keep native controls available.
    })
  }
  function open(autoplay) {
    if (dialog.open) return
    error.hidden = true
    dialog.showModal()
    const small = trigger.dataset.smallFilm
    const compact = small && (matchMedia('(max-width: 600px)').matches || navigator.connection?.saveData)
    alternate = (compact ? trigger.href : small) || ''
    resume = autoplay
    load(compact ? small : trigger.href)
  }
  trigger.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return
    event.preventDefault()
    open(true)
  })
  dialog.querySelector('[data-echo-close]').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close() })
  player.addEventListener('error', () => {
    if (!dialog.open || !player.hasAttribute('src') || !player.error) return
    if (alternate && player.currentTime < .1) {
      const next = alternate
      alternate = ''
      load(next)
    } else {
      error.hidden = false
    }
  })
  dialog.addEventListener('close', () => {
    alternate = ''
    resume = false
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