const film = document.querySelector('#film');
const viewport = document.querySelector('#viewport');
const params = new URLSearchParams(location.search);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const approve = document.querySelector('#approve');
const hotel = document.querySelector('#hotel');
const comment = document.querySelector('#comment');
const beforeRows = [...document.querySelectorAll('.row-copy .before')];
const afterRows = [...document.querySelectorAll('.row-copy .after')];
const timeline = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
const promptTime = 7.65;
const confirmTime = 10.9;
const arrivalTime = 3.1;
const changedTime = 12.3;

function syncControls() {
  const time = timeline.time();
  hotel.inert = time < arrivalTime;
  comment.inert = time < promptTime;
  approve.disabled = time >= confirmTime;
  beforeRows.forEach(row => row.setAttribute('aria-hidden', String(time >= changedTime)));
  afterRows.forEach(row => row.setAttribute('aria-hidden', String(time < changedTime)));
}

timeline
  .addLabel('drag', 1.35)
  .fromTo('#drop-link', { opacity: 0, x: 48, y: -15 }, { opacity: 1, x: 0, y: 0, duration: .4 }, 'drag')
  .fromTo('#pointer', { opacity: 0, x: 1095, y: 49 }, { opacity: 1, x: 1058, y: 85, duration: .4 }, 'drag')
  .to('#drop-link', { x: -80, y: 124, duration: 1.18, ease: 'power2.inOut' }, 1.84)
  .to('#pointer', { x: 978, y: 209, duration: 1.18, ease: 'power2.inOut' }, 1.84)
  .to('#drop-link', { opacity: 0, scale: .94, duration: .23 }, 2.99)
  .to('#pointer', { opacity: 0, duration: .34 }, 3.12)
  .fromTo('#hotel', { opacity: 0, y: 11, scale: .98 }, { opacity: 1, y: 0, scale: 1, duration: .55, ease: 'power3.out' }, arrivalTime)
  .addLabel('check', 3.65)
  .to('#board', { scale: 1.085, x: -15, duration: 1.2, ease: 'sine.inOut' }, 'check')
  .to('.scan', { opacity: .85, duration: .28 }, 'check')
  .fromTo('.scan i', { x: -340 }, { x: 340, duration: 1.25, ease: 'sine.inOut', repeat: 1 }, 'check')
  .to('.scan', { opacity: 0, duration: .34 }, 6.15)
  .addLabel('question', 6.65)
  .fromTo('#comment', { opacity: 0, y: -7 }, { opacity: 1, y: 0, duration: .46, ease: 'power3.out' }, 'question')
  .fromTo('.comment-pin', { opacity: 0, scale: .8 }, { opacity: 1, scale: 1, duration: .31, ease: 'back.out(1.35)' }, 6.58)
  .to('.saved', { opacity: .3, duration: .35 }, 'question')
  .fromTo('#pointer', { opacity: 0, x: 948, y: 581 }, { opacity: 1, x: 815, y: 439, duration: .7, ease: 'power2.inOut', immediateRender: false }, 9.95)
  .addLabel('confirm', confirmTime)
  .to('#pointer', { scale: .85, duration: .08, yoyo: true, repeat: 1 }, 'confirm')
  .to('#approve', { opacity: 0, y: -3, duration: .24 }, 'confirm+=.08')
  .to('#pointer', { opacity: 0, duration: .28 }, 'confirm+=.18')
  .addLabel('revise', 11.48)
  .to('.affected', { backgroundColor: '#252638', duration: .45, stagger: .12 }, 'revise')
  .to('.row-copy .before', { opacity: 0, y: -5, duration: .32, stagger: .13 }, 'revise+=.25')
  .fromTo('.row-copy .after', { opacity: 0, y: 5 }, { opacity: 1, y: 0, duration: .46, stagger: .13, ease: 'power3.out' }, 'revise+=.62')
  .to('#applied', { opacity: 1, duration: .36 }, 12.75)
  .to('#board', { scale: 1, x: 0, duration: 1.25, ease: 'sine.inOut' }, 14.2)
  .to('.affected', { backgroundColor: '#111214', duration: 1.25, stagger: .1, ease: 'sine.inOut' }, 14.9);
timeline.eventCallback('onUpdate', syncControls);
window.__timelines = { 'board-upkeep': timeline };
window.scrubStudy = time => {
  timeline.pause().seek(time);
  syncControls();
};

function fit() {
  const scale = params.has('capture') ? 1 : viewport.clientWidth / 1280;
  film.style.transform = `scale(${scale})`;
}
if (params.has('capture')) document.body.dataset.capture = '';
new ResizeObserver(fit).observe(viewport);
fit();

approve.addEventListener('click', () => {
  film.classList.add('manual');
  if (reducedMotion.matches) window.scrubStudy(16.5);
  else timeline.play('confirm');
});
document.querySelector('#replay').addEventListener('click', () => {
  film.classList.remove('manual');
  if (reducedMotion.matches) window.scrubStudy(promptTime);
  else timeline.restart();
});

syncControls();
if (params.has('t')) {
  const time = Number(params.get('t'));
  window.scrubStudy(Number.isFinite(time) ? Math.max(0, Math.min(16.5, time)) : 0);
} else if (!params.has('capture')) {
  const images = [...film.querySelectorAll('img')];
  Promise.allSettled([document.fonts.ready, ...images.map(image => image.decode())]).then(() => {
    if (reducedMotion.matches) window.scrubStudy(promptTime);
    else timeline.play(0);
  });
}
