/**
 * Runtime recolouring for the layered PNG artwork.
 *
 * The assets are never modified: each layer is read once into a canvas, its
 * dominant saturated hue is detected, and pixels close to that hue are mapped
 * to a chosen hue while keeping their original shading and alpha.
 */

export const RECOLORABLE_CATEGORIES = [
  'fringe',
  'topa',
  'topb',
  'dress',
  'bottom',
  'hat',
  'cape',
  'scarf',
]

export const PRESET_COLORS = [
  '#b90000',
  '#f5a623',
  '#8bc34a',
  '#00bcd4',
  '#3f51b5',
  '#e91e63',
  '#795548',
]

const recolorableSet = new Set(RECOLORABLE_CATEGORIES)
const HUE_TOLERANCE = 40
const imageCache = new Map()
const profileCache = new Map()
const canvasCache = new Map()
const srcCache = new Map()

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

export function isRecolorable(name) {
  return recolorableSet.has(name)
}

export function hexToRgb(hex) {
  const raw = String(hex).replace('#', '').trim()
  const normalized = raw.length === 3 ? raw.replace(/./g, (c) => c + c) : raw
  if (!/^[0-9a-f]{6}$/i.test(normalized)) return { r: 185, g: 0, b: 0 }

  return {
    r: Number.parseInt(normalized.slice(0, 2), 16),
    g: Number.parseInt(normalized.slice(2, 4), 16),
    b: Number.parseInt(normalized.slice(4, 6), 16),
  }
}

export function rgbToHsl(r, g, b) {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const lightness = (max + min) / 2

  if (max === min) return [0, 0, lightness]

  const delta = max - min
  const saturation =
    lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min)

  let hue
  if (max === rn) hue = ((gn - bn) / delta) % 6
  else if (max === gn) hue = (bn - rn) / delta + 2
  else hue = (rn - gn) / delta + 4

  return [(hue * 60 + 360) % 360, saturation, lightness]
}

export function hslToRgb(hue, saturation, lightness) {
  const h = ((hue % 360) + 360) % 360
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation
  const second = chroma * (1 - Math.abs(((h / 60) % 2) - 1))
  const match = lightness - chroma / 2

  let rgb
  if (h < 60) rgb = [chroma, second, 0]
  else if (h < 120) rgb = [second, chroma, 0]
  else if (h < 180) rgb = [0, chroma, second]
  else if (h < 240) rgb = [0, second, chroma]
  else if (h < 300) rgb = [second, 0, chroma]
  else rgb = [chroma, 0, second]

  return {
    r: Math.round((rgb[0] + match) * 255),
    g: Math.round((rgb[1] + match) * 255),
    b: Math.round((rgb[2] + match) * 255),
  }
}

export function rgbToHex({ r, g, b }) {
  return `#${[r, g, b]
    .map((channel) => clamp(Math.round(channel), 0, 255).toString(16).padStart(2, '0'))
    .join('')}`
}

/** Pick a vivid random colour for every layer that supports recolouring. */
export function randomColors() {
  return Object.fromEntries(
    RECOLORABLE_CATEGORIES.map((name) => [
      name,
      rgbToHex(
        hslToRgb(
          Math.random() * 360,
          0.6 + Math.random() * 0.25,
          0.35 + Math.random() * 0.2,
        ),
      ),
    ]),
  )
}

/** Shortest distance between two hues on the colour wheel. */
export function hueDistance(a, b) {
  const distance = Math.abs(a - b) % 360
  return distance > 180 ? 360 - distance : distance
}

/** Map one colour onto a target hue, keeping its shading relative to the source base. */
export function remapColor(rgb, palette) {
  const [, saturation, lightness] = rgbToHsl(rgb.r, rgb.g, rgb.b)
  return hslToRgb(
    palette.targetHue,
    clamp(saturation * 0.55 + palette.targetSaturation * 0.45, 0, 1),
    clamp(
      palette.targetLightness + (lightness - palette.sourceLightness) * 0.85,
      0.02,
      0.98,
    ),
  )
}

