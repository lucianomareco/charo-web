'use client'

import React, { useEffect, useState } from 'react'

// Converts heavy or unsupported videos (iPhone .mov / HEVC / 4K) to a web-friendly
// MP4 (H.264 + AAC, max 1920 px on the long side) in the browser, before Payload
// uploads them. It listens in the capture phase for file inputs and drops anywhere
// in the admin, swaps the file and hands the converted one back to Payload.

const MAX_SIDE = 1920
const MAX_PLAIN_MP4 = 40 * 1024 * 1024 // MP4/WebM smaller than this upload as is
const SKIP = '__charoConverted'

type State =
  | { kind: 'idle' }
  | { kind: 'working'; name: string; progress: number }
  | { kind: 'error'; message: string }

function needsConversion(file: File) {
  const webReady = file.type === 'video/mp4' || file.type === 'video/webm'
  if (webReady) return file.size > MAX_PLAIN_MP4
  if (file.type.startsWith('video/')) return true
  if (/\.(mov|m4v|hevc|mkv|avi)$/i.test(file.name)) return true
  // Files without an extension (renamed on the phone) arrive with no type: check them.
  return file.type === '' && !/\.[a-z0-9]{2,4}$/i.test(file.name)
}

async function convert(file: File, onProgress: (p: number) => void): Promise<File> {
  const mb = await import('mediabunny')
  const input = new mb.Input({ formats: mb.ALL_FORMATS, source: new mb.BlobSource(file) })
  const track = await input.getPrimaryVideoTrack().catch(() => null)
  if (!track) {
    if (!file.type) return file // not a video after all: upload untouched
    throw new Error('El archivo no tiene video.')
  }
  if (!(await track.canDecode())) {
    throw new Error(
      'Este navegador no puede leer este video. Probá desde Safari o Chrome en una Mac, o exportalo como MP4 desde el celular.',
    )
  }
  const w = track.displayWidth
  const h = track.displayHeight
  const scale = Math.min(1, MAX_SIDE / Math.max(w, h))
  // Even dimensions keep H.264 encoders happy.
  const width = Math.round((w * scale) / 2) * 2

  // iPhone HDR (HLG) comes out darker than Apple's own SDR export once the browser
  // tone-maps it; a small lift brings it back in line with what she sees on the phone.
  const hdr = await track.hasHighDynamicRange().catch(() => false)
  let canvas: OffscreenCanvas | null = null
  const lift = (sample: import('mediabunny').VideoSample) => {
    const cw = sample.displayWidth
    const ch = sample.displayHeight
    if (!canvas || canvas.width !== cw || canvas.height !== ch) canvas = new OffscreenCanvas(cw, ch)
    const ctx = canvas.getContext('2d')!
    ctx.filter = 'brightness(1.18)'
    sample.draw(ctx, 0, 0, cw, ch)
    return canvas
  }

  const output = new mb.Output({
    format: new mb.Mp4OutputFormat({ fastStart: 'in-memory' }),
    target: new mb.BufferTarget(),
  })
  const conversion = await mb.Conversion.init({
    input,
    output,
    // ~5 Mbps: sharp at 1080p and about 35 MB per minute.
    video: {
      codec: 'avc',
      width,
      bitrate: 5_000_000,
      forceTranscode: true,
      ...(hdr ? { process: lift } : {}),
    },
    audio: { codec: 'aac', quality: mb.QUALITY_MEDIUM },
    showWarnings: false,
  })
  if (!conversion.isValid) throw new Error('No se pudo convertir este video en este navegador.')
  conversion.onProgress = (p) => onProgress(p)
  await conversion.execute()

  const buffer = output.target.buffer
  if (!buffer) throw new Error('La conversión no generó archivo.')
  const base = file.name.replace(/\.[^.]+$/, '') || 'video'
  return new File([buffer], `${base}.mp4`, { type: 'video/mp4', lastModified: Date.now() })
}

