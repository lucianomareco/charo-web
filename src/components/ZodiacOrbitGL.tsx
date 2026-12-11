'use client'

import { useEffect, useRef, useState } from 'react'

// WebGL take on the editions orbit (three.js): every card is a finely
// subdivided plane bent in the vertex shader around a cylinder whose axis turns
// with the orbit, lit by the light in the middle (diffuse, a soft highlight and
// a rim), so the cards read as real sheets curling into the vortex.

export type OrbitCard = {
  id: string
  sign: string
  venue?: string | null
  src?: string | null
  srcSet?: string | null
  full?: string | null
  video?: string | null
  alt?: string | null
}

type Props = { cards: OrbitCard[]; label: string; prevLabel: string; nextLabel: string }

const pad = (n: number) => String(n).padStart(2, '0')

const GLYPHS: [RegExp, string][] = [
  [/aries/i, '♈'],
  [/taur/i, '♉'],
  [/gemin|géminis/i, '♊'],
  [/cancer|cáncer/i, '♋'],
  [/leo/i, '♌'],
  [/virg/i, '♍'],
  [/libra/i, '♎'],
  [/scorp|escorp/i, '♏'],
  [/sagit/i, '♐'],
  [/capric/i, '♑'],
  [/aquar|acuar/i, '♒'],
  [/pisc/i, '♓'],
  [/fire|fuego/i, '△'],
  [/water|agua/i, '▽'],
]
const glyphOf = (sign: string) => (GLYPHS.find(([re]) => re.test(sign))?.[1] ?? '✦') + '︎'

// Orbit shape (same as the CSS version).
const ANGLE = 0.95
const SHRINK = 0.24
const START = Math.PI * 0.86
// Bending.
const BEND_MIN = 0.1
const BEND_PER_STEP = 0.45
const BEND_MAX = 2.8
const AXIS_TURN = 0.55

const TEX_W = 640
const TEX_H = 800

const vertex = /* glsl */ `
  uniform float uBend;
  uniform float uDir;
  uniform vec2 uSize;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vView;
  void main() {
    vec3 p = position;
    vec2 d = vec2(cos(uDir), sin(uDir));
    float L = abs(uSize.x * d.x) + abs(uSize.y * d.y);
    float r = L / max(uBend, 0.0001);
    float u = dot(p.xy, d);
    float phi = u / r;
    p.xy += d * (r * sin(phi) - u);
    p.z += r * (1.0 - cos(phi));
    vec3 n = vec3(-d * sin(phi), cos(phi));
    vN = normalize(normalMatrix * n);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vView = mv.xyz;
    vUv = uv;
    gl_Position = projectionMatrix * mv;
  }
`

const fragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uDim;
  uniform vec2 uSize;
  uniform vec3 uLight;
  uniform vec3 uTint;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vView;
  void main() {
    // Rounded corners.
    float rad = 12.0;
    vec2 q = abs(vUv - 0.5) * uSize - (uSize * 0.5 - rad);
    float dist = length(max(q, 0.0)) - rad;
    float alpha = 1.0 - smoothstep(-1.0, 1.0, dist);

    vec3 n = normalize(vN);
    if (!gl_FrontFacing) n = -n;
    vec3 L = normalize(uLight - vView);
    vec3 V = normalize(-vView);
    vec3 H = normalize(L + V);
    float diff = clamp(dot(n, L), 0.0, 1.0);
    float spec = pow(max(dot(n, H), 0.0), 60.0) * 0.45;
    float rim = pow(1.0 - max(dot(n, V), 0.0), 3.0) * 0.35;

    vec4 tex = texture2D(uMap, vUv);
    vec3 col = tex.rgb * (0.38 + 0.8 * diff);
    col += spec * vec3(1.0, 0.95, 0.9);
    col += rim * uTint;
    // The back of a curl is darker paper.
    if (!gl_FrontFacing) col *= 0.45;
    col *= 1.0 - uDim;
    gl_FragColor = vec4(col, alpha * uOpacity);
  }
