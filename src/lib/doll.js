import manifest from '../doll-manifest.json'
import { getRecoloredCanvas, isRecolorable } from './recolor.js'

/** Layers in manifest order (used for the on-screen stack). */
export const categories = manifest

/** Layers ordered back-to-front (used when flattening the avatar to a PNG). */
export const orderedCategories = [...manifest].sort(
  (a, b) => a.zIndex - b.zIndex,
)

const baseUrl = import.meta.env.BASE_URL

/** Build an absolute asset URL that also works when the app is hosted in a subfolder. */
export function assetUrl(...segments) {
  const prefix = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`
  return `${prefix}assets/${segments.join('/')}`
}

/** Every selectable file name for a category, e.g. ["hat1.png", ...]. */
export function categoryItems(category) {
  return Array.from(
    { length: category.count },
    (_, index) => `${category.name}${index + 1}.png`,
  )
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

/** Pick one random option for every layer. */
export function randomSelections() {
  return Object.fromEntries(
    categories.map((category) => [
      category.name,
      `${category.name}${randomInt(1, category.count)}.png`,
    ]),
  )
}

/** Reset every layer; the base layer is always visible. */
export function clearedSelections() {
  return Object.fromEntries(
    categories.map((category) => [
      category.name,
      category.name === 'base' ? 'base1.png' : null,
    ]),
  )
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`Could not load ${src}`))
    image.src = src
  })
}

/** Composite the selected layers into a PNG and trigger a download. */
export async function downloadAvatar(selections, colors = {}) {
  const layers = orderedCategories.filter((category) => selections[category.name])

  if (layers.length === 0) {
    throw new Error('Nothing to save yet.')
  }

  const sources = await Promise.all(
    layers.map(async (category) => {
      const url = assetUrl(category.name, selections[category.name])
      const color = colors[category.name]
      return color && isRecolorable(category.name)
        ? getRecoloredCanvas(url, color)
        : loadImage(url)
    }),
  )

  const width = Math.max(...sources.map((source) => source.naturalWidth || source.width), 1)
  const height = Math.max(...sources.map((source) => source.naturalHeight || source.height), 1)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const context = canvas.getContext('2d')
  if (!context) {
    throw new Error('Canvas is not supported in this browser.')
  }
  sources.forEach((source) => context.drawImage(source, 0, 0, width, height))

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) {
    throw new Error('Could not create the image.')
  }

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'doll.png'
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
