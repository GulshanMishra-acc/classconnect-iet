/* ClassConnect shared renderer: one script builds the subjects page, the
   subject dashboard and every category page (notes, assignments, ...). */

const CATEGORIES = [
  { key: 'syllabus',    label: 'Syllabus',           icon: 'fa-clipboard-list', desc: 'Official course syllabus' },
  { key: 'notes',       label: 'Notes',              icon: 'fa-book-open',      desc: 'Chapter-wise study notes' },
  { key: 'assignments', label: 'Assignments',        icon: 'fa-file-lines',     desc: 'Subject-wise assignment PDFs' },
  { key: 'practicals',  label: 'Practicals',         icon: 'fa-flask',          desc: 'Experiments and lab questions' },
  { key: 'books',       label: 'Books & References', icon: 'fa-book-bookmark',  desc: 'Recommended books and study materials' },
  { key: 'tests',       label: 'Test Papers',        icon: 'fa-file-pdf',       desc: 'Internal and external test papers' },
  { key: 'pyqs',        label: 'PYQs',               icon: 'fa-file-circle-question', desc: 'Previous year question papers', soon: true }
];

const params = new URLSearchParams(location.search);
const root = document.getElementById('app');

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
const url = f => encodeURI(f);

function findSemester(n) { return CLASSCONNECT_DATA.semesters.find(s => s.number === n); }

function pdfList(items, cls = 'chapter-list', itemCls = 'chapter-item') {
  if (!items.length) return comingSoon('Resources will be added here soon.');
  return `<div class="${cls}">` + items.map(i => `
    <a href="${url(i.file)}" target="_blank" rel="noopener" class="${itemCls}">
      <i class="fa-solid fa-file-pdf pdf-icon"></i>
      <span>${esc(i.title)}</span>
      <i class="fa-solid fa-download download-icon"></i>
    </a>`).join('') + '</div>';
}

function comingSoon(msg) {
  return `<div class="coming-soon-message">
    <i class="fa-solid fa-file-circle-question"></i>
    <h3>Coming Soon</h3><p>${esc(msg)}</p></div>`;
}

/* ---------- resources.html (no params): semester list ---------- */
function renderSemesters() {
  const cat = CATEGORIES.find(c => c.key === params.get('cat'));
  const catQ = cat ? `&cat=${cat.key}` : '';
  document.title = 'Select Semester | ClassConnect';
  root.innerHTML = `
  <main class="semester-page">
    <div class="semester-heading">
      <a href="index.html" class="back-home"><i class="fa-solid fa-arrow-left"></i> Back to Home</a>
      <h1>Select Your Semester</h1>
      <p>Choose a semester to explore ${cat ? esc(cat.label) : 'academic resources'}.</p>
    </div>
    <div class="semester-page-container">
      ${CLASSCONNECT_DATA.semesters.map(s => s.subjects.length ? `
      <a href="resources.html?sem=${s.number}${catQ}" class="semester-card semester-available">
        <div class="semester-number">${s.number}</div>
        <h3>Semester ${s.number}</h3><p>Access all resources</p>
        <span class="semester-explore">Explore <i class="fa-solid fa-arrow-right"></i></span>
      </a>` : `
      <div class="semester-card semester-locked">
        <div class="semester-number">${s.number}</div>
        <h3>Semester ${s.number}</h3><p>Coming Soon</p>
        <i class="fa-solid fa-lock semester-lock"></i>
      </div>`).join('')}
    </div>
  </main>`;
}

/* ---------- resources.html?sem=1 : subject list ---------- */
function renderSubjects() {
  const semNo = parseInt(params.get('sem'), 10) || 1;
  const sem = findSemester(semNo);
  const cat = CATEGORIES.find(c => c.key === params.get('cat'));
  const catQ = cat ? `&cat=${cat.key}` : '';
  if (!sem || !sem.subjects.length) { root.innerHTML = notFound('This semester has no subjects yet.', 'resources.html', 'Back to Semesters'); return; }
  document.title = `Semester ${semNo} Subjects | ClassConnect`;
  root.innerHTML = `
  <main class="subjects-page">
    <div class="subjects-heading">
      <a href="resources.html${cat ? '?cat=' + cat.key : ''}" class="back-home"><i class="fa-solid fa-arrow-left"></i> Back to Semesters</a>
      <h1>Select Your Subject</h1>
      <p>${cat ? `Choose a subject to open its ${esc(cat.label)}.` : 'Choose a subject to explore notes, practicals, assignments and other academic resources.'}</p>
      <span class="semester-label"><i class="fa-solid fa-graduation-cap"></i> Semester ${semNo}${cat ? ' &middot; ' + esc(cat.label) : ''}</span>
    </div>
    <div class="subjects-container">
      ${sem.subjects.map(s => `
      <a href="${cat && cat.key === 'syllabus' ? url(s.syllabus) : `resources.html?sem=${semNo}&subject=${encodeURIComponent(s.id)}${catQ}`}"${cat && cat.key === 'syllabus' ? ' target="_blank" rel="noopener"' : ''} class="subject-card">
        <div class="subject-icon"><i class="fa-solid fa-${esc(s.icon)}"></i></div>
        <h3>${esc(s.name)}</h3><h3>(${esc(s.code)})</h3>
        <p>Explore subject resources</p>
        <span class="subject-explore">Explore <i class="fa-solid fa-arrow-right"></i></span>
      </a>`).join('')}
    </div>
  </main>`;
}

