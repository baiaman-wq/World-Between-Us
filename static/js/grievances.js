/* ==========================================================================
   FORM POPUPS (WIN98 WINDOWS) & GRIEVANCE STICKER WALL ENGINE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initWin98Modals();
  initGrievanceWall();
  initApplicationForm();
  initScrollAnimations();
});

function initWin98Modals() {
  const overlay = document.querySelector('.modal-overlay-blur');
  const closeButtons = document.querySelectorAll('.retro-window-close, .close-win-btn');

  function closeAllModals() {
    document.querySelectorAll('.retro-window-modal').forEach((modal) => {
      modal.classList.remove('active');
    });
    if (overlay) overlay.style.display = 'none';
  }

  closeButtons.forEach((btn) => {
    btn.addEventListener('click', closeAllModals);
  });

  if (overlay) overlay.addEventListener('click', closeAllModals);

  window.openWin98Modal = function (modalId) {
    closeAllModals();
    const targetModal = document.getElementById(modalId);
    if (targetModal) {
      if (overlay) overlay.style.display = 'block';
      targetModal.classList.add('active');
      targetModal.style.top = '50%';
      targetModal.style.left = '50%';
    }
  };
}

function initGrievanceWall() {
  const grievanceForm = document.getElementById('grievance-form');
  const wallBoard = document.getElementById('wall-board');
  if (!grievanceForm || !wallBoard) return;

  const stickers = wallBoard.querySelectorAll('.grievance-sticker');
  const totalStickers = stickers.length;
  stickers.forEach((sticker, index) => {
    scatterSticker(sticker, index, totalStickers);
  });

  grievanceForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const formData = new FormData(grievanceForm);
    const csrfToken = document.querySelector('[name=csrfmiddlewaretoken]')?.value;

    fetch('/api/grievances/', {
      method: 'POST',
      body: formData,
      headers: { 'X-CSRFToken': csrfToken },
    })
      .then((response) => response.json().then((data) => ({ ok: response.ok, data })))
      .then(({ ok, data }) => {
        if (!ok || !data.success) throw new Error(data.error || 'Не удалось отправить жалобу.');

        grievanceForm.reset();

        const successMessage = document.getElementById('success-message-text');
        if (successMessage) successMessage.innerText = data.message || 'Жалоба отправлена.';

        if (data.moderated && data.grievance) {
          const g = data.grievance;
          const sticker = document.createElement('div');
          sticker.className = 'grievance-sticker';
          sticker.style.backgroundColor = g.sticker_color;
          sticker.style.animation = 'stick-on 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards';
          sticker.innerHTML = `
            <div class="sticker-text">${escapeHtml(g.text)}</div>
            <div class="sticker-author">— ${escapeHtml(g.author)}</div>
          `;

          wallBoard.appendChild(sticker);
          scatterSticker(sticker, totalStickers + 1, totalStickers + 2);

          if (window.updateCursorListeners) window.updateCursorListeners();
        }

        if (window.openWin98Modal) window.openWin98Modal('success-modal');
      })
      .catch((error) => {
        alert(error.message);
      });
  });

  function scatterSticker(sticker, index, total) {
    const columns = Math.ceil(Math.sqrt(total || 10));
    const row = Math.floor(index / columns);
    const col = index % columns;
    const stepX = 90 / columns;
    const stepY = 80 / columns;
    const posX = Math.max(5, Math.min(85, col * stepX + Math.random() * (stepX * 0.4)));
    const posY = Math.max(10, Math.min(75, row * stepY + Math.random() * (stepY * 0.4)));
    const rotation = -8 + Math.random() * 16;

    sticker.style.left = `${posX}%`;
    sticker.style.top = `${posY}%`;
    sticker.style.transform = `rotate(${rotation}deg)`;
  }
}

function initApplicationForm() {
  const appForm = document.getElementById('application-form');
  if (!appForm) return;

  appForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const formData = new FormData(appForm);
    const csrfToken = document.querySelector('[name=csrfmiddlewaretoken]')?.value;

    fetch('/api/applications/', {
      method: 'POST',
      body: formData,
      headers: { 'X-CSRFToken': csrfToken },
    })
      .then((response) => response.json().then((data) => ({ ok: response.ok, data })))
      .then(({ ok, data }) => {
        if (!ok || !data.success) throw new Error(data.error || 'Не удалось отправить заявку.');

        appForm.reset();
        const successMessage = document.getElementById('success-message-text');
        if (successMessage) successMessage.innerText = data.message;
        if (window.openWin98Modal) window.openWin98Modal('success-modal');
      })
      .catch((error) => {
        alert(error.message);
      });
  });
}

function initScrollAnimations() {
  const highlights = document.querySelectorAll('.marker-highlight');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('highlight-active');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.8, rootMargin: '0px 0px -50px 0px' }
  );

  highlights.forEach((h) => observer.observe(h));
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
