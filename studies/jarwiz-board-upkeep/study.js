const viewport = document.querySelector('#viewport');
const film = document.querySelector('#film');
const canvas = document.querySelector('.canvas');
const board = document.querySelector('#board');
const source = document.querySelector('#hotel-source');
const hotelArea = document.querySelector('.hotel-area');
const hotel = document.querySelector('#hotel');
const comment = document.querySelector('#comment');
const frame = document.querySelector('#native-comment-frame');
const pin = document.querySelector('.comment-pin');
const review = document.querySelector('#update-review');
const originalDay = document.querySelector('#original-day');
const revisedDay = document.querySelector('#revised-day');
const announcement = document.querySelector('#announcement');
const resetButton = document.querySelector('#replay');
const params = new URLSearchParams(location.search);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const suggestedPosition = { x: -138, y: 1290 };
const overview = { x: 119, y: 106, scale: .292, '--zoom': .292 };
const focusScale = .53;
const read = 3.4;
const approval = 3.7;
const changed = 5.24;
const ready = 6;
const fullDuration = 8;

const timeline = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });
let position = suggestedPosition;
let playback;
let reviewMotion;
let commentMotion;
let frameReady = false;
let hasHotel = false;
let commentClosed = false;
let commentResolved = false;
let verdict;

function messageComment(action) {
  frame.contentWindow?.postMessage({ study: 'kyoto-comment', action }, location.origin);
}

function syncControls() {
  const time = timeline.time();
  const updated = time >= changed && verdict !== 'discard';
  const canRead = time >= read && time < approval && !commentResolved;
  hotel.inert = time < .12;
  pin.inert = !canRead;
  comment.inert = !canRead || commentClosed || !frameReady;
  pin.setAttribute('aria-expanded', String(!comment.inert));
  review.inert = time < ready || Boolean(verdict);
  originalDay.setAttribute('aria-hidden', String(updated));
  revisedDay.setAttribute('aria-hidden', String(!updated));
}

timeline
  .fromTo(hotel, { opacity: 0, y: 8, scale: .99 }, { opacity: 1, y: 0, scale: 1, duration: .36 }, .1)
  .fromTo(board, overview, {
    x: () => 184 - position.x * focusScale,
    y: () => 396 - position.y * focusScale,
    scale: focusScale,
    '--zoom': focusScale,
    duration: 1.45,
    ease: 'sine.inOut',
  }, .62)
  .to('.scan', { opacity: .78, duration: .25 }, .46)
  .fromTo('.scan i', { x: -460 }, { x: 460, duration: 1.05, ease: 'sine.inOut', repeat: 1 }, .47)
  .to('.scan', { opacity: 0, duration: .25 }, 2.46)
  .fromTo(pin, { opacity: 0, scale: .92 }, { opacity: 1, scale: 1, duration: .25 }, 2.8)
  .fromTo(comment, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .34 }, 3)
  .to(comment, { opacity: 0, y: 7, duration: .22, ease: 'sine.inOut' }, approval)
  .to(pin, { opacity: 0, duration: .22 }, approval)
  .to(board, { x: 250, y: -346, duration: .82, ease: 'sine.inOut' }, approval + .18)
  .to(originalDay, { opacity: 0, duration: .32 }, 4.84)
  .to(revisedDay, { opacity: 1, duration: .34 }, 4.91)
  .fromTo('.day-table', { '--table-height': '889px' }, { '--table-height': '823px', duration: .34 }, 4.91)
  .fromTo('.row-marks span', { opacity: 0 }, { opacity: 1, duration: .28, stagger: .09 }, 5.23)
  .fromTo(review, { opacity: 0, '--review-space': '0px' }, { opacity: 1, '--review-space': '120px', duration: .4 }, 5.55)
  .to('.row-marks span', { opacity: .38, duration: 1.2, ease: 'sine.inOut' }, fullDuration - 1.2);
timeline.eventCallback('onUpdate', syncControls);
window.__timelines = { 'board-upkeep': timeline };

const capture = params.has('capture') || Boolean(window.__HYPERFRAMES_RUNTIME__);
if (capture) document.body.dataset.capture = '';
function fit() {
  film.style.transform = `scale(${capture ? 1 : viewport.clientWidth / 1280})`;
}
new ResizeObserver(fit).observe(viewport);
fit();

function stop() {
  playback?.kill();
  reviewMotion?.revert();
  commentMotion?.kill();
  timeline.pause();
}

function placeHotel(nextPosition) {
  position = nextPosition;
  hotelArea.style.left = `${position.x}px`;
  hotelArea.style.top = `${position.y}px`;
}

function setSourceUsed(used) {
  hasHotel = used;
  source.draggable = !used;
  source.setAttribute('aria-disabled', String(used));
}

