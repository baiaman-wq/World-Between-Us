/* GitHub Pages: local demo forms when the Django API is unavailable. */
(function () {
  if (document.documentElement.dataset.staticSite !== 'true') return;

  const COLORS = ['#FFF9C4', '#F8BBD0', '#C8E6C9', '#B3E5FC', '#D1C4E9', '#FFE0B2', '#E1BEE7'];
  const FACULTY_LABELS = {
    writing: 'креативное письмо',
    rap: 'rap studies',
    design: 'школа дизайна',
  };

  document.addEventListener('DOMContentLoaded', () => {
    patchGrievanceForm();
    patchApplicationForm();
  });

  function patchGrievanceForm() {
    const form = document.getElementById('grievance-form');
    const wallBoard = document.getElementById('wall-board');
    if (!form || !wallBoard) return;

    const clone = form.cloneNode(true);
    form.replaceWith(clone);

    clone.addEventListener(
      'submit',
      (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();

        const text = (clone.querySelector('[name="text"]')?.value || '').trim();
        let author = (clone.querySelector('[name="author"]')?.value || '').trim();
        if (!text) {
          alert('Текст жалобы не может быть пустым.');
          return;
        }
        if (!author) author = 'анонимно';

        const sticker = document.createElement('div');
        sticker.className = 'grievance-sticker';
        sticker.style.backgroundColor = COLORS[Math.floor(Math.random() * COLORS.length)];
        sticker.style.animation = 'stick-on 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards';
        sticker.innerHTML =
          '<div class="sticker-text">' +
          escapeHtml(text) +
          '</div><div class="sticker-author">— ' +
          escapeHtml(author) +
          '</div>';

        wallBoard.appendChild(sticker);
        clone.reset();
        const msg = document.getElementById('success-message-text');
        if (msg) msg.innerText = 'Жалоба добавлена локально. На настоящем хостинге ее сохранит Django.';
        if (window.openWin98Modal) window.openWin98Modal('success-modal');
      },
      true
    );
  }

  function patchApplicationForm() {
    const form = document.getElementById('application-form');
    if (!form) return;

    const clone = form.cloneNode(true);
    form.replaceWith(clone);

    clone.addEventListener(
      'submit',
      (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();

        const faculty = clone.querySelector('[name="faculty"]')?.value || '';
        const label = FACULTY_LABELS[faculty] || faculty;
        clone.reset();

        const msg = document.getElementById('success-message-text');
        if (msg) {
          msg.innerText = `Демо-заявка обработана локально. Направление: ${label}. На настоящем хостинге ее сохранит Django.`;
        }
        if (window.openWin98Modal) window.openWin98Modal('success-modal');
      },
      true
    );
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
})();
