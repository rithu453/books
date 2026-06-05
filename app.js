/* ================================================================
   BOOKSPACE — HOMEPAGE JAVASCRIPT
   ================================================================ */

(function () {
  'use strict';

  // ── Dust particles ──────────────────────────────────────────────
  function spawnDust() {
    const container = document.getElementById('dustContainer');
    if (!container) return;
    const count = 18;
    for (let i = 0; i < count; i++) {
      const dot = document.createElement('div');
      dot.className = 'dust-particle';
      const size = Math.random() * 2.5 + 1;
      dot.style.cssText = `
        left: ${Math.random() * 100}%;
        width: ${size}px;
        height: ${size}px;
        animation-duration: ${Math.random() * 18 + 14}s;
        animation-delay: ${Math.random() * 12}s;
        opacity: ${Math.random() * 0.5 + 0.1};
      `;
      container.appendChild(dot);
    }
  }

  // ── Render bookshelf ────────────────────────────────────────────
  function renderBookshelf() {
    const shelf = document.getElementById('bookshelf');
    if (!shelf || !LIBRARY || !LIBRARY.books) return;

    // Fill in header info
    const el = (id) => document.getElementById(id);
    if (el('libraryName'))  el('libraryName').textContent  = LIBRARY.libraryName  || 'The Bookspace';
    if (el('libraryTagline')) el('libraryTagline').textContent = LIBRARY.libraryTagline || '';
    if (el('footerAuthor')) el('footerAuthor').textContent = `Written & Published by ${LIBRARY.authorName || 'the Author'}`;

    document.title = (LIBRARY.libraryName || 'The Bookspace') + ' — A Private Library';

    if (LIBRARY.books.length === 0) {
      shelf.innerHTML = `
        <div style="grid-column:1/-1; text-align:center; color:var(--parchment-aged); padding:4rem; font-style:italic;">
          The shelves are empty for now. Add your first book in books.js.
        </div>`;
      return;
    }

    shelf.innerHTML = LIBRARY.books.map((book, idx) => {
      const coverBg = book.coverColor || '#3d1a08';
      const accent  = book.accentColor || '#D4AF37';
      return `
        <article class="book-card" 
                 data-book-idx="${idx}"
                 id="book-card-${book.id || idx}"
                 role="button"
                 tabindex="0"
                 aria-label="Open ${book.title}">
          <div class="book-cover" style="background-color:${coverBg};">
            <div class="book-cover-border"></div>
            <div class="book-cover-inner">
              <div class="book-title-on-cover" style="color:${accent};">${escHtml(book.title)}</div>
              ${book.subtitle ? `<div class="book-subtitle-on-cover" style="color:${accent};">${escHtml(book.subtitle)}</div>` : ''}
              <div class="book-cover-ornament" style="color:${accent};">❧</div>
            </div>
          </div>
          <div class="book-info">
            <p class="book-info-title">${escHtml(book.title)}</p>
            <p class="book-info-meta">${escHtml(book.author || LIBRARY.authorName || '')}</p>
            ${book.genre ? `<span class="book-info-genre">${escHtml(book.genre)}</span>` : ''}
          </div>
        </article>`;
    }).join('');

    // Attach open listeners
    shelf.querySelectorAll('.book-card').forEach((card) => {
      card.addEventListener('click', () => openBookModal(parseInt(card.dataset.bookIdx)));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') openBookModal(parseInt(card.dataset.bookIdx));
      });
    });
  }

  // ── Modal ───────────────────────────────────────────────────────
  let modalEl = null;

  function createModal() {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'bookModal';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = `
      <div class="modal-card" id="modalCard">
        <button class="modal-close" id="modalClose" aria-label="Close">✕</button>
        <div class="modal-top">
          <div class="modal-cover" id="modalCover">
            <div class="modal-cover-title" id="modalCoverTitle"></div>
          </div>
          <div class="modal-meta">
            <h2 class="modal-title" id="modalTitle"></h2>
            <p class="modal-subtitle" id="modalSubtitle"></p>
            <p class="modal-author" id="modalAuthor"></p>
            <span class="modal-genre-badge" id="modalGenre"></span>
            <p class="modal-description" id="modalDescription"></p>
          </div>
        </div>
        <div class="modal-body">
          <p class="modal-toc-label">Chapters</p>
          <ul class="modal-toc" id="modalToc"></ul>
          <button class="modal-read-btn" id="modalReadBtn">Open Book — Begin Reading</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);

    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

    return overlay;
  }

  function openBookModal(idx) {
    const book = LIBRARY.books[idx];
    if (!book) return;

    if (!modalEl) modalEl = createModal();

    const $ = (id) => document.getElementById(id);

    // Cover
    const cover = $('modalCover');
    cover.style.backgroundColor = book.coverColor || '#3d1a08';
    $('modalCoverTitle').style.color = book.accentColor || '#D4AF37';
    $('modalCoverTitle').textContent = book.title;

    // Meta
    $('modalTitle').textContent = book.title;
    $('modalSubtitle').textContent = book.subtitle || '';
    $('modalSubtitle').style.display = book.subtitle ? '' : 'none';
    $('modalAuthor').textContent = `By ${book.author || LIBRARY.authorName || ''}`;
    $('modalGenre').textContent  = book.genre || '';
    $('modalGenre').style.display = book.genre ? '' : 'none';
    $('modalDescription').textContent = book.description || '';

    // TOC
    const toc = $('modalToc');
    toc.innerHTML = (book.chapters || []).map((ch, ci) => `
      <li>
        <a href="reader.html?book=${encodeURIComponent(book.id || idx)}&chapter=${ci}"
           id="toc-link-${idx}-${ci}">
          <span class="toc-num">${ci + 1}.</span>
          ${escHtml(ch.title)}
        </a>
      </li>`).join('');

    // Read button → first chapter
    const readBtn = $('modalReadBtn');
    readBtn.onclick = () => {
      window.location.href = `reader.html?book=${encodeURIComponent(book.id || idx)}&chapter=0`;
    };

    requestAnimationFrame(() => {
      modalEl.classList.add('open');
    });
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (modalEl) modalEl.classList.remove('open');
    document.body.style.overflow = '';
  }

  // ── Utility ─────────────────────────────────────────────────────
  function escHtml(str) {
    if (!str) return '';
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  // ── Boot ────────────────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', () => {
    spawnDust();
    renderBookshelf();
  });

})();