`

// The light in the middle: a hot core, a coloured halo and god rays made of
// angular noise that drift, flicker and turn with the scroll. Drawn twice with
// additive blending: once behind every card (uLayer 0) and once over the cards
// deep in the orbit (uLayer 1, only the core and the inner rays).
const lightVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const lightFragment = /* glsl */ `
  uniform float uTime;
  uniform float uSpin;
  uniform float uLayer;
  uniform vec2 uRes;
  uniform vec3 uColor;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 p = (vUv - 0.5) * uRes;
    float m = min(uRes.x, uRes.y);
    float r = length(p) / m;
    float ang = atan(p.y, p.x) + uSpin;
    // Angular noise sampled on a circle, so the rays wrap without a seam.
    vec2 dir = vec2(cos(ang), sin(ang));
    float t = uTime;
    float broad = fbm(dir * 2.2 + vec2(t * 0.05, -t * 0.04));
    float thin = noise(dir * 14.0 + vec2(t * 0.22, t * 0.17));
    float fine = noise(dir * 38.0 - vec2(t * 0.35, t * 0.1));
    float rays = pow(broad, 2.2) * 1.6 + pow(thin, 4.0) * 1.1 + pow(fine, 6.0) * 0.7;
    // Rays reach further where they are brighter, and flicker a little.
    float reach = 0.18 + broad * 0.55;
    float fall = exp(-r / reach);
    float flicker = 0.85 + 0.15 * noise(vec2(t * 1.3, 4.0));
    float core = 0.0025 / (r * r + 0.0015);
    float halo = exp(-r * 4.5) * 0.55;

    vec3 col;
    if (uLayer < 0.5) {
      col = uColor * (halo + rays * fall * 0.55) * flicker;
      col += vec3(1.0, 0.92, 0.95) * (rays * fall * fall * 0.35 + core * 0.4);
    } else {
      float inner = exp(-r * 9.0);
      col = vec3(1.0, 0.95, 0.97) * (core * 0.45 + rays * inner * 0.45) * flicker;
      col += uColor * inner * 0.25;
    }
    // Premultiplied light: alpha follows brightness so the page shows through.
    gl_FragColor = vec4(col, clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0));
  }
