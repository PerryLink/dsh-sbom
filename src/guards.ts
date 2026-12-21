import { realpathSync } from 'node:fs'
import net from 'node:net'
import path from 'node:path'

function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split('.').map(Number)
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return true
  const [a, b] = parts
  if (a === 10 || a === 127 || a === 0) return true
  if (a === 169 && b === 254) return true
  if (a === 172 && b >= 16 && b <= 31) return true
  if (a === 192 && b === 168) return true
  if (a === 100 && b >= 64 && b <= 127) return true
  return false
}

function isPrivateIpv6(rawHost: string): boolean {
  const host = rawHost.replace(/^\[|\]$/g, '').toLowerCase()
  if (host === '::1' || host === '::' || host.startsWith('fc') || host.startsWith('fd') || host.startsWith('fe80:')) {
    return true
  }
  const mappedV4 = host.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i)
  if (mappedV4) return isPrivateIpv4(mappedV4[1])
  const mappedHex = host.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/i)
  if (mappedHex) {
    const hi = parseInt(mappedHex[1], 16)
    const lo = parseInt(mappedHex[2], 16)
    const ip = `${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`
    return isPrivateIpv4(ip)
  }
  return false
}

export function assertSafeOsvEndpoint(rawUrl: string): URL {
  let parsed: URL
  try {
    parsed = new URL(rawUrl)
  } catch {
    throw new Error(`G5 SSRF guard: invalid URL "${rawUrl}"`)
  }
  if (parsed.protocol !== 'https:') {
    throw new Error(`G5 SSRF guard: only https endpoints are allowed, got "${parsed.protocol}"`)
  }
  const host = parsed.hostname.toLowerCase()
  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host === 'metadata.google.internal'
  ) {
    throw new Error(`G5 SSRF guard: loopback/internal hostname "${host}" is blocked`)
  }
  const cleanHost = host.replace(/^\[|\]$/g, '')
  const ipVer = net.isIP(cleanHost)
  if (ipVer === 4 && isPrivateIpv4(cleanHost)) {
    throw new Error(`G5 SSRF guard: private IPv4 address "${cleanHost}" is blocked`)
  }
  if (ipVer === 6 && isPrivateIpv6(cleanHost)) {
    throw new Error(`G5 SSRF guard: private/mapped IPv6 address "${cleanHost}" is blocked`)
  }
  return parsed
}

export function assertSafeWorkspacePath(targetPath: string, workspaceRoot: string): string {
  const realRoot = realpathSync(path.resolve(workspaceRoot))
  const candidate = path.resolve(realRoot, targetPath)
  const realTarget = realpathSync(candidate)
  const rel = path.relative(realRoot, realTarget)
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`G7 path traversal blocked: "${targetPath}" escapes "${realRoot}"`)
  }
  return realTarget
}

export function truncateSummaryJson(payload: unknown, maxBytes = 8192): string {
  const text = JSON.stringify(payload, null, 2)
  if (Buffer.byteLength(text, 'utf8') <= maxBytes) return text
  return `${text.slice(0, Math.max(256, maxBytes - 64))}\n... [truncated to ${maxBytes}B budget]`
}
