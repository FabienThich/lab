import { useState, type ReactNode } from 'react'
import { rootify } from './ui'

export type Question = {
  q: ReactNode
  choices: ReactNode[]
  answer: number
  explain?: ReactNode
  hint?: ReactNode
}

function QuizItem({ item, index, onDone }: { item: Question; index: number; onDone: (firstTry: boolean) => void }) {
  const [wrong, setWrong] = useState<number[]>([])
  const [solved, setSolved] = useState(false)

  const pick = (i: number) => {
    if (solved || wrong.includes(i)) return
    if (i === item.answer) {
      setSolved(true)
      onDone(wrong.length === 0)
    } else {
      setWrong([...wrong, i])
    }
  }

  return (
    <div className="mb-5">
      <div className="mb-2 font-semibold">
        {index + 1}. {rootify(item.q)}
      </div>
      <div className="flex flex-wrap gap-2">
        {item.choices.map((c, i) => {
          const isRight = solved && i === item.answer
          const isWrong = wrong.includes(i)
          return (
            <button
              key={i}
              onClick={() => pick(i)}
              disabled={solved || isWrong}
              className={`rounded-lg border-2 px-4 py-1.5 text-[0.95rem] transition ${
                isRight
                  ? 'border-good bg-good/15'
                  : isWrong
                    ? 'border-bad bg-bad/10 text-muted line-through'
                    : 'cursor-pointer border-line bg-page/50 hover:border-accent disabled:cursor-default disabled:hover:border-line'
              }`}
            >
              {rootify(c)}
            </button>
          )
        })}
      </div>
      <div className="mt-2 min-h-5 text-sm">
        {solved ? (
          <span className="text-good">✓ Correct! {item.explain}</span>
        ) : wrong.length > 0 ? (
          <span className="text-bad">Not quite. Try again.{item.hint && <> Hint: {rootify(item.hint)}</>}</span>
        ) : null}
      </div>
    </div>
  )
}

export function Quiz({ questions }: { questions: Question[] }) {
  const [done, setDone] = useState(0)
  const [firstTry, setFirstTry] = useState(0)

  return (
    <div>
      {questions.map((item, i) => (
        <QuizItem
          key={i}
          item={item}
          index={i}
          onDone={(ok) => {
            setDone((d) => d + 1)
            if (ok) setFirstTry((f) => f + 1)
          }}
        />
      ))}
      {done === questions.length && (
        <p className="font-bold text-accent">
          You got {firstTry} of {questions.length} on the first try.
          {firstTry === questions.length && ' 🎉'}
        </p>
      )}
    </div>
  )
}
