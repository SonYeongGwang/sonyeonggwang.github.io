'use strict';

// Media viewer: figures and the supplementary video open enlarged in one dialog, with a download link.
const dialog = document.getElementById('viewer');
const dialogMedia = document.getElementById('dialog-media');

function openMedia({ kind, src, poster, title, caption }) {
  document.querySelectorAll('video').forEach(video => video.pause());
  dialogMedia.replaceChildren();
  document.getElementById('dialog-title').textContent = title;
  const captionText = document.getElementById('dialog-caption');
  captionText.textContent = caption || '';
  captionText.hidden = !caption;
  document.getElementById('dialog-download').href = src;
  if (kind === 'figure') {
    const img = new Image();
    img.src = src;
    img.alt = title;
    dialogMedia.append(img);
  } else {
    const video = document.createElement('video');
    video.src = src;
    video.controls = true;
    video.muted = true;
    video.playsInline = true;
    video.preload = 'metadata';
    if (poster) video.poster = poster;
    dialogMedia.append(video);
  }
  dialog.showModal();
}

function closeMedia() { dialog.close(); }
document.getElementById('close-viewer').addEventListener('click', closeMedia);
dialog.addEventListener('close', () => dialogMedia.replaceChildren());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) closeMedia();
});

// Figures: click to enlarge. The dialog title is the image description.
document.querySelectorAll('.paper-figure').forEach(figure => {
  const img = figure.querySelector('img');
  const figcaption = figure.querySelector('figcaption');
  figure.querySelector('.figure-open').addEventListener('click', () => openMedia({
    kind: 'figure',
    src: img.getAttribute('src'),
    title: img.alt,
    caption: figcaption ? figcaption.textContent.trim() : ''
  }));
});

// Title-block links open their video in the viewer; modified clicks keep the direct-file link.
document.querySelectorAll('a[data-open-media]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openMedia({
      kind: 'video',
      src: link.getAttribute('href'),
      poster: link.dataset.poster,
      title: link.dataset.title,
      caption: link.dataset.caption
    });
  });
});

// The highlight video loops and starts on its own unless reduced motion is requested.
const hero = document.getElementById('hero-video');
if (hero && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  hero.autoplay = true;
  hero.play().catch(() => {});
}

// Chapter buttons seek the full supplementary video.
document.querySelectorAll('[data-video-time]').forEach(button => {
  button.addEventListener('click', () => {
    const video = document.getElementById('full-video');
    const seek = () => { video.currentTime = Math.min(Number(button.dataset.videoTime), video.duration); };
    if (Number.isFinite(video.duration)) seek();
    else video.addEventListener('loadedmetadata', seek, { once: true });
    video.play().catch(() => {});
  });
});

// Only one video plays at a time, and a collapsed section stops its video.
document.addEventListener('play', event => {
  if (event.target.tagName !== 'VIDEO') return;
  document.querySelectorAll('video').forEach(video => { if (video !== event.target) video.pause(); });
}, true);
document.querySelectorAll('details').forEach(details => {
  details.addEventListener('toggle', () => {
    if (!details.open) details.querySelectorAll('video').forEach(video => video.pause());
  });
});