`

function cssVar(name: string, fallback: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((res) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => res(img)
    img.onerror = () => res(null)
    img.src = src
  })
}

// The face of a card, drawn once on a 2D canvas: the photo (cover, face high in
// frame) or the sign over the palette gradient, with the number and name on top.
// Videos are drawn the same way, frame after frame, into the same canvas.
function drawFace(
  card: OrbitCard,
  i: number,
  img: HTMLImageElement | HTMLVideoElement | null,
  font: string,
  into?: HTMLCanvasElement,
) {
  const c = into || document.createElement('canvas')
  c.width = TEX_W
  c.height = TEX_H
  const g = c.getContext('2d')!
  const iw = img instanceof HTMLVideoElement ? img.videoWidth : img?.width || 0
  const ih = img instanceof HTMLVideoElement ? img.videoHeight : img?.height || 0
  if (img && iw && ih) {
    const s = Math.max(TEX_W / iw, TEX_H / ih)
    const w = iw * s
    const h = ih * s
    g.drawImage(img, (TEX_W - w) / 2, (TEX_H - h) * 0.25, w, h)
  } else {
    // Same as the CSS 160deg gradient: the accent sits past the far corner.
    const grad = g.createLinearGradient(0, 0, TEX_W * 0.9, TEX_H * 1.3)
    grad.addColorStop(0, cssVar('--c-deep', '#8c0033'))
    grad.addColorStop(0.58, cssVar('--c-primary', '#ff0063'))
    grad.addColorStop(1, cssVar('--c-accent', '#3ffbbf'))
    g.fillStyle = grad
    g.fillRect(0, 0, TEX_W, TEX_H)
    g.fillStyle = 'rgba(246,240,236,0.92)'
    g.font = `260px "Apple Symbols", "Segoe UI Symbol", "Noto Sans Symbols", serif`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(glyphOf(card.sign), TEX_W / 2, TEX_H / 2)
  }
  const top = g.createLinearGradient(0, 0, 0, 110)
  top.addColorStop(0, 'rgba(0,0,0,0.5)')
  top.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = top
  g.fillRect(0, 0, TEX_W, 110)
  g.fillStyle = '#f6f0ec'
  g.font = `400 26px ${font}`
  g.textBaseline = 'top'
  g.textAlign = 'left'
  g.fillText(pad(i + 1), 30, 28)
  g.textAlign = 'right'
  g.fillText(card.sign, TEX_W - 30, 28)
  return c
}

export function ZodiacOrbitGL({ cards, label, prevLabel, nextLabel }: Props) {
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState<OrbitCard | null>(null)
  const openRef = useRef<(c: OrbitCard) => void>(() => {})
  const goRef = useRef<(i: number) => void>(() => {})
  const activeRef = useRef(0)
  const n = cards.length

  useEffect(() => {
    const sec = section.current
    const st = stage.current
    const canvas = canvasRef.current
    if (!sec || !st || !canvas || !n) return
    let disposed = false
    let cleanup = () => {}

    ;(async () => {
      const THREE = await import('three')
      if (disposed) return

      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
      renderer.setPixelRatio(Math.min(2, window.devicePixelRatio))
      renderer.outputColorSpace = THREE.LinearSRGBColorSpace
      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(55, 1, 10, 6000)
      const font = getComputedStyle(document.body).fontFamily
      const tint = new THREE.Color(cssVar('--c-primary', '#ff0063'))

      const lights = [0, 1].map((layer) => {
        const mat = new THREE.ShaderMaterial({
          vertexShader: lightVertex,
          fragmentShader: lightFragment,
          transparent: true,
          depthTest: false,
          depthWrite: false,
          // Pure addition, colour and alpha (the canvas is premultiplied).
          blending: THREE.CustomBlending,
          blendSrc: THREE.OneFactor,
          blendDst: THREE.OneFactor,
          blendSrcAlpha: THREE.OneFactor,
          blendDstAlpha: THREE.OneFactor,
          uniforms: {
            uTime: { value: 0 },
            uSpin: { value: 0 },
            uLayer: { value: layer },
            uRes: { value: new THREE.Vector2(1, 1) },
            uColor: { value: tint },
          },
        })
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat)
        // Behind every card, or over the ones deeper than ~4.5 steps.
        mesh.renderOrder = layer === 0 ? -1 : 955
        scene.add(mesh)
        return mesh
      })
      const clock = new THREE.Clock()

      const videos = new Map<number, HTMLVideoElement>()
      const meshes = cards.map((card, i) => {
        const tex = new THREE.CanvasTexture(drawFace(card, i, null, font))
        tex.colorSpace = THREE.NoColorSpace
        tex.anisotropy = 4
        const mat = new THREE.ShaderMaterial({
          vertexShader: vertex,
          fragmentShader: fragment,
          transparent: true,
          depthTest: false,
          depthWrite: false,
          side: THREE.DoubleSide,
          uniforms: {
            uMap: { value: tex },
            uBend: { value: 0 },
            uDir: { value: 0 },
            uSize: { value: new THREE.Vector2(1, 1) },
            uOpacity: { value: 1 },
            uDim: { value: 0 },
            uLight: { value: new THREE.Vector3() },
            uTint: { value: tint },
          },
        })
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat)
        mesh.userData.index = i
        scene.add(mesh)
        // A video plays muted and looped while its card is on screen; its
        // frames are copied into the face every frame.
        if (card.video) {
          const v = document.createElement('video')
          v.muted = true
          v.loop = true
          v.playsInline = true
          v.crossOrigin = 'anonymous'
          v.preload = 'metadata'
          v.src = card.video
          videos.set(i, v)
        }
        // Photos arrive later; the face is redrawn with them.
        if (card.src) {
          loadImage(card.src).then((img) => {
            if (disposed || !img) return
            tex.image = drawFace(card, i, img, font)
            tex.needsUpdate = true
            dirty = true
          })
        }
        return mesh
      })

      let W = 240
      let H = 300
      let vw = 0
      let vh = 0
      let dirty = true
      const resize = () => {
        vw = st.clientWidth
        vh = st.clientHeight
        renderer.setSize(vw, vh, false)
        camera.aspect = vw / vh
        camera.position.set(0, 0, vh / 2 / Math.tan((camera.fov * Math.PI) / 360))
        camera.updateProjectionMatrix()
        lights.forEach((l) => {
          l.scale.set(vw, vh, 1)
          ;(l.material as InstanceType<typeof THREE.ShaderMaterial>).uniforms.uRes.value.set(vw, vh)
        })
        W = Math.max(150, Math.min(300, vw * 0.19))
        H = W * 1.25
        meshes.forEach((m) => {
          m.geometry.dispose()
          m.geometry = new THREE.PlaneGeometry(W, H, 36, 44)
          ;(m.material as InstanceType<typeof THREE.ShaderMaterial>).uniforms.uSize.value.set(W, H)
        })
        dirty = true
      }
      resize()
      const ro = new ResizeObserver(resize)
      ro.observe(st)

      const target = () => {
        const r = sec.getBoundingClientRect()
        const span = sec.offsetHeight - window.innerHeight
        const f = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0
        return f * (n - 1)
      }

      const qTilt = new THREE.Quaternion()
      const qSpin = new THREE.Quaternion()
      const axis = new THREE.Vector3()
      const zAxis = new THREE.Vector3(0, 0, 1)
      let current = target()
      let last = -1
      let raf = 0
      let visible = true
      let pending = -1

      const frame = () => {
        raf = requestAnimationFrame(frame)
        if (!visible) return
        const goal = target()
        current += (goal - current) * 0.1
        if (Math.abs(goal - current) < 0.0005) current = goal
        // The light keeps moving, so every visible frame is drawn.
        dirty = false
        const time = clock.getElapsedTime()
        lights.forEach((l) => {
          const u = (l.material as InstanceType<typeof THREE.ShaderMaterial>).uniforms
          u.uTime.value = time
          u.uSpin.value = current * 0.25 + time * 0.03
        })

        const R = Math.min(vw, vh) * (vw < 700 ? 0.4 : 0.46)
        const stretch = Math.min(1.7, Math.max(1, (vh / vw) * 0.75))
        const light = new THREE.Vector3(0, 0, 220 - camera.position.z)

        meshes.forEach((m, i) => {
          const t = i - current
          const u = (m.material as InstanceType<typeof THREE.ShaderMaterial>).uniforms
          const v = videos.get(i)
          if (v) {
            const onScreen = visible && t > -1.4 && t < 8
            if (onScreen && v.paused) v.play().catch(() => {})
            if (!onScreen && !v.paused) v.pause()
            if (onScreen && v.readyState >= 2) {
              const tex = u.uMap.value as InstanceType<typeof THREE.CanvasTexture>
              drawFace(cards[i], i, v, font, tex.image as HTMLCanvasElement)
              tex.needsUpdate = true
            }
          }
          if (t < -1.4 || t > 11) {
            m.visible = false
            return
          }
          m.visible = true
          const s = Math.exp(-SHRINK * t)
          const a = START + t * ANGLE
          const x = Math.cos(a) * R * s
          const y = Math.sin(a) * R * s * stretch
          m.position.set(x, -y, 0)
          // Tilt about the orbit's tangent (face towards the light), then spin with the vortex.
          axis.set(-Math.sin(a), -Math.cos(a), 0).normalize()
          const tilt = (Math.min(58, 14 + Math.max(0, t) * 9) * Math.PI) / 180
          qTilt.setFromAxisAngle(axis, tilt)
          qSpin.setFromAxisAngle(zAxis, -t * ANGLE * 0.35)
          m.quaternion.copy(qTilt).multiply(qSpin)
          m.scale.setScalar(s)
          m.renderOrder = Math.round(1000 - t * 10)
          let o = t < 0 ? 1 + t / 1.4 : 1 - Math.max(0, t - 6) / 5
          o = Math.max(0, Math.min(1, o))
          u.uOpacity.value = o
          u.uDim.value = Math.min(0.6, Math.max(0, t - 1.5) * 0.09)
          u.uBend.value = Math.min(BEND_MAX, BEND_MIN + Math.max(0, t) * BEND_PER_STEP)
          u.uDir.value = Math.PI / 2 + i * 0.4 + t * AXIS_TURN
          u.uLight.value.copy(light)
        })
        renderer.render(scene, camera)
        if (pending >= 0 && Math.abs(goal - current) < 0.01 && Math.abs(current - pending) < 0.02) {
          const i = pending
          pending = -1
          openRef.current(cards[i])
        }
        const now = Math.round(current)
        if (now !== last) {
          last = now
          activeRef.current = now
          setActive(now)
        }
      }
      raf = requestAnimationFrame(frame)

      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting
        dirty = true
        if (!visible) videos.forEach((v) => v.pause())
      })
      io.observe(sec)

      // Clicks: the card in front opens its photo, any other travels to it.
      const ray = new THREE.Raycaster()
      const ndc = new THREE.Vector2()
      const pick = (ev: PointerEvent) => {
        const r = canvas.getBoundingClientRect()
        ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1)
        ray.setFromCamera(ndc, camera)
        const hits = ray.intersectObjects(meshes.filter((m) => m.visible))
        if (!hits.length) return null
        // Topmost by draw order, not by depth (cards are drawn without depth test).
        return hits.sort((p, q) => q.object.renderOrder - p.object.renderOrder)[0].object.userData.index as number
      }
      const onClick = (ev: PointerEvent) => {
        const i = pick(ev)
        if (i == null) return
        if (i === activeRef.current) openRef.current(cards[i])
        else {
          // Travel to the card, then open it once it has settled in front.
          pending = i
          goRef.current(i)
        }
      }
      const onMove = (ev: PointerEvent) => {
        canvas.style.cursor = pick(ev) == null ? '' : 'pointer'
      }
      // Scrolling by hand during the trip cancels the pending opening.
      const cancel = () => {
        pending = -1
      }
      window.addEventListener('wheel', cancel, { passive: true })
      window.addEventListener('touchstart', cancel, { passive: true })
      canvas.addEventListener('click', onClick as EventListener)
      canvas.addEventListener('pointermove', onMove)

      cleanup = () => {
        cancelAnimationFrame(raf)
        ro.disconnect()
        io.disconnect()
        window.removeEventListener('wheel', cancel)
        window.removeEventListener('touchstart', cancel)
        canvas.removeEventListener('click', onClick as EventListener)
        canvas.removeEventListener('pointermove', onMove)
        videos.forEach((v) => {
          v.pause()
          v.removeAttribute('src')
          v.load()
        })
        meshes.forEach((m) => {
          m.geometry.dispose()
          const mat = m.material as InstanceType<typeof THREE.ShaderMaterial>
          mat.uniforms.uMap.value.dispose()
          mat.dispose()
        })
        lights.forEach((l) => {
          l.geometry.dispose()
          ;(l.material as InstanceType<typeof THREE.ShaderMaterial>).dispose()
        })
        renderer.dispose()
      }
    })()

    return () => {
      disposed = true
      cleanup()
    }
  }, [cards, n])

  useEffect(() => {
    if (!open) return
    window.lenis?.stop()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', onKey)
    return () => {
      window.lenis?.start()
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const go = (i: number) => {
    const sec = section.current
    if (!sec) return
    const k = Math.max(0, Math.min(n - 1, i))
    const top = sec.getBoundingClientRect().top + window.scrollY
    const span = sec.offsetHeight - window.innerHeight
    const y = top + (n > 1 ? (k / (n - 1)) * span : 0) + 1
    if (window.lenis) window.lenis.scrollTo(y, { duration: 1.2 })
    else window.scrollTo({ top: y, behavior: 'smooth' })
  }
  goRef.current = go
  openRef.current = (c) => c.full && setOpen(c)

  if (!n) return null
  const card = cards[Math.min(active, n - 1)]

  return (
    <section ref={section} className="orbit" aria-label={label} style={{ height: `calc(100svh + ${(n - 1) * 38}svh)` }}>
      <div ref={stage} className="orbit-stage">
        <div className="orbit-rings" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <canvas ref={canvasRef} className="orbit-canvas" aria-hidden="true" />

        <div className="orbit-info" aria-live="polite">
          <span className="orbit-count">
            {pad(active + 1)} / {pad(n)}
          </span>
          <h3 className="orbit-sign">{card.sign}</h3>
          {card.venue && <p className="orbit-venue">{card.venue}</p>}
        </div>

        <div className="orbit-nav">
          <button type="button" aria-label={prevLabel} disabled={active === 0} onClick={() => go(active - 1)}>
            ←
          </button>
          <ol className="orbit-ticks">
            {cards.map((c, i) => (
              <li key={c.id}>
                <button type="button" aria-label={`${pad(i + 1)} · ${c.sign}${c.venue ? ` · ${c.venue}` : ''}`} aria-current={i === active || undefined} onClick={() => go(i)} />
              </li>
            ))}
          </ol>
          <button type="button" aria-label={nextLabel} disabled={active === n - 1} onClick={() => go(active + 1)}>
            →
          </button>
        </div>
      </div>

      {open?.full && (
        <div className="orbit-lightbox" role="dialog" aria-label={open.sign} onClick={() => setOpen(null)}>
          {open.video ? (
            <video src={open.full} autoPlay loop playsInline controls onClick={(e) => e.stopPropagation()} />
          ) : (
            <img src={open.full} alt={open.alt || open.sign} />
          )}
          <p>
            {open.sign}
            {open.venue ? ` · ${open.venue}` : ''}
          </p>
        </div>
      )}
    </section>
  )
}
