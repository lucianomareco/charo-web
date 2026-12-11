'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'

// WebGL take on the editions orbit (three.js): every card is a finely
// subdivided plane bent in the vertex shader around a cylinder whose axis turns
// with the orbit, lit by the light in the middle (diffuse, a soft highlight and
// a rim), so the cards read as real sheets curling into the vortex.

export type OrbitCard = {
  id: string
  src?: string | null
  srcSet?: string | null
  full?: string | null
  video?: string | null
  alt?: string | null
}

type Props = { cards: OrbitCard[]; label: string; prevLabel: string; nextLabel: string; closeLabel: string }
type Box = { x: number; y: number; w: number; h: number }
type Opened = { card: OrbitCard; index: number; from: Box | null; aspect: number }

const pad = (n: number) => String(n).padStart(2, '0')


// Orbit shape (same as the CSS version).
const ANGLE = 0.95
const SHRINK = 0.24
const START = Math.PI * 0.86
// Bending.
const BEND_MIN = 0.1
const BEND_PER_STEP = 0.45
const BEND_MAX = 2.8
const AXIS_TURN = 0.55

// Lens effect: cards deeper in the orbit go out of focus and their colour
// channels split apart (chromatic aberration), more while the orbit turns fast.
// The plane is drawn with a margin around the card so the fringes can spill out.
const MARGIN = 0.3
const BLUR_PER_STEP = 0.012
const BLUR_MAX = 0.07
const CA_PER_STEP = 0.007
const CA_MAX = 0.05
// Channel stretch at the card rim that faces the orbit centre.
const CA_EDGE = 4
// Paper cards turn a little towards the mouse.
// The card in front grows a little as it arrives.
const FRONT_BOOST = 0.28
const MOUSE_TILT_X = 0.16
const MOUSE_TILT_Y = 0.22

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
  uniform float uBlur;
  uniform float uCA;
  uniform vec2 uToCenter;
  uniform vec2 uSize;
  uniform vec3 uLight;
  uniform vec3 uTint;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vView;

  const float MARGIN = ${MARGIN.toFixed(3)};
  const float RAD = 12.0;
  const float CA_EDGE = ${CA_EDGE.toFixed(3)};

  // Rounded-card mask at a card uv, softened by the blur.
  float mask(vec2 uv, float soft) {
    vec2 q = abs(uv - 0.5) * uSize - (uSize * 0.5 - RAD);
    float d = length(max(q, 0.0)) - RAD;
    return 1.0 - smoothstep(-1.0 - soft, 1.0 + soft, d);
  }

  // Out-of-focus sample: a small disc of taps, premultiplied by the mask.
  vec4 lens(vec2 uv, float blur) {
    float soft = blur * uSize.x;
    vec4 acc = vec4(0.0);
    for (int k = 0; k < 9; k++) {
      float fk = float(k);
      float ang = fk * 2.39996;
      float rr = k == 0 ? 0.0 : sqrt(fk / 8.0) * blur;
      vec2 o = vec2(cos(ang), sin(ang)) * rr * vec2(1.0, uSize.x / uSize.y);
      vec2 p = uv + o;
      float m = mask(p, soft);
      acc += vec4(texture2D(uMap, clamp(p, 0.0, 1.0)).rgb * m, m);
    }
    return acc / 9.0;
  }

  void main() {
    vec2 uv = (vUv - 0.5) * (1.0 + 2.0 * MARGIN) + 0.5;
    // Channels pulled apart from the card centre outwards.
    // Only the rims that face the orbit centre stretch and blur; the
    // outer side of the card stays sharp.
    vec2 c = uv - 0.5;
    float e = clamp(length(c * 2.0), 0.0, 1.0);
    vec2 dir = length(c) > 0.0001 ? normalize(c) : vec2(0.0);
    float side = smoothstep(0.0, 0.8, dot(dir, uToCenter));
    float w = side * e * e;
    vec2 shift = dir * uCA * CA_EDGE * w;
    float blur = uBlur * w;
    // Red and blue are each a short streak, not a single offset copy.
    vec4 sr = (lens(uv + shift, blur) + lens(uv + shift * 0.5, blur)) * 0.5;
    vec4 sg = lens(uv, blur);
    vec4 sb = (lens(uv - shift, blur) + lens(uv - shift * 0.5, blur)) * 0.5;
    vec3 col = vec3(sr.r, sg.g, sb.b);
    float alpha = max(sr.a, max(sg.a, sb.a));
    if (alpha < 0.002) discard;

    vec3 n = normalize(vN);
    if (!gl_FrontFacing) n = -n;
    vec3 L = normalize(uLight - vView);
    vec3 V = normalize(-vView);
    vec3 H = normalize(L + V);
    float diff = clamp(dot(n, L), 0.0, 1.0);
    float spec = pow(max(dot(n, H), 0.0), 60.0) * 0.45;
    float rim = pow(1.0 - max(dot(n, V), 0.0), 3.0) * 0.35;

    col = col * (0.38 + 0.8 * diff) + (spec * vec3(1.0, 0.95, 0.9) + rim * uTint) * sg.a;
    // The back of a curl is darker paper.
    if (!gl_FrontFacing) col *= 0.45;
    col *= 1.0 - uDim;
    gl_FragColor = vec4(col / alpha, alpha * uOpacity);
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

// The face of a card, drawn on a 2D canvas: the photo (cover, face high in
// frame), or the palette gradient while it loads. Videos are drawn the same
// way, frame after frame, into the same canvas.
function drawFace(img: HTMLImageElement | HTMLVideoElement | null, into?: HTMLCanvasElement) {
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
  }
  return c
}

