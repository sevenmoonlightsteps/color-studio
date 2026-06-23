import { useState } from 'react'
import type { ColorState } from '../lib/color'
import { exportCssVariables, exportJson, exportTailwind } from '../lib/color'

type ExportFormat = 'css' | 'json' | 'tailwind'

interface Props {
  palette: ColorState[]
}

const FORMAT_LABELS: Record<ExportFormat, string> = {
  css: 'CSS Variables',
  json: 'JSON',
  tailwind: 'Tailwind Config',
}

export function PaletteExport({ palette }: Props) {
  const [format, setFormat] = useState<ExportFormat>('css')
  const [copied, setCopied] = useState(false)

  if (palette.length === 0) return null

  const output =
    format === 'css' ? exportCssVariables(palette) :
    format === 'json' ? exportJson(palette) :
    exportTailwind(palette)

  const handleCopy = () => {
    navigator.clipboard.writeText(output).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }

  const handleDownload = () => {
    const ext = format === 'json' ? 'json' : format === 'css' ? 'css' : 'js'
    const blob = new Blob([output], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `color-palette.${ext}`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <section className="bg-zinc-900 rounded-xl p-5 flex flex-col gap-4">
      <h2 className="text-base font-semibold text-zinc-100">Export Palette</h2>

      <div className="flex gap-2 flex-wrap">
        {(Object.keys(FORMAT_LABELS) as ExportFormat[]).map((f) => (
          <button
            key={f}
            onClick={() => setFormat(f)}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              format === f
                ? 'bg-blue-600 text-white'
                : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
            }`}
          >
            {FORMAT_LABELS[f]}
          </button>
        ))}
      </div>

      <pre className="bg-zinc-950 rounded-lg p-4 text-xs font-mono text-zinc-300 overflow-auto max-h-52 whitespace-pre-wrap">
        {output}
      </pre>

      <div className="flex gap-2">
        <button
          onClick={handleCopy}
          className="flex-1 py-2 rounded-lg bg-blue-700 hover:bg-blue-600 text-white text-sm font-medium transition-colors"
        >
          {copied ? 'Copied' : 'Copy to Clipboard'}
        </button>
        <button
          onClick={handleDownload}
          className="flex-1 py-2 rounded-lg bg-zinc-700 hover:bg-zinc-600 text-zinc-100 text-sm font-medium transition-colors"
        >
          Download
        </button>
      </div>
    </section>
  )
}
