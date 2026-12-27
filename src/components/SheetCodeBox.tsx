import { useId, useState } from 'react'
import { useNavigate } from 'react-router'
import { readSheetCode, sheetPath } from '../practice/sheetCode'

/** Type the code printed at the bottom of a worksheet to open that worksheet filled in with the full solutions. */
export function SheetCodeBox() {
  const go = useNavigate()
  const id = useId()
  const [typed, setTyped] = useState('')
  const [bad, setBad] = useState(false)
  return (
    <form
      className="flex flex-wrap items-center gap-2 text-sm"
      onSubmit={(e) => {
        e.preventDefault()
        const ref = readSheetCode(typed)
        setBad(!ref)
        if (ref) go(sheetPath(ref))
      }}
    >
      <label htmlFor={id} className="font-semibold">Have a worksheet code?</label>
      {/* the box and its button stay side by side, also on a phone */}
      <div className="flex w-full max-w-96 min-w-0 items-center gap-2 sm:w-96">
        <input
          id={id}
          value={typed}
          onChange={(e) => (setTyped(e.target.value), setBad(false))}
          placeholder="TRIG-11-12345-0-3KF0-QX"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          className="min-w-0 flex-1 rounded-md border border-line bg-panel px-2 py-1.5 font-mono text-ink"
        />
        <button className="shrink-0 cursor-pointer rounded-md border border-accent px-3 py-1.5 font-semibold text-accent hover:bg-accent/10">See solutions</button>
      </div>
      <p className="w-full text-muted">Type the code from the bottom of the page to get your worksheet back, filled in with the full solutions.</p>
      {bad && <p role="alert" className="w-full text-bad">That code doesn’t open a worksheet. Check it against the bottom of the page: every letter and number counts.</p>}
    </form>
  )
}
