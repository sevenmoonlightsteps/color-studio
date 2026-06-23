/**
 * Color math utilities.
 *
 * Strategy: colord handles HEX/RGB/HSL parsing and serialisation (well-tested,
 * handles edge cases like hue wrapping). WCAG relative-luminance and contrast
 * ratio are hand-rolled (the spec is two formulas; no library needed and it
 * keeps the WCAG logic auditable). OKLCH conversion is implemented from spec
 * (sRGB -> linear -> XYZ-D65 -> Oklab -> OKLCH) because colord has no oklch
 * plugin in v2.9.3 -- the math is 30 lines and fully auditable.
 *
 * lazy: upgrade OKLCH to a dedicated oklab library if gamut mapping (P3) is
 * ever needed.
 */

import { colord, type Colord } from 'colord'

// ---- types -----------------------------------------------------------------

export interface Rgb { r: number; g: number; b: number }   // 0-255
export interface Hsl { h: number; s: number; l: number }   // h 0-360, s/l 0-100
export interface Oklch { l: number; c: number; h: number } // l 0-1, c 0-0.4, h 0-360

export type ColorFormat = 'hex' | 'rgb' | 'hsl' | 'oklch'

export interface ColorState {
  hex: string
  rgb: Rgb
  hsl: Hsl
  oklch: Oklch
}

// ---- OKLCH math (spec-faithful) --------------------------------------------
// Reference: https://www.w3.org/TR/css-color-4/#color-conversion-code

function linearize(c: number): number {
  const s = c / 255
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

function delinearize(c: number): number {
  return c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055
}

function rgbToOklch(rgb: Rgb): Oklch {
  const lr = linearize(rgb.r)
  const lg = linearize(rgb.g)
  const lb = linearize(rgb.b)

  // Linear sRGB -> XYZ-D65 (IEC 61966-2-1)
  const x = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb
  const y = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb
  const z = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb

  // XYZ -> Oklab (cbrt)
  const l_ = Math.cbrt(x)
  const m_ = Math.cbrt(y)
  const s_ = Math.cbrt(z)

  const L = 0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_
  const a = 1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_
  const b = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_

  // Oklab -> OKLCH
  const C = Math.sqrt(a * a + b * b)
  const H = ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360

  return {
    l: parseFloat(L.toFixed(4)),
    c: parseFloat(C.toFixed(4)),
    h: parseFloat(H.toFixed(2)),
  }
}

function oklchToRgb(ok: Oklch): Rgb {
  const hRad = (ok.h * Math.PI) / 180
  const a = ok.c * Math.cos(hRad)
  const b = ok.c * Math.sin(hRad)

  // Oklab -> XYZ
  const l_ = ok.l + 0.3963377774 * a + 0.2158037573 * b
  const m_ = ok.l - 0.1055613458 * a - 0.0638541728 * b
  const s_ = ok.l - 0.0894841775 * a - 1.2914855480 * b

  const x = l_ ** 3 * 1 // simplified: see below
  const y = m_ ** 3 * 1
  const z = s_ ** 3 * 1

  // XYZ-D65 -> linear sRGB
  const lr =  4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z
  const lg = -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z
  const lb = -0.0041960863 * x - 0.7034186147 * y + 1.7076147010 * z

  const clampC = (v: number) => Math.round(Math.max(0, Math.min(255, delinearize(Math.max(0, v)) * 255)))
  return { r: clampC(lr), g: clampC(lg), b: clampC(lb) }
}

// ---- parsing ---------------------------------------------------------------

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}

export function parseHex(hex: string): ColorState | null {
  const c = colord(hex)
  if (!c.isValid()) return null
  return toColorState(c)
}

export function fromRgb(rgb: Rgb): ColorState {
  return toColorState(colord(rgb))
}

export function fromHsl(hsl: Hsl): ColorState {
  return toColorState(colord({ h: hsl.h, s: hsl.s, l: hsl.l }))
}

export function fromOklch(oklch: Oklch): ColorState {
  const safe: Oklch = {
    l: clamp(oklch.l, 0, 1),
    c: clamp(oklch.c, 0, 0.37),
    h: ((oklch.h % 360) + 360) % 360,
  }
  const rgb = oklchToRgb(safe)
  return fromRgb(rgb)
}

function toColorState(c: Colord): ColorState {
  const rgb = c.toRgb()
  const hsl = c.toHsl()
  const rgbInt: Rgb = { r: Math.round(rgb.r), g: Math.round(rgb.g), b: Math.round(rgb.b) }
  return {
    hex: c.toHex(),
    rgb: rgbInt,
    hsl: { h: Math.round(hsl.h), s: Math.round(hsl.s), l: Math.round(hsl.l) },
    oklch: rgbToOklch(rgbInt),
  }
}

// ---- formatting helpers ----------------------------------------------------

export function formatHex(hex: string): string {
  return hex.toUpperCase()
}

