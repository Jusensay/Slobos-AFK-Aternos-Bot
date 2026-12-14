/* دبیرستان سمپاد شهید بهشتی بهشهر — scroll-driven cinematic hero
 *
 * The hero video is never played: it stays paused and its timeline is scrubbed
 * by the scroll position (0% through the hero track → first frame, 100% → last
 * frame). Scrolling back up scrubs backwards. When the user stops, the video
 * holds that exact frame.
 *
 * How the smoothness is achieved:
 *   - the scroll listener only raises a "dirty" flag; all layout reads, easing
 *     and currentTime writes happen inside a single requestAnimationFrame loop
 *   - the loop self-stops as soon as the eased time reaches the target, so no
 *     idle work runs while the page sits still
 *   - easing is frame-rate independent: current += diff * (1 - e^(-dt / tau))
 *   - a seek is only written when it differs by more than half a frame, and
 *     never while the previous seek is still in flight (avoids seek floods)
 *
 * Encoding of the assets in /assets/video (this matters more than the JS for
 * perceived smoothness — the original upload had a single keyframe, so every
 * scrub had to decode from frame 0 and felt frozen):
 *   - keyframe every 3rd frame (-g 3 -sc_threshold 0): a seek never decodes
 *     more than two frames
 *   - moov atom at the front (+faststart): seeking works before full download
 *   - no audio track: it is a silent experience, audio only costs bytes
 *   - H.264 High / yuv420p at the native resolution, CRF 21 (desktop, 3.9 MB)
 *     and CRF 24 at 640×360 (mobile, 1.8 MB)
 *   - no WebM/VP9 variant on purpose: VP9 random-access seeking is slower than
 *     this near-all-intra H.264 in every browser that matters
 */
(function () {
  'use strict';

  var hero = document.querySelector('[data-hero]');
  var pin = document.querySelector('[data-hero-pin]');
  var video = document.querySelector('[data-hero-video]');
  var rail = document.querySelector('[data-hero-rail]');
  if (!hero || !pin || !video) return;

  /* prefers-reduced-motion: no scrub, the static poster frame is the hero. */
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var TAU = 0.075; /* easing time constant in seconds — smaller = tighter */
  var SEEK_STEP = 1 / 48; /* ignore writes below half a 24fps frame */
  var EPS = 0.002; /* easing stop threshold in seconds */

  var duration = 0;
  var ready = false;
  var visible = true;
  var dirty = true;
  var snap = true;
  var looping = false;
  var lastFrame = 0;
  var target = 0;
  var current = 0;
  var lastApplied = -1;
  var pendingSeek = null;
  var lastProgress = -1;

  function clamp(value, min, max) {
    return value < min ? min : value > max ? max : value;
  }

  /* ------------------------------------------------------------- playback */

  function seek(time) {
    if (!ready) return;
    if (video.seeking) {
      pendingSeek = time; /* coalesce: apply the latest value when it settles */
      return;
    }
    if (Math.abs(time - lastApplied) < SEEK_STEP) return;
    lastApplied = time;
    try {
      video.currentTime = time;
    } catch (err) {
      /* seeking before the media is seekable — the next frame retries */
    }
  }

  function seekNow(time) {
    lastApplied = time;
    pendingSeek = null;
    try {
      video.currentTime = time;
    } catch (err) {}
  }

  /* ----------------------------------------------------------- geometry */

  function readScroll() {
    var span = hero.offsetHeight - pin.offsetHeight;
    if (!duration || span <= 0) {
      target = 0;
      return;
    }
    var progress = clamp(-hero.getBoundingClientRect().top / span, 0, 1);
    target = progress * duration;
  }

  function paint() {
    var progress = duration ? clamp(current / duration, 0, 1) : 0;
    if (Math.abs(progress - lastProgress) < 0.0012) return;
    lastProgress = progress;
    pin.style.setProperty('--p', progress.toFixed(4));
    if (ready && rail) rail.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
  }

  /* --------------------------------------------------------------- loop */

  function frame(now) {
    if (!lastFrame) lastFrame = now;
    var dt = Math.min((now - lastFrame) / 1000, 0.064);
    lastFrame = now;

    if (dirty) {
      dirty = false;
      readScroll();
    }

    if (snap) {
      snap = false;
      current = target;
      seekNow(current);
    } else {
      var diff = target - current;
      current = Math.abs(diff) < EPS ? target : current + diff * (1 - Math.exp(-dt / TAU));
      seek(current);
    }

    paint();

    if (Math.abs(target - current) > EPS) {
      requestAnimationFrame(frame);
    } else {
      looping = false;
      lastFrame = 0;
    }
  }

  function kick() {
    if (looping || !visible) return;
    looping = true;
    lastFrame = 0;
    requestAnimationFrame(frame);
  }

  /* ---------------------------------------------------------- readiness */

  function ready_up() {
    if (ready || video.readyState < 2 || !video.duration) return;
    ready = true;
    duration = Math.max(0, video.duration - 0.03); /* last fully decoded frame */
    hero.classList.add('is-ready');
    video.classList.add('is-live');
    snap = true;
    dirty = true;
    kick();
  }

  function buffered() {
    if (ready || !rail || !video.duration) return;
    var ranges = video.buffered;
    if (!ranges || !ranges.length) return;
    var ratio = clamp(ranges.end(ranges.length - 1) / video.duration, 0, 1);
    rail.style.transform = 'scaleX(' + ratio.toFixed(3) + ')';
  }

  function fail() {
    hero.classList.add('is-fallback');
    video.removeAttribute('src');
    video.load();
  }

  video.addEventListener('loadedmetadata', function () {
    duration = Math.max(0, (video.duration || 0) - 0.03);
    buffered();
    ready_up();
  });
  video.addEventListener('loadeddata', ready_up);
  video.addEventListener('canplay', ready_up);
  video.addEventListener('progress', buffered);
  video.addEventListener('error', fail);
  video.addEventListener('seeked', function () {
    if (pendingSeek === null) return;
    var time = pendingSeek;
    pendingSeek = null;
    if (Math.abs(time - lastApplied) >= SEEK_STEP) seekNow(time);
  });

  /* ---------------------------------------------------------------- boot */

  var source = window.matchMedia('(max-width: 767px)').matches
    ? video.getAttribute('data-src-mobile') || video.getAttribute('data-src-desktop')
    : video.getAttribute('data-src-desktop');
  if (source) {
    video.src = source;
    video.load();
  } else {
    fail();
  }

  window.addEventListener(
    'scroll',
    function () {
      dirty = true;
      kick();
    },
    { passive: true }
  );

  var resizeTimer = 0;
  window.addEventListener(
    'resize',
    function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        dirty = true;
        kick();
      }, 150);
    },
    { passive: true }
  );

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) {
        snap = true;
        dirty = true;
        kick();
      }
    }).observe(hero);
  }

  /* The "scroll" cue nudges into the animation instead of jumping the whole
     3-viewport track at once. Without JS the plain anchor still works. */
  var cue = hero.querySelector('.hero__scroll');
  if (cue) {
    cue.addEventListener('click', function (event) {
      event.preventDefault();
      window.scrollBy({ top: pin.offsetHeight * 0.7, behavior: 'smooth' });
    });
  }

  kick();
})();
