(() => {
  'use strict'

  const state = JSON.parse(document.querySelector('#site-data').textContent)
  const { v, actions } = state
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const valueForHash = () => location.hash.slice(1)

  function report(message, element) {
    const status = element?.closest('.download-panel,.guide-section,.standalone')?.querySelector('[data-download-status]') ?? document.querySelector('[data-download-status]')
    if (status) status.textContent = message
  }

  function installNavigation() {
    const bar = document.querySelector('.nav-frame')
    const main = document.querySelector('main')
    const sticky = new IntersectionObserver(([entry]) => {
      bar.classList.toggle('is-scrolled', entry.boundingClientRect.top < 0)
    }, { rootMargin:'0px 0px -98% 0px' })
    const top = document.createElement('i')
    top.className = 'page-start'
    top.setAttribute('aria-hidden','true')
    main.before(top)
    sticky.observe(top)
    for (const menu of document.querySelectorAll('.nav-menu')) {
      menu.addEventListener('click', event => { if (event.target.closest('a')) menu.open = false })
      document.addEventListener('click', event => { if (!menu.contains(event.target)) menu.open = false })
      document.addEventListener('keydown', event => {
        if (menu.open && event.key === 'Escape') {
          menu.open = false
          menu.querySelector('summary').focus()
        }
      })
    }
    const language = document.querySelector('[data-lang-link]')
    function keepSection() {
      const href = new URL(language.href)
      href.hash = valueForHash()
      language.href = href.href
    }
    keepSection()
    addEventListener('hashchange', keepSection)

    const chapters = [...document.querySelectorAll('main > #features, main > #download')]
    if (chapters.length) {
      const selected = new Set()
      const links = [...bar.querySelectorAll('.nav-links a')]
      const current = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) selected.add(entry.target.id)
          else selected.delete(entry.target.id)
        }
        const active = [...selected].at(-1)
        for (const link of links) {
          if (active ? link.hash === '#'+active : link === links[0]) link.setAttribute('aria-current',active ? 'location' : 'page')
          else link.removeAttribute('aria-current')
        }
      }, {rootMargin:'-16% 0px -69% 0px'})
      for (const chapter of chapters) current.observe(chapter)
    }
  }

  function installMotion() {
    const target = document.querySelector('[data-echo-stage]')
    if (!target || navigator.connection?.saveData || (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4)) return
    let inView = false
    function reset() {
      target.style.removeProperty('--atlas-x')
      target.style.removeProperty('--atlas-y')
    }
    function sync() {
      const live = inView && !document.hidden && !reducedMotion.matches
      target.classList.toggle('echo-live',live)
      if (!live) reset()
    }
    const visible = new IntersectionObserver(([entry]) => { inView=entry.isIntersecting; sync() })
    target.addEventListener('pointermove',event=>{
      if(event.pointerType !== 'mouse' || !target.classList.contains('echo-live')) return
      const box=target.getBoundingClientRect()
      target.style.setProperty('--atlas-x',((event.clientX-box.left)/box.width-.5)*20+'px')
      target.style.setProperty('--atlas-y',((event.clientY-box.top)/box.height-.5)*16+'px')
    })
    target.addEventListener('pointerleave',reset)
    document.addEventListener('visibilitychange',sync)
    reducedMotion.addEventListener('change',sync)
    visible.observe(target)
  }

  function installShowcase() {
    const showcase = document.querySelector('[data-showcase]')
    if (!showcase) return
    const controls = showcase.querySelector('.showcase-controls')
    const buttons = [...controls.querySelectorAll('[data-showcase-view]')]
    const panels = [...showcase.querySelectorAll('[data-showcase-panel]')]
    const status = showcase.querySelector('[data-showcase-status]')
    controls.hidden = false
    const frame = showcase.querySelector('.showcase-window')
    function step(direction,focus) {
      const selected=buttons.findIndex(button=>button.getAttribute('aria-pressed')==='true')
      const next=buttons[(selected+direction+buttons.length)%buttons.length]
      next.click()
      if(focus) next.focus()
    }
    controls.addEventListener('keydown',event=>{
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return
      event.preventDefault()
      step(event.key==='ArrowLeft'?-1:1,true)
    })
    let origin=null
    let suppressClick=false
    frame.addEventListener('touchstart',event=>{origin=event.touches.length===1?event.touches[0]:null;suppressClick=false},{passive:true})
    frame.addEventListener('touchcancel',()=>{origin=null})
    frame.addEventListener('touchend',event=>{
      if (!origin) return
      const end=event.changedTouches[0],dx=end.clientX-origin.clientX,dy=end.clientY-origin.clientY
      origin=null
      if(Math.abs(dx)<48 || Math.abs(dx)<Math.abs(dy)*1.5) return
      suppressClick=true
      step(dx<0?1:-1,false)
    },{passive:true})
    frame.addEventListener('click',event=>{
      if(suppressClick && event.detail){event.preventDefault();event.stopPropagation()}
      suppressClick=false
    },true)
    for (const button of buttons) button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return
      for (const item of buttons) item.setAttribute('aria-pressed',String(item === button))
      for (const panel of panels) panel.hidden = panel.dataset.showcasePanel !== button.dataset.showcaseView
      status.textContent = button.dataset.caption
      frame.dataset.view=button.dataset.showcaseView
    })
  }

  async function installPlatformPicker() {
    const status = document.querySelector('[data-platform-status]')
    if (!status) return
    const choices = document.querySelectorAll('[data-platform-choice]')
    const selection = document.querySelector('[data-platform-selection]')
    for (const option of choices) option.addEventListener('click', () => {
      for (const button of choices) button.setAttribute('aria-pressed', String(button === option))
      const platform = option.dataset.platformChoice
      selection.textContent = state.supported.includes(platform) ? v.platformAvailable : platform === 'windows-x64' ? v.missing : v.otherStatus
    })
    const device = await globalThis.oooPlatform.detect(navigator)
    const compatible = device === 'windows-x64' && state.hasInstaller
    status.textContent = !state.hasInstaller ? v.missing : compatible ? v.reportWindows : device === 'windows-unknown' ? v.unknownWindows : v.noNative
    if (compatible) {
      const labels = { candidate:v.match, stable:v.stableCta, preview:v.previewCta }
      document.querySelector('[data-windows-cta]').firstChild.nodeValue = labels[state.channel]
    }
  }

  // Give feedback on handoff only. GitHub owns the actual byte transfer.
  function launchTrail(anchor) {
    if (reducedMotion.matches || !anchor.classList.contains('btn-primary')) return
    anchor.querySelector('.launch-trail')?.remove()
    const trail = document.createElement('span')
    trail.className = 'launch-trail'
    trail.setAttribute('aria-hidden', 'true')
    for (let i=0;i<24;i++) {
      const ray = document.createElement('i')
      ray.style.setProperty('--angle', (i*137.5)+'deg')
      ray.style.setProperty('--lag', (i%5)*48+'ms')
      trail.append(ray)
    }
    anchor.append(trail)
    setTimeout(() => trail.remove(),1250)
  }

  function installDownloads() {
    for (const button of document.querySelectorAll('[data-copy]')) {
      button.addEventListener('click', async () => {
        const isCommand = button.dataset.copyKind === 'command'
        try {
          await navigator.clipboard.writeText(button.dataset.copy)
          report(isCommand ? v.copiedCommand : actions.copied, button)
        } catch {
          const code = button.closest('.hash-field,.code-block').querySelector('[data-copy-value]')
          code.focus({ preventScroll:true })
          const range = document.createRange()
          range.selectNodeContents(code)
          const selection = window.getSelection()
          selection.removeAllRanges()
          selection.addRange(range)
          report(isCommand ? v.selectCommand : actions.selectHash, button)
        }
        const existing = button.dataset.originalLabel ?? button.textContent
        button.dataset.originalLabel = existing
        const feedback = document.documentElement.lang === 'en' ? 'Ready' : '已就绪'
        button.textContent = feedback
        clearTimeout(button.copyTimer)
        button.copyTimer = setTimeout(() => { button.textContent = existing }, 1400)
      })
    }
    for (const anchor of document.querySelectorAll('[data-download]')) anchor.addEventListener('click', async event => {
      const mode = anchor.dataset.download
      if (mode !== 'local') {
        if (!navigator.onLine) {
          event.preventDefault()
          report(actions.offline, anchor)
          return
        }
        if (mode === 'restricted') {
          const help = anchor.closest('.download-panel')?.querySelector('[data-restricted-help]')
          if (help) help.open = true
          report(v.privateFailure, anchor)
        } else {
          launchTrail(anchor)
          report(v.remoteAttempt, anchor)
        }
        return
      }
      if (location.protocol === 'file:' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      if (anchor.getAttribute('aria-busy') === 'true') return
      anchor.setAttribute('aria-busy','true')
      report(actions.loading,anchor)
      try {
        const response = await fetch(anchor.href, { method:'HEAD', cache:'no-store', signal:AbortSignal.timeout(7000) })
        if (!response.ok) throw new Error('Unavailable release file')
        const handoff = document.createElement('a')
        handoff.href = anchor.href
        handoff.download = anchor.download
        handoff.hidden = true
        document.body.append(handoff)
        launchTrail(anchor)
        handoff.click()
        handoff.remove()
        report(actions.initiated,anchor)
      } catch {
        const help = anchor.closest('.download-panel')?.querySelector('.download-help')
        if (help) help.open = true
        report(actions.failed,anchor)
      } finally { anchor.removeAttribute('aria-busy') }
    })
  }

  function installGallery() {
    const dialog = document.querySelector('[data-media-dialog]')
    if (!dialog) return null
    const image = dialog.querySelector('[data-gallery-image]')
    const error = dialog.querySelector('[data-gallery-error]')
    const original = dialog.querySelector('[data-gallery-source]')
    const title = dialog.querySelector('[data-gallery-title]')
    const caption = dialog.querySelector('[data-gallery-caption]')
    const directions = dialog.querySelectorAll('[data-gallery-nav]')
    let records = []
    let current = 0
    let trigger = null
    function render() {
      const record = records[current]
      title.textContent = record.caption
      error.hidden = true
      original.href = record.src
      image.alt = record.alt
      image.src = record.src
      caption.textContent = v.galleryIndex.replace('{index}',current+1).replace('{total}',records.length)
      for (const direction of directions) direction.disabled = records.length < 2
    }
    image.addEventListener('error',() => { error.hidden = false })
    function open(items, index, source) {
      records = items
      current = index
      trigger = source
      render()
      if (!dialog.open) dialog.showModal()
    }
    function move(delta) {
      current = (current+delta+records.length) % records.length
      render()
    }
    const buttons = [...document.querySelectorAll('[data-image-open]')]
    const unique = new Map(buttons.map(button => {
      const key = button.dataset.imageOpen
      const alt = button.querySelector('img').alt
      return [key,{ src:state.images[key], alt, caption:button.dataset.imageTitle }]
    }))
    const keys = [...unique.keys()]
    for (const button of buttons) button.addEventListener('click', () => open([...unique.values()],keys.indexOf(button.dataset.imageOpen),button))
    for (const direction of directions) direction.addEventListener('click',() => move(Number(direction.dataset.galleryNav)))
    dialog.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      move(event.key === 'ArrowLeft' ? -1 : 1)
    })
    dialog.addEventListener('click',event => { if (event.target === dialog) dialog.close() })
    dialog.addEventListener('close',() => { if (trigger?.isConnected) trigger.focus({ preventScroll:true }) })
    return { open }
  }

  function installReleaseFilter() {
    const search = document.querySelector('[data-release-search]')
    if (!search) return
    const channel = document.querySelector('[data-release-channel]')
    const entries = [...document.querySelectorAll('[data-release-version]')]
    const empty = document.querySelector('[data-release-empty]')
    function update() {
      const query = search.value.trim().toLowerCase().replace(/^v/,'')
      let matches = 0
      for (const entry of entries) {
        entry.hidden = Boolean((query && !entry.dataset.releaseVersion.toLowerCase().includes(query)) || (channel.value && entry.dataset.releaseChannelId !== channel.value))
        if (!entry.hidden) matches++
      }
      empty.hidden = matches > 0
    }
    function openVersion() {
      const version = entries.find(entry => entry.id === valueForHash())
      if (!version) return
      if (version.hidden) { search.value = ''; channel.value = ''; update() }
      version.open = true
    }
    search.addEventListener('input',update)
    channel.addEventListener('change',update)
    addEventListener('hashchange',openVersion)
    openVersion()
  }

  function connectDemo(gallery) {
    const demo = document.querySelector('[data-demo]')
    if (!demo) return
    demo.querySelector('[data-demo-loading]').hidden = false
    let controller
    let started = false
    function start() {
      if (started) return controller
      started = true
      approaching.disconnect()
      try {
        controller = globalThis.oooDemo.install(state,gallery)
      } catch {
        const panel = demo.querySelector('[data-demo-panel]')
        const message = document.createElement('p')
        message.className = 'demo-empty'
        message.setAttribute('role','status')
        message.textContent = v.demoError
        panel.replaceChildren(message)
        for (const control of demo.querySelectorAll('button, input, select')) control.disabled = true
      }
      return controller
    }
    const approaching = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) start()
    }, { rootMargin:'280px' })
    approaching.observe(demo)
    demo.addEventListener('focusin',start,{once:true})
    demo.addEventListener('click',start,{capture:true,once:true})
    document.querySelector('[data-open-search]').addEventListener('click',() => start()?.searchExample())
    for (const link of document.querySelectorAll('[data-atlas-date]')) {
      link.addEventListener('click', event => {
        if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) start()?.revisit(link.dataset.atlasDate)
      })
    }
    for (const shortcut of document.querySelectorAll('[data-open-demo]')) {
      shortcut.addEventListener('click',() => start()?.show(shortcut.dataset.openDemo))
    }
  }

  function installGuide() {
    const guide = document.querySelector('[data-guide]')
    if (!guide) return
    const sections = [...guide.querySelectorAll('[data-guide-section]')]
    const links = [...guide.querySelectorAll('[data-guide-link]')]
    const search = guide.querySelector('[data-guide-search]')
    const results = guide.querySelector('[data-guide-results]')
    const status = guide.querySelector('[data-guide-status]')
    const compact = guide.querySelector('.guide-compact')
    let queued = false
    let marked = ''
    function mark(section) {
      if (section.id === marked) return
      marked = section.id
      const group = section.closest('.guide-section')
      for (const link of links) {
        if (link.hash === '#'+section.id || (link.closest('.guide-chapters') && link.hash === '#'+group.id)) link.setAttribute('aria-current','location')
        else link.removeAttribute('aria-current')
      }
    }
    function readPosition() {
      queued = false
      const section = sections.findLast(item => item.getBoundingClientRect().top < 178) ?? sections[0]
      mark(section)
    }
    function searchGuide() {
      const query = search.value.trim().toLowerCase()
      results.replaceChildren()
      status.textContent = ''
      if (!query) return
      const matches = sections.filter(section => [...section.children].filter(child => !child.matches('section')).some(child => child.textContent.toLowerCase().includes(query)))
      if (!matches.length) {
        const empty = document.createElement('p')
        empty.textContent = v.guideNoResults
        results.append(empty)
      }
      for (const section of matches.slice(0,8)) {
        const result = document.createElement('a')
        result.href = '#'+section.id
        result.textContent = section.dataset.guideTitle
        results.append(result)
      }
      status.textContent = matches.length ? matches.slice(0,8).map(section => section.dataset.guideTitle).join(' · ') : v.guideNoResults
    }
    compact.addEventListener('click',event => { if (event.target.closest('a')) compact.open = false })
    search.addEventListener('input',searchGuide)
    search.addEventListener('keydown',event => {
      if (event.key === 'Enter') results.querySelector('a')?.click()
      if (event.key === 'Escape') { search.value = ''; searchGuide() }
    })
    addEventListener('scroll',() => {
      if (!queued) { queued = true; requestAnimationFrame(readPosition) }
    },{ passive:true })
    addEventListener('hashchange',() => {
      const section = sections.find(item => item.id === valueForHash())
      if (section) mark(section)
    })
    readPosition()
  }

  installNavigation()
  installMotion()
  installShowcase()
  installPlatformPicker()
  installDownloads()
  const gallery = installGallery()
  connectDemo(gallery)
  installReleaseFilter()
  installGuide()
  const screens = document.querySelector('#screens')
  if (screens) {
    const openScreens = () => { if (valueForHash() === 'screens') screens.open = true }
    addEventListener('hashchange',openScreens)
    openScreens()
  }
})()