export function ZodiacOrbitGL({ cards, label, prevLabel, nextLabel, closeLabel }: Props) {
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState<Opened | null>(null)
  const openRef = useRef<(i: number) => void>(() => {})
  // Where a card sits on screen right now, for the lightbox to fly from/back to.
  const boxRef = useRef<(i: number) => Box | null>(() => null)
  const aspects = useRef(new Map<number, number>())
  // The card hidden in the orbit while its picture is in the lightbox.
  const hiddenRef = useRef(-1)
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
        const tex = new THREE.CanvasTexture(drawFace(null))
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
            uBlur: { value: 0 },
            uCA: { value: 0 },
            uToCenter: { value: new THREE.Vector2(0, 1) },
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
          v.addEventListener('loadedmetadata', () => {
            if (v.videoWidth && v.videoHeight) aspects.current.set(i, v.videoWidth / v.videoHeight)
          })
          videos.set(i, v)
        }
        // Photos arrive later; the face is redrawn with them.
        if (card.src) {
          loadImage(card.src).then((img) => {
            if (disposed || !img) return
            aspects.current.set(i, img.width / img.height)
            tex.image = drawFace(img)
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
          m.geometry = new THREE.PlaneGeometry(W * (1 + 2 * MARGIN), H * (1 + 2 * MARGIN), 40, 48)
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
      const toCenter = new THREE.Vector3()
      const qInv = new THREE.Quaternion()
      let current = target()
      let speed = 0 // smoothed orbit speed, in cards per frame
      const mouse = { x: 0, y: 0, tx: 0, ty: 0 }
      const qMouse = new THREE.Quaternion()
      const euler = new THREE.Euler()
      let last = -1
      let raf = 0
      let visible = true
      let pending = -1

      const frame = () => {
        raf = requestAnimationFrame(frame)
        if (!visible) return
        const goal = target()
        const before = current
        current += (goal - current) * 0.1
        if (Math.abs(goal - current) < 0.0005) current = goal
        speed += (Math.abs(current - before) - speed) * 0.15
        mouse.x += (mouse.tx - mouse.x) * 0.06
        mouse.y += (mouse.ty - mouse.y) * 0.06
        euler.set(-mouse.y * MOUSE_TILT_X, mouse.x * MOUSE_TILT_Y, 0)
        qMouse.setFromEuler(euler)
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
              drawFace(v, tex.image as HTMLCanvasElement)
              tex.needsUpdate = true
            }
          }
          if (t < -1.4 || t > 11) {
            m.visible = false
            return
          }
          m.visible = true
          const s = Math.exp(-SHRINK * t)
          const boost = 1 + FRONT_BOOST * Math.max(0, 1 - Math.abs(t))
          const a = START + t * ANGLE
          const x = Math.cos(a) * R * s
          const y = Math.sin(a) * R * s * stretch
          m.position.set(x, -y, 0)
          // Tilt about the orbit's tangent (face towards the light), then spin with the vortex.
          axis.set(-Math.sin(a), -Math.cos(a), 0).normalize()
          const tilt = (Math.min(58, 14 + Math.max(0, t) * 9) * Math.PI) / 180
          qTilt.setFromAxisAngle(axis, tilt)
          qSpin.setFromAxisAngle(zAxis, -t * ANGLE * 0.35)
          m.quaternion.copy(qMouse).multiply(qTilt).multiply(qSpin)
          m.scale.setScalar(s * boost)
          m.renderOrder = Math.round(1000 - t * 10)
          let o = t < 0 ? 1 + t / 1.4 : 1 - Math.max(0, t - 6) / 5
          o = Math.max(0, Math.min(1, o))
          u.uOpacity.value = i === hiddenRef.current ? 0 : o
          u.uDim.value = Math.min(0.6, Math.max(0, t - 1.5) * 0.09)
          // Sharp in front, dissolving into colour towards the light; a fast
          // turn smears every card a little.
          const depth = Math.max(0, t - 0.5)
          const rush = Math.min(1, speed * 25)
          u.uBlur.value = Math.min(BLUR_MAX, depth * BLUR_PER_STEP + rush * 0.012)
          u.uCA.value = Math.min(CA_MAX + 0.02, depth * CA_PER_STEP + rush * 0.025)
          u.uBend.value = Math.min(BEND_MAX, BEND_MIN + Math.max(0, t) * BEND_PER_STEP)
          u.uDir.value = Math.PI / 2 + i * 0.4 + t * AXIS_TURN
          u.uLight.value.copy(light)
          // Direction from the card towards the orbit centre, in its own uv space.
          toCenter.copy(m.position).negate().applyQuaternion(qInv.copy(m.quaternion).invert())
          u.uToCenter.value.set(toCenter.x, toCenter.y)
          if (u.uToCenter.value.lengthSq() > 1e-6) u.uToCenter.value.normalize()
        })
        renderer.render(scene, camera)
        if (pending >= 0 && Math.abs(goal - current) < 0.01 && Math.abs(current - pending) < 0.02) {
          const i = pending
          pending = -1
          openRef.current(i)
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
        ndc.set(
          ((ev.clientX - r.left) / r.width) * 2 - 1,
          -((ev.clientY - r.top) / r.height) * 2 + 1,
        )
        ray.setFromCamera(ndc, camera)
        const k = 1 + 2 * MARGIN
        const hits = ray.intersectObjects(meshes.filter((m) => m.visible)).filter((h) => {
          if (!h.uv) return false
          const x = (h.uv.x - 0.5) * k + 0.5
          const y = (h.uv.y - 0.5) * k + 0.5
          return x >= 0 && x <= 1 && y >= 0 && y <= 1
        })
        if (!hits.length) return null
        // Topmost by draw order, not by depth (cards are drawn without depth test).
        return hits.sort((p, q) => q.object.renderOrder - p.object.renderOrder)[0].object.userData
          .index as number
      }
      const onClick = (ev: PointerEvent) => {
        const i = pick(ev)
        if (i == null) return
        if (i === activeRef.current) openRef.current(i)
        else {
          // Travel to the card, then open it once it has settled in front.
          pending = i
          goRef.current(i)
        }
      }
      const onMove = (ev: PointerEvent) => {
        canvas.style.cursor = pick(ev) == null ? '' : 'pointer'
      }
      // The paper follows the mouse (fine pointers only; phones keep still).
      const fine = window.matchMedia('(pointer: fine)').matches
      const onPointer = (ev: PointerEvent) => {
        mouse.tx = (ev.clientX / window.innerWidth) * 2 - 1
        mouse.ty = (ev.clientY / window.innerHeight) * 2 - 1
      }
      if (fine) window.addEventListener('pointermove', onPointer)
      // Scrolling by hand during the trip cancels the pending opening.
      const cancel = () => {
        pending = -1
      }
      window.addEventListener('wheel', cancel, { passive: true })
      window.addEventListener('touchstart', cancel, { passive: true })
      canvas.addEventListener('click', onClick as EventListener)
      canvas.addEventListener('pointermove', onMove)

      // Screen box of a card (its corners projected, the bend left out).
      const corner = new THREE.Vector3()
      boxRef.current = (i) => {
        const m = meshes[i]
        if (!m?.visible) return null
        m.updateMatrixWorld()
        const r = canvas.getBoundingClientRect()
        let x0 = Infinity
        let y0 = Infinity
        let x1 = -Infinity
        let y1 = -Infinity
        for (const [cx, cy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          corner.set((cx * W) / 2, (cy * H) / 2, 0)
          m.localToWorld(corner).project(camera)
          const x = r.left + ((corner.x + 1) / 2) * r.width
          const y = r.top + ((1 - corner.y) / 2) * r.height
          x0 = Math.min(x0, x)
          y0 = Math.min(y0, y)
          x1 = Math.max(x1, x)
          y1 = Math.max(y1, y)
        }
        return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }
      }

      cleanup = () => {
        boxRef.current = () => null
        cancelAnimationFrame(raf)
        ro.disconnect()
        io.disconnect()
        window.removeEventListener('pointermove', onPointer)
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
    return () => window.lenis?.start()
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
  openRef.current = (i) => {
    const card = cards[i]
    if (!card?.full) return
    const from = boxRef.current(i)
    hiddenRef.current = i
    setOpen({ card, index: i, from, aspect: aspects.current.get(i) || 0.8 })
  }

  if (!n) return null

  return (
    <section
      ref={section}
      className="orbit"
      aria-label={label}
      style={{ height: `calc(100svh + ${(n - 1) * 38}svh)` }}
    >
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
        </div>

        <div className="orbit-nav">
          <button
            type="button"
            aria-label={prevLabel}
            disabled={active === 0}
            onClick={() => go(active - 1)}
          >
            ←
          </button>
          <ol className="orbit-ticks">
            {cards.map((c, i) => (
              <li key={c.id}>
                <button
                  type="button"
                  aria-label={`${pad(i + 1)} / ${pad(n)}`}
                  aria-current={i === active || undefined}
                  onClick={() => go(i)}
                />
              </li>
            ))}
          </ol>
          <button
            type="button"
            aria-label={nextLabel}
            disabled={active === n - 1}
            onClick={() => go(active + 1)}
          >
            →
          </button>
        </div>
      </div>

      {open && (
        <Lightbox
          key={open.index}
          open={open}
          label={label}
          closeLabel={closeLabel}
          boxOf={() => boxRef.current(open.index)}
          onClosed={() => {
            hiddenRef.current = -1
            setOpen(null)
          }}
        />
      )}
    </section>
  )
}

