import React from 'react'
import { CHAPTERS } from '../data/curriculum.js'

// 太極章節輪盤：六章繞成圓環，中心是太極圖
export default function TaijiWheel({ chapterProgress, unlocked, onSelect }) {
  const N = CHAPTERS.length
  const cx = 200
  const cy = 200
  const rOuter = 192
  const rInner = 96

  const segs = CHAPTERS.map((ch, i) => {
    const a0 = (i / N) * Math.PI * 2 - Math.PI / 2
    const a1 = ((i + 1) / N) * Math.PI * 2 - Math.PI / 2
    const large = a1 - a0 > Math.PI ? 1 : 0
    const p = (a, r) => [cx + r * Math.cos(a), cy + r * Math.sin(a)]
    const [x0, y0] = p(a0, rOuter)
    const [x1, y1] = p(a1, rOuter)
    const [x2, y2] = p(a1, rInner)
    const [x3, y3] = p(a0, rInner)
    const d = `M ${x0} ${y0} A ${rOuter} ${rOuter} 0 ${large} 1 ${x1} ${y1} L ${x2} ${y2} A ${rInner} ${rInner} 0 ${large} 0 ${x3} ${y3} Z`
    const mid = (a0 + a1) / 2
    const [tx, ty] = p(mid, (rOuter + rInner) / 2)
    const pct = chapterProgress[ch.id]?.pct || 0
    const isOpen = unlocked[ch.id]
    return { ch, d, tx, ty, pct, isOpen }
  })

  return (
    <div className="taiji-wheel-wrap">
      <svg className="taiji-wheel" viewBox="0 0 400 400">
        <defs>
          <radialGradient id="glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(217,179,108,0.25)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>
        <circle cx={cx} cy={cy} r={rOuter + 4} fill="url(#glow)" />
        {segs.map(({ ch, d, tx, ty, pct, isOpen }) => (
          <g
            key={ch.id}
            className={`seg ${isOpen ? '' : 'locked'}`}
            onClick={() => isOpen && onSelect(ch.id)}
          >
            <path
              className="seg-bg"
              d={d}
              fill={
                pct >= 100
                  ? 'rgba(217,179,108,0.28)'
                  : isOpen
                    ? 'rgba(127,174,158,0.16)'
                    : 'rgba(243,239,228,0.04)'
              }
              stroke="rgba(243,239,228,0.18)"
              strokeWidth="1.5"
            />
            <text
              x={tx}
              y={ty - 10}
              textAnchor="middle"
              fontSize="22"
              fill={isOpen ? '#d9b36c' : 'rgba(243,239,228,0.25)'}
            >
              {isOpen ? ch.symbol : '🔒'}
            </text>
            <text
              x={tx}
              y={ty + 14}
              textAnchor="middle"
              fontSize="13"
              fontFamily="'Noto Serif TC', serif"
              fill={isOpen ? '#f3efe4' : 'rgba(243,239,228,0.3)'}
            >
              {ch.title.replace(/・.*/, '')}
            </text>
            <text
              x={tx}
              y={ty + 32}
              textAnchor="middle"
              fontSize="11"
              fill={pct >= 100 ? '#d9b36c' : 'rgba(243,239,228,0.5)'}
            >
              {isOpen ? `${pct}%` : ''}
            </text>
          </g>
        ))}
        {/* 中心太極 */}
        <g>
          <circle cx={cx} cy={cy} r="58" fill="#f3efe4" />
          <path
            d={`M ${cx} ${cy - 58} A 58 58 0 0 1 ${cx} ${cy + 58} A 29 29 0 0 1 ${cx} ${cy} A 29 29 0 0 0 ${cx} ${cy - 58} Z`}
            fill="#161d30"
          />
          <circle cx={cx} cy={cy - 29} r="9" fill="#161d30" />
          <circle cx={cx} cy={cy + 29} r="9" fill="#f3efe4" />
          <circle cx={cx} cy={cy} r="58" fill="none" stroke="rgba(217,179,108,0.6)" strokeWidth="2" />
        </g>
      </svg>
    </div>
  )
}
