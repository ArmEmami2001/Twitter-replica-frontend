const DEFAULT_API_URL = 'http://127.0.0.1:8000'

const normalizeUrl = (url: string) => url.replace(/\/+$/, '')

export const API_URL = normalizeUrl(
  (import.meta.env.VITE_API_URL as string | undefined) ?? DEFAULT_API_URL,
)

const inferWsUrl = (url: string) => {
  if (url.startsWith('http://')) return url.replace('http://', 'ws://')
  if (url.startsWith('https://')) return url.replace('https://', 'wss://')
  return `ws://${url.replace(/^\/+/, '')}`
}

export const WS_URL = normalizeUrl(
  (import.meta.env.VITE_WS_URL as string | undefined) ?? inferWsUrl(API_URL),
)

export const PAGE_SIZE = 20

