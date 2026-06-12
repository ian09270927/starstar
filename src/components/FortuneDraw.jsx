import React, { useState } from 'react'
import { FORTUNES } from '../data/fortunes.js'

// 變動獎勵：完成每日修行後抽一張星語籤
export default function FortuneDraw({ ownedIds, onDraw, onClose }) {
  const [card, setCard] = useState(null)

  const draw = () => {
    // 優先抽還沒收集到的籤；全收集後隨機重溫
    const unowned = FORTUNES.filter((f) => !ownedIds.includes(f.id))
    const pool = unowned.length > 0 ? unowned : FORTUNES
    const pick = pool[Math.floor(Math.random() * pool.length)]
    setCard(pick)
    onDraw(pick.id)
  }

  return (
    <div className="fortune-overlay" onClick={card ? onClose : undefined}>
      {!card ? (
        <div className="fortune-card" onClick={(e) => e.stopPropagation()}>
          <div className="f-label">每 日 修 行 圓 滿</div>
          <div className="f-text" style={{ fontSize: 40 }}>🎐</div>
          <div className="f-text">香火不滅，星語為證。</div>
          <button className="primary-btn" onClick={draw}>
            抽一張星語籤
          </button>
        </div>
      ) : (
        <div className="fortune-card" onClick={(e) => e.stopPropagation()}>
          <div className="f-label">星 語 籤</div>
          <div className="f-text">「{card.text}」</div>
          <div className="f-source">—— {card.source} · 啟發與轉化</div>
          <button className="ghost-btn" onClick={onClose}>
            收入籤筒
          </button>
        </div>
      )}
    </div>
  )
}
