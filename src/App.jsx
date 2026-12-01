import { useState } from 'react'
import CategoryCarousel from './components/CategoryCarousel.jsx'
import DollPreview from './components/DollPreview.jsx'
import Toolbar from './components/Toolbar.jsx'
import {
  categories,
  clearedSelections,
  downloadAvatar,
  randomSelections,
} from './lib/doll.js'
import { isRecolorable, randomColors } from './lib/recolor.js'

export default function App() {
  const [selections, setSelections] = useState(randomSelections)
  const [colors, setColors] = useState({})
  const [status, setStatus] = useState('')
  const [saving, setSaving] = useState(false)

  const select = (name, file) => {
    setSelections((current) => ({ ...current, [name]: file }))
    setStatus('')
  }

  const setColor = (name, hex) => {
    setColors((current) => {
      const next = { ...current }
      if (hex === null) delete next[name]
      else next[name] = hex
      return next
    })
  }

  const handleClear = () => {
    setSelections(clearedSelections())
    setColors({})
    setStatus('Cleared — time to start fresh.')
  }

  const handleRandom = () => {
    setSelections(randomSelections())
    setColors(randomColors())
    setStatus('')
  }

  const handleSave = async () => {
    setSaving(true)
    setStatus('')
    try {
      await downloadAvatar(selections, colors)
      setStatus('Downloaded doll.png')
    } catch (error) {
      setStatus(error.message || 'Could not save the avatar.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen">
      <header className="bg-ink px-6 py-2.5 text-white shadow-md">
        <h1 className="m-0 text-[1.15rem] leading-tight tracking-[0.02em]">Bebinator</h1>
        <p className="mt-0.5 text-xs text-slate-400">
          Mix and match layers to build your own character.
        </p>
      </header>

      <main className="grid w-full grid-cols-1 gap-6 p-6 lg:grid-cols-[minmax(280px,360px)_minmax(0,1fr)]">
        <aside
          className="sticky top-6 self-start rounded-[10px] border border-line bg-white p-5 shadow-sm max-lg:static"
          aria-label="Avatar and actions"
        >
          <DollPreview selections={selections} colors={colors} />
          <Toolbar
            onSave={handleSave}
            onClear={handleClear}
            onRandom={handleRandom}
            saving={saving}
          />
          <p className="mt-3 min-h-[1.2em] text-center text-sm text-slate-500" role="status" aria-live="polite">
            {status}
          </p>
        </aside>

        <section
          className="grid max-h-[calc(100vh-48px)] gap-[18px] overflow-y-auto py-0.5 pr-2 max-lg:max-h-none max-lg:overflow-visible"
          aria-label="Avatar layers"
        >
          {categories.map((category) => (
            <CategoryCarousel
              key={category.name}
              category={category}
              selected={selections[category.name]}
              onSelect={select}
              color={colors[category.name]}
              onColorChange={setColor}
              recolorable={isRecolorable(category.name)}
            />
          ))}
        </section>
      </main>
    </div>
  )
}
