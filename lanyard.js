(() => {
  'use strict';
  const rig = document.getElementById('badge-rig');
  const card = document.getElementById('badge-card');
  if (!rig || !card) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  let angle = 0, velocity = 0, twist = 0, raf = 0, last = 0;
  let drag = null, suppressClickUntil = 0;
  const maximumSwing = () => innerWidth <= 350 ? 9 : innerWidth <= 760 ? 13 : 23;
  const render = () => {
    rig.style.setProperty('--swing', angle.toFixed(3) + 'deg');
    rig.style.setProperty('--twist', twist.toFixed(3) + 'deg');
  };
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; }
  function step(now) {
    raf = 0;
    if (drag || reduced.matches) return;
    const dt = last ? Math.min((now - last) / 16.667, 2) : 1;
    last = now;
    velocity = (velocity - angle * .035 * dt) * Math.pow(.91, dt);
    angle = clamp(angle + velocity * dt, -maximumSwing(), maximumSwing());
    twist *= Math.pow(.86, dt);
    if (Math.abs(angle) < .11 && Math.abs(velocity) < .035 && Math.abs(twist) < .1) {
      angle = velocity = twist = 0; last = 0; render(); return;
    }
    render();
    raf = requestAnimationFrame(step);
  }
  function settle() { stop(); if (!reduced.matches) raf = requestAnimationFrame(step); }
  function reset() {
    stop(); angle = velocity = twist = 0;
    drag = null; card.classList.remove('is-dragging'); render();
  }
  function start(event) {
    if (reduced.matches || !event.isPrimary || event.button !== 0 || drag) return;
    // A normal tap stays a tap; the portrait's existing click Easter egg is independent.
    stop();
    const anchor = rig.getBoundingClientRect();
    const lever = Math.max(155, event.clientY - anchor.top);
    drag = { id:event.pointerId, x:event.clientX, y:event.clientY, initial:angle,
      lever, previousAngle:angle, time:performance.now(), moved:false,
      target:event.target.closest('button') || card };
    velocity = 0;
    try { drag.target.setPointerCapture(event.pointerId); } catch (_) {}
  }
  function move(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.abs(dx) < 6 && Math.abs(dy) < 10) return;
    // Pan-y preserves normal vertical scrolling on touchscreens.
    if (!drag.moved && event.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)) return;
    drag.moved = true; card.classList.add('is-dragging');
    const max = maximumSwing();
    angle = clamp(drag.initial + Math.atan2(dx, drag.lever) * 180 / Math.PI, -max, max);
    twist = clamp(-dx * .085, -12, 12);
    const now = performance.now(), dt = Math.max(12, now - drag.time);
    velocity = clamp((angle - drag.previousAngle) * 16.667 / dt, -4.5, 4.5);
    drag.previousAngle = angle; drag.time = now;
    render();
    if (event.cancelable) event.preventDefault();
  }
  function end(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const wasDrag = drag.moved;
    const target = drag.target;
    const timeSinceMove = performance.now() - drag.time;
    drag = null; card.classList.remove('is-dragging');
    if (timeSinceMove > 90 || !wasDrag) velocity = 0;
    if (wasDrag && event.type === 'pointerup') suppressClickUntil = performance.now() + 300;
    try { if (target.hasPointerCapture(event.pointerId)) target.releasePointerCapture(event.pointerId); } catch (_) {}
    settle();
  }
  card.addEventListener('pointerdown', start);
  card.addEventListener('pointermove', move);
  card.addEventListener('pointerup', end);
  card.addEventListener('pointercancel', end);
  card.addEventListener('lostpointercapture', end);
  card.addEventListener('click', event => {
    if (event.detail !== 0 && performance.now() < suppressClickUntil) {
      event.preventDefault(); event.stopImmediatePropagation();
      suppressClickUntil = 0;
    }
  }, true);
  reduced.addEventListener?.('change', reset);
  window.addEventListener('pagehide', reset);
  const entrance = () => {
    if (reduced.matches || drag) return;
    angle = -Math.min(9, maximumSwing());
    render();
    settle();
  };
  const welcome = document.getElementById('welcome-intro');
  if (welcome && !welcome.hidden) {
    const observer = new MutationObserver(() => {
      if (!welcome.isConnected || welcome.hidden) {
        observer.disconnect();
        entrance();
      }
    });
    observer.observe(document.body, {childList:true});
    window.addEventListener('pagehide', () => observer.disconnect(), {once:true});
  } else entrance();
})();
