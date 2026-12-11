(() => {
  const button = document.querySelector('[data-course-video]');
  if (!button) return;
  const player = button.parentElement;
  button.hidden = false;
  button.addEventListener('click', () => {
    const frame = document.createElement('iframe');
    frame.className = 'video-frame';
    frame.title = 'فيديو تعليمي — مادة العلوم';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = 'https://www.youtube-nocookie.com/embed/u-fb-Skw0kU?autoplay=1';
    player.replaceChildren(frame);
    frame.focus();
  }, { once: true });
})();
