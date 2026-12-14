// Only deliberate movement advances the dial. Neither auto-rotation nor an idle
// pointer can unlock it. Distance uses the same units as the globe camera.
(() => {
  const duration = 4000
  const diameter = 135
  const idle = 850
  const key = 'ooo-site-made-in-heaven-v1'

  // A continuous position and velocity curve: wind up, then brake. An exact
  // integer number of revolutions lands on the hand-picked longitude again.
  function revolutions(t) {
    const peak = .66
    return 8 * (t < peak ? t*t/peak : 1 - (1-t)**2/(1-peak))
  }

  function createRun() {
    let last, elapsed = 0, travel = 0
    function reset() {
      last = undefined
      elapsed = travel = 0
    }
    function move(now, degrees) {
      if (!(degrees > 0)) return
      if (last !== undefined) {
        const gap = now - last
        if (gap < 0 || gap > idle) reset()
        else elapsed += Math.min(gap, 160)
      }
      last = now
      travel += degrees
      return Math.min(1, elapsed / duration, travel / diameter)
    }
    return {move, reset}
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
    let animation = 0, current = 0, strength = 0
    function render(days, power, turns=0) {
      current = days
      strength = power
      dial.style.setProperty('--clock-turn', (days * 360) + 'deg')
      const seconds = Math.floor((days % 1) * 86400)
      clock.textContent = [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60]
        .map(n => String(n).padStart(2,'0')).join(':')
      trails.draw(days,power,turns)
      setPhase(days, turns)
    }
    function clear() {
      cancelAnimationFrame(animation)
      animation = 0
      trails.clear()
      if (current) setPhase(0,0)
      current = strength = 0
    }
    function follow(fraction) {
      if (reduced.matches || fraction < .09) return
      cancelAnimationFrame(animation)
      animation = 0
      const p = (fraction - .09) / .91
      render(.8*p**3,p**1.35)
    }
    function play() {
      if (reduced.matches) return
      cancelAnimationFrame(animation)
      const from = current, power = strength
      const start = performance.now()
      // Finish exactly on a full day so city lights return to live time
      // without a crossfade. A replay starts at rest.
      function tick(now) {
        const t = Math.max(0, (now-start)/4200)
        if (t >= 1 || document.hidden) { clear(); return }
        const blend = from ? t + t*t - t*t*t : t*t*(3-2*t)
        const brightness = Math.min(1,power+t*3) * Math.min(1,(1-t)*4)
        render(from + (3-from)*blend,brightness,revolutions(t))
        animation = requestAnimationFrame(tick)
      }
      animation = requestAnimationFrame(tick)
    }
    function settle() {
      if (!current || animation) return
      const from = current, power = strength
      const start = performance.now()
      function tick(now) {
        const t = Math.max(0,(now-start)/460)
        if (t >= 1 || document.hidden) { clear(); return }
        render(from + (Math.round(from)-from)*(1-(1-t)**3),power*(1-t))
        animation = requestAnimationFrame(tick)
      }
      animation = requestAnimationFrame(tick)
    }
    reduced.addEventListener('change',clear)
    return {follow,play,settle,clear}
  }

  function attach(atlas, handle, setPhase) {
    const notice = document.querySelector('[data-time-notice]')
    const medal = atlas.querySelector('[data-medal]')
    const announcer = document.querySelector('[data-time-announcer]')
    if (!notice || !medal || !announcer) return
    const dismiss = notice.querySelector('.time-dismiss')
    const dial = atlas.querySelector('.time-dial')
    const run = createRun()
    const lapse = timeLapse(handle, dial, setPhase)
    let idleTimer, hideTimer, showTimer, previous = -1
    let unlocked = false
    let returnFocus = handle

    function restore(value) {
      unlocked = value === '1'
      medal.hidden = !unlocked
      stop()
    }
    function progress(fraction) {
      const step = Math.floor(fraction * 200)
      if (previous === step) return
      previous = step
      dial.style.setProperty('--elapsed', step / 200)
      lapse.follow(step/200)
      if (step >= 18) atlas.classList.add('time-charging')
    }
    function stop() {
      clearTimeout(idleTimer)
      run.reset()
      if (!atlas.classList.contains('time-revealed')) lapse.settle()
      previous = -1
      atlas.classList.remove('time-charging')
    }
    function finish() {
      clearTimeout(showTimer)
      atlas.classList.remove('time-revealed')
    }
    function close() {
      clearTimeout(hideTimer)
      clearTimeout(idleTimer)
      run.reset()
      previous = -1
      atlas.classList.remove('time-charging')
      finish()
      lapse.clear()
      if (notice.contains(document.activeElement)) returnFocus.focus({preventScroll:true})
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
    function reveal(trigger, replay = true) {
      stop()
      finish()
      returnFocus = trigger
      const kicker = notice.querySelector('.time-kicker')
      kicker.textContent = replay ? kicker.dataset.replay : kicker.dataset.unlock
      // Restart the short dial animation on replay, with no idle render loop.
      dial.style.setProperty('--elapsed', 1)
      void dial.getBoundingClientRect()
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
    function move(degrees) {
      if (document.hidden || atlas.classList.contains('time-revealed')) return
      const fraction = run.move(performance.now(), degrees)
      if (fraction === undefined) return
      clearTimeout(idleTimer)
      if (fraction < 1) {
        progress(fraction)
        idleTimer = setTimeout(stop, idle)
        return
      }
      const replay = unlocked
      if (!unlocked) {
        unlocked = true
        medal.hidden = false
        try { localStorage.setItem(key,'1') } catch { /* In-memory reward for this page. */ }
      }
      reveal(handle, replay)
    }

    try { restore(localStorage.getItem(key)) } catch { /* Storage is optional. */ }
    window.addEventListener('storage', event => {
      if (event.key !== key && event.key !== null) return
      if (!event.newValue) close()
      restore(event.newValue)
    })
    handle.addEventListener('keyup', event => { if (event.key.startsWith('Arrow')) stop() })
    handle.addEventListener('blur', stop)
    window.addEventListener('pagehide', close)
    document.addEventListener('visibilitychange', () => { if (document.hidden) { stop(); close() } })
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !notice.hidden) close()
    })
    dismiss.addEventListener('click', close)
    notice.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') clearTimeout(hideTimer) })
    notice.addEventListener('pointerleave', later)
    notice.addEventListener('focusin', () => clearTimeout(hideTimer))
    notice.addEventListener('focusout', () => queueMicrotask(later))
    medal.addEventListener('click', () => {
      if (!notice.hidden) close()
      reveal(medal)
    })
    return {move, stop, cancel:close}
  }

  globalThis.oooOrbitReward = Object.freeze({createRun, revolutions, attach})
})()