export function formatRgb(rgb: Rgb): string {
  return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`
}

export function formatHsl(hsl: Hsl): string {
  return `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`
}

export function formatOklch(ok: Oklch): string {
  return `oklch(${ok.l} ${ok.c} ${ok.h})`
}

// ---- WCAG contrast ---------------------------------------------------------

/**
 * Relative luminance per WCAG 2.1 SS1.4.3.
 * https://www.w3.org/TR/WCAG21/#dfn-relative-luminance
 */
export function relativeLuminance(rgb: Rgb): number {
  const lin = (c: number): number => {
    const s = c / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  const r = lin(rgb.r)
  const g = lin(rgb.g)
  const b = lin(rgb.b)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/**
 * Contrast ratio per WCAG 2.1 SS1.4.3. Returns a value in [1, 21].
 */
export function contrastRatio(fg: Rgb, bg: Rgb): number {
  const l1 = relativeLuminance(fg)
  const l2 = relativeLuminance(bg)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return parseFloat(((lighter + 0.05) / (darker + 0.05)).toFixed(2))
}

export interface WcagResult {
  ratio: number
  aaLarge: boolean   // >= 3.0
  aaNormal: boolean  // >= 4.5
  aaaLarge: boolean  // >= 4.5
  aaaNormal: boolean // >= 7.0
}

export function wcagCheck(fg: Rgb, bg: Rgb): WcagResult {
  const ratio = contrastRatio(fg, bg)
  return {
    ratio,
    aaLarge: ratio >= 3.0,
    aaNormal: ratio >= 4.5,
    aaaLarge: ratio >= 4.5,
    aaaNormal: ratio >= 7.0,
  }
}

// ---- palette generation ----------------------------------------------------

export type SchemeType = 'complementary' | 'analogous' | 'triadic' | 'shades' | 'tints'

export function generateScheme(base: ColorState, scheme: SchemeType): ColorState[] {
  const { h, s, l } = base.hsl

  switch (scheme) {
    case 'complementary':
      return [
        base,
        fromHsl({ h: (h + 180) % 360, s, l }),
      ]

    case 'analogous':
      return [
        fromHsl({ h: (h - 30 + 360) % 360, s, l }),
        base,
        fromHsl({ h: (h + 30) % 360, s, l }),
      ]

    case 'triadic':
      return [
        base,
        fromHsl({ h: (h + 120) % 360, s, l }),
        fromHsl({ h: (h + 240) % 360, s, l }),
      ]

    case 'shades': {
      const steps = 7
      return Array.from({ length: steps }, (_, i) => {
        const newL = Math.round((l * (steps - 1 - i)) / (steps - 1))
        return fromHsl({ h, s, l: newL })
      })
    }

    case 'tints': {
      const steps = 7
      return Array.from({ length: steps }, (_, i) => {
        const newL = Math.round(l + ((100 - l) * i) / (steps - 1))
        return fromHsl({ h, s, l: newL })
      })
    }
  }
}

// ---- image palette extraction (median-cut) ---------------------------------

export function extractPaletteFromPixels(
  pixels: Uint8ClampedArray,
  count: number = 6,
): ColorState[] {
  // Sample every Nth pixel for speed (canvas data = R,G,B,A quads)
  const sampleStep = Math.max(1, Math.floor(pixels.length / 4 / 2000))
  const samples: Rgb[] = []

  for (let i = 0; i < pixels.length; i += 4 * sampleStep) {
    const a = pixels[i + 3]
    if (a < 128) continue // skip transparent
    samples.push({ r: pixels[i], g: pixels[i + 1], b: pixels[i + 2] })
  }

  if (samples.length === 0) return []

  return medianCut(samples, count).map(fromRgb)
}

function medianCut(pixels: Rgb[], depth: number): Rgb[] {
  if (depth === 0 || pixels.length === 0) {
    if (pixels.length === 0) return []
    return [average(pixels)]
  }

  const rRange = rangeOf(pixels.map((p) => p.r))
  const gRange = rangeOf(pixels.map((p) => p.g))
  const bRange = rangeOf(pixels.map((p) => p.b))

  let channel: keyof Rgb = 'r'
  if (gRange >= rRange && gRange >= bRange) channel = 'g'
  else if (bRange >= rRange && bRange >= gRange) channel = 'b'

  const sorted = [...pixels].sort((a, b) => a[channel] - b[channel])
  const mid = Math.floor(sorted.length / 2)

  return [
    ...medianCut(sorted.slice(0, mid), depth - 1),
    ...medianCut(sorted.slice(mid), depth - 1),
  ]
}

function rangeOf(arr: number[]): number {
  return Math.max(...arr) - Math.min(...arr)
}

function average(pixels: Rgb[]): Rgb {
  const n = pixels.length
  return {
    r: Math.round(pixels.reduce((s, p) => s + p.r, 0) / n),
    g: Math.round(pixels.reduce((s, p) => s + p.g, 0) / n),
    b: Math.round(pixels.reduce((s, p) => s + p.b, 0) / n),
  }
}

// ---- export helpers --------------------------------------------------------

export function exportCssVariables(palette: ColorState[], prefix = 'color'): string {
  const lines = palette.map((c, i) => `  --${prefix}-${i + 1}: ${c.hex};`)
  return `:root {\n${lines.join('\n')}\n}`
}

export function exportJson(palette: ColorState[]): string {
  return JSON.stringify(
    palette.map((c) => ({ hex: c.hex, rgb: c.rgb, hsl: c.hsl })),
    null,
    2,
  )
}

export function exportTailwind(palette: ColorState[], name = 'brand'): string {
  const entries = palette.map((c, i) => `      '${(i + 1) * 100}': '${c.hex}',`).join('\n')
  return `// tailwind.config.js\nmodule.exports = {\n  theme: {\n    extend: {\n      colors: {\n        ${name}: {\n${entries}\n        },\n      },\n    },\n  },\n}`
}
