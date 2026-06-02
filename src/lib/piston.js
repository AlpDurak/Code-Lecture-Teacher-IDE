// Executes Java source code using the free public Piston API (emkc.org).
// No API key required. If you prefer a private backend, replace runJava()
// with a fetch to your own /api/run route that proxies to a sandbox.

const PISTON_URL = 'https://emkc.org/api/v2/piston/execute';

// Piston compiles a single file. The course code uses `public class Main`,
// so we submit the source as Main.java. If the user's public class has a
// different name, Piston still runs it as long as the file/class align;
// we name the file to match the detected public class for safety.
function detectMainFileName(source) {
  const m = source.match(/public\s+class\s+([A-Za-z_$][A-Za-z0-9_$]*)/);
  return (m ? m[1] : 'Main') + '.java';
}

export async function runJava(source, stdin = '') {
  const body = {
    language: 'java',
    version: '15.0.2',
    files: [{ name: detectMainFileName(source), content: source }],
    stdin,
  };

  const res = await fetch(PISTON_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error(`Execution service returned ${res.status}`);
  }

  const data = await res.json();
  const compile = data.compile || {};
  const run = data.run || {};

  return {
    compileOutput: (compile.stderr || compile.output || '').trim(),
    compileFailed: compile.code != null && compile.code !== 0,
    stdout: (run.stdout || '').replace(/\r\n/g, '\n'),
    stderr: (run.stderr || '').replace(/\r\n/g, '\n'),
    output: (run.output || '').replace(/\r\n/g, '\n'),
    exitCode: run.code,
  };
}

// Normalise output for comparison: trim trailing whitespace on each line,
// collapse trailing blank lines, and trim the whole block.
export function normalizeOutput(text) {
  return (text || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/\s+$/, ''))
    .join('\n')
    .replace(/\n+$/, '')
    .trim();
}
