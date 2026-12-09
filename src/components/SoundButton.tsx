'use client'

// Nav button that plays or pauses the set (see lib/music). Four bars dance while it plays.
import { useEffect, useSyncExternalStore } from 'react'
import { isPlaying, resumeMusic, subscribe, toggleMusic } from '@/lib/music'

export function SoundButton({ onLabel, offLabel }: { onLabel: string; offLabel: string }) {
  const playing = useSyncExternalStore(subscribe, isPlaying, () => false)
  useEffect(resumeMusic, [])
  return (
    <button
      type="button"
      className={`sound-btn${playing ? ' is-playing' : ''}`}
      onClick={toggleMusic}
      aria-pressed={playing}
      aria-label={playing ? offLabel : onLabel}
      title={playing ? offLabel : onLabel}
    >
      <span className="sound-bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
    </button>
  )
}
