'use strict';
const list = document.querySelector('#posts');
const statusLine = document.querySelector('#status');
const filters = document.querySelectorAll('[data-filter]');
let posts = [];
let loaded = false;
function render(filter) {
  const chosen = posts.filter(p => filter === 'All' || (filter === 'Completed' ? p.type === 'Project' && p.status === 'Completed' : p.type === filter)).sort((a,b)=>b.date.localeCompare(a.date));
  list.replaceChildren();
  for (const p of chosen) {
    const article = element('article','','card');
    const meta = element('div','','post-meta');
    meta.append(element('span',p.type,'badge'),element('span',p.status),element('time',p.date));
    article.append(meta,element('h3',p.title),element('p',p.body,'post-body'));
    list.append(article);
  }
  statusLine.textContent = chosen.length ? `${chosen.length} post(s)` : 'No posts in this category yet.';
}
for(const button of filters) button.addEventListener('click',()=>{
  if (!loaded) return;
  for(const b of filters) b.setAttribute('aria-pressed',String(b===button));
  render(button.dataset.filter);
});
(async()=>{
  try {
    const response = await fetch('./data.json',{credentials:'omit',redirect:'error',cache:'no-cache'});
    if (!response.ok) throw new Error('Fetch failed');
    const raw = await response.text();
    if(raw.length > 700000) throw new Error('Data too large');
    const data = validateData(JSON.parse(raw));
    document.querySelector('#skills-list').replaceChildren(...data.skills.map(s=>element('span',s,'tag')));
    const docs = document.querySelector('#document-list');
    for (const d of data.documents) {
      const row = element('div','','document-row');
      const details = element('div','');
      details.append(element('strong',d.title),element('p',d.type,'document-kind'));
      const view = element('a','Open PDF','doc-action');
      view.href = './documents/' + d.file; view.target = '_blank'; view.rel = 'noopener noreferrer';
      const download = element('a','Download','doc-action');
      download.href = './documents/' + d.file; download.download = d.file;
      const actions = element('div','','actions'); actions.append(view,download);
      row.append(details,actions); docs.append(row);
    }
    if (!data.documents.length) docs.append(element('p','Public documents will appear here when added.'));
    if (data.linkedin) {
      const link = element('a','LinkedIn profile'); link.href=data.linkedin; link.target='_blank'; link.rel='noopener noreferrer';
      document.querySelector('#linkedin-link').append(link);
    }
    posts = data.posts; loaded=true; render('All');
  } catch { statusLine.textContent = 'Could not load portfolio. Start a local web server or check data.json.'; }
})();
