import React, { useMemo, useState } from 'react'

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// 四選一題
function ChoiceQ({ q, onAnswered }) {
  const [picked, setPicked] = useState(null)
  const done = picked !== null
  return (
    <div>
      <div className="quiz-q">{q.q}</div>
      {q.options.map((opt, i) => {
        let cls = 'option-btn'
        if (done && i === q.answer) cls += ' correct'
        else if (done && i === picked && picked !== q.answer) cls += ' wrong'
        return (
          <button
            key={i}
            className={cls}
            disabled={done}
            onClick={() => {
              setPicked(i)
              onAnswered(i === q.answer)
            }}
          >
            {opt}
          </button>
        )
      })}
      {done && (
        <div className={`feedback ${picked === q.answer ? 'ok' : 'no'}`}>
          <div className="fb-title">
            {picked === q.answer ? '✦ 星光共鳴' : '☁ 再靜心感受一次'}
          </div>
          {q.explain}
        </div>
      )}
    </div>
  )
}

// 配對題：左右兩欄點選配對
function MatchQ({ q, onAnswered }) {
  const lefts = useMemo(() => shuffle(q.pairs.map((p) => p.left)), [q])
  const rights = useMemo(() => shuffle(q.pairs.map((p) => p.right)), [q])
  const [sel, setSel] = useState(null) // {side, value}
  const [paired, setPaired] = useState({}) // left -> right
  const [shakeKey, setShakeKey] = useState(null)
  const [mistakes, setMistakes] = useState(0)
  const total = q.pairs.length
  const doneCount = Object.keys(paired).length
  const finished = doneCount === total

  const correctRight = (left) => q.pairs.find((p) => p.left === left)?.right

  const tryPair = (left, right) => {
    if (correctRight(left) === right) {
      const next = { ...paired, [left]: right }
      setPaired(next)
      setSel(null)
      if (Object.keys(next).length === total) {
        onAnswered(mistakes === 0)
      }
    } else {
      setMistakes((m) => m + 1)
      setShakeKey(left + right)
      setTimeout(() => setShakeKey(null), 450)
      setSel(null)
    }
  }

  const click = (side, value) => {
    if (side === 'L' && paired[value]) return
    if (side === 'R' && Object.values(paired).includes(value)) return
    if (!sel) return setSel({ side, value })
    if (sel.side === side) return setSel({ side, value })
    const left = side === 'L' ? value : sel.value
    const right = side === 'R' ? value : sel.value
    tryPair(left, right)
  }

  return (
    <div>
      <div className="quiz-q">{q.q}</div>
      <div className="match-area">
        <div className="match-col">
          {lefts.map((l) => (
            <div
              key={l}
              className={`match-item ${paired[l] ? 'paired' : ''} ${
                sel?.side === 'L' && sel.value === l ? 'selected' : ''
              } ${shakeKey && shakeKey.startsWith(l) ? 'shake' : ''}`}
              onClick={() => click('L', l)}
            >
              {l}
            </div>
          ))}
        </div>
        <div className="match-col">
          {rights.map((r) => (
            <div
              key={r}
              className={`match-item ${Object.values(paired).includes(r) ? 'paired' : ''} ${
                sel?.side === 'R' && sel.value === r ? 'selected' : ''
              } ${shakeKey && shakeKey.endsWith(r) ? 'shake' : ''}`}
              onClick={() => click('R', r)}
            >
              {r}
            </div>
          ))}
        </div>
      </div>
      {finished && (
        <div className={`feedback ${mistakes === 0 ? 'ok' : 'no'}`}>
          <div className="fb-title">
            {mistakes === 0 ? '✦ 心領神會' : `☁ 配對完成（嘗試了 ${mistakes + total} 次）`}
          </div>
          {q.explain}
        </div>
      )}
    </div>
  )
}

// 「練」：一組題目的測驗流程（陰）
export default function Quiz({ title, subtitle, questions, onAnswer, onFinish, onBack }) {
  const [idx, setIdx] = useState(0)
  const [answered, setAnswered] = useState(false)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)
  const q = questions[idx]
  const last = idx === questions.length - 1

  const handleAnswered = (correct) => {
    setAnswered(true)
    if (correct) setScore((s) => s + 1)
    onAnswer(q.id, correct)
  }

  if (done) {
    const pct = Math.round((score / questions.length) * 100)
    return (
      <div>
        <div className="view-header">
          <button className="back-btn" onClick={onBack}>←</button>
          <div>
            <h2>{title}</h2>
            <div className="sub">{subtitle}</div>
          </div>
        </div>
        <div className="card celebrate">
          <div className="big">{pct >= 80 ? '🌟' : pct >= 50 ? '🌗' : '🌑'}</div>
          <h3>
            {pct >= 80 ? '星光滿盈' : pct >= 50 ? '漸入佳境' : '靜水流深'}
          </h3>
          <p>
            本回 {questions.length} 題，答對 {score} 題。
            <br />
            {pct >= 80
              ? '你與星辰的對話越來越流暢了。'
              : '答錯的題目會更快回到複習佇列——遺忘之前，再相遇。'}
          </p>
          <button className="primary-btn" onClick={onFinish}>
            收功 ✦
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="view-header">
        <button className="back-btn" onClick={onBack}>←</button>
        <div>
          <h2>{title}</h2>
          <div className="sub">{subtitle} · 練（陰）</div>
        </div>
      </div>
      <div className="quiz-progress">
        第 {idx + 1} / {questions.length} 題
      </div>
      <div key={q.id}>
        {q.type === 'choice' ? (
          <ChoiceQ q={q} onAnswered={handleAnswered} />
        ) : (
          <MatchQ q={q} onAnswered={handleAnswered} />
        )}
      </div>
      {answered && (
        <button
          className="primary-btn"
          onClick={() => {
            if (last) setDone(true)
            else {
              setIdx(idx + 1)
              setAnswered(false)
            }
          }}
        >
          {last ? '完成本回 ✦' : '下一題 →'}
        </button>
      )}
    </div>
  )
}
