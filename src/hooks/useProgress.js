import { useEffect, useState, useCallback } from 'react'
import { CHAPTERS, RANKS } from '../data/curriculum.js'
import { QUESTIONS } from '../data/questions.js'

const KEY = 'starstar-progress-v1'

// Leitner 盒間隔（天）：答對升盒，答錯歸零 — 簡化版間隔重複
const BOX_DAYS = [0, 1, 3, 7, 14]

const todayStr = () => new Date().toISOString().slice(0, 10)

const defaultState = {
  lessonsDone: {}, // lessonId -> true
  cardStats: {}, // questionId -> { box, due(ms), right, wrong }
  stars: 0,
  streak: { count: 0, lastDay: null },
  daily: { date: null, learned: 0, practiced: 0, fortuneDrawn: false },
  fortunes: [], // 已抽到的籤 id
  balance: { yang: 0, yin: 0 }, // 學(陽) / 練(陰) 累計
  lastVisit: { view: null, payload: null }, // 蔡格尼效應：未完成的修行
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...defaultState }
    const s = JSON.parse(raw)
    return { ...defaultState, ...s }
  } catch {
    return { ...defaultState }
  }
}

export const DAILY_LEARN_GOAL = 1 // 每日至少完成 1 課
export const DAILY_PRACTICE_GOAL = 6 // 每日至少答 6 題

export function useProgress() {
  const [state, setState] = useState(load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  // 跨日時重置每日目標
  useEffect(() => {
    const t = todayStr()
    if (state.daily.date !== t) {
      setState((s) => ({
        ...s,
        daily: { date: t, learned: 0, practiced: 0, fortuneDrawn: false },
      }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const completeLesson = useCallback((lessonId) => {
    setState((s) => {
      const first = !s.lessonsDone[lessonId]
      return {
        ...s,
        lessonsDone: { ...s.lessonsDone, [lessonId]: true },
        stars: s.stars + (first ? 1 : 0),
        daily: { ...s.daily, date: todayStr(), learned: s.daily.learned + 1 },
        balance: { ...s.balance, yang: s.balance.yang + 1 },
      }
    })
  }, [])

  const answerQuestion = useCallback((questionId, correct) => {
    setState((s) => {
      const prev = s.cardStats[questionId] || { box: 0, due: 0, right: 0, wrong: 0 }
      const box = correct ? Math.min(prev.box + 1, BOX_DAYS.length - 1) : 0
      const due = Date.now() + BOX_DAYS[box] * 86400000
      const firstCorrect = correct && prev.right === 0
      return {
        ...s,
        cardStats: {
          ...s.cardStats,
          [questionId]: {
            box,
            due,
            right: prev.right + (correct ? 1 : 0),
            wrong: prev.wrong + (correct ? 0 : 1),
          },
        },
        stars: s.stars + (firstCorrect ? 1 : 0),
        daily: { ...s.daily, date: todayStr(), practiced: s.daily.practiced + 1 },
        balance: { ...s.balance, yin: s.balance.yin + 1 },
      }
    })
  }, [])

  const drawFortune = useCallback((fortuneId) => {
    setState((s) => {
      const t = todayStr()
      // streak：今日首次抽籤代表完成每日修行
      let streak = s.streak
      if (streak.lastDay !== t) {
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
        const count = streak.lastDay === yesterday ? streak.count + 1 : 1
        streak = { count, lastDay: t }
      }
      return {
        ...s,
        fortunes: s.fortunes.includes(fortuneId) ? s.fortunes : [...s.fortunes, fortuneId],
        daily: { ...s.daily, fortuneDrawn: true },
        streak,
      }
    })
  }, [])

  const setLastVisit = useCallback((view, payload) => {
    setState((s) => ({ ...s, lastVisit: { view, payload } }))
  }, [])

  // ===== 衍生資料 =====
  const chapterProgress = {}
  for (const ch of CHAPTERS) {
    const lessons = ch.lessons.length
    const lessonsDone = ch.lessons.filter((l) => state.lessonsDone[l.id]).length
    const qs = QUESTIONS[ch.id] || []
    const qsDone = qs.filter((q) => (state.cardStats[q.id]?.right || 0) > 0).length
    chapterProgress[ch.id] = {
      lessons,
      lessonsDone,
      questions: qs.length,
      questionsDone: qsDone,
      pct: lessons + qs.length === 0 ? 0 : Math.round(((lessonsDone + qsDone) / (lessons + qs.length)) * 100),
    }
  }

  // 章節解鎖：第一章永遠開放，其後前一章達 60% 解鎖
  const unlocked = {}
  CHAPTERS.forEach((ch, i) => {
    if (i === 0) unlocked[ch.id] = true
    else unlocked[ch.id] = chapterProgress[CHAPTERS[i - 1].id].pct >= 60
  })

  // 今日複習佇列：到期的題目
  const now = Date.now()
  const reviewQueue = []
  for (const ch of CHAPTERS) {
    for (const q of QUESTIONS[ch.id] || []) {
      const st = state.cardStats[q.id]
      if (st && st.due <= now && (st.wrong > 0 || st.box < 2)) {
        reviewQueue.push({ ...q, chapterId: ch.id })
      }
    }
  }

  const rank = [...RANKS].reverse().find((r) => state.stars >= r.minStars) || RANKS[0]
  const nextRank = RANKS.find((r) => r.minStars > state.stars) || null

  const dailyDone =
    state.daily.learned >= DAILY_LEARN_GOAL && state.daily.practiced >= DAILY_PRACTICE_GOAL

  return {
    state,
    completeLesson,
    answerQuestion,
    drawFortune,
    setLastVisit,
    chapterProgress,
    unlocked,
    reviewQueue,
    rank,
    nextRank,
    dailyDone,
  }
}
