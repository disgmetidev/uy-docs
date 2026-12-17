// Splits a snippet into [kind, text] pairs; kind is '' for plain text.
const TOKEN = /(\/\/[^\n]*)|('(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\b(import|from|const|async|await|return|if|export|new)\b/g;

export function highlight(code) {
  const tokens = [];
  let end = 0;
  for (const match of code.matchAll(TOKEN)) {
    if (match.index > end) tokens.push(['', code.slice(end, match.index)]);
    tokens.push([match[1] ? 'comment' : match[2] ? 'string' : 'keyword', match[0]]);
    end = match.index + match[0].length;
  }
  if (end < code.length) tokens.push(['', code.slice(end)]);
  return tokens;
}
