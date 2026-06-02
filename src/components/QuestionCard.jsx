import { useState, useEffect } from 'react';
import { checkFill } from '../lib/grading.js';

const LETTERS = ['a', 'b', 'c', 'd', 'e'];

export default function QuestionCard({ question, onGraded, locked, savedResponse }) {
  const [selected, setSelected] = useState(savedResponse ?? null);
  const [fills, setFills] = useState(
    Array(question.blanks || 1).fill('')
  );
  const [tf, setTf] = useState(savedResponse ?? null);

  useEffect(() => {
    // reset local state when the question changes
    setSelected(null);
    setFills(Array(question.blanks || 1).fill(''));
    setTf(null);
  }, [question.id]);

  const fillResult = question.type === 'fill' ? checkFill(question, fills) : null;

  function submit() {
    if (question.type === 'mcq') {
      const ok = selected === question.answer;
      onGraded({ correct: ok, response: selected, earned: ok ? question.points : 0 });
    } else if (question.type === 'truefalse') {
      const ok = tf === question.answer;
      onGraded({ correct: ok, response: tf, earned: ok ? question.points : 0 });
    } else if (question.type === 'fill') {
      const r = checkFill(question, fills);
      onGraded({ correct: r.correct, response: fills, earned: r.correct ? question.points : 0 });
    }
  }

  const canSubmit =
    (question.type === 'mcq' && selected !== null) ||
    (question.type === 'truefalse' && tf !== null) ||
    (question.type === 'fill' && fills.every((f) => f.trim() !== ''));

  return (
    <div>
      <QuestionMeta question={question} />
      <div className="qtext">{renderQuestionText(question.question)}</div>
      {question.code && <pre className="code">{question.code}</pre>}

      {question.type === 'mcq' && (
        <div className="options">
          {question.options.map((opt, i) => {
            let cls = 'option';
            if (locked) {
              cls += ' locked';
              if (i === question.answer) cls += ' correct';
              else if (i === selected) cls += ' wrong';
            } else if (i === selected) cls += ' selected';
            return (
              <div key={i} className={cls} onClick={() => !locked && setSelected(i)}>
                <span className="key">{LETTERS[i]})</span>
                <span>{opt}</span>
              </div>
            );
          })}
        </div>
      )}

      {question.type === 'truefalse' && (
        <div className="tf-row">
          {[true, false].map((val) => {
            let cls = 'option';
            if (locked) {
              cls += ' locked';
              if (val === question.answer) cls += ' correct';
              else if (val === tf) cls += ' wrong';
            } else if (val === tf) cls += ' selected';
            return (
              <div key={String(val)} className={cls} onClick={() => !locked && setTf(val)}>
                {val ? 'True' : 'False'}
              </div>
            );
          })}
        </div>
      )}

      {question.type === 'fill' && (
        <div className="fill-inputs">
          {fills.map((val, i) => {
            let cls = '';
            if (locked && fillResult) cls = fillResult.perBlank[i] ? 'ok' : 'no';
            return (
              <input
                key={i}
                className={cls}
                value={val}
                disabled={locked}
                placeholder={question.blanks > 1 ? `blank ${i + 1}` : 'your answer'}
                onChange={(e) => {
                  const next = [...fills];
                  next[i] = e.target.value;
                  setFills(next);
                }}
                onKeyDown={(e) => { if (e.key === 'Enter' && canSubmit && !locked) submit(); }}
              />
            );
          })}
        </div>
      )}

      {locked && <Feedback question={question} correct={lastCorrect(question, { selected, tf, fills })} />}

      {!locked && (
        <div className="actions">
          <button className="btn primary" disabled={!canSubmit} onClick={submit}>
            Submit Answer
          </button>
          <span className="muted">Worth {question.points} points</span>
        </div>
      )}
    </div>
  );
}

function lastCorrect(question, { selected, tf, fills }) {
  if (question.type === 'mcq') return selected === question.answer;
  if (question.type === 'truefalse') return tf === question.answer;
  if (question.type === 'fill') return checkFill(question, fills).correct;
  return false;
}

export function QuestionMeta({ question }) {
  const typeLabel = {
    mcq: 'Multiple Choice',
    fill: 'Fill in the Blank',
    truefalse: 'True / False',
    coding: 'Coding Challenge',
  }[question.type];
  return (
    <div className="qhead">
      <span className="badge type">{typeLabel}</span>
      <span className="badge">{question.topic}</span>
      <span className={`badge src`}>{question.source === 'extracted' ? 'From document' : 'Practice'}</span>
      <span className="badge pts">{question.points} pts</span>
    </div>
  );
}

export function Feedback({ question, correct }) {
  return (
    <div className={`feedback ${correct ? 'ok' : 'no'}`}>
      <div className="label">{correct ? '✓ Correct' : '✗ Not quite'}</div>
      {question.explanation && <div className="exp">{question.explanation}</div>}
    </div>
  );
}

// Renders _______ blanks as styled spans.
function renderQuestionText(text) {
  const parts = text.split(/(_{3,})/g);
  return parts.map((p, i) =>
    /^_{3,}$/.test(p) ? <span key={i} className="blank">______</span> : <span key={i}>{p}</span>
  );
}
