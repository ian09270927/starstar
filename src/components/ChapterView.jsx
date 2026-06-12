import React from 'react'
import { QUESTIONS } from '../data/questions.js'

// 章節頁：課程清單（學）＋ 練功房（練）
export default function ChapterView({ chapter, progress, onOpenLesson, onStartQuiz, onBack }) {
  const { state } = progress
  const qs = QUESTIONS[chapter.id] || []
  const cp = progress.chapterProgress[chapter.id]

  // 心流難度適配：根據本章答對率挑題
  const rightCount = qs.filter((q) => (state.cardStats[q.id]?.right || 0) > 0).length
  const accuracy = qs.length === 0 ? 0 : rightCount / qs.length
  const maxLevel = accuracy < 0.34 ? 1 : accuracy < 0.7 ? 2 : 3

  return (
    <div>
      <div className="view-header">
        <button className="back-btn" onClick={onBack}>←</button>
        <div>
          <h2>
            {chapter.symbol} {chapter.title}
          </h2>
          <div className="sub">{chapter.subtitle}</div>
        </div>
      </div>

      <div className="card">
        <div className="card-sub" style={{ fontSize: 14 }}>{chapter.intro}</div>
        <div className="progress-bar">
          <div style={{ width: `${cp.pct}%` }} />
        </div>
        <div style={{ fontSize: 12, color: 'var(--moon-dim)', marginTop: 6, textAlign: 'right' }}>
          修行進度 {cp.pct}%
        </div>
      </div>

      <div className="section-title">學（陽）· 共 {chapter.lessons.length} 課</div>
      {chapter.lessons.map((l) => {
        const done = state.lessonsDone[l.id]
        return (
          <div key={l.id} className="card clickable" onClick={() => onOpenLesson(l)}>
            <div className="card-title">
              {done ? '🌕' : '🌑'} {l.title}
            </div>
            <div className="card-sub">
              {done ? '已修習 · 可隨時重溫' : `${l.cards.length} 張教學卡`}
            </div>
          </div>
        )
      })}

      <div className="section-title">練（陰）· 練功房</div>
      <div className="card clickable" onClick={() => onStartQuiz(chapter, maxLevel)}>
        <div className="card-title">⚔️ 開始練功</div>
        <div className="card-sub">
          {qs.length} 題中精選一回（依你的境界出題 · 現在開放到第 {maxLevel} 重）
          <br />
          已參透 {rightCount} / {qs.length} 題
        </div>
      </div>
    </div>
  )
}
