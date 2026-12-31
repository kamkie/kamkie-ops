// Render one self-contained page. It works from disk and makes no network requests.
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function inline(text, base) {
  // Split on code spans first so nothing inside them is treated as markup.
  return text.split(/(`[^`]+`)/).map((part) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 1) return `<code>${escape(part.slice(1, -1))}</code>`;
    return escape(part)
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, target) => {
        const web = target.startsWith('https://');
        const href = web ? target : new URL(target, `file:///practices/${base}`).pathname.replace(/^\/practices\//, '').replace(/^\//, '../');
        return `<a href="${href}"${web ? ' target="_blank" rel="noreferrer noopener"' : ''}>${label}</a>`;
      });
  }).join('');
}

// Cards use paragraphs, lists and fenced code. That is all this needs to support.
export function renderMarkdown(text, base = 'cards/area/card.md') {
  const html = [];
  const blocks = text.replace(/ ?<!--[\s\S]*?-->/g, '').split(/(^```[^\n]*\n[\s\S]*?\n```$)/m);
  for (const block of blocks) {
    const code = /^```[^\n]*\n([\s\S]*?)\n```$/.exec(block);
    if (code) { html.push(`<pre tabindex="0"><code>${escape(code[1])}</code></pre>`); continue; }
    for (const part of block.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)) {
      const lines = part.split('\n');
      const list = lines.every((line) => line.startsWith('- ')) ? 'ul' : lines.every((line) => /^\d+\. /.test(line)) ? 'ol' : null;
      if (list) html.push(`<${list}>${lines.map((line) => `<li>${inline(line.replace(/^(- |\d+\. )/, ''), base)}</li>`).join('')}</${list}>`);
      else html.push(`<p>${inline(part.replace(/\n/g, ' '), base)}</p>`);
    }
  }
  return html.join('');
}

const STYLE = `
:root{color-scheme:dark;--bg:#14171c;--panel:#1d2128;--line:#39404b;--text:#e7eaef;--soft:#a9b2bf;--link:#8ab8ff;--keep:#7bd6a0;--adapt:#f0c674;--reject:#ff9d94;--defer:#b9b3ff}
@media (prefers-color-scheme:light){:root{color-scheme:light;--bg:#f6f7f9;--panel:#fff;--line:#cdd3dc;--text:#1b1f26;--soft:#545d6a;--link:#0b57c4;--keep:#12693a;--adapt:#7a5200;--reject:#a82318;--defer:#4d42b3}}
*{box-sizing:border-box}[hidden]{display:none!important}
body{margin:0;background:var(--bg);color:var(--text);font:16px/1.55 system-ui,sans-serif}
main,header{max-width:60rem;margin:auto;padding:1rem}
h1{margin:.5rem 0;font-size:1.6rem}h2{margin:0;font-size:1.05rem}h3{margin:1rem 0 .25rem;font-size:.95rem}
a{color:var(--link)}p{margin:.4rem 0}
form{display:flex;flex-wrap:wrap;gap:.75rem;align-items:end}
label{display:grid;gap:.2rem;font-size:.85rem;color:var(--soft)}label.grow{flex:1 1 16rem}
input,select,button,textarea{font:inherit;color:var(--text);background:var(--panel);border:1px solid var(--line);border-radius:.4rem;padding:.45rem .6rem}
button{cursor:pointer}:focus-visible{outline:3px solid var(--link);outline-offset:2px}
textarea{width:100%;font-family:ui-monospace,monospace;font-size:.85rem}
article{background:var(--panel);border:1px solid var(--line);border-radius:.6rem;margin:.75rem 0;padding:.9rem 1rem}
.top{display:flex;gap:.75rem;justify-content:space-between;align-items:start}
.meta{color:var(--soft);font-size:.85rem}.verdict{font-weight:700}
.keep{color:var(--keep)}.adapt{color:var(--adapt)}.reject{color:var(--reject)}.defer{color:var(--defer)}
summary{cursor:pointer;color:var(--link)}
pre{overflow:auto;background:var(--bg);border:1px solid var(--line);border-radius:.4rem;padding:.7rem}
code{font-family:ui-monospace,monospace;font-size:.88em;overflow-wrap:anywhere}pre code{overflow-wrap:normal}
.drop{flex:none;display:flex;gap:.4rem;align-items:center}.drop input{width:1.1rem;height:1.1rem}
article.marked{opacity:.75;border-style:dashed}
`;

