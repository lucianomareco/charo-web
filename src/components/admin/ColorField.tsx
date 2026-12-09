'use client'

// Admin field for one palette color: a color picker plus the hex text, kept in sync.
// An empty field shows the default palette's color, which is what the site uses then.
import type { TextFieldClientComponent } from 'payload'
import { FieldDescription, FieldError, FieldLabel, useField } from '@payloadcms/ui'
import { defaultPreset, presets, type PaletteKey } from '@/lib/palette'

const HEX = /^#[0-9a-f]{6}$/i

export const ColorField: TextFieldClientComponent = ({ field, path }) => {
  const { value, setValue, showError } = useField<string>({ path })
  const fallback = presets[defaultPreset][field.name as PaletteKey] ?? '#000000'
  const swatch = value && HEX.test(value) ? value : fallback
  const description = field.admin?.description

  return (
    <div className="field-type text" style={{ marginBottom: 'var(--base)' }}>
      <FieldLabel label={field.label} path={path} required={field.required} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <input
          type="color"
          aria-label={typeof field.label === 'string' ? field.label : field.name}
          value={swatch.toLowerCase()}
          onChange={(e) => setValue(e.target.value)}
          style={{ width: 48, height: 40, padding: 0, border: '1px solid var(--theme-elevation-150)', borderRadius: 4, background: 'none', cursor: 'pointer' }}
        />
        <input
          type="text"
          value={value ?? ''}
          placeholder={fallback}
          onChange={(e) => setValue(e.target.value.trim())}
          style={{ flex: 1, maxWidth: 160, height: 40, padding: '0 12px', fontFamily: 'monospace', border: '1px solid var(--theme-elevation-150)', borderRadius: 4, background: 'var(--theme-input-bg)', color: 'var(--theme-text)' }}
        />
      </div>
      {showError && <FieldError path={path} />}
      {typeof description === 'string' || typeof description === 'object' ? (
        <FieldDescription description={description} path={path} />
      ) : null}
    </div>
  )
}
