import { useCallback, useRef, useState } from 'react'
import { assetUrl, categoryItems } from '../lib/doll.js'
import { PRESET_COLORS } from '../lib/recolor.js'

const ITEMS_PER_PAGE = 5

const arrowClass =
  'h-[26px] w-[26px] rounded-md border border-slate-200 bg-white text-[1.2rem] leading-none text-slate-600 enabled:hover:border-brand enabled:hover:bg-brand enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-35'

function stepWidth(track, itemCount) {
  const tile = track?.querySelector('.item-tile')
  if (!tile) return (track?.clientWidth || 0) / ITEMS_PER_PAGE
  const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 8
  return tile.getBoundingClientRect().width + gap || (track.clientWidth || 0) / itemCount
}

export default function CategoryCarousel({
  category,
  selected,
  onSelect,
  color,
  onColorChange,
  recolorable,
}) {
  const trackRef = useRef(null)
  const [page, setPage] = useState(0)

  const items = categoryItems(category)
  const pageCount = Math.max(1, Math.ceil(items.length / ITEMS_PER_PAGE))

  const goTo = useCallback(
    (nextPage) => {
      const track = trackRef.current
      const target = Math.max(0, Math.min(pageCount - 1, nextPage))
      setPage(target)
      if (!track) return

      const left = target * ITEMS_PER_PAGE * stepWidth(track, items.length)
      if (typeof track.scrollTo === 'function') {
        track.scrollTo({ left, behavior: 'smooth' })
      } else {
        track.scrollLeft = left
      }
    },
    [items.length, pageCount],
  )

  const handleScroll = () => {
    const track = trackRef.current
    if (!track) return
    const step = stepWidth(track, items.length) * ITEMS_PER_PAGE
    const current = step > 0 ? Math.round(track.scrollLeft / step) : 0
    setPage(Math.max(0, Math.min(pageCount - 1, current)))
  }

  return (
    <section
      className="rounded-[10px] border border-line bg-white px-4 pb-2.5 pt-3 shadow-sm"
      aria-label={`${category.name} options`}
    >
      <header className="mb-2 flex items-center justify-between">
        <h2 className="m-0 text-[0.85rem] font-bold tracking-[0.08em] text-slate-600 uppercase">
          {category.name}
        </h2>
        <div className="flex gap-1.5">
          <button
            type="button"
            className={arrowClass}
            onClick={() => goTo(page - 1)}
            disabled={page === 0}
            aria-label={`Previous ${category.name} options`}
          >
            ‹
          </button>
          <button
            type="button"
            className={arrowClass}
            onClick={() => goTo(page + 1)}
            disabled={page >= pageCount - 1}
            aria-label={`Next ${category.name} options`}
          >
            ›
          </button>
        </div>
      </header>

      {recolorable && (
        <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
          <span className="mr-0.5 text-[0.7rem] font-semibold tracking-[0.06em] text-slate-400 uppercase">
            Color
          </span>
          {PRESET_COLORS.map((hex) => (
            <button
              key={hex}
              type="button"
              className={`h-4 w-4 rounded-full border transition-transform hover:scale-110 ${
                color?.toLowerCase() === hex
                  ? 'border-ink ring-1 ring-ink'
                  : 'border-slate-300'
              }`}
              style={{ backgroundColor: hex }}
              aria-label={`Set ${category.name} color to ${hex}`}
              aria-pressed={color?.toLowerCase() === hex}
              onClick={() => onColorChange(category.name, hex)}
            />
          ))}
          <label
            className="relative flex h-[18px] w-[18px] cursor-pointer items-center justify-center overflow-hidden rounded-full border border-slate-300"
            style={{ backgroundColor: color || '#b90000' }}
            title={`Custom ${category.name} color`}
          >
            <input
              type="color"
              className="absolute -inset-2 h-[40px] w-[40px] cursor-pointer opacity-0"
              value={color || '#b90000'}
              onChange={(event) => onColorChange(category.name, event.target.value)}
              aria-label={`Custom ${category.name} color`}
            />
          </label>
          <button
            type="button"
            className="rounded-full px-1.5 text-[0.95rem] leading-none text-slate-500 enabled:hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-35"
            onClick={() => onColorChange(category.name, null)}
            disabled={!color}
            aria-label={`Reset ${category.name} color`}
          >
            ↺
          </button>
        </div>
      )}

      <div
        className="flex snap-x gap-2 overflow-x-auto scroll-smooth px-0.5 pt-1 pb-1.5 [scrollbar-width:thin] motion-reduce:scroll-auto"
        ref={trackRef}
        onScroll={handleScroll}
      >
        {items.map((file) => (
          <button
            type="button"
            key={file}
            className="item-tile flex basis-[calc(20%_-_0.4rem)] snap-start cursor-pointer items-center justify-center rounded-lg border-2 border-transparent bg-[#eee] p-1.5 transition-colors hover:bg-[#dfe9f5] aria-pressed:border-brand aria-pressed:bg-[#cfe2ff]"
            aria-label={`${category.name} option ${file}`}
            aria-pressed={selected === file}
            onClick={() => onSelect(category.name, file)}
          >
            <img
              className="pointer-events-none block h-auto w-full select-none"
              src={assetUrl(category.name, file)}
              alt=""
              loading="lazy"
              draggable="false"
            />
          </button>
        ))}
      </div>

      <div className="mt-1 flex justify-center gap-[5px]" aria-hidden="true">
        {Array.from({ length: pageCount }, (_, index) => (
          <span
            key={index}
            className={`h-1.5 w-1.5 rounded-full ${index === page ? 'bg-brand' : 'bg-slate-300'}`}
          />
        ))}
      </div>
    </section>
  )
}
