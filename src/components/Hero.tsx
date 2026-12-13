'use client'

import { playMusic } from '@/lib/music'
import { useEffect, useRef, useState } from 'react'
import { UNMUTE_EVENT } from '@/lib/intro'
import { SocialIcon } from './SocialIcon'
import type { UI } from '@/lib/i18n'

type Props = {
  t: UI
  videoUrl?: string | null
  /** "Stacked alpha" video: colour on top, DJ matte (half size) bottom-left. */
  layeredUrl?: string | null
  posterUrl?: string | null
  logoUrl: string
  /** Shortcuts under the logo on mobile. */
  links?: { href: string; label: string }[]
  /** [platform, url] pairs: icons above the scroll cue (under the links on mobile). */
  socials?: [string, string][]
}

const NAMES: Record<string, string> = { instagram: 'Instagram', youtube: 'YouTube', soundcloud: 'SoundCloud' }

// Stacked frame layout: colour W×H on top, matte (W/2)×(H/2) below it.
const COLOR_V = 2 / 3 // share of the frame height taken by the colour part

const VERT = `attribute vec2 p; varying vec2 uv;
void main(){ uv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`

// Cuts the DJ out of the colour frame using the matte, premultiplied.
const FRAG = `precision mediump float; varying vec2 uv; uniform sampler2D v; uniform vec4 crop;
void main(){
  vec2 c = crop.xy + uv * crop.zw;
  vec3 rgb = texture2D(v, vec2(c.x, min(c.y * ${COLOR_V.toFixed(6)}, ${(COLOR_V - 0.001).toFixed(6)}))).rgb;
  float a = texture2D(v, vec2(c.x * .5, ${COLOR_V.toFixed(6)} + c.y * ${(1 - COLOR_V).toFixed(6)})).r;
  a = smoothstep(.08, .92, a);
  gl_FragColor = vec4(rgb * a, a);
}`

// Where the DJ is (share of the frame width) in each shot of the hero video,
// so narrow screens crop around her instead of the centre. [start s, x].
// The hero is a single wide front shot (20.5 s loop whose end fades into its
// start), with the DJ just right of centre.
const SHOT_FOCUS: [number, number][] = [[0, 0.53]]

function focusAt(time: number) {
  let x = 0.5
  for (const [start, fx] of SHOT_FOCUS) if (time >= start) x = fx
  return x
}

// object-fit: cover for a W×H source in a cw×ch box, as normalised crop,
// with the horizontal crop centred on fx where possible.
function coverCrop(sw: number, sh: number, cw: number, ch: number, fx = 0.5) {
  const scale = Math.max(cw / sw, ch / sh)
  const w = cw / scale / sw
  const h = ch / scale / sh
  const x = Math.min(Math.max(fx - w / 2, 0), 1 - w)
  return [x, (1 - h) / 2, w, h] as const
}

