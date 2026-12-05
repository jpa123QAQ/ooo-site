(() => {
  'use strict'

  const state = JSON.parse(document.querySelector('#site-data').textContent)
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const English = state.lang === 'en'
  const formatter = new Intl.DateTimeFormat(English ? 'en' : 'zh-CN', { dateStyle: 'medium', timeZone: 'UTC' })

  const create = (tag, className, text) => {
    const element = document.createElement(tag)
    if (className) element.className = className
    if (text !== undefined) element.textContent = text
    return element
  }

  function activateMotion() {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          if (!reducedMotion.matches) entry.target.classList.add('enter-view')
          observer.unobserve(entry.target)
        }
      }, { threshold: .14 })
      document.querySelectorAll('[data-reveal]').forEach(element => observer.observe(element))
    }
    if (!matchMedia('(pointer: fine)').matches) return
    for (const windowFrame of document.querySelectorAll('[data-tilt]')) {
      let animation = 0
      let horizontal = 0
      let vertical = 0
      windowFrame.addEventListener('pointermove', event => {
        if (reducedMotion.matches) return
        const bounds = windowFrame.getBoundingClientRect()
        horizontal = (event.clientX - bounds.left) / bounds.width - .5
        vertical = (event.clientY - bounds.top) / bounds.height - .5
        if (animation) return
        animation = requestAnimationFrame(() => {
          animation = 0
          windowFrame.style.setProperty('--rx', `${2 - vertical * 4}deg`)
          windowFrame.style.setProperty('--ry', `${horizontal * 6}deg`)
        })
      }, { passive: true })
      windowFrame.addEventListener('pointerleave', () => {
        cancelAnimationFrame(animation)
        animation = 0
        windowFrame.style.removeProperty('--rx')
        windowFrame.style.removeProperty('--ry')
      })
    }
  }

  async function detectPlatform() {
    const hinted = navigator.userAgentData
    let detail = {}
    if (hinted?.getHighEntropyValues) {
      try { detail = await hinted.getHighEntropyValues(['architecture', 'bitness', 'wow64']) } catch { /* Fall back to the reported platform. */ }
    }
    const agent = navigator.userAgent
    const platform = hinted?.platform || navigator.platform || agent
    if (/Android|iPhone|iPad/i.test(agent) || (platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return null
    if (/Win/i.test(platform)) {
      if (detail.architecture === 'arm' || /Windows.*ARM64/i.test(agent)) return 'windows-arm64'
      if ((detail.architecture === 'x86' && detail.bitness === '64') || detail.wow64 || /Win64|WOW64/i.test(agent)) return 'windows-x64'
      return null
    }
    if (/Mac/i.test(platform)) {
      if (detail.architecture === 'arm') return 'macos-arm64'
      if (detail.architecture === 'x86') return 'macos-x64'
      return 'macos'
    }
    return /Linux/i.test(platform) ? 'linux' : null
  }

  function installPlatformPicker() {
    const select = document.querySelectorAll('[data-platform-choice]')
    if (!select.length) return
    const panels = document.querySelectorAll('[data-platform-panel]')
    const note = document.querySelector('.signature-note')
    const info = document.querySelector('[data-platform-status]')
    let userChoice = false

    const show = key => {
      for (const button of select) button.setAttribute('aria-pressed', String(button.dataset.platformChoice === key))
      for (const panel of panels) panel.hidden = panel.dataset.platformPanel !== key
      if (note) note.hidden = !state.supported.includes(key)
    }
    for (const button of select) button.addEventListener('click', () => {
      userChoice = true
      show(button.dataset.platformChoice)
      info.textContent = state.download.supportStatus
    })

    void detectPlatform().then(key => {
      if (!key || userChoice) return
      const chosen = Array.from(select).find(button => button.dataset.platformChoice === key)
      if (chosen) {
        show(key)
        const label = chosen.querySelector('strong').textContent
        const supported = state.supported.includes(key)
        info.textContent = `${label} · ${supported ? state.download.recommended : state.download.unsupported}`
        const marker = document.querySelector(`[data-platform-panel="${key}"] [data-platform-match]`)
        if (marker && supported) marker.hidden = false
      } else if (key === 'macos') {
        info.textContent = `macOS · ${state.download.unsupported}`
      }
    })
  }

  function installDownloads() {
    const report = message => {
      const status = document.querySelector('[data-download-status]')
      if (status) status.textContent = message
    }

    for (const button of document.querySelectorAll('[data-copy]')) button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy)
        report(state.actions.copied)
      } catch {
        const checksum = button.parentElement.querySelector('[data-checksum]')
        const range = document.createRange()
        range.selectNodeContents(checksum)
        const selection = window.getSelection()
        if (selection) {
          checksum.focus()
          selection.removeAllRanges()
          selection.addRange(range)
        }
        report(state.actions.selectHash)
      }
    })

    for (const anchor of document.querySelectorAll('[data-download]')) anchor.addEventListener('click', async event => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      const isRemote = anchor.dataset.download === 'remote'
      if (isRemote) {
        if (navigator.onLine === false) {
          event.preventDefault()
          report(state.actions.offline)
        } else {
          report(state.privateDownloads ? state.actions.private : state.actions.remote)
        }
        return
      }
      if (location.protocol === 'file:' || !document.querySelector('[data-download-status]')) {
        report(state.actions.initiated)
        return
      }
      event.preventDefault()
      if (anchor.getAttribute('aria-busy') === 'true') return
      anchor.setAttribute('aria-busy', 'true')
      report(state.actions.loading)
      try {
        const response = await fetch(anchor.href, { method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout(7000) })
        if (!response.ok && response.status !== 405) throw new Error('Download unavailable')
        const handoff = document.createElement('a')
        handoff.href = anchor.href
        handoff.download = anchor.download
        document.body.append(handoff)
        handoff.click()
        handoff.remove()
        report(state.actions.initiated)
      } catch {
        report(state.actions.failed)
      } finally {
        anchor.removeAttribute('aria-busy')
      }
    })
  }

  const chats = [
    { id: 'willow', name: ['小满','Willow'], avatar: 'W', messages: [
      { day: '2026-05-09', at: '09:12', words: ['周末要不要去江边走走？','Want to walk by the river this weekend?'] },
      { day: '2026-05-09', at: '09:18', mine: true, words: ['好呀。我们可以带上相机。','Yes. We could bring the camera.'] },
      { day: '2026-05-10', at: '14:30', words: ['下午整理了上次的界面草图。','I organized the interface sketches this afternoon.'] },
      { day: '2026-05-10', at: '14:31', words: ['给你看看我留下的那一张。','Here’s the one I kept.'], image: 'desktop-light.png' },
      { day: '2026-05-10', at: '14:35', mine: true, words: ['很喜欢。留白让文字读起来很舒服。','I like it. The extra space makes it so easy to read.'] }
    ] },
    { id: 'river', name: ['阿屿','River'], avatar: 'R', messages: [
      { day: '2026-05-08', at: '18:43', words: ['新书到了，明天一起去拿？','The books arrived. Pick them up together tomorrow?'] },
      { day: '2026-05-08', at: '18:48', mine: true, words: ['好，路上顺便买点咖啡。','Sure. Let’s grab coffee on the way.'] },
      { day: '2026-05-10', at: '16:07', words: ['这是备用的深色版本。','Here’s an alternate dark version.'], image: 'chat-dark.png' }
    ] },
    { id: 'fern', name: ['夏禾','Fern'], avatar: 'F', messages: [
      { day: '2026-05-08', at: '20:11', words: ['找到以前的旅行清单了。','I found our old travel checklist.'] },
      { day: '2026-05-08', at: '20:21', mine: true, words: ['我也还留着那份。','I still have my copy too.'] },
      { day: '2026-05-11', at: '12:00', words: ['下一次想去看海。','Let’s go see the ocean next time.'] }
    ] }
  ]

  function installDemo() {
    const container = document.querySelector('[data-demo]')
    if (!container) return
    const contacts = container.querySelector('[data-demo-contacts]')
    const panel = container.querySelector('[data-demo-panel]')
    const summary = container.querySelector('[data-demo-insight]')
    const search = container.querySelector('[data-demo-search]')
    const tabs = Array.from(container.querySelectorAll('[data-demo-tab]'))
    const dialog = document.querySelector('[data-media-dialog]')
    const locale = English ? 1 : 0
    const copy = state.preview
    let current = chats[0]
    let tab = 'chat'
    let mediaTrigger = null

    const words = message => message.words[locale]
    const date = day => formatter.format(new Date(day + 'T00:00:00Z'))
    const picture = file => `${state.root}assets/${file}`
    const showPhoto = (message, trigger) => {
      dialog.querySelector('img').src = picture(message.image)
      dialog.querySelector('figcaption').textContent = words(message)
      mediaTrigger = trigger
      dialog.showModal()
    }
    dialog.addEventListener('close', () => {
      mediaTrigger?.focus()
      mediaTrigger = null
    })
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close() })

    for (const chat of chats) {
      const button = create('button','demo-contact')
      button.type = 'button'
      button.dataset.contact = chat.id
      const avatar = create('span','demo-avatar',chat.avatar)
      avatar.setAttribute('aria-hidden','true')
      button.append(avatar,create('span','',chat.name[locale]))
      button.addEventListener('click', () => { current = chat; search.value = ''; update() })
      contacts.append(button)
    }

    function metrics() {
      return [[copy.messages,current.messages.length],[copy.active,new Set(current.messages.map(message => message.day)).size],[copy.media,current.messages.filter(message=>message.image).length]]
    }

    function renderMetrics() {
      const list = create('dl')
      for (const [label,value] of metrics()) {
        const entry = create('div','demo-metric')
        entry.append(create('dt','',label),create('dd','',value))
        list.append(entry)
      }
      return list
    }

    function renderResults(query) {
      const matching = chats.flatMap(chat => chat.messages.flatMap(message => [words(message), chat.name[locale]].some(value => value.toLocaleLowerCase().includes(query)) ? [{ chat, message }] : []))
      if (!matching.length) return create('p','',copy.empty)
      const list = create('ul','demo-results')
      for (const { chat,message } of matching) {
        const row = create('li')
        row.append(create('strong','',`${chat.name[locale]} · ${date(message.day)} · ${message.at}`),create('p','',words(message)))
        list.append(row)
      }
      return list
    }

    function renderChat() {
      const fragment = document.createDocumentFragment()
      let lastDay = ''
      for (const message of current.messages) {
        if (message.day !== lastDay) {
          fragment.append(create('p','demo-date',date(message.day)))
          lastDay = message.day
        }
        const row = create('div',`demo-message${message.mine ? ' mine' : ''}`)
        const text = create(message.image ? 'button' : 'p','demo-bubble',words(message))
        if (message.image) {
          text.type = 'button'
          text.title = copy.browse
          text.addEventListener('click', () => showPhoto(message,text))
        }
        row.append(text,create('time','',message.at))
        fragment.append(row)
      }
      return fragment
    }

    function renderTimeline() {
      const list = create('ol','demo-timeline')
      for (const day of new Set(current.messages.map(message=>message.day))) {
        const row = create('li')
        const messages = current.messages.filter(message=>message.day===day)
        row.append(create('strong','',date(day)),create('p','',words(messages[0])))
        list.append(row)
      }
      return list
    }

    function renderActivity() {
      const card = create('section','activity-card')
      const chart = create('ol','activity-chart')
      const counts = new Map()
      for (const message of current.messages) counts.set(message.day,(counts.get(message.day) ?? 0)+1)
      const max = Math.max(...counts.values())
      for (const [day,count] of counts) {
        const row = create('li')
        const time = create('time','',date(day))
        time.dateTime = day
        const track = create('span','activity-track')
        track.setAttribute('aria-hidden','true')
        const bar = create('i')
        bar.style.width = `${count/max*100}%`
        track.append(bar)
        row.append(time,track,create('strong','',count))
        chart.append(row)
      }
      card.append(create('h4','',English ? 'Daily messages' : '每日消息'),chart)
      return card
    }

    function renderMedia() {
      const items = current.messages.filter(message=>message.image)
      if (!items.length) return create('p','',copy.empty)
      const gallery = create('div','demo-media')
      for (const message of items) {
        const button = create('button','',words(message))
        button.type = 'button'
        const image = create('img')
        image.src = picture(message.image)
        image.alt = ''
        image.loading = 'lazy'
        button.prepend(image)
        button.addEventListener('click', () => showPhoto(message,button))
        gallery.append(button)
      }
      return gallery
    }

    function update() {
      const shown = { chat: renderChat, timeline: renderTimeline, media: renderMedia, insight: renderActivity }
      const query = search.value.trim().toLocaleLowerCase()
      for (const button of contacts.children) button.setAttribute('aria-pressed',String(button.dataset.contact === current.id))
      for (const button of tabs) {
        const selected = button.dataset.demoTab === tab
        button.setAttribute('aria-selected',String(selected))
        button.tabIndex = selected ? 0 : -1
      }
      panel.setAttribute('aria-labelledby',`demo-tab-${tab}`)
      panel.replaceChildren(create('h3','',query ? copy.search : current.name[locale]),query ? renderResults(query) : shown[tab]())
      summary.replaceChildren(renderMetrics())
    }

    for (const [index,button] of tabs.entries()) {
      const activate = () => { tab = button.dataset.demoTab; search.value = ''; update() }
      button.addEventListener('click',activate)
      button.addEventListener('keydown',event => {
        const movement = { ArrowRight: (index+1)%tabs.length, ArrowLeft: (index+tabs.length-1)%tabs.length, Home: 0, End: tabs.length-1 }
        if (!Object.hasOwn(movement,event.key)) return
        event.preventDefault()
        const next = tabs[movement[event.key]]
        next.click()
        next.focus()
      })
    }
    search.addEventListener('input',update)
    update()
  }

  for (const menu of document.querySelectorAll('.nav-menu')) {
    menu.addEventListener('click', event => { if (event.target.closest('a')) menu.open = false })
    menu.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false
        menu.querySelector('summary').focus()
      }
    })
  }
  document.querySelectorAll('[data-lang-link]').forEach(link => link.addEventListener('click', () => {
    if (location.hash) link.hash = location.hash
  }))
  activateMotion()
  installPlatformPicker()
  installDownloads()
  installDemo()
})()
