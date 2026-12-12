(() => {
  'use strict'

  const chats = [
    { id:'willow', names:['小满','Willow'], avatar:'W', messages:[
      { day:'2026-05-09', at:'09:12', words:['周末要不要去江边走走？','Want to walk by the river this weekend?'] },
      { day:'2026-05-09', at:'09:18', mine:true, words:['好呀。我们可以带上相机。','Yes. We could bring the camera.'] },
      { day:'2026-05-10', at:'14:30', words:['下午整理了上次的界面草图。','I organized the interface sketches this afternoon.'] },
      { day:'2026-05-10', at:'14:31', words:['给你看看我留下的那一张。','Here’s the one I kept.'], image:'library' },
      { day:'2026-05-10', at:'14:35', mine:true, words:['很喜欢。留白让文字读起来很舒服。','I like it. The extra space makes it so easy to read.'] }
    ] },
    { id:'river', names:['阿屿','River'], avatar:'R', messages:[
      { day:'2026-05-08', at:'18:43', words:['新书到了，明天一起去拿？','The books arrived. Pick them up together tomorrow?'] },
      { day:'2026-05-08', at:'18:48', mine:true, words:['好，路上顺便买点咖啡。','Sure. Let’s grab coffee on the way.'] },
      { day:'2026-05-10', at:'16:07', words:['这是备用的深色版本。','Here’s an alternate dark version.'], image:'chat' }
    ] },
    { id:'fern', names:['夏禾','Fern'], avatar:'F', messages:[
      { day:'2026-05-08', at:'20:11', words:['找到以前的旅行清单了。','I found our old travel checklist.'] },
      { day:'2026-05-08', at:'20:21', mine:true, words:['我也还留着那份。','I still have my copy too.'] },
      { day:'2026-05-11', at:'12:00', words:['下一次想去看海。','Let’s go see the ocean next time.'] }
    ] }
  ]

  function create(tag, className, text) {
    const element = document.createElement(tag)
    if (className) element.className = className
    if (text !== undefined) element.textContent = text
    return element
  }

  function highlight(element, text, query) {
    if (!query) { element.textContent = text; return }
    const pattern = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/gu,'\\$&'),'giu')
    let offset = 0
    for (const hit of text.matchAll(pattern)) {
      element.append(text.slice(offset,hit.index),create('mark','',hit[0]))
      offset = hit.index+hit[0].length
    }
    element.append(text.slice(offset))
  }

  function install(state, gallery) {
    const container = document.querySelector('[data-demo]')
    if (!container) return
    const { v,preview:copy } = state
    const contacts = container.querySelector('[data-demo-contacts]')
    const contactPicker = container.querySelector('[data-demo-contact-picker]')
    const panel = container.querySelector('[data-demo-panel]')
    const summary = container.querySelector('[data-demo-insight]')
    const search = container.querySelector('[data-demo-search]')
    const dates = container.querySelector('[data-demo-date]')
    const range = container.querySelector('[data-demo-range]')
    const rangeWrap = container.querySelector('[data-demo-range-wrap]')
    const dateOutput = container.querySelector('[data-demo-date-output]')
    const status = container.querySelector('[data-demo-status]')
    const tabs = [...container.querySelectorAll('[data-demo-tab]')]
    const locale = state.lang === 'en' ? 1 : 0
    const formatter = new Intl.DateTimeFormat(locale ? 'en' : 'zh-CN',{ dateStyle:'medium',timeZone:'UTC' })
    const displayDate = day => formatter.format(new Date(day+'T00:00:00Z'))
    const shortDate = new Intl.DateTimeFormat(locale ? 'en' : 'zh-CN',{ month:'short',day:'numeric',timeZone:'UTC' })
    const messages = chats.flatMap(chat => chat.messages.map((message,index) => ({...message,chat:chat.id,name:chat.names[locale],id:`${chat.id}-${index}`,text:message.words[locale]})))
      .sort((left,right) => `${left.day} ${left.at}`.localeCompare(`${right.day} ${right.at}`))
    let contact = 'all'
    let tab = 'chat'

    const days = ['',...new Set(messages.map(message => message.day))]
    range.max = String(days.length - 1)
    for (const day of days.slice(1)) dates.add(new Option(displayDate(day),day))
    const entries = [{ id:'all',names:[v.allChats,v.allChats],avatar:'∗' },...chats]
    for (const item of entries) {
      contactPicker.add(new Option(item.names[locale],item.id))
      const button = create('button','demo-contact')
      button.type = 'button'
      button.dataset.contact = item.id
      const avatar = create('span','demo-avatar',item.avatar)
      avatar.setAttribute('aria-hidden','true')
      button.append(avatar,create('span','',item.names[locale]))
      button.addEventListener('click',() => { contact = item.id; update() })
      contacts.append(button)
    }

    function button(label, className, action) {
      const control = create('button',className,label)
      control.type = 'button'
      control.addEventListener('click',action)
      return control
    }

    function imageRecords(records) {
      return records.filter(record => record.image).map(record => ({ id:record.id,src:state.images[record.image],caption:record.text,alt:v.demoImage+' · '+record.text }))
    }

    function showPhoto(records, record, source) {
      const images = imageRecords(records)
      gallery.open(images,images.findIndex(image => image.id === record.id),source)
    }

    function openResult(record) {
      contact = record.chat
      search.value = ''
      tab = 'chat'
      update()
      const message = panel.querySelector(`[data-demo-message="${record.id}"]`)
      message?.focus()
    }

    function grouped(records) {
      const counts = new Map()
      for (const record of records) counts.set(record.day,(counts.get(record.day) ?? 0)+1)
      return [...counts]
    }

    function renderMessages(records, query) {
      const stream = create('div','demo-stream')
      let previous = ''
      for (const record of records) {
        if (previous !== record.day) {
          const day = create('time','demo-day',displayDate(record.day))
          day.dateTime = record.day
          stream.append(day)
          previous = record.day
        }
        const row = create('div',`demo-message${record.mine ? ' mine' : ''}`)
        row.dataset.demoMessage = record.id
        row.tabIndex = -1
        const text = query ? button('','demo-bubble',() => openResult(record))
          : record.image ? button('','demo-bubble',event => showPhoto(records,record,event.currentTarget))
          : create('p','demo-bubble')
        highlight(text,record.text,query)
        if (record.image && !query) text.append(create('span','message-image-open',copy.browse))
        const meta = create('small','message-meta')
        highlight(meta,`${record.name} · ${record.at}`,query)
        row.append(meta,text)
        stream.append(row)
      }
      return stream
    }

    function renderTimeline(records) {
      if (dates.value) return renderMessages(records,search.value.trim())
      const list = create('ol','demo-timeline')
      for (const [day,count] of grouped(records)) {
        const row = create('li')
        const control = button('', 'timeline-date', () => { dates.value = day; update(); dates.focus() })
        const time = create('time','',displayDate(day))
        time.dateTime = day
        control.append(time,create('span','',`${count} ${copy.messages}`))
        row.append(control)
        list.append(row)
      }
      return list
    }

    function renderActivity(records) {
      const card = create('section','activity-card')
      const list = create('ol','activity-chart')
      const groups = grouped(records)
      const max = Math.max(...groups.map(([,count]) => count))
      for (const [day,count] of groups) {
        const row = create('li')
        const time = create('time','',shortDate.format(new Date(day+'T00:00:00Z')))
        time.dateTime = day
        const track = create('span','activity-track')
        const bar = create('i')
        bar.style.height = `${count/max*100}%`
        track.setAttribute('aria-hidden','true')
        track.append(bar)
        const countLabel = create('span','',String(count))
        const control = button('', 'activity-day', () => {
          dates.value = day
          tab = 'timeline'
          update()
          range.focus({ preventScroll:true })
        })
        control.setAttribute('aria-label', `${displayDate(day)} · ${count} ${copy.messages}`)
        control.title = control.getAttribute('aria-label')
        control.append(countLabel,track,time)
        row.append(control)
        list.append(row)
      }
      card.append(create('h3','',v.activity),list)
      return card
    }

    function renderMedia(records) {
      const slides = imageRecords(records)
      if (!slides.length) return create('p','demo-empty',v.empty)
      const grid = create('div','demo-media')
      for (const [index,record] of slides.entries()) {
        const control = button('','',event => gallery.open(slides,index,event.currentTarget))
        const image = create('img')
        image.src = record.src
        image.alt = record.alt
        image.width = 480
        image.height = 318
        image.loading = 'lazy'
        control.append(image,create('span','',record.caption))
        grid.append(control)
      }
      return grid
    }

    function renderMetrics(records) {
      const list = create('dl')
      for (const [label,number] of [[copy.messages,records.length],[copy.active,grouped(records).length],[copy.media,imageRecords(records).length]]) {
        const row = create('div','demo-metric')
        row.append(create('dt','',label),create('dd','',String(number)))
        list.append(row)
      }
      summary.replaceChildren(list)
    }

    function update() {
      const query = search.value.trim()
      const normalized = query.toLowerCase()
      const records = messages.filter(record => (contact === 'all' || record.chat === contact) && (!dates.value || record.day === dates.value) && (!normalized || [record.text,record.name].some(value => value.toLowerCase().includes(normalized))))
      for (const control of contacts.children) control.setAttribute('aria-pressed', String(control.dataset.contact === contact))
      contactPicker.value = contact
      for (const control of tabs) {
        const active = control.dataset.demoTab === tab
        control.setAttribute('aria-selected',String(active))
        control.tabIndex = active ? 0 : -1
      }
      const renderers = { chat:renderMessages, timeline:renderTimeline, media:renderMedia, insight:renderActivity }
      rangeWrap.hidden = tab !== 'timeline'
      range.value = String(days.indexOf(dates.value))
      dateOutput.value = dates.selectedOptions[0].textContent
      range.setAttribute('aria-valuetext',dateOutput.value)
      panel.setAttribute('aria-labelledby','demo-tab-'+tab)
      panel.replaceChildren(records.length ? renderers[tab](records,query) : create('p','demo-empty',query ? copy.empty : v.empty))
      status.textContent = records.length ? `${records.length} ${v.matchCount}` : query ? copy.empty : v.empty
      status.classList.toggle('sr-only',!query)
      renderMetrics(records)
    }

    for (const [index,control] of tabs.entries()) {
      control.addEventListener('click',() => { tab = control.dataset.demoTab; update() })
      control.addEventListener('keydown',event => {
        const destination = { ArrowRight:(index+1)%tabs.length,ArrowLeft:(index+tabs.length-1)%tabs.length,Home:0,End:tabs.length-1 }
        if (!(event.key in destination)) return
        event.preventDefault()
        const next = tabs[destination[event.key]]
        next.focus()
        next.click()
      })
    }
    function clear() { search.value = ''; update(); search.focus() }
    search.addEventListener('input',() => { tab = 'chat'; update() })
    search.addEventListener('keydown',event => {
      if (event.key === 'Escape') { event.preventDefault(); clear() }
      if (event.key === 'Enter') {
        event.preventDefault()
        panel.querySelector('button')?.focus()
      }
    })
    dates.addEventListener('change',update)
    contactPicker.addEventListener('change',() => { contact = contactPicker.value; update() })
    range.addEventListener('input',() => { dates.value = days[Number(range.value)]; update() })
    container.querySelector('[data-demo-clear]').addEventListener('click',clear)
    container.querySelector('[data-demo-reset]').addEventListener('click',() => {
      contact = 'all'; search.value = ''; dates.value = ''; tab = 'chat'
      update()
    })
    update()
    return {
      revisit(day) {
        if (!days.includes(day)) return
        contact = 'fern'
        tab = 'chat'
        search.value = ''
        dates.value = day
        update()
        dates.focus({preventScroll:true})
      },
      show(nextTab) {
        tab = nextTab
        update()
      },
      searchExample() {
        tab = 'chat'
        contact = 'all'
        dates.value = ''
        search.value = v.sampleQuery
        update()
        search.focus({ preventScroll:true })
        search.select()
      }
    }
  }

  globalThis.oooDemo = Object.freeze({ install })
})()
