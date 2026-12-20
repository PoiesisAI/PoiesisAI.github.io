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
if (['home','inkpress','digest','github','huggingface','telegram','lab','rss','social','calendar','journal','telegraph','exuvia'].includes(source)) {
  for (const a of document.querySelectorAll('[data-sku]')) a.href += '%0A%0APoiesis%20%2F%20' + source;
  const a = document.querySelector('.lang');
  const campaign = new URLSearchParams(location.search).get('utm_campaign') === 'ai_for_everyone'
    ? '&utm_campaign=ai_for_everyone' : '';
  a.href += '?utm_source=' + source + campaign;
}

function syncLanguageLink() {
  document.querySelector('.lang').hash = location.hash;
}
syncLanguageLink();
window.addEventListener('hashchange', syncLanguageLink);

// Keep the original mailto links usable without JavaScript.
const draft = document.createElement('dialog');
draft.className = 'draft';
draft.setAttribute('aria-labelledby', 'draft-title');
draft.innerHTML = `
  <form method="dialog"><button aria-label="${ru ? 'Закрыть' : 'Close'}">×</button></form>
  <h2 id="draft-title"></h2>
  <p>${ru ? 'Откройте черновик в почте или скопируйте данные. Отправьте письмо из своего почтового ящика.' : 'Open the draft in your email app or copy the details below. Send the message from your own inbox.'}</p>
  <div class="actions">
    <a target="_blank" rel="noopener noreferrer">Gmail ↗</a>
    <a target="_blank" rel="noopener noreferrer">${ru ? 'Яндекс Почта' : 'Yandex Mail'} ↗</a>
    <a>${ru ? 'Почтовое приложение' : 'Email app'} ↗</a>
  </div>`;
document.body.append(draft);
const fields = (ru ? ['Кому', 'Тема', 'Текст письма'] : ['To', 'Subject', 'Message']).map((name, i) => {
  const row = document.createElement('div');
  row.innerHTML = `<label for="draft-${i}">${name}</label>
    <button type="button" aria-live="polite"></button>
    <textarea id="draft-${i}" readonly rows="${i === 2 ? 5 : 1}"></textarea>`;
  draft.append(row);
  const field = row.querySelector('textarea');
  const button = row.querySelector('button');
  const copy = ru ? 'Копировать' : 'Copy';
  let timer;
  button.textContent = copy;
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(field.value);
      button.textContent = ru ? 'Скопировано' : 'Copied';
    } catch {
      field.focus();
      field.select();
      button.textContent = ru ? 'Выделено' : 'Selected';
    }
    clearTimeout(timer);
    timer = setTimeout(() => { button.textContent = copy; }, 2000);
  };
  return field;
});
if (draft.showModal) for (const link of document.querySelectorAll('.purchase a[data-sku]')) {
  link.setAttribute('aria-haspopup', 'dialog');
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const url = new URL(link.href);
    const to = decodeURIComponent(url.pathname);
    const subject = url.searchParams.get('subject');
    const body = url.searchParams.get('body');
    draft.querySelector('h2').textContent = link.closest('.card').querySelector('h2').textContent;
    [fields[0].value, fields[1].value, fields[2].value] = [to, subject, body];
    const [gmail, yandex, app] = draft.querySelectorAll('a');
    gmail.href = 'https://mail.google.com/mail/?' + new URLSearchParams({view:'cm', fs:'1', to, su:subject, body});
    yandex.href = 'https://mail.yandex.ru/compose?' + new URLSearchParams({to, subject, body});
    app.href = link.href;
    draft.showModal();
    draft.scrollTop = 0;
    event.preventDefault();
  });
}
