'use client'

import { useRowLabel } from '@payloadcms/ui'

// Admin list label: "03 · Sunset at the beach (YouTube)" instead of "Set 03".
export function SetRowLabel() {
  const { data, rowNumber } = useRowLabel<{ url?: string; title?: string }>()
  const n = String((rowNumber ?? 0) + 1).padStart(2, '0')
  const url = data?.url || ''
  const platform = /soundcloud/.test(url) ? 'SoundCloud' : /youtu/.test(url) ? 'YouTube' : ''
  const name = data?.title || url.replace(/^https?:\/\/(www\.)?/, '').slice(0, 60) || 'Set nuevo'
  return (
    <span>
      {n} · {name}
      {platform && <span style={{ opacity: 0.55 }}> ({platform})</span>}
    </span>
  )
}
