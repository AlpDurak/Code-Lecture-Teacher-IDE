import { useMemo, useState } from 'react';
import data from './data/questions.json';
import QuestionCard from './components/QuestionCard.jsx';
import CodingCard from './components/CodingCard.jsx';

const QUESTIONS = data.questions;
const TOTAL_POINTS = QUESTIONS.reduce((s, q) => s + q.points, 0);

export default function App() {
  const [screen, setScreen] = useState('start'); // start | quiz | results
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  // results[id] = { correct, earned, response }
  const [results, setResults] = useState({});

  const counts = useMemo(() => {
    const c = { mcq: 0, fill: 0, truefalse: 0, coding: 0 };
    QUESTIONS.forEach((q) => (c[q.type] += 1));
    return c;
  }, []);

  const q = QUESTIONS[idx];
  const graded = results[q?.id];
  const locked = Boolean(graded);

  function handleGraded({ correct, response, earned }) {
    setResults((prev) => {
      if (prev[q.id]) return prev; // do not double-count
      return { ...prev, [q.id]: { correct, response, earned } };
    });
    setScore((s) => (results[q.id] ? s : s + earned));
  }

  function next() {
    if (idx < QUESTIONS.length - 1) setIdx(idx + 1);
    else setScreen('results');
  }
  function prev() {
    if (idx > 0) setIdx(idx - 1);
  }

  function restart() {
    setResults({});
    setScore(0);
    setIdx(0);
    setScreen('start');
  }

  const answeredCount = Object.keys(results).length;
  const progress = (answeredCount / QUESTIONS.length) * 100;

  return (
    <div className="app">
      <header className="masthead">
        <div className="masthead-inner">
          <div className="brand">
            <span className="kicker">{data.meta.institution} · {data.meta.course}</span>
            <h1>Object Oriented Programming</h1>
            <span className="sub">A Java learning &amp; assessment platform</span>
          </div>
          {screen === 'quiz' && (
            <div className="scorechip">
              <span className="n">{score}</span>
              <span className="l">/ {TOTAL_POINTS} pts</span>
            </div>
          )}
        </div>
        {screen === 'quiz' && (
          <div className="progress-wrap">
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
            <div className="progress-meta">
              <span>Question {idx + 1} of {QUESTIONS.length}</span>
              <span>{answeredCount} answered</span>
            </div>
          </div>
        )}
      </header>

      <main>
        {screen === 'start' && (
          <StartScreen counts={counts} onStart={() => setScreen('quiz')} />
        )}

        {screen === 'quiz' && q && (
          <div className="card">
            {q.type === 'coding' ? (
              <CodingCard
                question={q}
                locked={locked}
                alreadyPassed={graded?.correct}
                onGraded={handleGraded}
              />
            ) : (
              <QuestionCard
                question={q}
                locked={locked}
                savedResponse={graded?.response}
                onGraded={handleGraded}
              />
            )}

            <div className="actions" style={{ borderTop: '1px solid var(--line)', marginTop: 24, paddingTop: 18 }}>
              <button className="btn ghost" onClick={prev} disabled={idx === 0}>← Previous</button>
              <span className="nav-spacer" />
              {q.type === 'coding' && !graded?.correct && (
                <button className="btn ghost" onClick={next}>Skip</button>
              )}
              <button className="btn primary" onClick={next} disabled={!locked && q.type !== 'coding'}>
                {idx === QUESTIONS.length - 1 ? 'Finish →' : 'Next →'}
              </button>
            </div>
          </div>
        )}

        {screen === 'results' && (
          <ResultsScreen score={score} results={results} onRestart={restart} />
        )}
      </main>
    </div>
  );
}

function StartScreen({ counts, onStart }) {
  return (
    <div className="card hero">
      <div className="crest">COMP 1112 · Semester Assessment</div>
      <h2>Test your Java OOP mastery</h2>
      <p>
        Work through questions on classes, inheritance, polymorphism, abstraction,
        interfaces and exception handling — then prove it by writing and running
        real Java in the built-in IDE.
      </p>
      <div className="stats">
        <div className="stat"><div className="v">{QUESTIONS.length}</div><div className="k">Questions</div></div>
        <div className="stat"><div className="v">{counts.coding}</div><div className="k">Code Challenges</div></div>
        <div className="stat"><div className="v">{TOTAL_POINTS}</div><div className="k">Total Points</div></div>
      </div>
      <div className="center">
        <button className="btn primary" style={{ fontSize: 16, padding: '14px 34px' }} onClick={onStart}>
          Begin Assessment →
        </button>
      </div>
      <p className="muted" style={{ marginTop: 18 }}>
        {counts.mcq} multiple-choice · {counts.fill} fill-in-the-blank · {counts.truefalse} true/false · {counts.coding} coding
      </p>
    </div>
  );
}

function ResultsScreen({ score, results, onRestart }) {
  const pct = Math.round((score / TOTAL_POINTS) * 100);
  const correctCount = Object.values(results).filter((r) => r.correct).length;
  const { label, color, bg } = gradeFor(pct);

  return (
    <div className="card">
      <div className="results-score">
        <div className="crest" style={{ fontFamily: 'JetBrains Mono', fontSize: 12, letterSpacing: '.2em', color: 'var(--accent)', textTransform: 'uppercase' }}>
          Final Result
        </div>
        <div className="ring" style={{ marginTop: 10 }}>{score}<span style={{ fontSize: 28, color: 'var(--ink-soft)' }}>/{TOTAL_POINTS}</span></div>
        <div className="pct">{pct}% · {correctCount} of {QUESTIONS.length} questions correct</div>
        <div className="grade" style={{ color, background: bg }}>{label}</div>
      </div>

      <div className="breakdown">
        {QUESTIONS.map((q, i) => {
          const r = results[q.id];
          const status = !r ? 'skip' : r.correct ? 'ok' : 'no';
          return (
            <div className="row" key={q.id}>
              <span className="ic">
                {status === 'ok' ? <span className="tick">✓</span> : status === 'no' ? <span className="cross">✗</span> : <span className="muted">–</span>}
              </span>
              <span className="q">Q{i + 1}. {shorten(q.question)}</span>
              <span className="pp">{r ? r.earned : 0}/{q.points}</span>
            </div>
          );
        })}
      </div>

      <div className="actions" style={{ marginTop: 24 }}>
        <button className="btn primary" onClick={onRestart}>↺ Retake Assessment</button>
        <span className="muted">All answers reset on retake.</span>
      </div>
    </div>
  );
}

function gradeFor(pct) {
  if (pct >= 90) return { label: 'Distinction · AA', color: '#1d5235', bg: 'var(--green-bg)' };
  if (pct >= 80) return { label: 'Excellent · BA', color: '#1d5235', bg: 'var(--green-bg)' };
  if (pct >= 70) return { label: 'Good · BB', color: 'var(--navy)', bg: '#eef3fb' };
  if (pct >= 60) return { label: 'Satisfactory · CB', color: 'var(--navy)', bg: '#eef3fb' };
  if (pct >= 50) return { label: 'Pass · CC', color: 'var(--accent)', bg: '#f7eee4' };
  return { label: 'Needs Review · FF', color: '#7a2727', bg: 'var(--red-bg)' };
}

function shorten(t) {
  const clean = t.replace(/\s+/g, ' ').trim();
  return clean.length > 78 ? clean.slice(0, 78) + '…' : clean;
}