// Runs in the page. `matchesFilter` is injected from lib.mjs.
function client(data, matchesFilter) {
  const $ = (id) => document.getElementById(id);
  const keys = ['verdict', 'area', 'authority', 'search'];
  const storeKey = 'practice-cards-to-remove';
  const known = new Set(data.map((card) => card.slug));
  const store = { read() { try { return JSON.parse(localStorage.getItem(storeKey)) ?? []; } catch { return []; } }, write(list) { try { localStorage.setItem(storeKey, JSON.stringify(list)); } catch { /* Marks last until the page closes. */ } } };
  const saved = store.read();
  const marked = new Set((Array.isArray(saved) ? saved : []).filter((slug) => known.has(slug)));
  const articles = new Map(data.map((card) => [card.slug, $('card-' + card.slug)]));

  function showMarks() {
    const list = data.map((card) => card.slug).filter((slug) => marked.has(slug));
    for (const [slug, article] of articles) { article.classList.toggle('marked', marked.has(slug)); article.querySelector('.drop input').checked = marked.has(slug); }
    $('removal').hidden = !list.length;
    $('command').value = list.length ? 'node tools/practices/practices.mjs remove ' + list.join(' ') : '';
    $('marked').textContent = list.length + (list.length === 1 ? ' card' : ' cards') + ' marked for removal';
  }
  function apply(updateHash) {
    const filter = Object.fromEntries(keys.map((key) => [key, $(key).value.trim()]));
    let shown = 0;
    for (const card of data) { const ok = matchesFilter(card, filter); articles.get(card.slug).hidden = !ok; if (ok) shown += 1; }
    $('count').textContent = shown + ' of ' + data.length + ' cards';
    $('none').hidden = shown > 0;
    if (updateHash) history.replaceState(null, '', '#' + new URLSearchParams(Object.entries(filter).filter(([, value]) => value)));
  }
  function fromHash() {
    const hash = location.hash.slice(1);
    const one = hash.startsWith('card-') && articles.get(hash.slice(5));
    const params = new URLSearchParams(one ? '' : hash);
    for (const key of keys) { $(key).value = params.get(key) ?? ''; if ($(key).selectedIndex === -1) $(key).value = ''; }
    apply(false);
    if (one) { one.querySelector('details').open = true; one.scrollIntoView(); }
  }
  for (const key of keys) $(key).addEventListener('input', () => apply(true));
  $('filters').addEventListener('submit', (event) => event.preventDefault());
  $('clear').addEventListener('click', () => { for (const key of keys) $(key).value = ''; apply(true); });
  $('unmark').addEventListener('click', () => { marked.clear(); store.write([]); showMarks(); });
  for (const [slug, article] of articles) article.querySelector('.drop input').addEventListener('change', (event) => { if (event.target.checked) marked.add(slug); else marked.delete(slug); store.write([...marked]); showMarks(); });
  addEventListener('hashchange', fromHash);
  showMarks();
  fromHash();
}

export function renderBrowser(cards, { areas, verdicts, authorities, sections, matchesFilter }) {
  const bySlug = new Map(cards.map((card) => [card.slug, card]));
  const options = (values) => `<option value="">All</option>${values.map((value) => `<option value="${value}">${value[0].toUpperCase()}${value.slice(1)}</option>`).join('')}`;
  const article = (card) => `<article id="card-${card.slug}"><div class="top"><div><h2>${inline(card.title)}</h2><div class="meta"><span class="verdict ${card.verdict}">${card.verdict[0].toUpperCase()}${card.verdict.slice(1)}</span> · ${card.area} · ${card.authority === 'owner' ? 'owner decision' : 'recommendation'}</div></div><label class="drop"><input type="checkbox"> Remove</label></div>
<p>${inline(card.why)}</p><p><strong>Do:</strong> ${inline(card.do)}</p>
<details><summary>Examples and sources</summary>${sections.map((name) => `<h3>${name}</h3>${renderMarkdown(card.sections[name], card.file)}`).join('')}${card.basis ? `<h3>Where the owner decided</h3><p>${inline(card.basis, 'README.md')}</p>` : ''}${card.history ? `<h3>Earlier verdicts</h3><p>${inline(card.history, 'README.md')}</p>` : ''}${card.related.length ? `<h3>Related</h3><p>${card.related.map((slug) => `<a href="#card-${slug}">${inline(bySlug.get(slug).title)}</a>`).join(' · ')}</p>` : ''}<p class="meta">Sources checked ${card.checked} · <a href="${card.file}">card file</a></p></details></article>`;
  const data = JSON.stringify(cards.map(({ slug, title, area, verdict, authority, why, do: action, basis, sections: body }) => ({ slug, title, area, verdict, authority, why, do: action, basis, sections: body }))).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, ' ');
  return `<!doctype html>
<!-- Generated from cards/ by tools/practices/practices.mjs build. Edit a card, then rebuild. -->
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<title>Practice cards</title><style>${STYLE}</style></head><body>
<header><h1>Practice cards</h1>
<form id="filters"><label class="grow">Search<input id="search" type="search" autocomplete="off"></label><label>Verdict<select id="verdict">${options(verdicts)}</select></label><label>Area<select id="area">${options(areas)}</select></label><label>Decided by<select id="authority">${options(authorities)}</select></label><button type="button" id="clear">Clear filters</button></form>
<p class="meta" id="count" role="status"></p>
<section id="removal" hidden><p id="marked"></p><label>Run in the repository to preview the removal. Add --yes to apply it.<textarea id="command" rows="3" readonly></textarea></label><button type="button" id="unmark">Clear marks</button></section></header>
<main><p id="none" hidden>No cards match these filters.</p>
${cards.map(article).join('\n')}
</main>
<script>
(${client})(${data}, ${matchesFilter});
</script></body></html>
`;
}
