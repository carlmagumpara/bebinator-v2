import { describe, expect, it } from 'vitest'
import {
  hexToRgb,
  hueDistance,
  isRecolorable,
  randomColors,
  remapColor,
  rgbToHex,
  rgbToHsl,
} from './recolor.js'

describe('recolour helpers', () => {
  it('parses long and shorthand hex colours', () => {
    expect(hexToRgb('#b90000')).toEqual({ r: 185, g: 0, b: 0 })
    expect(hexToRgb('0f8')).toEqual({ r: 0, g: 255, b: 136 })
  })

  it('measures hue distance across the colour wheel', () => {
    expect(hueDistance(350, 10)).toBe(20)
    expect(hueDistance(0, 180)).toBe(180)
  })

  it('maps the main hue to the chosen hue and keeps darker shades darker', () => {
    const sourceLightness = rgbToHsl(185, 0, 0)[2]
    const palette = {
      targetHue: 210,
      targetSaturation: 1,
      targetLightness: sourceLightness,
      sourceLightness,
    }

    const base = remapColor({ r: 185, g: 0, b: 0 }, palette)
    const shade = remapColor({ r: 90, g: 0, b: 0 }, palette)

    expect(rgbToHsl(base.r, base.g, base.b)[0]).toBeCloseTo(210, 0)
    expect(rgbToHsl(shade.r, shade.g, shade.b)[0]).toBeCloseTo(210, 0)
    expect(rgbToHsl(shade.r, shade.g, shade.b)[2]).toBeLessThan(
      rgbToHsl(base.r, base.g, base.b)[2],
    )
  })

  it('generates a valid random hex colour for every recolorable layer', () => {
    const colors = randomColors()

    expect(Object.keys(colors).sort()).toEqual(
      [
        'bottom',
        'cape',
        'dress',
        'fringe',
        'hat',
        'scarf',
        'topa',
        'topb',
      ].sort(),
    )
    Object.values(colors).forEach((hex) => {
      expect(hex).toMatch(/^#[0-9a-f]{6}$/)
    })
  })

  it('formats RGB channels as a six-digit hex colour', () => {
    expect(rgbToHex({ r: 0, g: 185, b: 255 })).toBe('#00b9ff')
  })

  it('only marks the intended layers as recolorable', () => {
    expect(isRecolorable('fringe')).toBe(true)
    expect(isRecolorable('topa')).toBe(true)
    expect(isRecolorable('base')).toBe(false)
    expect(isRecolorable('eyes')).toBe(false)
  })
})