export function VideoConverter({ children }: { children?: React.ReactNode }) {
  const [state, setState] = useState<State>({ kind: 'idle' })

  useEffect(() => {
    let busy = false

    const run = async (file: File, deliver: (f: File) => void) => {
      busy = true
      setState({ kind: 'working', name: file.name, progress: 0 })
      try {
        const out = await convert(file, (p) =>
          setState({ kind: 'working', name: file.name, progress: p }),
        )
        setState({ kind: 'idle' })
        deliver(out)
      } catch (err) {
        setState({ kind: 'error', message: err instanceof Error ? err.message : String(err) })
      } finally {
        busy = false
      }
    }

    const toInput = (input: HTMLInputElement, file: File) => {
      const dt = new DataTransfer()
      dt.items.add(file)
      input.files = dt.files
      const ev = new Event('change', { bubbles: true }) as Event & { [SKIP]?: boolean }
      ev[SKIP] = true
      input.dispatchEvent(ev)
    }

    const onChange = (e: Event) => {
      const input = e.target
      if (!(input instanceof HTMLInputElement) || input.type !== 'file') return
      if ((e as Event & { [SKIP]?: boolean })[SKIP]) return
      const file = input.files?.[0]
      if (!file || !needsConversion(file)) return
      e.stopImmediatePropagation()
      e.preventDefault()
      if (busy) return
      void run(file, (out) => toInput(input, out))
    }

    const onDrop = (e: DragEvent) => {
      const file = e.dataTransfer?.files?.[0]
      if (!file || !needsConversion(file)) return
      const zone = (e.target as HTMLElement | null)?.closest?.('.dropzone')
      const input = zone?.querySelector<HTMLInputElement>('input[type="file"]')
      if (!input) return
      e.stopImmediatePropagation()
      e.preventDefault()
      zone?.classList.remove('dragging')
      if (busy) return
      void run(file, (out) => toInput(input, out))
    }

    document.addEventListener('change', onChange, true)
    document.addEventListener('drop', onDrop, true)
    return () => {
      document.removeEventListener('change', onChange, true)
      document.removeEventListener('drop', onDrop, true)
    }
  }, [])

  useEffect(() => {
    if (state.kind !== 'working') return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [state.kind])

  return (
    <>
      {children}
      {state.kind !== 'idle' && (
        <div
          role="status"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            display: 'grid',
            placeItems: 'center',
            background: 'rgba(0,0,0,.55)',
          }}
        >
          <div
            style={{
              width: 'min(440px, 90vw)',
              padding: 28,
              borderRadius: 12,
              background: 'var(--theme-elevation-0, #fff)',
              color: 'var(--theme-text, #111)',
              boxShadow: '0 20px 60px rgba(0,0,0,.35)',
              fontSize: 15,
              lineHeight: 1.5,
            }}
          >
            {state.kind === 'working' ? (
              <>
                <strong style={{ display: 'block', fontSize: 17, marginBottom: 6 }}>
                  Preparando el video para la web
                </strong>
                <span style={{ opacity: 0.75 }}>
                  {state.name}: lo pasamos a MP4 en calidad HD para que se vea en todos los
                  navegadores y cargue rápido. No cierres esta pestaña.
                </span>
                <div
                  style={{
                    height: 8,
                    marginTop: 18,
                    borderRadius: 4,
                    background: 'var(--theme-elevation-100, #eee)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${Math.round(state.progress * 100)}%`,
                      height: '100%',
                      background: 'var(--theme-success-500, #2b8a3e)',
                      transition: 'width .3s',
                    }}
                  />
                </div>
                <div style={{ marginTop: 8, opacity: 0.6 }}>{Math.round(state.progress * 100)}%</div>
              </>
            ) : (
              <>
                <strong style={{ display: 'block', fontSize: 17, marginBottom: 6 }}>
                  No se pudo convertir el video
                </strong>
                <span style={{ opacity: 0.8 }}>{state.message}</span>
                <div style={{ marginTop: 18 }}>
                  <button
                    type="button"
                    className="btn btn--style-secondary btn--size-small"
                    onClick={() => setState({ kind: 'idle' })}
                  >
                    Cerrar
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  )
}
