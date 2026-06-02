import { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { runJava, normalizeOutput } from '../lib/piston.js';
import { QuestionMeta } from './QuestionCard.jsx';

export default function CodingCard({ question, onGraded, locked, alreadyPassed }) {
  const [code, setCode] = useState(question.starterCode || '');
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null); // { stdout, stderr, compileOutput, passed }
  const [error, setError] = useState(null);

  useEffect(() => {
    setCode(question.starterCode || '');
    setResult(null);
    setError(null);
  }, [question.id]);

  async function handleRun() {
    setRunning(true);
    setError(null);
    setResult(null);
    try {
      const r = await runJava(code);
      const expected = normalizeOutput(question.expectedOutput);
      const got = normalizeOutput(r.stdout);
      const passed = !r.compileFailed && !r.stderr.trim() && got === expected;
      setResult({ ...r, passed, got, expected });
      if (passed && !alreadyPassed) {
        onGraded({ correct: true, response: code, earned: question.points });
      }
    } catch (e) {
      setError(e.message || 'Could not reach the execution service. Check your connection.');
    } finally {
      setRunning(false);
    }
  }

  return (
    <div>
      <QuestionMeta question={question} />
      <div className="qtext">{question.question}</div>

      <div className="expected">
        <div className="lab">Expected output</div>
        <pre>{question.expectedOutput}</pre>
      </div>

      <div className="editor-shell">
        <div className="editor-bar">
          <span className="dot" style={{ background: '#ff5f56' }} />
          <span className="dot" style={{ background: '#ffbd2e' }} />
          <span className="dot" style={{ background: '#27c93f' }} />
          <span className="filename">Main.java</span>
        </div>
        <Editor
          height="320px"
          defaultLanguage="java"
          theme="vs-dark"
          value={code}
          onChange={(v) => setCode(v ?? '')}
          options={{
            fontSize: 14,
            fontFamily: 'JetBrains Mono, monospace',
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            tabSize: 4,
            readOnly: locked && alreadyPassed,
          }}
        />
      </div>

      <div className="actions">
        <button className="btn run" onClick={handleRun} disabled={running}>
          {running ? <span className="spinner" /> : '▶'} {running ? 'Compiling & running…' : 'Run & Check'}
        </button>
        {alreadyPassed && <span className="muted">✓ Challenge already solved — {question.points} pts awarded</span>}
        {!alreadyPassed && <span className="muted">Worth {question.points} points · runs real Java via Piston</span>}
      </div>

      {error && (
        <div className="console">
          <div className="chead">Execution error</div>
          <pre>{error}</pre>
        </div>
      )}

      {result && (
        <div className="console">
          <div className="chead">
            Program output
            <span className={`verdict ${result.passed ? 'pass' : 'fail'}`}>
              {result.passed ? 'PASSED' : 'FAILED'}
            </span>
          </div>
          <pre>
            {result.compileOutput ? `[compile]\n${result.compileOutput}\n\n` : ''}
            {result.stdout || (result.stderr ? '' : '(no output)')}
            {result.stderr ? `\n[stderr]\n${result.stderr}` : ''}
            {!result.passed && !result.compileOutput && !result.stderr
              ? `\n\n— Output did not match —\nExpected:\n${result.expected}\nGot:\n${result.got || '(empty)'}`
              : ''}
          </pre>
        </div>
      )}

      {question.explanation && (result?.passed || (locked && alreadyPassed)) && (
        <div className="feedback ok">
          <div className="label">✓ Solved</div>
          <div className="exp">{question.explanation}</div>
        </div>
      )}
    </div>
  );
}