const FLY_MS = 720
const FLY_EASE = 'cubic-bezier(0.2, 0.75, 0.15, 1)'

// The photo leaves its card and flies to the middle of the screen, growing
// from the card's crop to the whole picture; closing flies it back.
function Lightbox({
  open,
  label,
  closeLabel,
  boxOf,
  onClosed,
}: {
  open: Opened
  label: string
  closeLabel: string
  boxOf: () => Box | null
  onClosed: () => void
}) {
  const back = useRef<HTMLDivElement>(null)
  const pic = useRef<HTMLDivElement>(null)
  const shut = useRef<HTMLButtonElement>(null)
  const closing = useRef(false)
  const { card, aspect } = open

  // The picture fitted into the screen, whole.
  const final = (): Box => {
    const vw = window.innerWidth
    const vh = window.innerHeight
    const maxW = vw - Math.min(48, vw * 0.06) * 2
    const maxH = vh * 0.86
    const w = Math.min(maxW, maxH * aspect)
    const h = w / aspect
    return { x: (vw - w) / 2, y: (vh - h) / 2, w, h }
  }
  const css = (b: Box, radius: number) => ({
    left: `${b.x}px`,
    top: `${b.y}px`,
    width: `${b.w}px`,
    height: `${b.h}px`,
    borderRadius: `${radius}px`,
  })
  const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useLayoutEffect(() => {
    const el = pic.current
    if (!el) return
    Object.assign(el.style, css(final(), 8))
    const from = open.from
    if (from && !still()) {
      el.animate([css(from, 12 * (from.w / 300)), css(final(), 8)], { duration: FLY_MS, easing: FLY_EASE })
      back.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FLY_MS * 0.8, easing: 'ease-out' })
      shut.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: FLY_MS * 0.6, easing: 'ease-out', fill: 'backwards' })
    }
    shut.current?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const close = () => {
    if (closing.current) return
    closing.current = true
    const el = pic.current
    const to = boxOf()
    if (!el || !to || still()) return onClosed()
    const end = css(to, 12 * (to.w / 300))
    const fly = el.animate([css(final(), 8), end], { duration: FLY_MS * 0.85, easing: FLY_EASE, fill: 'forwards' })
    back.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FLY_MS * 0.7, easing: 'ease-in', fill: 'forwards' })
    shut.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' })
    fly.onfinish = onClosed
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    const onResize = () => pic.current && !closing.current && Object.assign(pic.current.style, css(final(), 8))
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="orbit-lightbox" role="dialog" aria-label={card.alt || label} onClick={close}>
      <div ref={back} className="orbit-lightbox-back" />
      <button ref={shut} type="button" className="orbit-lightbox-close" aria-label={closeLabel}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
      <div ref={pic} className="orbit-lightbox-pic">
        {card.video ? (
          <video src={card.full || undefined} autoPlay muted loop playsInline onClick={(e) => e.stopPropagation()} controls />
        ) : (
          <img src={card.src || card.full || undefined} srcSet={card.srcSet || undefined} sizes="90vw" alt={card.alt || ''} />
        )}
      </div>
    </div>
  )
}
