import { useState } from 'react'
import { parseHex, wcagCheck } from '../lib/color'

interface ColorInput {
  hex: string
  valid: boolean
}

function useParsed(hex: string): ColorInput {
  const valid = /^#[0-9a-fA-F]{6}$/.test(hex) && parseHex(hex) !== null
  return { hex, valid }
}

function Badge({ pass, label }: { pass: boolean; label: string }) {
  return (
    <div
      className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-lg text-sm font-medium ${
        pass ? 'bg-green-900/60 text-green-300' : 'bg-red-900/60 text-red-300'
      }`}
    >
      <span className="text-xs opacity-70">{label}</span>
      <span>{pass ? 'Pass' : 'Fail'}</span>
    </div>
  )
}

export function ContrastChecker({ initialFg = '#000000', initialBg = '#ffffff' }: { initialFg?: string; initialBg?: string }) {
  const [fgHex, setFgHex] = useState(initialFg)
  const [bgHex, setBgHex] = useState(initialBg)

  const fg = useParsed(fgHex)
  const bg = useParsed(bgHex)
  const both = fg.valid && bg.valid

  const fgRgb = both ? parseHex(fgHex)!.rgb : null
  const bgRgb = both ? parseHex(bgHex)!.rgb : null
  const result = both && fgRgb && bgRgb ? wcagCheck(fgRgb, bgRgb) : null

  return (
    <section className="bg-zinc-900 rounded-xl p-5 flex flex-col gap-5">
      <h2 className="text-base font-semibold text-zinc-100">WCAG Contrast Checker</h2>

      {/* Preview */}
      {both && (
        <div
          className="rounded-lg p-5 border border-zinc-700 flex flex-col gap-2 transition-colors"
          style={{ background: bgHex, color: fgHex }}
        >
          <p className="text-base font-semibold">Normal text (16px)</p>
          <p className="text-2xl font-bold">Large text (24px bold)</p>
          <p className="text-sm opacity-80">The quick brown fox jumps over the lazy dog.</p>
        </div>
      )}

      {/* Inputs */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label className="text-xs text-zinc-400 uppercase tracking-wider">Foreground</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={fg.valid ? fgHex : '#000000'}
              onChange={(e) => setFgHex(e.target.value)}
              className="w-9 h-9 rounded cursor-pointer border-0 p-0 bg-transparent"
            />
            <input
              type="text"
              value={fgHex}
              onChange={(e) => setFgHex(e.target.value)}
              className={`flex-1 bg-zinc-800 border rounded px-2 py-1 text-sm font-mono text-zinc-100 focus:outline-none ${
                fg.valid ? 'border-zinc-700 focus:border-blue-500' : 'border-red-600'
              }`}
            />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-xs text-zinc-400 uppercase tracking-wider">Background</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={bg.valid ? bgHex : '#ffffff'}
              onChange={(e) => setBgHex(e.target.value)}
              className="w-9 h-9 rounded cursor-pointer border-0 p-0 bg-transparent"
            />
            <input
              type="text"
              value={bgHex}
              onChange={(e) => setBgHex(e.target.value)}
              className={`flex-1 bg-zinc-800 border rounded px-2 py-1 text-sm font-mono text-zinc-100 focus:outline-none ${
                bg.valid ? 'border-zinc-700 focus:border-blue-500' : 'border-red-600'
              }`}
            />
          </div>
        </div>
      </div>

      {/* Results */}
      {result && (
        <>
          <div className="text-center">
            <span className="text-4xl font-bold text-zinc-100">{result.ratio}</span>
            <span className="text-lg text-zinc-400 ml-1">:1</span>
            <p className="text-xs text-zinc-500 mt-1">Contrast Ratio</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Badge pass={result.aaNormal} label="AA Normal" />
            <Badge pass={result.aaLarge} label="AA Large" />
            <Badge pass={result.aaaNormal} label="AAA Normal" />
            <Badge pass={result.aaaLarge} label="AAA Large" />
          </div>
          <p className="text-xs text-zinc-500">
            AA Normal: 4.5:1 min. AA Large: 3:1 min. AAA Normal: 7:1 min. AAA Large: 4.5:1 min. (WCAG 2.1)
          </p>
        </>
      )}
      {!both && (
        <p className="text-sm text-zinc-500 text-center">Enter valid 6-digit hex colors to see results.</p>
      )}
    </section>
  )
}
