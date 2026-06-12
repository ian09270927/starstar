import React from 'react'
import { FORTUNES } from '../data/fortunes.js'
import { RANKS } from '../data/curriculum.js'

// 收藏圖鑑：星語籤筒 + 段位之路
export default function Collection({ ownedIds, stars, rank }) {
  return (
    <div>
      <h2 className="serif" style={{ color: 'var(--gold)', letterSpacing: 2, marginBottom: 4 }}>
        籤筒與修行之路
      </h2>
      <div className="sub" style={{ fontSize: 13, color: 'var(--moon-dim)', marginBottom: 16 }}>
        已收集 {ownedIds.length} / {FORTUNES.length} 張星語籤
      </div>

      <div className="section-title">段位之路</div>
      <div className="card">
        {RANKS.map((r) => {
          const reached = stars >= r.minStars
          const current = r.id === rank.id
          return (
            <div
              key={r.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '8px 0',
                opacity: reached ? 1 : 0.4,
              }}
            >
              <span style={{ fontSize: 18 }}>{reached ? '🌕' : '🌑'}</span>
              <div style={{ flex: 1 }}>
                <div
                  className="serif"
                  style={{
                    fontSize: 15,
                    color: current ? 'var(--gold)' : 'var(--moon)',
                    letterSpacing: 2,
                  }}
                >
                  {r.name}
                  {current && ' ←'}
                </div>
                <div style={{ fontSize: 12, color: 'var(--moon-dim)' }}>{r.desc}</div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--moon-dim)' }}>{r.minStars} ⭐</div>
            </div>
          )
        })}
      </div>

      <div className="section-title">星語籤筒</div>
      <div className="collection-grid">
        {FORTUNES.map((f) =>
          ownedIds.includes(f.id) ? (
            <div key={f.id} className="fortune-tile">
              <div className="src">{f.source}</div>
              {f.text}
            </div>
          ) : (
            <div key={f.id} className="fortune-tile locked">
              🎐
            </div>
          ),
        )}
      </div>
    </div>
  )
}
