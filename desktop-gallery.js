document.querySelectorAll('.desktop-preview').forEach((preview) => {
  const button = preview.querySelector('.desktop-zoom');
  const viewport = preview.querySelector('.desktop-scroll');
  button.addEventListener('click', () => {
    const zoomed = viewport.classList.toggle('is-zoomed');
    button.setAttribute('aria-pressed', String(zoomed));
    button.textContent = zoomed ? 'Zoom out' : 'Zoom in';
    if (!zoomed) viewport.scrollLeft = 0;
  });
});
