const film = document.querySelector('#film');
const viewport = document.querySelector('#viewport');
const params = new URLSearchParams(location.search);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const hotel = document.querySelector('#hotel');
const comment = document.querySelector('#comment');
const approve = document.querySelector('#approve');
const pin = document.querySelector('.comment-pin');
const review = document.querySelector('#update-review');
const originalDay = document.querySelector('#original-day');
const revisedDay = document.querySelector('#revised-day');
const announcement = document.querySelector('#announcement');
const timeline = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });

const arrival = 3.25;
const read = 8.1;
const approval = 9.2;
const changed = 10.88;
const ready = 12.25;
const fullDuration = 17;
let verdict;
let playback;
let dismissal;
let commentClosed = false;
let commentResolved = false;
let commentMotion;

function syncControls() {
  const time = timeline.time();
  const updated = time >= changed && verdict !== 'discard';
  hotel.inert = time < arrival;
  comment.inert = time < read || time >= approval || commentClosed;
  pin.inert = time < read || time >= approval || commentResolved;
  review.inert = time < ready || Boolean(verdict);
  originalDay.setAttribute('aria-hidden', String(updated));
  revisedDay.setAttribute('aria-hidden', String(!updated));
}

timeline
  .addLabel('drag', 1.35)
  .fromTo('#drop-link', { opacity: 0, x: -64, y: -27 }, { opacity: 1, x: 0, y: 0, duration: .42 }, 'drag')
  .fromTo('#pointer', { opacity: 0, x: 177, y: 126 }, { opacity: 1, x: 241, y: 153, duration: .42 }, 'drag')
  .to('#drop-link', { x: 56, y: 348, duration: 1.27, ease: 'power2.inOut' }, 1.91)
  .to('#pointer', { x: 297, y: 501, duration: 1.27, ease: 'power2.inOut' }, 1.91)
  .to('#drop-link', { opacity: 0, scale: .96, duration: .22 }, 3.16)
  .to('#pointer', { opacity: 0, duration: .27 }, arrival)
  .fromTo('#hotel', { opacity: 0, y: 14, scale: .98 }, { opacity: 1, y: 0, scale: 1, duration: .5, ease: 'power3.out' }, arrival)
  .addLabel('check', 3.85)
  .to('#board', { x: 250, y: -321, scale: .53, '--zoom': .53, duration: 1.6, ease: 'sine.inOut' }, 'check')
  .to('.scan', { opacity: .78, duration: .3 }, 'check')
  .fromTo('.scan i', { x: -460 }, { x: 460, duration: 1.28, ease: 'sine.inOut', repeat: 1 }, 'check')
  .to('.scan', { opacity: 0, duration: .34 }, 6.4)
  .fromTo('.comment-pin', { opacity: 0, scale: .82 }, { opacity: 1, scale: 1, duration: .34, ease: 'back.out(1.25)' }, 6.9)
  .fromTo('#comment', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .43 }, 7.15)
  .addLabel('approve', approval)
  .to('#comment', { opacity: 0, y: 9, duration: .28, ease: 'sine.inOut' }, 'approve')
  .to('.comment-pin', { opacity: .66, duration: .28 }, 'approve')
  .to('#board', { y: -346, duration: .65, ease: 'sine.inOut' }, 'approve+=.18')
  .addLabel('revise', 10.32)
  .to('#original-day', { opacity: 0, duration: .38, ease: 'sine.inOut' }, 'revise')
  .to('#revised-day', { opacity: 1, duration: .42, ease: 'sine.inOut' }, 'revise+=.09')
  .fromTo('.row-marks span', { opacity: 0, scaleX: .99 }, { opacity: 1, scaleX: 1, duration: .37, stagger: .1 }, 'revise+=.42')
  .fromTo('.day-table', { '--table-height': '889px' }, { '--table-height': '823px', duration: .42 }, 'revise+=.09')
  .fromTo('#update-review', { opacity: 0, '--review-space': '0px' }, { opacity: 1, '--review-space': '110px', duration: .43, ease: 'power3.out' }, 11.68)
  .to('.row-marks span', { opacity: .38, duration: 1.5, ease: 'sine.inOut' }, 15.5);
timeline.eventCallback('onUpdate', syncControls);
window.__timelines = { 'board-upkeep': timeline };

function stop() {
  playback?.kill();
  dismissal?.kill();
  commentMotion?.kill();
  timeline.pause();
}
function reset(time) {
  stop();
  verdict = undefined;
  commentClosed = false;
  commentResolved = false;
  announcement.textContent = '';
  timeline.seek(time, false);
  syncControls();
}
window.scrubStudy = reset;

const capture = params.has('capture') || Boolean(window.__HYPERFRAMES_RUNTIME__);
if (capture) document.body.dataset.capture = '';
function fit() {
  film.style.transform = `scale(${capture ? 1 : viewport.clientWidth / 1280})`;
}
new ResizeObserver(fit).observe(viewport);
fit();

function start() {
  reset(0);
  if (reducedMotion.matches) reset(read);
  else playback = timeline.tweenTo(read, { ease: 'none', onComplete: syncControls });
}
approve.addEventListener('click', () => {
  reset(approval);
  if (reducedMotion.matches) reset(fullDuration);
  else playback = timeline.tweenTo(fullDuration, { ease: 'none' });
});
function resolveUpdate(answer) {
  stop();
  verdict = answer;
  syncControls();
  announcement.textContent = answer === 'keep' ? 'Day 2 changes kept.' : 'Day 2 restored to the previous itinerary.';
  const duration = reducedMotion.matches ? 0 : .28;
  dismissal = gsap.timeline({ defaults: { duration, ease: 'power2.out' } })
    .to(review, { opacity: 0, '--review-space': '0px' }, 0)
    .to('.row-marks span', { opacity: 0 }, 0);
  if (answer === 'discard') {
    dismissal.to(revisedDay, { opacity: 0 }, 0)
      .to(originalDay, { opacity: 1 }, 0)
      .to('.day-table', { '--table-height': '889px' }, 0);
  }
}
function toggleComment(closed, resolved = false) {
  commentClosed = closed;
  commentResolved = resolved;
  syncControls();
  commentMotion?.kill();
  const duration = reducedMotion.matches ? 0 : .2;
  commentMotion = gsap.timeline({ defaults: { duration } })
    .to(comment, { opacity: closed ? 0 : 1, y: closed ? 8 : 0 }, 0)
    .to(pin, { opacity: resolved ? 0 : 1 }, 0);
}
pin.addEventListener('click', () => toggleComment(!commentClosed));
document.querySelector('#close-comment').addEventListener('click', () => {
  toggleComment(true);
  pin.focus();
});
document.querySelector('#resolve-comment').addEventListener('click', () => toggleComment(true, true));
document.querySelector('#keep').addEventListener('click', () => resolveUpdate('keep'));
document.querySelector('#discard').addEventListener('click', () => resolveUpdate('discard'));
document.querySelector('#replay').addEventListener('click', start);
syncControls();

if (params.has('t')) {
  const time = Number(params.get('t'));
  reset(Number.isFinite(time) ? Math.max(0, Math.min(fullDuration, time)) : 0);
} else if (!capture) {
  Promise.allSettled([document.fonts.ready, ...[...film.querySelectorAll('img')].map(image => image.decode())]).then(start);
}