function loadImage(src) {
  if (!imageCache.has(src)) {
    imageCache.set(
      src,
      new Promise((resolve, reject) => {
        const image = new Image()
        image.onload = () => resolve(image)
        image.onerror = () => reject(new Error(`Could not load ${src}`))
        image.src = src
      }),
    )
  }
  return imageCache.get(src)
}

/** Draw a layer once and work out which hue is its main fill colour. */
function getProfile(src) {
  if (profileCache.has(src)) return profileCache.get(src)

  const promise = loadImage(src).then((image) => {
    const canvas = document.createElement('canvas')
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    const context = canvas.getContext('2d', { willReadFrequently: true })
    context.drawImage(image, 0, 0)

    const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
    const buckets = Array.from({ length: 36 }, () => ({
      count: 0,
      x: 0,
      y: 0,
      lightness: 0,
    }))

    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] === 0) continue
      const [hue, saturation, lightness] = rgbToHsl(data[i], data[i + 1], data[i + 2])
      if (saturation < 0.25 || lightness < 0.08 || lightness > 0.95) continue

      const bucket = buckets[Math.floor(hue / 10) % 36]
      const radians = (hue * Math.PI) / 180
      bucket.count += 1
      bucket.x += Math.cos(radians)
      bucket.y += Math.sin(radians)
      bucket.lightness += lightness
    }

    const dominant = buckets.reduce((best, bucket) =>
      bucket.count > best.count ? bucket : best,
    )

    return {
      canvas,
      context,
      sourceHue: dominant.count
        ? ((Math.atan2(dominant.y, dominant.x) * 180) / Math.PI + 360) % 360
        : null,
      sourceLightness: dominant.count ? dominant.lightness / dominant.count : 0.4,
    }
  })

  profileCache.set(src, promise)
  return promise
}

/** A cached canvas of the layer with the chosen hue applied. */
export function getRecoloredCanvas(src, hex) {
  const key = `${src}|${String(hex).toLowerCase()}`
  if (canvasCache.has(key)) return canvasCache.get(key)

  const promise = getProfile(src).then((profile) => {
    const output = document.createElement('canvas')
    output.width = profile.canvas.width
    output.height = profile.canvas.height
    const context = output.getContext('2d')

    if (profile.sourceHue === null) {
      context.drawImage(profile.canvas, 0, 0)
      return output
    }

    const { r, g, b } = hexToRgb(hex)
    const [targetHue, targetSaturation, targetLightness] = rgbToHsl(r, g, b)
    const palette = {
      targetHue,
      targetSaturation,
      targetLightness,
      sourceLightness: profile.sourceLightness,
    }

    const imageData = profile.context.getImageData(
      0,
      0,
      output.width,
      output.height,
    )
    const pixels = imageData.data

    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] === 0) continue
      const [hue, saturation] = rgbToHsl(pixels[i], pixels[i + 1], pixels[i + 2])
      if (saturation < 0.1 || hueDistance(hue, profile.sourceHue) > HUE_TOLERANCE) {
        continue
      }

      const next = remapColor(
        { r: pixels[i], g: pixels[i + 1], b: pixels[i + 2] },
        palette,
      )
      pixels[i] = next.r
      pixels[i + 1] = next.g
      pixels[i + 2] = next.b
    }

    const result = context.createImageData(output.width, output.height)
    result.data.set(pixels)
    context.putImageData(result, 0, 0)
    return output
  })

  canvasCache.set(key, promise)
  return promise
}

/** Image-friendly version of the cached canvas for the preview. */
export function getRecoloredSrc(src, hex) {
  const key = `${src}|${String(hex).toLowerCase()}`
  if (!srcCache.has(key)) {
    srcCache.set(
      key,
      getRecoloredCanvas(src, hex).then((canvas) => canvas.toDataURL('image/png')),
    )
  }
  return srcCache.get(key)
}