function startLayers(video: HTMLVideoElement, bgCanvas: HTMLCanvasElement, fgCanvas: HTMLCanvasElement, onFirstFrame: () => void) {
  const bg = bgCanvas.getContext('2d')
  const gl = fgCanvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false })
  let crop = [0, 0, 1, 1] as readonly number[]
  let stopped = false
  let handle = 0

  let program: WebGLProgram | null = null
  let cropLoc: WebGLUniformLocation | null = null
  if (gl) {
    const shader = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return s
    }
    program = gl.createProgram()!
    gl.attachShader(program, shader(gl.VERTEX_SHADER, VERT))
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) program = null
  }
  if (gl && program) {
    gl.useProgram(program)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(program, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    cropLoc = gl.getUniformLocation(program, 'crop')
  } else {
    fgCanvas.hidden = true
  }

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    for (const c of [bgCanvas, fgCanvas]) {
      c.width = Math.round(c.clientWidth * dpr)
      c.height = Math.round(c.clientHeight * dpr)
    }
    const vw = video.videoWidth || 1920
    const vh = (video.videoHeight || 1620) * COLOR_V
    crop = coverCrop(vw, vh, bgCanvas.width, bgCanvas.height)
    gl?.viewport(0, 0, fgCanvas.width, fgCanvas.height)
  }

  // Both layers come from the same decoded frame, so they never drift.
  let lastTime = -1
  const draw = () => {
    if (stopped) return
    if (video.readyState >= 2 && video.currentTime !== lastTime) {
      lastTime = video.currentTime
      if (!bgCanvas.width) resize()
      const vw = video.videoWidth
      const vh = video.videoHeight * COLOR_V
      crop = coverCrop(vw, vh, bgCanvas.width, bgCanvas.height, focusAt(video.currentTime))
      bg?.drawImage(video, crop[0] * vw, crop[1] * vh, crop[2] * vw, crop[3] * vh, 0, 0, bgCanvas.width, bgCanvas.height)
      if (gl && program) {
        try {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video)
          gl.uniform4f(cropLoc, crop[0], crop[1], crop[2], crop[3])
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
        } catch {
          // Cross-origin refusal or a lost context: the background alone still shows the full frame.
          program = null
          fgCanvas.hidden = true
        }
      }
      bgCanvas.parentElement?.classList.add('is-live')
      onFirstFrame()
    }
    schedule()
  }
  // rAF, not requestVideoFrameCallback: the source <video> is invisible and
  // some browsers stop presenting (and reporting) frames for it.
  const schedule = () => {
    handle = requestAnimationFrame(draw)
  }

  video.addEventListener('loadedmetadata', resize)
  window.addEventListener('resize', resize)
  resize()
  schedule()

  return () => {
    stopped = true
    cancelAnimationFrame(handle)
    video.removeEventListener('loadedmetadata', resize)
    window.removeEventListener('resize', resize)
  }
}

