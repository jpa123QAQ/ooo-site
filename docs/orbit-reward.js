// Count the span of unwrapped manual longitude. Regrips cost nothing, but
// reversing over the same patch of Earth never adds extra turns.
(() => {
  const threshold = 5 * 360
  const key = 'ooo-site-made-in-heaven-v1'

  function createRun() {
    let degrees = 0, low = 0, high = 0
    function reset() {
      degrees = low = high = 0
    }
    function move(delta) {
      if (!Number.isFinite(delta) || !delta) return false
      degrees += delta
      low = Math.min(low, degrees)
      high = Math.max(high, degrees)
      // Avoid missing a complete turn because of subpixel pointer rounding.
      return high - low >= threshold - 1e-8
    }
    return {move, reset}
  }

  function alreadySeen() {
    try { if (localStorage.getItem(key) === '1') return true } catch {}
    try { return sessionStorage.getItem(key) === '1' } catch { return false }
  }

  function remember() {
    try { localStorage.setItem(key, '1'); return } catch {}
    try { sessionStorage.setItem(key, '1') } catch { /* Page memory only. */ }
  }

  // A continuous position and velocity curve: wind up, then brake. An exact
  // integer number of revolutions lands on the hand-picked longitude again.
  function revolutions(t) {
    const peak = .66
    return 8 * (t < peak ? t*t/peak : 1 - (1-t)**2/(1-peak))
  }

  // The star field only exists while the clock is moving. The view is centred
  // on the projected Earth, including when the hero is partly scrolled.
  function starTrails(handle) {
    let canvas, ctx, width, height, radius, x, y
    function resize() {
      const rect = handle.getBoundingClientRect()
      width = document.documentElement.clientWidth
      height = innerHeight
      x = rect.x + rect.width / 2
      y = rect.y + rect.height / 2
      radius = rect.width / 2
      const density = Math.min(1.5, devicePixelRatio || 1, Math.sqrt(1800000 / (width * height)))
      if (canvas.width !== Math.round(width * density)) canvas.width = Math.round(width * density)
      if (canvas.height !== Math.round(height * density)) canvas.height = Math.round(height * density)
      ctx.setTransform(density,0,0,density,0,0)
    }
    function clear() {
      if (!canvas) return
      window.removeEventListener('resize',resize)
      window.removeEventListener('scroll',resize)
      canvas.remove()
      canvas = ctx = null
    }
    function draw(phase, power, turns) {
      if (power < .01) { clear(); return }
      if (!canvas) {
        canvas = document.createElement('canvas')
        canvas.className = 'time-vault'
        ctx = canvas.getContext('2d')
        if (!ctx) { clear(); return }
        document.querySelector('.cosmos').append(canvas)
        resize()
        window.addEventListener('resize',resize)
        window.addEventListener('scroll',resize,{passive:true})
      }
      ctx.clearRect(0,0,width,height)
      const reach = Math.hypot(width,height) * .74
      const halo = ctx.createRadialGradient(x,y,radius*.75,x,y,radius*3.2)
      halo.addColorStop(0,'#ffdc92')
      halo.addColorStop(.18,'#ffb05493')
      halo.addColorStop(.43,'#9774c85c')
      halo.addColorStop(1,'#3e54ba00')
      ctx.globalAlpha = power * .8
      ctx.fillStyle = halo
      ctx.fillRect(0,0,width,height)
      const count = width < 740 ? 138 : 305
      const collapse = Math.min(1, (8-turns)*1.8)
      const range = (reach-radius) * (.23+.77*collapse)
      for (let i=1; i<=count; i++) {
        const depth = (i * .41421356) % 1
        const light = (i * .75487766) % 1
        const r = radius * 1.07 + range * depth**1.65
        const angle = i * 2.39996 + (phase + turns*.46) * (1.8 - depth * .67)
        const length = (.02 + power**2 * .85) * (light + .14)
        ctx.lineWidth = .43 + (light**8)*1.2
        ctx.strokeStyle = i%3 ? '#ffdc9f' : '#bfddff'
        ctx.globalAlpha = power*(.1+.56*light**4)
        ctx.beginPath()
        ctx.arc(x,y,r,angle - length,angle)
        ctx.stroke()
        if (light>.77) {
          ctx.lineWidth += .45
          ctx.globalAlpha = power*.9
          ctx.beginPath()
          ctx.arc(x,y,r,angle-length*.076,angle)
          ctx.stroke()
        }
      }
    }
    return {draw, clear}
  }

  function timeLapse(handle, dial, setPhase) {
    const trails = starTrails(handle)
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const clock = dial.querySelector('[data-phase-clock]')
    let animation = 0
    function render(days, power, turns=0) {
      dial.style.setProperty('--clock-turn', (days * 360) + 'deg')
      const seconds = Math.floor((days % 1) * 86400)
      clock.textContent = [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60]
        .map(n => String(n).padStart(2,'0')).join(':')
      trails.draw(days,power,turns)
      setPhase(days, turns)
    }
    function clear() {
      if (!animation) return
      cancelAnimationFrame(animation)
      animation = 0
      trails.clear()
      setPhase(0,0)
    }
    function play() {
      if (reduced.matches) return
      const start = performance.now()
      function tick(now) {
        const t = Math.max(0, (now-start)/4200)
        if (t >= 1 || document.hidden) { clear(); return }
        // Three whole solar days and eight turns land on the live view.
        const brightness = Math.min(1,t*3) * Math.min(1,(1-t)*4)
        render(3*t*t*(3-2*t), brightness, revolutions(t))
        animation = requestAnimationFrame(tick)
      }
      animation = requestAnimationFrame(tick)
    }
    reduced.addEventListener('change',clear)
    return {play,clear}
  }

  function attach(atlas, handle, setPhase) {
    if (alreadySeen()) return
    const notice = document.querySelector('[data-time-notice]')
    const announcer = document.querySelector('[data-time-announcer]')
    if (!notice || !announcer) return
    const dismiss = notice.querySelector('.time-dismiss')
    const dial = atlas.querySelector('.time-dial')
    const run = createRun()
    const lapse = timeLapse(handle, dial, setPhase)
    let hideTimer, showTimer, pending
    let done = false

    function finish() {
      clearTimeout(showTimer)
      atlas.classList.remove('time-revealed')
    }
    function close() {
      clearTimeout(hideTimer)
      pending = null
      run.reset()
      finish()
      lapse.clear()
      if (notice.contains(document.activeElement)) handle.focus({preventScroll:true})
      window.removeEventListener('resize', placeNotice)
      window.removeEventListener('scroll', placeNotice)
      notice.hidden = true
      announcer.textContent = ''
    }
    function placeNotice() {
      if (notice.hidden) return
      const rect = handle.getBoundingClientRect()
      const bottom = innerHeight - rect.bottom - rect.height * .18
      const top = rect.top - rect.height * .18 - 68
      notice.classList.toggle('above-earth', bottom < notice.offsetHeight + 32 && top > bottom)
    }
    function later() {
      clearTimeout(hideTimer)
      if (notice.hidden) return
      if (!notice.matches(':focus-within') && !(matchMedia('(hover:hover)').matches && notice.matches(':hover'))) hideTimer = setTimeout(close, 7800)
    }
    function reveal() {
      atlas.classList.add('time-revealed')
      lapse.play()
      showTimer = setTimeout(finish, 4200)
      notice.hidden = false
      placeNotice()
      window.addEventListener('resize', placeNotice)
      window.addEventListener('scroll', placeNotice,{passive:true})
      announcer.textContent = notice.querySelector('.time-kicker').textContent + ' · ' +
        notice.querySelector('strong').textContent
      later()
    }

    function move(delta) {
      if (done || pending || document.hidden || !run.move(delta)) return
      // Recheck inside the lock, so two open tabs can't both claim the first reveal.
      function claim() {
        if (pending !== claim) return
        pending = null
        if (done || document.hidden) return
        done = true
        if (alreadySeen()) return
        remember()
        reveal()
      }
      pending = claim
      if (navigator.locks) navigator.locks.request(key, claim).catch(claim)
      else claim()
    }

    window.addEventListener('storage', event => {
      if (event.key === key && event.newValue === '1') done = true
    })
    window.addEventListener('pagehide', close)
    document.addEventListener('visibilitychange', () => { if (document.hidden) close() })
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !notice.hidden) close()
    })
    dismiss.addEventListener('click', close)
    notice.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') clearTimeout(hideTimer) })
    notice.addEventListener('pointerleave', later)
    notice.addEventListener('focusin', () => clearTimeout(hideTimer))
    notice.addEventListener('focusout', () => queueMicrotask(later))
    return {move, stop:run.reset, cancel:close}
  }

  globalThis.oooOrbitReward = Object.freeze({createRun, revolutions, attach})
})()
