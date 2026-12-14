// The dial shares the globe's SVG coordinates so it stays centred through parallax.
const star = 'M0 -11Q1 -1 8 0Q1 1 0 11Q-1 1 -8 0Q-1 -1 0 -11Z'

export function celestialDial() {
  const hours = Array.from({length:12}, (_,i) =>
    `<path transform="rotate(${30*i})" d="M0-163l2-7-2-7-2 7Z"/>`).join('')
  const trails = Array.from({length:18}, (_,i) => {
    const radius = 177 + (i * 17 % 33)
    const arc = Math.round(radius * (0.1 + (i * 13 % 37) / 96))
    return `<circle r="${radius}" stroke-dasharray="${arc} 1500" transform="rotate(${i*137.5})"/>`
  }).join('')
  return `<g transform="translate(321 216)" class="time-dial" pointer-events="none">
    <defs>
      <radialGradient id="time-halo">
        <stop offset=".65" stop-color="#fff4b4" stop-opacity="0"/>
        <stop offset=".714" stop-color="#fff7d4" stop-opacity=".8"/>
        <stop offset=".75" stop-color="#ffbd56" stop-opacity=".36"/>
        <stop offset="1" stop-color="#ffcd7d" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="solar-comet"><stop stop-color="#fffef0"/><stop offset=".15" stop-color="#fff3a6" stop-opacity=".93"/><stop offset=".48" stop-color="#ffc46b" stop-opacity=".38"/><stop offset="1" stop-color="#f99d39" stop-opacity="0"/></radialGradient>
      <linearGradient id="time-gilt" x1="0" x2=".9" y1="0" y2=".85">
        <stop stop-color="#f2b568"/><stop offset=".47" stop-color="#fff9df"/><stop offset="1" stop-color="#ffbd76"/>
      </linearGradient>
    </defs>
    <circle class="time-aura" r="208" fill="url(#time-halo)"/>
    <g fill="none" stroke="currentColor">
      <circle r="151" opacity=".72"/><circle r="161" opacity=".3"/>
      <circle r="157" stroke-width="4" stroke-dasharray=".9 7.32" opacity=".74"/>
      <g class="time-trails" stroke-width=".8">${trails}</g>
      <circle r="161" pathLength="1" stroke-width="2" stroke="url(#time-gilt)" stroke-dasharray="1" class="time-arc" transform="rotate(-90)"/>
    </g>
    <g fill="url(#time-gilt)">${hours}</g>
    <g class="time-hours" fill="#fff2c7"><text y="-188">XII</text><text x="192">III</text><text y="189">VI</text><text x="-192">IX</text></g>
    <g class="time-star">
      <circle cy="-161" r="23" fill="url(#solar-comet)"/>
      <path fill="#ffdf93" d="M-87-135Q-44-161 0-163V-159Q-46-158-87-135"/>
      <path d="${star}" transform="translate(0 -161)" fill="white"/></g>
    <g class="time-hands" fill="#fff1c8">
      <path d="M0-106L-3-28 0 18 3-28Z" transform="rotate(-48)"/>
      <g class="time-minute"><path d="M0-146L-2-36 0 24 2-36Z"/></g>
      <circle r="5" stroke="#ffdd97" stroke-width="2" fill="#101626"/>
    </g>
    <g class="time-readout" transform="translate(0 103)">
      <rect x="-56" y="-15" width="112" height="29" rx="14.5" fill="#060e1a" opacity=".86" stroke="#e7c693" stroke-opacity=".56"/>
      <text text-anchor="middle" y="5" fill="#ffedbf" data-phase-clock>00:00:00</text>
    </g>
    <circle class="time-wave" r="153" fill="none" stroke="#fff2d4"/>
  </g>`
}

export function replayMedal(zh) {
  const title = zh ? '重播成就「天堂制造」' : 'Replay Made in Heaven achievement'
  return `<button type="button" hidden class="time-medal" aria-label="${title}" title="${title}" data-medal>
    <svg viewBox="-20 -20 40 40" aria-hidden="true" fill="none" stroke="currentColor">
      <circle r="16" opacity=".45"/><circle r="12.5" stroke-dasharray="1 2.27"/>
      <path fill="currentColor" stroke="none" d="${star}"/><path d="M-14 0H-19M14 0H19"/>
    </svg>
  </button>`
}

// An original winged chronometer. Keep the badge inline and self-contained.
function chronometer() {
  const feathers = `<path d="M20-11Q39-10 54-24Q50-12 23-6ZM23-4Q39-7 49-13Q44-3 24 0ZM24 2Q35 1 43-3Q40 4 23 6ZM22 8Q31 8 37 6Q33 12 20 11Z"/>`
  return `<svg viewBox="-58 -38 116 76" class="time-emblem" aria-hidden="true">
    <defs><linearGradient id="wing-gold" x2=".25" y2="1">
      <stop stop-color="#d19750"/><stop offset=".4" stop-color="#fff8dc"/><stop offset="1" stop-color="#e9ac5e"/>
    </linearGradient></defs>
    <g fill="url(#wing-gold)">${feathers}<g transform="scale(-1 1)">${feathers}</g>
      <path d="M0-36L4-26 0-22-4-26ZM0 34L-3 26 0 23 3 26Z"/>
    </g>
    <g stroke="url(#wing-gold)" fill="none">
      <circle r="22"/><circle r="19.5" stroke-width="2.6" stroke-dasharray=".7 1.85" transform="rotate(-1)"/>
      <circle r="16" opacity=".45"/>
      <path stroke-width=".9" d="M-8-7L0 0 10-10"/>
    </g>
    <path fill="url(#wing-gold)" d="${star}" transform="scale(.84 1.2)"/>
    <circle r="1.6" fill="#fff"/>
  </svg>`
}

export function achievementNotice(zh) {
  return `<div data-time-announcer class="sr-only" role="status" aria-atomic="true"></div>
  <aside hidden data-time-notice class="time-notice" aria-labelledby="time-title">
    <div class="time-sky" aria-hidden="true"></div>
    ${chronometer()}
    <div class="time-inscription">
      <span class="time-kicker" data-unlock="${zh?'隐藏成就已解锁':'Secret achievement unlocked'}" data-replay="${zh?'成就回放':'Achievement replay'}"></span>
      <strong id="time-title">${zh?'天堂制造':'Made in Heaven'}</strong>
      <span class="time-subtitle" lang="${zh?'en':'zh-CN'}">${zh?'Made in Heaven':'天堂制造'}</span>
    </div>
    <button type="button" class="time-dismiss" aria-label="${zh?'关闭成就提示':'Dismiss achievement'}">
      <svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="m5 5 10 10M15 5 5 15"/></svg>
    </button>
  </aside>`
}