function reset(time = 0) {
  stop();
  const hadHotel = hasHotel;
  timeline.seek(0, false);
  gsap.set(board, overview);
  gsap.set([hotel, comment, pin], { opacity: 0 });
  placeHotel(suggestedPosition);
  setSourceUsed(time > 0);
  canvas.classList.remove('can-drop');
  verdict = undefined;
  commentClosed = false;
  commentResolved = false;
  announcement.textContent = '';
  if (hadHotel && time === 0) {
    frameReady = false;
    frame.src = 'native/index.html';
  }
  timeline.invalidate().seek(time, false);
  syncControls();
}

function playTo(time, onComplete) {
  if (reducedMotion.matches) {
    timeline.seek(time, false);
    onComplete?.();
  } else {
    playback = timeline.tweenTo(time, { ease: 'none', onComplete });
  }
}

function addHotel(nextPosition = suggestedPosition) {
  if (hasHotel) return;
  placeHotel(nextPosition);
  setSourceUsed(true);
  announcement.textContent = 'Hotel link added. Jarwiz is checking availability.';
  timeline.invalidate();
  playTo(read, () => {
    syncControls();
    announcement.textContent = 'Jarwiz left an availability comment on the hotel card.';
  });
}

function resolveUpdate(answer) {
  if (review.inert) return;
  playback?.kill();
  verdict = answer;
  syncControls();
  announcement.textContent = answer === 'keep' ? 'Day 2 changes kept.' : 'Day 2 restored to the previous itinerary.';
  const duration = reducedMotion.matches ? 0 : .26;
  reviewMotion = gsap.timeline({ defaults: { duration, ease: 'power2.out' } })
    .to(review, { opacity: 0, '--review-space': '0px' }, 0)
    .to('.row-marks span', { opacity: 0 }, 0);
  if (answer === 'discard') {
    reviewMotion.to(revisedDay, { opacity: 0 }, 0)
      .to(originalDay, { opacity: 1 }, 0)
      .to('.day-table', { '--table-height': '889px' }, 0);
  }
}

function toggleComment(closed, resolved = false) {
  commentClosed = closed;
  commentResolved = resolved;
  syncControls();
  if (!closed) messageComment('open');
  commentMotion?.kill();
  const duration = reducedMotion.matches ? 0 : .18;
  commentMotion = gsap.timeline({ defaults: { duration } })
    .to(comment, { opacity: closed ? 0 : 1, y: closed ? 8 : 0 }, 0)
    .to(pin, { opacity: resolved ? 0 : 1 }, 0);
}

window.addEventListener('message', event => {
  if (event.origin !== location.origin || event.source !== frame.contentWindow || event.data?.study !== 'kyoto-comment') return;
  if (event.data.action === 'ready') {
    frameReady = true;
    syncControls();
    return;
  }
  if (comment.inert) return;
  if (event.data.action === 'approve') {
    timeline.seek(approval, false);
    playTo(fullDuration, syncControls);
  } else if (event.data.action === 'close') {
    toggleComment(true);
    pin.focus({ preventScroll: true });
  } else if (event.data.action === 'resolve') {
    toggleComment(true, true);
  }
});
frame.src = 'native/index.html';

source.addEventListener('dragstart', event => {
  if (hasHotel) {
    event.preventDefault();
    return;
  }
  event.dataTransfer.setData('text/uri-list', source.href);
  event.dataTransfer.setData('text/plain', source.href);
  event.dataTransfer.effectAllowed = 'copy';
});
source.addEventListener('dragend', () => canvas.classList.remove('can-drop'));
source.addEventListener('click', event => {
  event.preventDefault();
  addHotel();
});
canvas.addEventListener('dragover', event => {
  if (hasHotel || !event.dataTransfer.types.some(type => type === 'text/uri-list' || type === 'text/plain')) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'copy';
  canvas.classList.add('can-drop');
});
canvas.addEventListener('dragleave', event => {
  if (!canvas.contains(event.relatedTarget)) canvas.classList.remove('can-drop');
});
canvas.addEventListener('drop', event => {
  event.preventDefault();
  canvas.classList.remove('can-drop');
  if (hasHotel) return;
  const uri = event.dataTransfer.getData('text/uri-list').split(/\r?\n/).find(line => line && !line.startsWith('#'));
  const dropped = (uri ?? event.dataTransfer.getData('text/plain')).trim();
  if (dropped.replace(/\/$/, '') !== source.href.replace(/\/$/, '')) return;
  const bounds = board.getBoundingClientRect();
  const scale = bounds.width / board.offsetWidth;
  addHotel({
    x: (event.clientX - bounds.left) / scale,
    y: (event.clientY - bounds.top) / scale,
  });
});
pin.addEventListener('click', () => toggleComment(!commentClosed));
document.querySelector('#keep').addEventListener('click', () => resolveUpdate('keep'));
document.querySelector('#discard').addEventListener('click', () => resolveUpdate('discard'));
resetButton.addEventListener('click', () => {
  reset();
  source.focus({ preventScroll: true });
});
window.scrubStudy = reset;
const initialTime = Number(params.get('t'));
reset(Number.isFinite(initialTime) ? Math.max(0, Math.min(fullDuration, initialTime)) : 0);
