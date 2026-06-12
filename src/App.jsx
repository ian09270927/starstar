import React, { useMemo, useState } from 'react'
import { useProgress } from './hooks/useProgress.js'
import { CHAPTERS } from './data/curriculum.js'
import { QUESTIONS } from './data/questions.js'
import Home from './components/Home.jsx'
import ChapterView from './components/ChapterView.jsx'
import Lesson from './components/Lesson.jsx'
import Quiz from './components/Quiz.jsx'
import FortuneDraw from './components/FortuneDraw.jsx'
import Collection from './components/Collection.jsx'

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const QUIZ_SIZE = 6

function Starfield() {
  const stars = useMemo(
    () =>
      Array.from({ length: 40 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        delay: Math.random() * 4,
      })),
    [],
  )
  return (
    <div className="starfield">
      {stars.map((s) => (
        <span
          key={s.id}
          style={{ left: `${s.left}%`, top: `${s.top}%`, animationDelay: `${s.delay}s` }}
        />
      ))}
    </div>
  )
}

export default function App() {
  const progress = useProgress()
  const [view, setView] = useState({ name: 'home' })
  const [tab, setTab] = useState('home')
  const [showFortune, setShowFortune] = useState(false)

  const goHome = () => {
    setView({ name: 'home' })
    setTab('home')
  }

  // 每日修行圓滿且尚未抽籤 → 回到章節/首頁時跳出抽籤（不打斷課程與測驗中的心流）
  React.useEffect(() => {
    if (
      progress.dailyDone &&
      !progress.state.daily.fortuneDrawn &&
      view.name !== 'quiz' &&
      view.name !== 'lesson'
    ) {
      setShowFortune(true)
    }
  }, [progress.dailyDone, progress.state.daily.fortuneDrawn, view.name])

  const openChapter = (chId) => {
    const ch = CHAPTERS.find((c) => c.id === chId)
    progress.setLastVisit('chapter', { id: ch.id, title: ch.title })
    setView({ name: 'chapter', chapter: ch })
  }

  const startQuiz = (chapter, maxLevel) => {
    const pool = (QUESTIONS[chapter.id] || []).filter((q) => q.level <= maxLevel)
    // 優先出沒答對過的題，再補已答對的
    const fresh = pool.filter((q) => (progress.state.cardStats[q.id]?.right || 0) === 0)
    const seen = pool.filter((q) => (progress.state.cardStats[q.id]?.right || 0) > 0)
    const set = [...shuffle(fresh), ...shuffle(seen)].slice(0, QUIZ_SIZE)
    setView({
      name: 'quiz',
      title: `${chapter.title} · 練功`,
      subtitle: chapter.subtitle,
      questions: set,
      backTo: { name: 'chapter', chapter },
    })
  }

  const startReview = () => {
    const set = shuffle(progress.reviewQueue).slice(0, QUIZ_SIZE)
    setView({
      name: 'quiz',
      title: '今日複習',
      subtitle: '在遺忘之前，再相遇',
      questions: set,
      backTo: { name: 'home' },
    })
  }

  let content
  if (tab === 'collection') {
    content = (
      <Collection
        ownedIds={progress.state.fortunes}
        stars={progress.state.stars}
        rank={progress.rank}
      />
    )
  } else if (view.name === 'home') {
    content = (
      <Home
        progress={progress}
        onSelectChapter={openChapter}
        onStartReview={startReview}
        onResume={(payload) => openChapter(payload.id)}
      />
    )
  } else if (view.name === 'chapter') {
    content = (
      <ChapterView
        chapter={view.chapter}
        progress={progress}
        onOpenLesson={(lesson) =>
          setView({ name: 'lesson', lesson, chapter: view.chapter })
        }
        onStartQuiz={startQuiz}
        onBack={goHome}
      />
    )
  } else if (view.name === 'lesson') {
    content = (
      <Lesson
        lesson={view.lesson}
        chapter={view.chapter}
        onBack={() => setView({ name: 'chapter', chapter: view.chapter })}
        onDone={() => {
          progress.completeLesson(view.lesson.id)
          setView({ name: 'chapter', chapter: view.chapter })
        }}
      />
    )
  } else if (view.name === 'quiz') {
    content = (
      <Quiz
        title={view.title}
        subtitle={view.subtitle}
        questions={view.questions}
        onAnswer={(qid, correct) => progress.answerQuestion(qid, correct)}
        onBack={() => setView(view.backTo)}
        onFinish={() => setView(view.backTo)}
      />
    )
  }

  return (
    <>
      <Starfield />
      <div className="app-content">{content}</div>

      {showFortune && (
        <FortuneDraw
          ownedIds={progress.state.fortunes}
          onDraw={(id) => progress.drawFortune(id)}
          onClose={() => setShowFortune(false)}
        />
      )}

      <nav className="bottom-nav">
        <button className={tab === 'home' ? 'active' : ''} onClick={goHome}>
          <span className="icon">☯</span>修行
        </button>
        <button
          className={tab === 'collection' ? 'active' : ''}
          onClick={() => setTab('collection')}
        >
          <span className="icon">🎐</span>籤筒
        </button>
      </nav>
    </>
  )
}
