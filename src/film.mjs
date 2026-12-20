export function filmTicket(zh,root) {
  return `<a class="echo-ticket" data-echo-play data-small-film="${root}assets/summit-small.mp4" href="${root}assets/summit-long.mp4" aria-haspopup="dialog" aria-controls="echo-film">
    <span class="echo-still"><img src="${root}assets/summit-long.webp" alt="" width="94" height="50" decoding="async">
    <svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="13" fill="#03061077" stroke="#ffffffb0"/><path d="M11 8.5 20 14 11 19.5Z" fill="white"/></svg></span>
    <span><strong>${zh?'观看短片《山顶见》':'Watch See You at the Summit'}</strong><small>${zh?'爱情动画短片':'An animated love story'}　·　03:00</small></span></a>`
}

export function filmDialog(zh,root) {
  return `<dialog class="echo-theater" id="echo-film" aria-labelledby="echo-title">
    <header><h2 id="echo-title">${zh?'山顶见':'See You at the Summit'}</h2><button type="button" data-echo-close aria-label="${zh?'关闭短片':'Close film'}" autofocus>×</button></header>
    <video controls playsinline preload="none" aria-labelledby="echo-title" poster="${root}assets/summit-long.webp">
      <track kind="subtitles" srclang="en" label="English" src="${root}assets/summit-en.vtt"${zh?'':' default'}>
    </video>
    <p role="status" hidden>${zh?'无法播放，请下载 MP4 后重试。':'Playback unavailable. Try downloading the MP4 below.'}</p>
    <footer><span>${zh?'原创配乐 · 虚构对话与 AI 演示':'Original score · Fictional chats and AI demo'}</span>
    <a href="${root}assets/summit-long.mp4" download="oOo-Summit.mp4">${zh?'下载短片':'Download'} ↗</a></footer>
  </dialog>`
}