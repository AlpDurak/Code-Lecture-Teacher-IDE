// Grading helpers for non-coding question types.

function clean(s) {
  return String(s).trim().toLowerCase().replace(/[.;:,]+$/, '');
}

// Multiple choice: response is the selected option index.
export function checkMcq(question, response) {
  return response === question.answer;
}

// True/False: response is a boolean.
export function checkTrueFalse(question, response) {
  return response === question.answer;
}

// Fill in the blanks: response is an array of strings (one per blank).
// Each blank is correct if it matches any accepted answer (case-insensitive).
// For multi-blank questions, `answer` lists accepted values positionally,
// but lenient questions accept any-order matching against the answer set.
export function checkFill(question, response) {
  const blanks = question.blanks || 1;
  const responses = Array.isArray(response) ? response : [response];
  if (responses.length < blanks) return { correct: false, perBlank: [] };

  const accepted = question.answer.map(clean);

  if (question.lenient) {
    // Each non-empty response must match some accepted token.
    const perBlank = responses
      .slice(0, blanks)
      .map((r) => r && accepted.includes(clean(r)));
    return { correct: perBlank.every(Boolean), perBlank };
  }

  // Positional matching. For single-blank questions, accept any listed answer.
  if (blanks === 1) {
    const ok = accepted.includes(clean(responses[0] || ''));
    return { correct: ok, perBlank: [ok] };
  }

  const perBlank = responses.slice(0, blanks).map((r, i) => {
    const exp = clean(question.answer[i] || '');
    return clean(r || '') === exp;
  });
  return { correct: perBlank.every(Boolean), perBlank };
}

export function isCorrect(question, response) {
  switch (question.type) {
    case 'mcq':
      return checkMcq(question, response);
    case 'truefalse':
      return checkTrueFalse(question, response);
    case 'fill':
      return checkFill(question, response).correct;
    default:
      return false;
  }
}
