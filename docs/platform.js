(() => {
  function classify({ reported='', platform='', agent='', touches=0, hints={} }) {
    if (/Android|iPhone|iPad|iPod|Windows Phone/iu.test(agent) || reported==='Android' || (platform==='MacIntel' && touches>1)) return 'mobile'
    if (/CrOS/iu.test(agent) || /Chrome OS/iu.test(reported)) return 'chromeos'
    const family = reported || platform || agent
    if (/Win/iu.test(family)) {
      if (hints.architecture==='arm' || /ARM64|aarch64/iu.test(agent)) return 'windows-arm64'
      if (hints.architecture==='x86' && hints.bitness==='64' && hints.wow64===false) return 'windows-x64'
      return 'windows-unknown'
    }
    if (/Mac/iu.test(family)) {
      if (hints.architecture==='arm') return 'macos-arm64'
      if (hints.architecture==='x86') return 'macos-x64'
      return 'macos'
    }
    return /Linux/iu.test(family) ? 'linux' : 'unknown'
  }

  async function detect(browser) {
    const data = browser.userAgentData
    let hints = {}
    if (data?.getHighEntropyValues) {
      try { hints = await data.getHighEntropyValues(['architecture','bitness','wow64']) } catch { /* Manual selection remains available. */ }
    }
    return classify({reported:data?.platform,platform:browser.platform,agent:browser.userAgent,touches:browser.maxTouchPoints,hints})
  }

  globalThis.oooPlatform = Object.freeze({ classify, detect })
})()
