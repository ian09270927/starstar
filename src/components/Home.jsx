import React from 'react'
import TaijiWheel from './TaijiWheel.jsx'
import { DAILY_LEARN_GOAL, DAILY_PRACTICE_GOAL } from '../hooks/useProgress.js'

export default function Home({
  progress,
  onSelectChapter,
  onStartReview,
  onResume,
}) {
  const { state, chapterProgress, unlocked, reviewQueue, rank, nextRank, dailyDone } = progress
  const { daily, streak, balance, lastVisit } = state

  const total = balance.yang + balance.yin
  const yangRatio = total === 0 ? 0.5 : balance.yang / total
  const balanceHint =
    total < 4
      ? '學與練，如陰與陽。'
      : yangRatio > 0.65
        ? '陽盛陰衰——讀了不少，該動手練題了。'
        : yangRatio < 0.35
          ? '陰盛陽衰——練了很多，回去讀一課滋養心神吧。'
          : '陰陽調和，修行漸入佳境。'

  return (
    <div>
      <div className="topbar">
        <div className="brand">星盤太極</div>
        <div className="stats">
          <div className="stat-chip">
            <span className="flame">🔥</span>
            {streak.count} 日
          </div>
          <div className="stat-chip">
            <span className="star">⭐</span>
            {state.stars}
          </div>
        </div>
      </div>

      <div className="rank-banner">
        <div className="rank-name">「 {rank.name} 」</div>
        <div className="rank-next">
          {nextRank
            ? `再得 ${nextRank.minStars - state.stars} 顆星，晉升「${nextRank.name}」`
            : '已臻化境，星我兩忘'}
        </div>
      </div>

      <TaijiWheel
        chapterProgress={chapterProgress}
        unlocked={unlocked}
        onSelect={onSelectChapter}
      />

      {/* 蔡格尼效應：未完成的修行 */}
      {lastVisit?.view === 'chapter' && lastVisit.payload && (
        <div className="card clickable" onClick={() => onResume(lastVisit.payload)}>
          <div className="card-title">🧘 未完成的修行</div>
          <div className="card-sub">上次你正在「{lastVisit.payload.title}」中修習——回去把它完成吧。</div>
        </div>
      )}

      {/* 間隔複習佇列 */}
      {reviewQueue.length > 0 && (
        <div className="card clickable" onClick={onStartReview}>
          <div className="card-title">
            🍵 今日複習
            <span className="badge">{reviewQueue.length}</span>
          </div>
          <div className="card-sub">
            {reviewQueue.length} 道曾經模糊的題目到期了。在遺忘之前，再相遇一次。
          </div>
        </div>
      )}

      <div className="section-title">每日修行</div>
      <div className="daily-goals">
        <div className={`daily-goal ${daily.learned >= DAILY_LEARN_GOAL ? 'done' : ''}`}>
          <div className="dg-icon">📖</div>
          <div className="dg-label">學（陽）</div>
          <div className="dg-val">
            {Math.min(daily.learned, DAILY_LEARN_GOAL)} / {DAILY_LEARN_GOAL} 課
          </div>
        </div>
        <div className={`daily-goal ${daily.practiced >= DAILY_PRACTICE_GOAL ? 'done' : ''}`}>
          <div className="dg-icon">✍️</div>
          <div className="dg-label">練（陰）</div>
          <div className="dg-val">
            {Math.min(daily.practiced, DAILY_PRACTICE_GOAL)} / {DAILY_PRACTICE_GOAL} 題
          </div>
        </div>
        <div className={`daily-goal ${daily.fortuneDrawn ? 'done' : ''}`}>
          <div className="dg-icon">🎐</div>
          <div className="dg-label">星語籤</div>
          <div className="dg-val">{daily.fortuneDrawn ? '已抽' : dailyDone ? '可抽！' : '待修'}</div>
        </div>
      </div>
      {!dailyDone && (
        <div
          style={{
            fontSize: 12.5,
            color: 'var(--moon-dim)',
            textAlign: 'center',
            marginTop: 8,
            lineHeight: 1.8,
          }}
        >
          {daily.learned < DAILY_LEARN_GOAL && daily.practiced < DAILY_PRACTICE_GOAL
            ? '完成 1 課＋6 題，即可抽今日星語籤'
            : daily.learned < DAILY_LEARN_GOAL
              ? '再讀完 1 課，星語籤就在等你'
              : `再答 ${DAILY_PRACTICE_GOAL - daily.practiced} 題，星語籤就在等你`}
        </div>
      )}

      <div className="section-title">陰陽平衡儀</div>
      <div className="card">
        <div className="balance-meter">
          <svg className="taiji-mini" viewBox="0 0 40 40">
            <circle cx="20" cy="20" r="19" fill="#f3efe4" />
            <path d="M 20 1 A 19 19 0 0 1 20 39 A 9.5 9.5 0 0 1 20 20 A 9.5 9.5 0 0 0 20 1 Z" fill="#161d30" />
            <circle cx="20" cy="10.5" r="3" fill="#161d30" />
            <circle cx="20" cy="29.5" r="3" fill="#f3efe4" />
          </svg>
          <div style={{ flex: 1 }}>
            <div className="balance-track">
              <div className="balance-dot" style={{ left: `${(1 - yangRatio) * 100}%` }} />
            </div>
            <div className="balance-labels">
              <span>陽 · 學 {balance.yang}</span>
              <span>陰 · 練 {balance.yin}</span>
            </div>
          </div>
        </div>
        <div style={{ fontSize: 12.5, color: 'var(--moon-dim)', marginTop: 10, textAlign: 'center' }}>
          {balanceHint}
        </div>
      </div>
    </div>
  )
}
