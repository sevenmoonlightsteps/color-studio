import { useRef, useState, useCallback } from 'react'
import { extractPaletteFromPixels, type ColorState } from '../lib/color'

interface Props {
  onSelectColor: (hex: string) => void
}

export function ImagePalette({ onSelectColor }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [palette, setPalette] = useState<ColorState[]>([])
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)

  const processFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file.')
      return
    }
    setError(null)
    const img = new Image()
    img.onload = () => {
      const canvas = canvasRef.current
      if (!canvas) return
      // cap at 200x200 for performance
      const MAX = 200
      const scale = Math.min(MAX / img.width, MAX / img.height, 1)
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const extracted = extractPaletteFromPixels(data, 6)
      setPalette(extracted)
    }
    img.onerror = () => setError('Could not load image.')
    img.src = URL.createObjectURL(file)
  }, [])

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) processFile(file)
  }, [processFile])

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) processFile(file)
  }, [processFile])

  return (
    <section className="bg-zinc-900 rounded-xl p-5 flex flex-col gap-4">
      <h2 className="text-base font-semibold text-zinc-100">Extract Palette from Image</h2>

      {/* Drop zone */}
      <div
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
          dragging ? 'border-blue-500 bg-blue-950/30' : 'border-zinc-700 hover:border-zinc-500'
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => document.getElementById('img-upload')?.click()}
      >
        <p className="text-zinc-400 text-sm">Drag & drop an image here, or click to upload</p>
        <p className="text-zinc-600 text-xs mt-1">PNG, JPG, WEBP, GIF supported</p>
      </div>

      <input
        id="img-upload"
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Hidden canvas for pixel sampling */}
      <canvas ref={canvasRef} className="hidden" />

      {error && <p className="text-sm text-red-400">{error}</p>}

      {palette.length > 0 && (
        <>
          <div className="grid grid-cols-6 gap-2">
            {palette.map((c, i) => (
              <button
                key={i}
                title={c.hex}
                className="flex flex-col items-center gap-1 group"
                onClick={() => onSelectColor(c.hex)}
              >
                <div
                  className="w-full aspect-square rounded-lg border border-zinc-700 group-hover:scale-105 transition-transform"
                  style={{ background: c.hex }}
                />
                <span className="text-xs font-mono text-zinc-400 group-hover:text-zinc-200 transition-colors">
                  {c.hex.toUpperCase()}
                </span>
              </button>
            ))}
          </div>
          <p className="text-xs text-zinc-500">
            Extracted via median-cut (6 dominant colors). Click a swatch to use it.
          </p>
        </>
      )}
    </section>
  )
}
