import { useState } from 'react'
import { useNavigate } from 'react-router'
import { readSheetCode, sheetPath } from '../practice/sheetCode'

/** Type the code printed at the bottom of a worksheet to open that same worksheet. */
export function SheetCodeBox() {
  const go = useNavigate()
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
      <label className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
        <span className="font-semibold">Have a worksheet code?</span>
        <input
          value={typed}
          onChange={(e) => (setTyped(e.target.value), setBad(false))}
          placeholder="TRIG-11-12345-0-3KF0-QX"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          className="w-full max-w-72 min-w-0 rounded-md border border-line bg-panel px-2 py-1.5 font-mono text-ink"
        />
      </label>
      <button className="cursor-pointer rounded-md border border-accent px-3 py-1.5 font-semibold text-accent hover:bg-accent/10">Open</button>
      {bad && <p role="alert" className="w-full text-bad">That code doesn’t open a worksheet. Check it against the bottom of the page: every letter and number counts.</p>}
    </form>
  )
}
