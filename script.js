const CATS = { qa: 'QA Projects', academic: 'Academic Projects', personal: 'Personal Projects' };
const SEED = [
  { id: 'qa1', category: 'qa', title: 'Live Action Role Play Game', summary: 'Functional QA on a live LARP game, covering UI, controls, animations, audio, gameplay systems and server persistence.', tags: ['Functional', 'Regression', 'Persistence', 'Economy', 'Jira'], images: [],
    notes: '<h3>Overview</h3><p>Tested a live action role play game at Universally Speaking.</p><h3>Approach</h3><ul><li>Functional, regression, smoke, sanity, soak and performance testing</li><li>Persistence testing of progression, inventory and stats between sessions</li><li>Economy testing of currencies, rewards, transactions and item values</li></ul><h3>Results</h3><ul><li>Logged 25 bugs, including crashes, blockers and server persistence issues</li></ul>' },
  { id: 'qa2', category: 'qa', title: 'Gaming Keyboard Firmware Testing', summary: 'Pre-launch firmware testing across multiple gaming keyboard models against firmware specifications.', tags: ['Firmware', 'Smoke', 'Sanity', 'Functional'], images: [],
    notes: '<h3>Overview</h3><p>Tested keyboard firmware at DrunkDeer before product launches.</p><h3>Approach</h3><ul><li>Smoke, sanity and functional testing against specifications</li><li>Clear, actionable reports on firmware and hardware issues</li></ul>' },
  { id: 'ac1', category: 'academic', title: 'Virtual Reality Experience', summary: 'An immersive VR application: player interaction, physics, spatial audio and performance optimisation.', tags: ['C#', 'VR', 'Unity'], images: [], notes: '<h3>Overview</h3><p>Write your dev notes here.</p>' },
  { id: 'ac2', category: 'academic', title: 'Formula 1 Car: 3D Model', summary: 'A detailed 3D model of a Formula 1 car focused on accurate proportions, surface topology and NURBS geometry.', tags: ['3D Modelling', 'NURBS'], images: [], notes: '<h3>Overview</h3><p>Write your notes here.</p>' },
  { id: 'ac3', category: 'academic', title: 'Unreal Engine AI Demo', summary: "A technical demo using Unreal Engine's Graphics API to showcase AI: behaviour trees, navigation meshes and perception.", tags: ['C++', 'Unreal Engine', 'AI'], images: [], notes: '<h3>Overview</h3><p>Write your notes here.</p>' },
  { id: 'pe1', category: 'personal', title: 'This Portfolio Website', summary: 'Hand-coded HTML, CSS and JavaScript portfolio.', tags: ['HTML', 'CSS', 'JavaScript'], images: [], notes: '<h3>Overview</h3><p>Write your notes here.</p>' }
];

let state = { projects: [] }, cat = 'qa', edit = false, openId = null, saveTimer;
const $ = id => document.getElementById(id);
const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const getP = id => state.projects.find(p => p.id === id);

