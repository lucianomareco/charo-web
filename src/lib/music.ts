// The DJ set that plays across the site. One <audio> lives on window, so it
// keeps playing while pages change (links navigate without a reload, see
// Motion). On a real reload the position is restored from sessionStorage and
// playback resumes; if the browser blocks that, it resumes on the next tap.
const SRC = '/media/set.m4a'
const KEY = 'charo-music'

type Saved = { on: boolean; t: number }
type Win = Window & { __charoSet?: HTMLAudioElement }

const subs = new Set<() => void>()
const notify = () => subs.forEach((fn) => fn())

function read(): Saved | null {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || 'null')
  } catch {
    return null
  }
}

function save(a: HTMLAudioElement, on = !a.paused) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ on, t: Math.floor(a.currentTime) }))
  } catch {}
}

function audio(): HTMLAudioElement {
  const w = window as Win
  if (w.__charoSet) return w.__charoSet
  const a = new Audio()
  a.preload = 'none'
  a.loop = true
  a.src = SRC
  const saved = read()
  if (saved?.t) a.currentTime = saved.t
  let last = 0
  a.addEventListener('play', () => (save(a, true), notify()))
  a.addEventListener('pause', () => (save(a, false), notify()))
  a.addEventListener('timeupdate', () => {
    if (a.currentTime - last > 4 || a.currentTime < last) {
      last = a.currentTime
      save(a)
    }
  })
  window.addEventListener('pagehide', () => save(a))
  w.__charoSet = a
  return a
}

export const isPlaying = () => {
  const a = (window as Win).__charoSet
  return !!a && !a.paused
}

export function subscribe(fn: () => void) {
  subs.add(fn)
  return () => {
    subs.delete(fn)
  }
}

export function playMusic() {
  return audio()
    .play()
    .then(() => true)
    .catch(() => false)
}

export function pauseMusic() {
  ;(window as Win).__charoSet?.pause()
}

export function toggleMusic() {
  if (isPlaying()) pauseMusic()
  else void playMusic()
}

// After a reload: carry on if it was playing; if blocked, start on the first tap.
export function resumeMusic() {
  if ((window as Win).__charoSet || !read()?.on) return
  void playMusic().then((ok) => {
    if (ok) return
    const go = () => {
      document.removeEventListener('pointerdown', go, true)
      document.removeEventListener('keydown', go, true)
      void playMusic()
    }
    document.addEventListener('pointerdown', go, true)
    document.addEventListener('keydown', go, true)
  })
}
