function initBooksSection() {
  const booksFrame = document.getElementById('booksFrame');
  const reader = document.getElementById('bookReader');
  const dialog = reader?.querySelector('.book-reader-dialog');
  const content = document.getElementById('bookReaderContent');
  const bookTemplates = document.querySelectorAll('#bookReaderTemplates .book-reader-template');
  if (!booksFrame || !reader || !dialog || !content) return;

  function showBook(index) {
    const template = bookTemplates[index];
    if (!template) return;

    const readerShell = template.querySelector('.reader-shell');
    if (!readerShell) return;

    const bookView = readerShell.cloneNode(true);
    const topbar = bookView.querySelector('.reader-topbar');
    if (topbar) {
      const back = document.createElement('button');
      back.className = 'book-reader-back';
      back.type = 'button';
      back.textContent = '← Back to Books';
      back.addEventListener('click', closeReader);
      topbar.prepend(back);
    }

    content.replaceChildren(bookView);
    reader.hidden = false;
    reader.setAttribute('aria-hidden', 'false');
    document.body.classList.add('book-reader-open');
    dialog.setAttribute('aria-label', bookView.querySelector('.reader-header h3')?.textContent.trim() || 'Book reader');
    dialog.scrollTop = 0;
    dialog.focus();
  }

  function closeReader() {
    reader.hidden = true;
    reader.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('book-reader-open');
    booksFrame.focus();
  }

  reader.addEventListener('click', event => {
    if (event.target.matches('[data-reader-close]')) closeReader();
  });
  document.addEventListener('keydown', event => {
    if (reader.hidden) return;
    if (event.key === 'Escape') closeReader();
    if (event.key === 'ArrowLeft' && !previous.disabled) previous.click();
    if (event.key === 'ArrowRight' && !next.disabled) next.click();
  });

  window.addEventListener('message', (event) => {
    if (event.origin !== window.location.origin || event.source !== booksFrame.contentWindow) return;

    if (event.data?.type === 'books-frame-height') {
      if (!Number.isFinite(event.data.height) || event.data.height < 1) return;
      booksFrame.style.height = `${Math.ceil(event.data.height)}px`;
      return;
    }

    if (event.data?.type !== 'open-book-reader' || !Number.isInteger(event.data.index)) return;
    showBook(event.data.index);
  });
}
