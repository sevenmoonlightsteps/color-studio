import { useState, useCallback } from 'react'
import { parseHex, fromRgb, fromHsl, fromOklch, type ColorState, type Rgb, type Hsl, type Oklch } from '../lib/color'

const DEFAULT_COLOR = parseHex('#3B82F6')! // Tailwind blue-500

export function useColorState() {
  const [color, setColor] = useState<ColorState>(DEFAULT_COLOR)

  const setFromHex = useCallback((hex: string) => {
    const c = parseHex(hex)
    if (c) setColor(c)
  }, [])

  const setFromRgb = useCallback((rgb: Rgb) => {
    setColor(fromRgb(rgb))
  }, [])

  const setFromHsl = useCallback((hsl: Hsl) => {
    setColor(fromHsl(hsl))
  }, [])

  const setFromOklch = useCallback((ok: Oklch) => {
    setColor(fromOklch(ok))
  }, [])

  return { color, setColor, setFromHex, setFromRgb, setFromHsl, setFromOklch }
}