/* ---------- resources.html?sem=1&subject=bee[&cat=notes] ---------- */
function renderSubject() {
  const semNo = parseInt(params.get('sem'), 10) || 1;
  const sem = findSemester(semNo);
  const subject = sem && sem.subjects.find(s => s.id === params.get('subject'));
  if (!subject) { root.innerHTML = notFound('Subject not found.', 'resources.html', 'Back to Semesters'); return; }

  const cat = CATEGORIES.find(c => c.key === params.get('cat'));
  if (cat && cat.key === 'syllabus') { location.replace(url(subject.syllabus)); return; }
  const base = `resources.html?sem=${semNo}&subject=${encodeURIComponent(subject.id)}`;
  cat ? renderCategory(subject, cat, base, semNo) : renderDashboard(subject, base, semNo);
}

function renderDashboard(subject, base, semNo) {
  document.title = `${subject.name} | ClassConnect`;
  root.innerHTML = `
  <section class="academic-resources">
    <div class="semester-heading">
      <a href="resources.html?sem=${semNo}" class="back-home"><i class="fa-solid fa-arrow-left"></i> Back to Subjects</a>
      <h1>${esc(subject.name)}</h1>
      <p>Subject Resources Dashboard</p>
    </div>
    <div class="resources-container">
      ${CATEGORIES.map(c => {
        const card = `<div class="resources-card"><i class="fa-solid ${c.icon}"></i><h3>${c.label}</h3>
          <p>${c.desc}${c.soon ? ' (Coming Soon)' : ''}</p></div>`;
        if (c.soon) return `<a href="#" style="cursor:not-allowed" onclick="return false">${card}</a>`;
        if (c.key === 'syllabus') return `<a href="${url(subject.syllabus)}" target="_blank" rel="noopener">${card}</a>`;
        return `<a href="${base}&cat=${c.key}">${card}</a>`;
      }).join('')}
    </div>
  </section>`;
}

function renderCategory(subject, cat, base, semNo) {
  document.title = `${subject.name} - ${cat.label} | ClassConnect`;
  let body;
  if (cat.key === 'books') {
    body = subject.books.length
      ? `<div class="chapter-list">${subject.books.map(b => `<div class="chapter-item" style="pointer-events:none"><span>${esc(b)}</span></div>`).join('')}</div>`
      : comingSoon('Books will be added here soon.');
  } else if (cat.key === 'tests') {
    body = `
      <div class="test-paper-tabs">
        <button class="paper-tab active" type="button" data-tab="internal">Internal</button>
        <button class="paper-tab" type="button" data-tab="external">External <span>Coming Soon</span></button>
      </div>
      <div class="paper-content" id="internal-content">${pdfList(subject.tests.internal, 'internal-paper-list', 'paper-item')}</div>
      <div class="paper-content external-content" id="external-content" hidden>
        ${subject.tests.external.length ? pdfList(subject.tests.external, 'internal-paper-list', 'paper-item')
          : comingSoon('External examination papers will be available here soon. Stay tuned!')}
      </div>`;
  } else {
    body = pdfList(subject[cat.key] || []);
  }

  root.innerHTML = `
  <section class="academic-resources">
    <div class="semester-heading">
      <a href="${base}" class="back-home"><i class="fa-solid fa-arrow-left"></i> Back</a>
      <h1>${esc(subject.name)} - ${cat.label}</h1>
    </div>
    ${body}
  </section>`;

  const back = root.querySelector('.back-home');
  back.addEventListener('click', e => {
    if (document.referrer.startsWith(location.origin) && history.length > 1) { e.preventDefault(); history.back(); }
  });

  root.querySelectorAll('.paper-tab').forEach(tab => tab.addEventListener('click', () => {
    root.querySelectorAll('.paper-tab').forEach(t => t.classList.toggle('active', t === tab));
    document.getElementById('internal-content').hidden = tab.dataset.tab !== 'internal';
    document.getElementById('external-content').hidden = tab.dataset.tab !== 'external';
  }));
}

function notFound(msg, href, label) {
  return `<section class="academic-resources"><div class="semester-heading">
    <a href="${href}" class="back-home"><i class="fa-solid fa-arrow-left"></i> ${label}</a><h1>${esc(msg)}</h1></div></section>`;
}

/* ---------- router: one page, decided by the URL ---------- */
if (params.get('subject')) renderSubject();
else if (params.get('sem')) renderSubjects();
else renderSemesters();
