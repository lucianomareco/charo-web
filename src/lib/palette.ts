// Site palette: five named colors every style is built from.
// Presets can be picked in the admin (Ajustes generales → Paleta); "custom" uses the hex fields.
export type PaletteKey = 'night' | 'paper' | 'primary' | 'deep' | 'accent'
export type Palette = Record<PaletteKey, string>

export const presets = {
  nocheRosa: { night: '#0b0710', paper: '#f6f0ec', primary: '#ff0063', deep: '#8c0033', accent: '#3ffbbf' },
  atardecer: { night: '#140b09', paper: '#f3e9dc', primary: '#e8452c', deep: '#7a1e10', accent: '#f2b33d' },
  ritual: { night: '#0d0b1a', paper: '#efeaf6', primary: '#7b3ff2', deep: '#35136f', accent: '#f2c14e' },
} satisfies Record<string, Palette>

export type PresetName = keyof typeof presets
export const defaultPreset: PresetName = 'nocheRosa'

const HEX = /^#[0-9a-f]{6}$/i

type Stored = { preset?: string | null } & Partial<Record<PaletteKey, string | null>>

export function resolvePalette(stored?: Stored | null): Palette {
  const preset = stored?.preset
  if (preset && preset !== 'custom' && preset in presets) return presets[preset as PresetName]
  const base = presets[defaultPreset]
  if (preset !== 'custom') return base
  // Custom: every valid hex wins, anything missing falls back to the default palette.
  const out = { ...base }
  for (const k of Object.keys(base) as PaletteKey[]) {
    const v = stored?.[k]
    if (v && HEX.test(v)) out[k] = v.toLowerCase()
  }
  return out
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(' ')

// CSS custom properties for <html style>: the hex and an "r g b" triplet for translucent uses.
export function paletteVars(p: Palette): Record<string, string> {
  const vars: Record<string, string> = {}
  for (const [k, v] of Object.entries(p)) {
    vars[`--c-${k}`] = v
    vars[`--c-${k}-rgb`] = rgb(v)
  }
  return vars
}

export const isHex = (v: unknown) => v == null || v === '' || (typeof v === 'string' && HEX.test(v))
