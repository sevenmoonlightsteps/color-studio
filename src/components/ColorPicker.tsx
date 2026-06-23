import { useState, useCallback, type ChangeEvent } from 'react'
import type { ColorState, Rgb, Hsl, Oklch } from '../lib/color'
import { formatHex, formatRgb, formatHsl, formatOklch } from '../lib/color'

interface Props {
  color: ColorState
  onHexChange: (hex: string) => void
  onRgbChange: (rgb: Rgb) => void
  onHslChange: (hsl: Hsl) => void
  onOklchChange: (ok: Oklch) => void
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1200)
    })
  }, [text])
  return (
    <button
      onClick={handleCopy}
      className="text-xs px-2 py-0.5 rounded bg-zinc-700 hover:bg-zinc-600 text-zinc-300 transition-colors"
    >
      {copied ? 'Copied' : 'Copy'}
    </button>
  )
}

function NumInput({
  label, value, min, max, step = 1, onChange,
}: {
  label: string; value: number; min: number; max: number; step?: number
  onChange: (v: number) => void
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-zinc-400 uppercase tracking-wider">{label}</label>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(parseFloat(e.target.value))}
        className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-sm text-zinc-100 focus:outline-none focus:border-blue-500"
      />
    </div>
  )
}

export function ColorPicker({ color, onHexChange, onRgbChange, onHslChange, onOklchChange }: Props) {
  const [hexInput, setHexInput] = useState('')
  const [editingHex, setEditingHex] = useState(false)

  const displayHex = editingHex ? hexInput : color.hex

  function handleHexInput(e: ChangeEvent<HTMLInputElement>) {
    const v = e.target.value
    setHexInput(v)
    if (/^#[0-9a-fA-F]{6}$/.test(v)) onHexChange(v)
  }

  return (
    <section className="bg-zinc-900 rounded-xl p-5 flex flex-col gap-5">
      <h2 className="text-base font-semibold text-zinc-100">Color Picker & Converter</h2>

      {/* Native color input + preview */}
      <div className="flex items-center gap-4">
        <input
          type="color"
          value={color.hex}
          onChange={(e) => onHexChange(e.target.value)}
          className="w-14 h-14 rounded-lg cursor-pointer border-0 bg-transparent p-0"
          style={{ appearance: 'none' }}
        />
        <div
          className="flex-1 h-14 rounded-lg border border-zinc-700"
          style={{ background: color.hex }}
        />
      </div>

      {/* HEX */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <label className="text-xs text-zinc-400 uppercase tracking-wider">HEX</label>
          <CopyButton text={formatHex(color.hex)} />
        </div>
        <input
          type="text"
          value={displayHex}
          onFocus={() => { setEditingHex(true); setHexInput(color.hex) }}
          onBlur={() => setEditingHex(false)}
          onChange={handleHexInput}
          className="w-full bg-zinc-800 border border-zinc-700 rounded px-2 py-1 text-sm font-mono text-zinc-100 focus:outline-none focus:border-blue-500"
        />
      </div>

      {/* RGB */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-zinc-400 uppercase tracking-wider">RGB</span>
          <CopyButton text={formatRgb(color.rgb)} />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <NumInput label="R" value={color.rgb.r} min={0} max={255}
            onChange={(v) => onRgbChange({ ...color.rgb, r: Math.round(v) })} />
          <NumInput label="G" value={color.rgb.g} min={0} max={255}
            onChange={(v) => onRgbChange({ ...color.rgb, g: Math.round(v) })} />
          <NumInput label="B" value={color.rgb.b} min={0} max={255}
            onChange={(v) => onRgbChange({ ...color.rgb, b: Math.round(v) })} />
        </div>
      </div>

      {/* HSL */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-zinc-400 uppercase tracking-wider">HSL</span>
          <CopyButton text={formatHsl(color.hsl)} />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <NumInput label="H" value={color.hsl.h} min={0} max={360}
            onChange={(v) => onHslChange({ ...color.hsl, h: Math.round(v) })} />
          <NumInput label="S%" value={color.hsl.s} min={0} max={100}
            onChange={(v) => onHslChange({ ...color.hsl, s: Math.round(v) })} />
          <NumInput label="L%" value={color.hsl.l} min={0} max={100}
            onChange={(v) => onHslChange({ ...color.hsl, l: Math.round(v) })} />
        </div>
      </div>

      {/* OKLCH */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-zinc-400 uppercase tracking-wider">OKLCH</span>
          <CopyButton text={formatOklch(color.oklch)} />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <NumInput label="L" value={color.oklch.l} min={0} max={1} step={0.001}
            onChange={(v) => onOklchChange({ ...color.oklch, l: v })} />
          <NumInput label="C" value={color.oklch.c} min={0} max={0.37} step={0.001}
            onChange={(v) => onOklchChange({ ...color.oklch, c: v })} />
          <NumInput label="H" value={color.oklch.h} min={0} max={360} step={0.1}
            onChange={(v) => onOklchChange({ ...color.oklch, h: v })} />
        </div>
      </div>
    </section>
  )
}
