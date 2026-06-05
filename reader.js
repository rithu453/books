/* ================================================================
   BOOKSPACE — READER PAGE JAVASCRIPT
   Displays chapters via embedded S3 URL (Google Docs Viewer iframe)
   ================================================================ */

(function () {
  'use strict';

  // ── State ───────────────────────────────────────────────────────
  let currentBook       = null;
  let currentChapterIdx = 0;
  let sidebarCollapsed  = false;

  // ── URL params ──────────────────────────────────────────────────
  function getParams() {
    const p = new URLSearchParams(window.location.search);
    return {
      bookId:     p.get('book'),
      chapterIdx: parseInt(p.get('chapter') || '0', 10),
    };
  }

  // ── Find book ───────────────────────────────────────────────────
  function findBook(bookId) {
    if (!LIBRARY || !LIBRARY.books) return null;
    let book = LIBRARY.books.find(b => b.id === bookId);
    if (!book) {
      const idx = parseInt(bookId, 10);
      if (!isNaN(idx)) book = LIBRARY.books[idx];
    }
    return book || null;
  }

  // ── Dust particles ──────────────────────────────────────────────
  function spawnDust() {
    const container = document.getElementById('dustContainer');
    if (!container) return;
    for (let i = 0; i < 10; i++) {
      const dot = document.createElement('div');
      dot.className = 'dust-particle';
      const size = Math.random() * 2 + 0.8;
      dot.style.cssText = `
        left: ${Math.random() * 100}%;
        width: ${size}px;
        height: ${size}px;
        animation-duration: ${Math.random() * 20 + 16}s;
        animation-delay: ${Math.random() * 15}s;
        opacity: ${Math.random() * 0.3 + 0.05};
      `;
      container.appendChild(dot);
    }
  }

  // ── Render sidebar TOC ──────────────────────────────────────────
  function renderSidebar(book, activeIdx) {
    const cover = document.getElementById('sidebarCover');
    if (cover) cover.style.backgroundColor = book.coverColor || '#3d1a08';

    const titleEl  = document.getElementById('sidebarBookTitle');
    const authorEl = document.getElementById('sidebarBookAuthor');
    if (titleEl)  titleEl.textContent  = book.title;
    if (authorEl) authorEl.textContent = book.author || LIBRARY.authorName || '';

    const tocList = document.getElementById('tocList');
    if (!tocList) return;

    tocList.innerHTML = (book.chapters || []).map((ch, idx) => `
      <li class="toc-item">
        <a class="toc-link ${idx === activeIdx ? 'active' : ''}"
           href="reader.html?book=${encodeURIComponent(book.id || '')}&chapter=${idx}"
           id="toc-entry-${idx}"
           data-chapter="${idx}">
          ${escHtml(ch.title)}
        </a>
      </li>`).join('');

    tocList.querySelectorAll('.toc-link').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const idx = parseInt(link.dataset.chapter, 10);
        loadChapter(idx);
        if (window.innerWidth <= 768) toggleSidebar(true);
      });
    });
  }

  // ── Update active TOC highlight ─────────────────────────────────
  function updateTocActive(idx) {
    document.querySelectorAll('.toc-link').forEach(l => l.classList.remove('active'));
    const active = document.getElementById(`toc-entry-${idx}`);
    if (active) active.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    if (active) active.classList.add('active');
  }

  // ── Load a chapter by index ──────────────────────────────────────
  function loadChapter(idx) {
    if (!currentBook) return;
    const chapters = currentBook.chapters || [];
    if (idx < 0 || idx >= chapters.length) return;

    currentChapterIdx = idx;
    const chapter = chapters[idx];

    // Update URL without reload
    history.replaceState(null, '',
      `reader.html?book=${encodeURIComponent(currentBook.id || '')}&chapter=${idx}`);

    // Nav + page title
    const navTitle = document.getElementById('navBookTitle');
    if (navTitle) navTitle.textContent = `${currentBook.title} · ${chapter.title}`;
    document.title = `${chapter.title} — ${currentBook.title} — ${LIBRARY.libraryName || 'The Bookspace'}`;

    updateTocActive(idx);

    // Prev / Next buttons
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    if (prevBtn) {
      prevBtn.disabled   = idx === 0;
      prevBtn.textContent = idx > 0
        ? `← ${chapters[idx - 1].title}` : '← Previous';
    }
    if (nextBtn) {
      nextBtn.disabled   = idx === chapters.length - 1;
      nextBtn.textContent = idx < chapters.length - 1
        ? `${chapters[idx + 1].title} →` : 'Next →';
    }

    // Render
    const viewer = document.getElementById('chapterViewer');
    if (!viewer) return;

    if (!chapter.url || chapter.url.includes('your-bucket')) {
      // Placeholder not yet filled
      viewer.innerHTML = `
        <div class="s3-placeholder">
          <div class="s3-placeholder-icon">☁️</div>
          <h3>No URL set for this chapter</h3>
          <p>Open <code>books.js</code> and replace the placeholder S3 URL
          for <strong>${escHtml(chapter.title)}</strong> with your real AWS link.</p>
        </div>`;
      return;
    }

    // Show loading state, then swap in the viewer iframe
    viewer.innerHTML = `
      <div class="s3-loading">
        <span class="loading-quill">🪶</span>
        <p>Opening document…</p>
      </div>`;

    // Detect if it's a PDF → embed directly; otherwise use Google Docs Viewer
    const url      = chapter.url;
    const isPdf    = url.toLowerCase().split('?')[0].endsWith('.pdf');
    const embedSrc = isPdf
      ? url
      : `https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`;

    // Small delay so the loading state renders before heavy iframe
    setTimeout(() => {
      viewer.innerHTML = `
        <iframe
          class="chapter-iframe"
          id="chapterFrame"
          src="${escHtml(embedSrc)}"
          title="${escHtml(chapter.title)}"
          allowfullscreen
          loading="lazy">
        </iframe>
        <div class="chapter-open-link">
          <a href="${escHtml(url)}" target="_blank" rel="noopener noreferrer">
            ↗ Open in new tab
          </a>
        </div>`;
    }, 120);
  }

  // ── Sidebar toggle ───────────────────────────────────────────────
  function toggleSidebar(forceClose) {
    const sidebar = document.getElementById('readerSidebar');
    const main    = document.getElementById('readerMain');
    if (forceClose !== undefined) sidebarCollapsed = forceClose;
    else sidebarCollapsed = !sidebarCollapsed;

    if (window.innerWidth <= 768) {
      sidebar.classList.toggle('mobile-open', !sidebarCollapsed);
    } else {
      sidebar.classList.toggle('collapsed', sidebarCollapsed);
      if (main) main.classList.toggle('sidebar-collapsed', sidebarCollapsed);
    }
  }

  // ── Utility ─────────────────────────────────────────────────────
  function escHtml(str) {
    if (!str) return '';
    return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  // ── Boot ────────────────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', () => {
    spawnDust();

    const { bookId, chapterIdx } = getParams();

    if (!bookId) {
      document.getElementById('chapterViewer').innerHTML =
        `<div class="s3-placeholder"><h3>No book selected.</h3>
         <p><a href="index.html">← Return to the library</a></p></div>`;
      return;
    }

    currentBook = findBook(bookId);

    if (!currentBook) {
      document.getElementById('chapterViewer').innerHTML =
        `<div class="s3-placeholder"><h3>Book not found.</h3>
         <p><a href="index.html">← Return to the library</a></p></div>`;
      return;
    }

    renderSidebar(currentBook, isNaN(chapterIdx) ? 0 : chapterIdx);

    document.getElementById('prevBtn').addEventListener('click', () => loadChapter(currentChapterIdx - 1));
    document.getElementById('nextBtn').addEventListener('click', () => loadChapter(currentChapterIdx + 1));
    document.getElementById('sidebarToggle').addEventListener('click', () => toggleSidebar());

    loadChapter(isNaN(chapterIdx) ? 0 : chapterIdx);
  });

})();
