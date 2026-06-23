import { useState } from 'react'
import type { ColorState } from '../lib/color'
import { generateScheme, type SchemeType } from '../lib/color'

interface Props {
  baseColor: ColorState
  onSelectColor: (hex: string) => void
}

const SCHEMES: { value: SchemeType; label: string }[] = [
  { value: 'complementary', label: 'Complementary' },
  { value: 'analogous', label: 'Analogous' },
  { value: 'triadic', label: 'Triadic' },
  { value: 'shades', label: 'Shades' },
  { value: 'tints', label: 'Tints' },
]

function Swatch({ color, onClick }: { color: ColorState; onClick: () => void }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      className="flex flex-col items-center gap-1 group"
      onClick={() => {
        navigator.clipboard.writeText(color.hex)
        setCopied(true)
        setTimeout(() => setCopied(false), 1000)
        onClick()
      }}
      title={color.hex}
    >
      <div
        className="w-full aspect-square rounded-lg border border-zinc-700 group-hover:scale-105 transition-transform shadow-md"
        style={{ background: color.hex }}
      />
      <span className="text-xs font-mono text-zinc-400 group-hover:text-zinc-200 transition-colors">
        {copied ? 'Copied' : color.hex.toUpperCase()}
      </span>
    </button>
  )
}

export function PaletteGenerator({ baseColor, onSelectColor }: Props) {
  const [scheme, setScheme] = useState<SchemeType>('analogous')
  const palette = generateScheme(baseColor, scheme)

  return (
    <section className="bg-zinc-900 rounded-xl p-5 flex flex-col gap-4">
      <h2 className="text-base font-semibold text-zinc-100">Palette Generator</h2>

      <div className="flex flex-wrap gap-2">
        {SCHEMES.map((s) => (
          <button
            key={s.value}
            onClick={() => setScheme(s.value)}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              scheme === s.value
                ? 'bg-blue-600 text-white'
                : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div
        className="grid gap-3"
        style={{ gridTemplateColumns: `repeat(${palette.length}, minmax(0, 1fr))` }}
      >
        {palette.map((c, i) => (
          <Swatch key={i} color={c} onClick={() => onSelectColor(c.hex)} />
        ))}
      </div>

      <p className="text-xs text-zinc-500">Click a swatch to set it as the active color. Click again to copy hex.</p>
    </section>
  )
}