export function Hero({ t, videoUrl, layeredUrl: layeredSrc, posterUrl, logoUrl, links = [], socials = [] }: Props) {
  // Phones that cannot decode the stacked 1920×1620 clip fall back to the plain one.
  const [plain, setPlain] = useState(false)
  // Autoplay refused (iOS Low Power Mode, data saver): show a play button.
  const [blocked, setBlocked] = useState(false)
  const layeredUrl = plain ? null : layeredSrc
  const videoRef = useRef<HTMLVideoElement>(null)
  const bgRef = useRef<HTMLCanvasElement>(null)
  const fgRef = useRef<HTMLCanvasElement>(null)
  const logoRef = useRef<HTMLImageElement>(null)

  // The intro's "tap to listen" button starts the set (the clip stays muted).
  useEffect(() => {
    const unmute = () => void playMusic()
    window.addEventListener(UNMUTE_EVENT, unmute)
    return () => window.removeEventListener(UNMUTE_EVENT, unmute)
  }, [])

  // Plain mode: keep the DJ in frame on narrow screens (object-position per shot).
  useEffect(() => {
    const v = videoRef.current
    if (layeredUrl || !v) return
    let raf = 0
    let last = ''
    const tick = () => {
      // object-position % aligns that point of the image with the same point
      // of the box, so convert "centre the window on fx" into that percentage.
      const fx = focusAt(v.currentTime)
      const shown = v.videoWidth ? (v.videoWidth * v.clientHeight) / v.videoHeight : 0
      const p = shown > v.clientWidth ? (fx * shown - v.clientWidth / 2) / (shown - v.clientWidth) : 0.5
      const pos = `${(Math.min(Math.max(p, 0), 1) * 100).toFixed(1)}% 50%`
      if (pos !== last) {
        last = pos
        v.style.objectPosition = pos
      }
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [layeredUrl, videoUrl])

  // Start as soon as a few frames are in: autoplay alone waits until the
  // browser guesses the whole clip can play through, which took ~15 s.
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    const go = () => {
      if (v.paused)
        v.play().catch((e) => {
          if (e?.name === 'NotAllowedError') setBlocked(true)
        })
    }
    const playing = () => setBlocked(false)
    // Autoplay can be refused (iOS Low Power Mode, data saver): the first touch starts it.
    const kick = () => {
      go()
      if (!v.paused) {
        window.removeEventListener('pointerdown', kick)
        window.removeEventListener('touchend', kick)
      }
    }
    const failed = () => {
      if (layeredUrl) setPlain(true)
    }
    go()
    v.addEventListener('canplay', go)
    v.addEventListener('loadeddata', go)
    v.addEventListener('error', failed)
    v.addEventListener('playing', playing)
    window.addEventListener('pointerdown', kick, { passive: true })
    window.addEventListener('touchend', kick, { passive: true })
    return () => {
      v.removeEventListener('canplay', go)
      v.removeEventListener('loadeddata', go)
      v.removeEventListener('error', failed)
      v.removeEventListener('playing', playing)
      window.removeEventListener('pointerdown', kick)
      window.removeEventListener('touchend', kick)
    }
  }, [layeredUrl, videoUrl])

  // The first video frame and the logo, for the reload cover (see styles.css).
  const frameReady = useRef<() => void>(() => {})
  useEffect(() => {
    const html = document.documentElement
    if (!html.classList.contains('intro-skip') || html.classList.contains('hero-ready')) return
    let gotFrame!: () => void
    const frame = new Promise<void>((r) => (gotFrame = r))
    frameReady.current = gotFrame
    const v = videoRef.current
    if (!layeredUrl) {
      if (!v || v.readyState >= 2) gotFrame()
      else v.addEventListener('loadeddata', gotFrame, { once: true })
    }
    const logo = logoRef.current
    const logoIn = logo ? logo.decode().catch(() => {}) : Promise.resolve()
    let cancelled = false
    Promise.all([frame, logoIn]).then(() => {
      if (!cancelled) requestAnimationFrame(() => html.classList.add('hero-ready'))
    })
    return () => {
      cancelled = true
      v?.removeEventListener('loadeddata', gotFrame)
    }
  }, [layeredUrl, videoUrl])

  // Layered mode: background, then the logo, then the DJ cut out on top.
  useEffect(() => {
    if (!layeredUrl || !videoRef.current || !bgRef.current || !fgRef.current) return
    let first = true
    return startLayers(videoRef.current, bgRef.current, fgRef.current, () => {
      if (!first) return
      first = false
      // Wait for the cut-out to be on screen too, then lift the cover.
      requestAnimationFrame(() => frameReady.current())
    })
  }, [layeredUrl])

  return (
    <section className="hero" id="top">
      <div className="hero-media">
        {layeredUrl ? (
          <>
            {posterUrl && <img className="hero-poster" src={posterUrl} alt="" />}
            <canvas ref={bgRef} className="hero-layer" aria-hidden="true" />
            <video
              ref={videoRef}
              className="hero-source"
              src={layeredUrl}
              crossOrigin="anonymous"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-hidden="true"
            />
          </>
        ) : videoUrl ? (
          <video ref={videoRef} src={videoUrl} poster={posterUrl || undefined} autoPlay muted loop playsInline preload="metadata" />
        ) : posterUrl ? (
          <img src={posterUrl} alt="" />
        ) : null}
      </div>
      <div className="hero-content">
        <h1 className="hero-title">
          <img ref={logoRef} src={logoUrl} alt="CHARO" />
        </h1>
        {/* Mobile only: section shortcuts under the logo. */}
        <div className="hero-mobile">
          <nav className="hero-links" aria-label={t.menu}>
            {links.map(({ href, label }) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
          </nav>
        </div>
      </div>
      {layeredUrl && (
        <div className="hero-fg" aria-hidden="true">
          <canvas ref={fgRef} className="hero-layer" />
        </div>
      )}
      <div className="hero-shade" />
      {blocked && (
        <button type="button" className="hero-play" aria-label={t.setPlay} onClick={() => void videoRef.current?.play().catch(() => {})}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
          </svg>
        </button>
      )}
      {socials.length > 0 && (
        <ul className="hero-socials">
          {socials.map(([k, url]) => (
            <li key={k}>
              <a href={url} target="_blank" rel="noopener noreferrer" aria-label={NAMES[k] || k}>
                <SocialIcon name={k} />
              </a>
            </li>
          ))}
        </ul>
      )}
      <a href="#bio" className="scroll-cue">
        {t.scroll}
      </a>
    </section>
  )
}
