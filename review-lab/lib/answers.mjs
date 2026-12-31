const parseLines = (text) => text.split('\n').flatMap((line) => {
  try { return [JSON.parse(line)]; } catch { return []; }
});

// Turns a client's event stream into its final text and the usage it reported.
export function readAnswer(format, stdout, saved, stderr = '') {
  const events = parseLines(stdout);
  if (format === 'codex') {
    const usage = events.findLast((event) => event.type === 'turn.completed')?.usage;
    const failure = events.findLast((event) => event.type === 'turn.failed');
    return {
      text: saved,
      failed: failure && (failure.error?.message ?? 'The review failed'),
      // The built-in review reports zero when it does not know its usage.
      tokens: (usage?.input_tokens ?? 0) + (usage?.output_tokens ?? 0) || null,
      refused: stderr.split('blocked by policy').length - 1,
      costUsd: null,
      model: null,
    };
  }
  const result = events.findLast((event) => event.type === 'result');
  const usage = Object.values(result?.modelUsage ?? {});
  const total = usage.reduce((sum, model) => sum + (model.inputTokens ?? 0) + (model.outputTokens ?? 0)
    + (model.cacheReadInputTokens ?? 0) + (model.cacheCreationInputTokens ?? 0), 0);
  return {
    text: typeof result?.result === 'string' ? result.result : '',
    failed: result ? (result.is_error ? String(result.result ?? result.subtype) : null) : 'No result event',
    tokens: usage.length ? total : null,
    refused: result?.permission_denials?.length ?? 0,
    costUsd: result?.total_cost_usd ?? null,
    model: Object.keys(result?.modelUsage ?? {}).join(', ') || null,
  };
}

function readJsonFindings(text) {
  const fenced = [...text.matchAll(/```(?:json)?\s*\n([\s\S]*?)\n\s*```/g)].map((match) => match[1]);
  for (const candidate of [text, ...fenced.reverse()]) {
    try {
      const value = JSON.parse(candidate);
      const list = Array.isArray(value) ? value : value?.findings;
      if (Array.isArray(list) && list.every((item) => item && typeof item === 'object')) return list;
    } catch { /* Try the next block. */ }
  }
  return null;
}

const describe = (finding) => Object.entries(finding)
  .filter(([, value]) => value !== null && value !== '')
  .map(([name, value]) => `${name}: ${typeof value === 'string' ? value : JSON.stringify(value)}`)
  .join('\n');

// Codex lists findings as "- [P1] Title — path:12-14", Claude as "1. `path:12`: Title".
function readListedFindings(text) {
  const heading = /^(?:\s*[-*] (?:\[[ x]\] )?\[P\d\] .+|\d+\. .*`[^`\s]+:\d+(?:-\d+)?`.*)$/;
  const findings = [];
  for (const line of text.split('\n')) {
    if (heading.test(line)) findings.push([line.trim()]);
    else if (findings.length) findings.at(-1).push(line.trim());
  }
  return findings.map((lines) => ({ text: lines.join('\n').trim() }));
}

export function parseFindings(text, workspace = '') {
  let clean = text.replaceAll('\r\n', '\n');
  if (workspace) {
    const slashes = workspace.replaceAll('\\', '/');
    for (const root of [workspace.replaceAll('\\', '\\\\'), workspace, slashes]) {
      clean = clean.replaceAll(`${root}\\\\`, '').replaceAll(`${root}\\`, '').replaceAll(`${root}/`, '');
    }
  }
  const structured = readJsonFindings(clean.trim());
  if (structured) return structured.map((finding) => ({ ...finding, text: describe(finding) }));
  const listed = readListedFindings(clean);
  // Free text stays whole. The judge splits it or marks it as "none".
  return listed.length ? listed : [{ text: clean.trim() }];
}
