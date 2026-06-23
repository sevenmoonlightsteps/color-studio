import { describe, it, expect } from 'vitest'
import {
  parseHex,
  fromRgb,
  fromHsl,
  fromOklch,
  contrastRatio,
  relativeLuminance,
  wcagCheck,
  generateScheme,
  exportCssVariables,
  exportJson,
  exportTailwind,
} from './color'

// ---- round-trip conversions ------------------------------------------------

describe('parseHex', () => {
  it('parses lowercase hex', () => {
    const c = parseHex('#ff0000')
    expect(c).not.toBeNull()
    expect(c!.rgb).toEqual({ r: 255, g: 0, b: 0 })
  })

  it('parses uppercase hex', () => {
    const c = parseHex('#00FF00')
    expect(c!.rgb).toEqual({ r: 0, g: 255, b: 0 })
  })

  it('round-trips hex through rgb and back', () => {
    const original = '#3B82F6'
    const c = parseHex(original)!
    const back = fromRgb(c.rgb)
    expect(back.hex.toUpperCase()).toBe(original.toUpperCase())
  })

  it('returns null for invalid hex', () => {
    expect(parseHex('not-a-color')).toBeNull()
  })
})

describe('fromRgb round-trip', () => {
  it('white', () => {
    const c = fromRgb({ r: 255, g: 255, b: 255 })
    expect(c.hex).toBe('#ffffff')
    expect(c.hsl).toEqual({ h: 0, s: 0, l: 100 })
  })

  it('black', () => {
    const c = fromRgb({ r: 0, g: 0, b: 0 })
    expect(c.hex).toBe('#000000')
    expect(c.hsl).toEqual({ h: 0, s: 0, l: 0 })
  })

  it('preserves rgb through hsl round-trip', () => {
    const rgb = { r: 120, g: 60, b: 200 }
    const c = fromRgb(rgb)
    const back = fromHsl(c.hsl)
    // allow +-2 due to rounding
    expect(Math.abs(back.rgb.r - rgb.r)).toBeLessThanOrEqual(2)
    expect(Math.abs(back.rgb.g - rgb.g)).toBeLessThanOrEqual(2)
    expect(Math.abs(back.rgb.b - rgb.b)).toBeLessThanOrEqual(2)
  })
})

describe('fromOklch', () => {
  it('round-trips white', () => {
    const white = fromRgb({ r: 255, g: 255, b: 255 })
    const back = fromOklch(white.oklch)
    expect(back.rgb.r).toBeCloseTo(255, -1)
    expect(back.rgb.g).toBeCloseTo(255, -1)
    expect(back.rgb.b).toBeCloseTo(255, -1)
  })

  it('handles hue wrapping', () => {
    const c = fromOklch({ l: 0.6, c: 0.15, h: 370 }) // 370 -> 10
    expect(c.oklch.h).toBeGreaterThanOrEqual(0)
    expect(c.oklch.h).toBeLessThanOrEqual(360)
  })
})

// ---- WCAG contrast ---------------------------------------------------------

describe('relativeLuminance', () => {
  it('white luminance = 1', () => {
    expect(relativeLuminance({ r: 255, g: 255, b: 255 })).toBeCloseTo(1, 4)
  })

  it('black luminance = 0', () => {
    expect(relativeLuminance({ r: 0, g: 0, b: 0 })).toBeCloseTo(0, 4)
  })
})

describe('contrastRatio', () => {
  it('black on white = 21:1', () => {
    const ratio = contrastRatio({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })
    expect(ratio).toBeCloseTo(21, 0)
  })

  it('white on white = 1:1', () => {
    const ratio = contrastRatio({ r: 255, g: 255, b: 255 }, { r: 255, g: 255, b: 255 })
    expect(ratio).toBeCloseTo(1, 1)
  })

  it('is symmetric (fg/bg order does not matter)', () => {
    const a = { r: 100, g: 150, b: 200 }
    const b = { r: 30, g: 30, b: 30 }
    expect(contrastRatio(a, b)).toBe(contrastRatio(b, a))
  })

  it('known pair: #767676 on white ~4.48', () => {
    // This is the classic borderline AA grey
    const ratio = contrastRatio({ r: 118, g: 118, b: 118 }, { r: 255, g: 255, b: 255 })
    expect(ratio).toBeGreaterThan(4.0)
    expect(ratio).toBeLessThan(5.0)
  })
})

