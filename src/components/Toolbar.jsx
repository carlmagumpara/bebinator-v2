const actionClass =
  'rounded-md px-2 py-2.5 text-[0.85rem] font-bold tracking-[0.04em] text-white transition enabled:hover:brightness-110 enabled:active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60'

export default function Toolbar({ onSave, onClear, onRandom, saving }) {
  return (
    <div className="mt-5 grid grid-cols-3 gap-2">
      <button
        type="button"
        className={`${actionClass} bg-save px-1 text-[0.72rem] leading-tight`}
        onClick={onSave}
        disabled={saving}
      >
        {saving ? 'DOWNLOADING…' : 'DOWNLOAD PNG'}
      </button>
      <button type="button" className={`${actionClass} bg-clear`} onClick={onClear} disabled={saving}>
        CLEAR
      </button>
      <button type="button" className={`${actionClass} bg-random`} onClick={onRandom} disabled={saving}>
        RANDOM
      </button>
    </div>
  )
}
