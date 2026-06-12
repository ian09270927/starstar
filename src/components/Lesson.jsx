import React, { useState } from 'react'

// 「學」：一課多張教學卡，逐張閱讀（陽）
export default function Lesson({ lesson, chapter, onDone, onBack }) {
  const [idx, setIdx] = useState(0)
  const [finished, setFinished] = useState(false)
  const cards = lesson.cards
  const last = idx === cards.length - 1

  if (finished) {
    return (
      <div>
        <div className="view-header">
          <button className="back-btn" onClick={onBack}>←</button>
          <div>
            <h2>{lesson.title}</h2>
            <div className="sub">{chapter.title}</div>
          </div>
        </div>
        <div className="card celebrate">
          <div className="big">🌕</div>
          <h3>此課圓滿</h3>
          <p>
            星光已收入心中。
            <br />
            學而後練，陰陽方能調和——去「練」一回吧。
          </p>
          <button className="primary-btn" onClick={onDone}>
            收下星光 +1 ⭐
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
          <h2>{lesson.title}</h2>
          <div className="sub">{chapter.title} · 學（陽）</div>
        </div>
      </div>

      <div className="lesson-card" key={idx}>
        <div className="heading">{cards[idx].heading}</div>
        <div className="text">{cards[idx].text}</div>
      </div>

      <div className="lesson-dots">
        {cards.map((_, i) => (
          <span key={i} className={i <= idx ? 'on' : ''} />
        ))}
      </div>

      <button
        className="primary-btn"
        onClick={() => (last ? setFinished(true) : setIdx(idx + 1))}
      >
        {last ? '靜心收尾 ✦' : '下一張 →'}
      </button>
      {idx > 0 && (
        <button className="ghost-btn" onClick={() => setIdx(idx - 1)}>
          ← 回上一張
        </button>
      )}
    </div>
  )
}