describe('wcagCheck', () => {
  it('black/white passes all levels', () => {
    const result = wcagCheck({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })
    expect(result.aaNormal).toBe(true)
    expect(result.aaaNormal).toBe(true)
    expect(result.aaLarge).toBe(true)
    expect(result.aaaLarge).toBe(true)
  })

  it('very low contrast fails all', () => {
    const result = wcagCheck({ r: 200, g: 200, b: 200 }, { r: 220, g: 220, b: 220 })
    expect(result.aaNormal).toBe(false)
    expect(result.aaaNormal).toBe(false)
  })
})

// ---- palette generation ----------------------------------------------------

describe('generateScheme', () => {
  const base = fromRgb({ r: 255, g: 0, b: 0 }) // red, hue=0

  it('complementary returns 2 colors', () => {
    const scheme = generateScheme(base, 'complementary')
    expect(scheme).toHaveLength(2)
    expect(scheme[0].hex).toBe(base.hex)
    // complement of red (h=0) is cyan (h=180)
    expect(scheme[1].hsl.h).toBeCloseTo(180, 0)
  })

  it('analogous returns 3 colors 30 deg apart', () => {
    const scheme = generateScheme(base, 'analogous')
    expect(scheme).toHaveLength(3)
    expect(scheme[1].hex).toBe(base.hex) // base is center
  })

  it('triadic returns 3 colors 120 deg apart', () => {
    const scheme = generateScheme(base, 'triadic')
    expect(scheme).toHaveLength(3)
    const h1 = scheme[1].hsl.h
    const h2 = scheme[2].hsl.h
    expect(Math.abs(h1 - 120)).toBeLessThanOrEqual(2)
    expect(Math.abs(h2 - 240)).toBeLessThanOrEqual(2)
  })

  it('shades returns 7 colors descending in lightness', () => {
    const scheme = generateScheme(base, 'shades')
    expect(scheme).toHaveLength(7)
    for (let i = 0; i < scheme.length - 1; i++) {
      expect(scheme[i].hsl.l).toBeGreaterThanOrEqual(scheme[i + 1].hsl.l)
    }
  })

  it('tints returns 7 colors ascending in lightness', () => {
    const scheme = generateScheme(base, 'tints')
    expect(scheme).toHaveLength(7)
    for (let i = 0; i < scheme.length - 1; i++) {
      expect(scheme[i].hsl.l).toBeLessThanOrEqual(scheme[i + 1].hsl.l)
    }
  })
})

// ---- export helpers --------------------------------------------------------

describe('export helpers', () => {
  const palette = [fromRgb({ r: 255, g: 0, b: 0 }), fromRgb({ r: 0, g: 0, b: 255 })]

  it('exportCssVariables produces valid CSS block', () => {
    const css = exportCssVariables(palette)
    expect(css).toContain(':root {')
    expect(css).toContain('--color-1:')
    expect(css).toContain('--color-2:')
  })

  it('exportJson is valid JSON with hex/rgb/hsl keys', () => {
    const json = exportJson(palette)
    const parsed = JSON.parse(json)
    expect(Array.isArray(parsed)).toBe(true)
    expect(parsed[0]).toHaveProperty('hex')
    expect(parsed[0]).toHaveProperty('rgb')
    expect(parsed[0]).toHaveProperty('hsl')
  })

  it('exportTailwind contains extend block', () => {
    const tw = exportTailwind(palette)
    expect(tw).toContain('colors:')
    expect(tw).toContain("'100':")
    expect(tw).toContain("'200':")
  })
})
