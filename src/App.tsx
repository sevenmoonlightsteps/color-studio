import { useState } from 'react'
import { useColorState } from './hooks/useColorState'
import { ColorPicker } from './components/ColorPicker'
import { PaletteGenerator } from './components/PaletteGenerator'
import { ContrastChecker } from './components/ContrastChecker'
import { ImagePalette } from './components/ImagePalette'
import { PaletteExport } from './components/PaletteExport'
import { generateScheme } from './lib/color'

type Tab = 'picker' | 'palette' | 'contrast' | 'image'

const TABS: { id: Tab; label: string }[] = [
  { id: 'picker', label: 'Picker & Converter' },
  { id: 'palette', label: 'Palette Generator' },
  { id: 'contrast', label: 'Contrast Checker' },
  { id: 'image', label: 'Image Palette' },
]

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('picker')
  const { color, setFromHex, setFromRgb, setFromHsl, setFromOklch } = useColorState()

  // Palette for export: base color scheme (analogous by default)
  const exportPalette = generateScheme(color, 'analogous')

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <div
            className="w-6 h-6 rounded-md border border-zinc-700 flex-shrink-0 transition-colors"
            style={{ background: color.hex }}
          />
          <h1 className="text-lg font-semibold text-zinc-100">Color Studio</h1>
          <span className="text-xs font-mono text-zinc-500 ml-auto">{color.hex.toUpperCase()}</span>
        </div>
      </header>

      {/* Tab nav */}
      <nav className="border-b border-zinc-800 bg-zinc-900/50">
        <div className="max-w-4xl mx-auto px-4 flex overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 py-6 flex flex-col gap-6">
        {activeTab === 'picker' && (
          <>
            <ColorPicker
              color={color}
              onHexChange={setFromHex}
              onRgbChange={setFromRgb}
              onHslChange={setFromHsl}
              onOklchChange={setFromOklch}
            />
            <PaletteExport palette={exportPalette} />
          </>
        )}

        {activeTab === 'palette' && (
          <>
            <PaletteGenerator baseColor={color} onSelectColor={setFromHex} />
            <PaletteExport palette={exportPalette} />
          </>
        )}

        {activeTab === 'contrast' && (
          <ContrastChecker initialFg={color.hex} initialBg="#ffffff" />
        )}

        {activeTab === 'image' && (
          <ImagePalette onSelectColor={setFromHex} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-800 mt-8">
        <div className="max-w-4xl mx-auto px-4 py-4 text-xs text-zinc-600 text-center">
          Color Studio -- WCAG 2.1 contrast checker, median-cut palette extraction, HEX/RGB/HSL/OKLCH converter.
          Uses <a href="https://github.com/omgovich/colord" className="underline hover:text-zinc-400" target="_blank" rel="noopener noreferrer">colord</a> for color math.
        </div>
      </footer>
    </div>
  )
}