/* ---------- storage (IndexedDB, so images fit) ---------- */
const idb = () => new Promise((res, rej) => {
  const r = indexedDB.open('portfolio', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('kv');
  r.onsuccess = () => res(r.result);
  r.onerror = () => rej(r.error);
});
async function dbGet() {
  try { const d = await idb(); return await new Promise(res => { const q = d.transaction('kv').objectStore('kv').get('state'); q.onsuccess = () => res(q.result); q.onerror = () => res(); }); } catch (e) {}
}
async function dbSet(v) { try { const d = await idb(); d.transaction('kv', 'readwrite').objectStore('kv').put(v, 'state'); } catch (e) {} }
function save() { clearTimeout(saveTimer); saveTimer = setTimeout(() => dbSet(state), 300); }
async function load() {
  let s = await dbGet();
  if (!s) { try { const r = await fetch('projects-data.json', { cache: 'no-store' }); if (r.ok) s = await r.json(); } catch (e) {} }
  state = s && s.projects ? s : { projects: SEED };
  renderMenu(); renderGrid();
}

/* ---------- dropdown + grid ---------- */
function renderMenu() {
  $('catMenu').innerHTML = Object.entries(CATS).map(([k, v]) =>
    `<li role="option" class="${k === cat ? 'sel' : ''}" onclick="setCat('${k}')">${v}<span>${state.projects.filter(p => p.category === k).length}</span></li>`).join('');
  $('catLabel').textContent = CATS[cat];
}
function toggleCat(e) { e.stopPropagation(); const s = $('catSelect'); s.classList.toggle('open'); $('catBtn').setAttribute('aria-expanded', s.classList.contains('open')); }
function closeCat() { $('catSelect').classList.remove('open'); $('catBtn').setAttribute('aria-expanded', 'false'); }
function setCat(k) { cat = k; closeCat(); renderMenu(); renderGrid(); }
document.addEventListener('click', closeCat);

function renderGrid() {
  const list = state.projects.filter(p => p.category === cat);
  $('projectGrid').innerHTML = list.map((p, i) => `
    <article class="project-card pop" style="--i:${i}" onclick="openProject('${p.id}')">
      <div class="project-media">${p.images[0] ? `<img src="${p.images[0].src}" alt="">` : `<div class="media-placeholder"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg><span>No image yet</span></div>`}</div>
      <div class="project-info">
        <div class="project-meta"><span class="project-number">${String(i + 1).padStart(2, '0')}</span><span class="open-hint">Open →</span></div>
        <div class="project-content"><h3>${esc(p.title) || 'Untitled project'}</h3><p>${esc(p.summary)}</p></div>
        <div class="project-tags">${p.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
      </div>
    </article>`).join('') || '<p class="empty">No projects in this category yet.</p>';
}

/* ---------- project modal ---------- */
function openProject(id) { openId = id; renderProject(); openOverlay('projOverlay'); }
function renderProject() {
  const p = getP(openId); if (!p) return;
  const ce = (f, ph, cls, tag = 'div') => `<${tag} class="${cls}" data-f="${f}" data-ph="${ph}" contenteditable="${edit}">`;
  $('projModalTitle').textContent = CATS[p.category];
  $('projBody').innerHTML = `
    ${edit ? `<select class="doc-select" onchange="setProjCat(this.value)">${Object.entries(CATS).map(([k, v]) => `<option value="${k}" ${k === p.category ? 'selected' : ''}>${v}</option>`).join('')}</select>` : ''}
    ${ce('title', 'Project title', 'doc-title', 'h2')}${esc(p.title)}</h2>
    ${ce('summary', 'One-line summary shown on the card', 'doc-summary', 'p')}${esc(p.summary)}</p>
    ${edit ? `<div class="doc-tags-edit" data-f="tags" data-ph="Tags, comma separated" contenteditable="true">${esc(p.tags.join(', '))}</div>` : `<div class="project-tags">${p.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>`}
    <div class="doc-gallery">
      ${p.images.map(im => `<figure onclick="zoom('${im.id}')"><img src="${im.src}" alt="">${edit ? `<button class="img-x" onclick="event.stopPropagation();delImg('${im.id}')" aria-label="Remove image">×</button>` : ''}</figure>`).join('')}
      ${edit ? `<label class="img-add">+ Add images<input type="file" accept="image/*" multiple style="display:none" onchange="addImages(event)"></label>` : ''}
    </div>
    ${edit ? `<div class="doc-toolbar">
      <button onmousedown="event.preventDefault()" onclick="fmt('bold')"><b>B</b></button>
      <button onmousedown="event.preventDefault()" onclick="fmt('italic')"><i>I</i></button>
      <button onmousedown="event.preventDefault()" onclick="fmt('formatBlock','h3')">Heading</button>
      <button onmousedown="event.preventDefault()" onclick="fmt('formatBlock','p')">Text</button>
      <button onmousedown="event.preventDefault()" onclick="fmt('insertUnorderedList')">• List</button>
      <span>Saved automatically</span></div>` : ''}
    <div class="doc-notes" data-f="notes" data-ph="Write dev documents, test plans, notes…" contenteditable="${edit}">${p.notes}</div>
    ${edit ? `<button class="ghost-btn danger" onclick="delProject()">Delete project</button>` : ''}`;
}
$('projBody').addEventListener('input', e => {
  const el = e.target.closest('[data-f]'), p = getP(openId); if (!el || !p) return;
  const f = el.dataset.f;
  p[f] = f === 'notes' ? el.innerHTML : f === 'tags' ? el.innerText.split(',').map(t => t.trim()).filter(Boolean) : el.innerText.replace(/\n/g, ' ');
  save();
});
$('projBody').addEventListener('paste', e => {
  if (!edit) return; e.preventDefault();
  document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain'));
});
function fmt(cmd, val) {
  document.execCommand(cmd, false, val);
  const n = document.querySelector('.doc-notes'); if (n && getP(openId)) { getP(openId).notes = n.innerHTML; save(); }
}
function setProjCat(v) { getP(openId).category = v; $('projModalTitle').textContent = CATS[v]; save(); renderMenu(); }

/* ---------- images ---------- */
function shrink(file) {
  return createImageBitmap(file).then(b => {
    const s = Math.min(1, 1600 / Math.max(b.width, b.height)), c = document.createElement('canvas');
    c.width = b.width * s; c.height = b.height * s;
    c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.82);
  });
}
async function addImages(e) {
  const p = getP(openId);
  for (const f of e.target.files) { try { p.images.push({ id: 'i' + Date.now() + Math.random().toString(36).slice(2, 6), src: await shrink(f) }); } catch (err) {} }
  save(); renderProject();
}
function delImg(id) { const p = getP(openId); p.images = p.images.filter(i => i.id !== id); save(); renderProject(); }
function zoom(id) { const im = getP(openId).images.find(i => i.id === id); $('lightbox').querySelector('img').src = im.src; $('lightbox').classList.add('open'); }

/* ---------- edit mode, new / delete, export / import ---------- */
function toggleEdit() {
  edit = !edit; document.body.classList.toggle('editing', edit);
  $('editToggle').textContent = edit ? 'Exit edit mode' : 'Edit mode';
  if ($('projOverlay').classList.contains('open')) renderProject();
}
function newProject() {
  const p = { id: 'p' + Date.now(), category: cat, title: '', summary: '', tags: [], notes: '', images: [] };
  state.projects.push(p); save(); renderMenu(); renderGrid(); openProject(p.id);
}
function delProject() {
  if (!confirm('Delete this project and its notes and images?')) return;
  state.projects = state.projects.filter(p => p.id !== openId); save();
  closeOverlay(null, 'projOverlay'); renderMenu(); renderGrid();
}
function exportData() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(state)], { type: 'application/json' }));
  a.download = 'projects-data.json'; a.click();
}
function importData(e) {
  const f = e.target.files[0]; if (!f) return;
  f.text().then(t => { const s = JSON.parse(t); if (s.projects) { state = s; save(); renderMenu(); renderGrid(); } }).catch(() => alert('That file could not be read.'));
  e.target.value = '';
}

/* ---------- overlays ---------- */
function openOverlay(id) { $(id).classList.add('open'); document.body.style.overflow = 'hidden'; }
function closeOverlay(e, id) {
  if (e && e.target !== $(id)) return;
  $(id).classList.remove('open');
  if (id === 'projOverlay') { renderMenu(); renderGrid(); }
  if (!document.querySelector('.cv-overlay.open')) document.body.style.overflow = '';
}
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if ($('lightbox').classList.contains('open')) $('lightbox').classList.remove('open');
  else if ($('projOverlay').classList.contains('open')) closeOverlay(null, 'projOverlay');
  else if ($('cvOverlay').classList.contains('open')) closeOverlay(null, 'cvOverlay');
  closeCat();
});

load();
