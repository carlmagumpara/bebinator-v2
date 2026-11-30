import { useEffect, useState } from 'react'
import { assetUrl, categories } from '../lib/doll.js'
import { getRecoloredSrc } from '../lib/recolor.js'

function LayerImage({ src, color, zIndex }) {
  const [displaySrc, setDisplaySrc] = useState(src)

  useEffect(() => {
    let active = true

    if (!color) {
      setDisplaySrc(src)
      return () => {
        active = false
      }
    }

    getRecoloredSrc(src, color)
      .then((url) => {
        if (active) setDisplaySrc(url)
      })
      .catch(() => {
        if (active) setDisplaySrc(src)
      })

    return () => {
      active = false
    }
  }, [src, color])

  return (
    <img
      className="pointer-events-none absolute inset-0 h-full w-full select-none object-contain"
      src={displaySrc}
      alt=""
      draggable="false"
      style={{ zIndex }}
    />
  )
}

export default function DollPreview({ selections, colors = {} }) {
  return (
    <div
      className="relative isolate mx-auto aspect-[295/357] w-full max-w-[295px]"
      role="img"
      aria-label="Avatar preview"
    >
      {categories.map((category) => {
        const file = selections[category.name]
        if (!file) return null

        return (
          <LayerImage
            key={category.name}
            src={assetUrl(category.name, file)}
            color={colors[category.name]}
            zIndex={category.zIndex}
          />
        )
      })}
    </div>
  )
}
