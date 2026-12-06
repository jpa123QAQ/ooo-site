import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { readConfig } from '../scripts/config.mjs'

const config = await readConfig(new URL('../config/releases.json',import.meta.url),true)
const latest = config.releases[0]
const output = resolve(process.env.OOO_RELEASE_AUDIT ?? 'qa-results/release-links.json')
const checkedAt = new Date().toISOString()
const userAgent = 'oOo-website-release-verification'

async function readEndpoint(url, options = {}) {
  const { method='HEAD', parseJson=false } = options
  const response = await fetch(url,{ method,headers:{ 'User-Agent':userAgent },signal:AbortSignal.timeout(24000) })
  const result = { url,status:response.status,bytes:Number(response.headers.get('content-length')) || null }
  if (parseJson && response.ok) return { ...result,data:await response.json() }
  await response.body?.cancel()
  return result
}

const assets = Object.values(latest.artifacts).filter(artifact=>artifact.url && artifact.access==='public')
const endpoints = [...new Set([
  config.github.url, config.github.url+'/releases', config.feedbackUrl,
  ...config.releases.flatMap(release => [release.pageUrl, ...(release.advisories ?? []).map(record=>record.url)])
].filter(Boolean))]
const repo = new URL(config.github.url).pathname.slice(1)
const api = 'https://api.github.com/repos/'+repo+'/releases/tags/'+encodeURIComponent(latest.tag)
const checks = await Promise.all([...assets.map(artifact=>artifact.url),...endpoints,api].map(async url => {
  try {
    if (url === api) {
      const {data,...result} = await readEndpoint(url,{method:'GET',parseJson:true})
      return { ...result,publication:data ? {
        date:data.published_at,draft:data.draft,prerelease:data.prerelease,
        assets:data.assets.map(({name,size,digest})=>({name,size,digest}))
      } : null }
    }
    return await readEndpoint(url)
  } catch (error) {
    return { url,error:error.cause?.code ?? error.name }
  }
}))
const metadata = checks.find(item=>item.url===api).publication
const assetComparisons = assets.map(artifact => {
  const head = checks.find(item=>item.url===artifact.url)
  const published = metadata?.assets.find(item=>item.name===artifact.name)
  return {
    name:artifact.name, available:head.status===200,
    bytesMatch:head.bytes===artifact.bytes,
    apiSizeMatches:published?.size===artifact.bytes,
    apiDigestMatches:published?.digest ? published.digest==='sha256:'+artifact.sha256 : null
  }
})
await mkdir(dirname(output),{recursive:true})
await writeFile(output,JSON.stringify({checkedAt,checks,assetComparisons},null,2)+'\n')
console.log(JSON.stringify({checks:checks.map(({url,status,error})=>({url,status,error})),assetComparisons}))
if (assetComparisons.some(item=>!item.available||!item.bytesMatch||!item.apiSizeMatches||item.apiDigestMatches===false) ||
    checks.some(item=>item.status!==200)) process.exitCode = 1

