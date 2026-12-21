(() => {
  'use strict';
  const track = document.getElementById('highlight-track');
  const controls = document.querySelector('.highlight-controls');
  if (track && controls) {
    const cards = [...track.querySelectorAll('.highlight-card')];
    const prev = controls.querySelector('[data-highlight-step="-1"]');
    const next = controls.querySelector('[data-highlight-step="1"]');
    const status = document.getElementById('highlight-status');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    controls.hidden = false;
    const update = () => {
      const limit = Math.max(0, track.scrollWidth - track.clientWidth);
      prev.disabled = track.scrollLeft <= 3;
      next.disabled = track.scrollLeft >= limit - 3;
      const frame = track.getBoundingClientRect();
      const visible = cards.map((card, i) => {
        const rect = card.getBoundingClientRect();
        return {i, overlap:Math.max(0,Math.min(frame.right,rect.right)-Math.max(frame.left,rect.left))/rect.width};
      }).filter(card => card.overlap >= .73).map(card => card.i+1);
      if (!visible.length) return;
      const value = (visible.length === 1 ? visible[0] : visible[0]+'–'+visible[visible.length-1])+' of '+cards.length+' projects';
      if (status.textContent !== value) status.textContent = value;
    };
    const move = direction => {
      const stride = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth;
      track.scrollBy({left:stride*direction,behavior:reduced.matches?'auto':'smooth'});
    };
    prev.addEventListener('click',()=>move(-1));
    next.addEventListener('click',()=>move(1));
    track.addEventListener('scroll',update,{passive:true});
    track.addEventListener('keydown',event=>{
      if(event.target!==track || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();move(event.key==='ArrowLeft'?-1:1);
    });
    if ('ResizeObserver' in window) new ResizeObserver(update).observe(track);
    else window.addEventListener('resize',update);
    update();
  }
  // If a role has been linked directly, reveal its complete details on arrival.
  if(document.body.dataset.page==='experience'){
    const revealRole=()=>{
      const id=location.hash.slice(1);
      if(!['research-role','enrollment-role','zenith-role'].includes(id))return;
      const role=document.getElementById(id),details=role&&role.querySelector('details');
      if(details)details.open=true;
    };
    revealRole();
    window.addEventListener('hashchange',revealRole);
  }
})();

(() => {
  'use strict';
  const portrait = document.getElementById('portrait-greeting');
  if (!portrait) return;
  const hint = portrait.querySelector('.portrait-hint');
  let resetTimer;
  const reset = () => {
    portrait.classList.remove('is-blushing');
    hint.innerHTML = 'Tap to say hello <span aria-hidden="true">✳</span>';
  };
  portrait.addEventListener('click', () => {
    clearTimeout(resetTimer);
    portrait.classList.remove('is-blushing');
    void portrait.offsetWidth;
    portrait.classList.add('is-blushing');
    hint.textContent = 'Hello! Thanks for visiting.';
    resetTimer = setTimeout(reset, 1850);
  });
  window.addEventListener('pagehide', () => {
    clearTimeout(resetTimer);
    reset();
  });
})();
