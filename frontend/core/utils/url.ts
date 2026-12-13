/**
 * URL
 *
 * @author Xman
 * @version 1.0
 */
import { nextTick } from 'vue'

// ================================================================================
// Common API
// ================================================================================
export const getHostname = (url: string) => {
  try {
    const { hostname } = new URL(url)
    return hostname
  } catch {
    return url
  }
}

export const getRootDomain = (url: string) => {
  const hostname = getHostname(url)
  const parts = hostname.split('.')

  if (parts.length <= 2) {
    return hostname
  }

  // Take the last two parts: e.g., 'yistars.cc'
  return parts.slice(-2).join('.')
}

export const createEmojiFavicon = (emoji: string) => {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
      <text y=".9em" font-size="90">${emoji}</text>
    </svg>
  `
  return 'data:image/svg+xml,' + encodeURIComponent(svg)
}


const URL_SEP = /^[/?&=_]$/
const DEFAULT_MAX_TAIL_LEN = 8
export const shortenUrl = (url: string) => {
  try {
    const u = new URL(url)
    const domain = u.hostname.replace(/^www\./, '')
    const rest = (u.pathname + u.search) || ''
    return { domain, path: shortenPath(rest) }
  } catch {
    return { domain: url, path: '' }
  }
}

export const shortenPath = (rest: string, maxTailLen = DEFAULT_MAX_TAIL_LEN): string  => {
  if (!rest) return ''

  const tokens = rest.split(/([/?&=_])/).filter((t): t is string => Boolean(t))
  if (tokens.length === 0) return ''

  let first = 0
  let last = tokens.length - 1
  while (first < tokens.length && URL_SEP.test(tokens[first]!)) first++
  while (last >= 0 && URL_SEP.test(tokens[last]!)) last--

  if (first >= last) return rest

  const head = tokens.slice(0, first + 1).join('')
  const tailRaw = tokens.slice(last).join('')

  const tail = tailRaw.length > maxTailLen ? tailRaw.slice(0, maxTailLen) : tailRaw

  if (head.length + tail.length >= rest.length) return rest

  return head + '…' + tail
}
