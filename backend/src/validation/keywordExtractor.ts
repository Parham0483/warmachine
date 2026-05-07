import { WAR_KEYWORDS } from '../types'

export function extractEventType(title: string, description = ''): string {
  const text = (title + ' ' + description).toLowerCase()

  if (text.match(/ceasefire|truce|peace deal|negotiations/)) return 'ceasefire'
  if (text.match(/airstrike|air strike|bombing|bomb|jet|aircraft|warplane/)) return 'airstrike'
  if (text.match(/missile|ballistic|cruise missile|rocket/)) return 'missile'
  if (text.match(/naval|warship|destroyer|frigate|carrier|sea mine|maritime/)) return 'naval'
  if (text.match(/explosion|blast|IED|detonation|car bomb/)) return 'explosion'
  if (text.match(/ground offensive|troops|infantry|tank|armored|frontline|shelling|artillery/)) return 'ground'

  return 'unknown'
}

export function containsWarKeyword(title: string): boolean {
  const lower = title.toLowerCase()
  return WAR_KEYWORDS.some(kw => lower.includes(kw))
}

export function extractLocation(title: string): string | null {
  // Simple regex-based extraction — looks for capitalized location patterns
  const patterns = [
    /\bin ([A-Z][a-z]+(?:\s[A-Z][a-z]+)*)/,
    /([A-Z][a-z]+(?:\s[A-Z][a-z]+)*),\s*([A-Z][a-z]+)/,
    /attack(?:s)? on ([A-Z][a-z]+(?:\s[A-Z][a-z]+)*)/,
    /strike[s]? (?:in|on|near) ([A-Z][a-z]+(?:\s[A-Z][a-z]+)*)/,
  ]

  for (const pattern of patterns) {
    const match = title.match(pattern)
    if (match) return match[1]
  }
  return null
}
