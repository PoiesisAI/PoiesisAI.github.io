const ru = document.documentElement.lang === 'ru';
const filters = document.querySelector('.filters');
const cards = [...document.querySelectorAll('.card')];
function show(group) {
  for (const b of filters.children) b.setAttribute('aria-pressed', String(b.dataset.group === group));
  for (const card of cards) card.hidden = group !== 'all' && card.dataset.category !== group;
}
filters.hidden = false;
filters.addEventListener('click', e => { if (e.target.dataset.group) show(e.target.dataset.group); });
function reveal() {
  const card = document.getElementById(location.hash.slice(1));
  if (cards.includes(card) && card.hidden) {
    show('all');
    card.scrollIntoView();
  }
}
window.addEventListener('hashchange', reveal);
for (const b of document.querySelectorAll('.copy')) {
  b.hidden = false;
  const label = b.textContent;
  b.onclick = async () => {
    const p = b.previousElementSibling;
    try {
      await navigator.clipboard.writeText(p.textContent);
      b.textContent = ru ? 'Скопировано' : 'Copied';
    } catch {
      const r = document.createRange();
      r.selectNodeContents(p);
      const s = getSelection();
      s.removeAllRanges();
      s.addRange(r);
      b.textContent = ru ? 'Выделено — скопируйте текст' : 'Selected — copy the text';
    }
    setTimeout(() => { b.textContent = label; }, 2500);
  };
}
const source = new URLSearchParams(location.search).get('utm_source');
if (['home','inkpress','digest','github','huggingface','telegram','lab','rss','social','calendar'].includes(source)) {
  for (const a of document.querySelectorAll('[data-sku]')) a.href += '%0A%0APoiesis%20%2F%20' + source;
  const a = document.querySelector('.lang');
  a.href += '?utm_source=' + source + location.hash;
}
