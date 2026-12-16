/* freshjun portfolio — 스크롤 인터랙션
   - 목차: 화면에 들어오면 한 줄씩 아래에서 위로 나타남
   - 프로젝트: 화면에 들어오면 서서히 나타남 (한 번 나타나면 계속 유지) */

document.documentElement.classList.replace('no-js', 'js');

// 목차 줄마다 순서 번호를 붙여 차례로 나타나게 함
document.querySelectorAll('.index li').forEach((li, i) => li.style.setProperty('--i', i));

const reveal = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-visible');
    observer.unobserve(entry.target); // 한 번 나타나면 다시 감추지 않음
  });
}, { threshold: 0.15 });

document.querySelectorAll('.work-title, .index, .project').forEach((el) => reveal.observe(el));

// 07·08 : 상세페이지 준비 중 — 클릭하면 이동하지 않고 커서 위에 문구 표시
const tip = document.createElement('span');
tip.className = 'soon-tip';
tip.textContent = 'TO BE CONTINUE';
document.body.appendChild(tip);
let tipTimer;

document.querySelectorAll('[data-soon]').forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    tip.style.left = e.clientX + 'px';
    tip.style.top = e.clientY + 'px';
    tip.classList.add('on');
    clearTimeout(tipTimer);
    tipTimer = setTimeout(() => tip.classList.remove('on'), 1200);
  });
  link.addEventListener('mousemove', (e) => {
    tip.style.left = e.clientX + 'px';
    tip.style.top = e.clientY + 'px';
  });
});

// 목차 클릭 시: 프로젝트 바가 헤더 아래 25px 지점에 멈추도록 이동
const header = document.querySelector('.site-header');
const GAP = 25;

document.querySelectorAll('.index a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    if (link.hasAttribute('data-soon')) return;
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    // 등장 애니메이션(아래로 24px 밀림)의 영향을 받지 않는 실제 위치 계산
    let top = 0;
    for (let el = target; el; el = el.offsetParent) top += el.offsetTop;
    const headerBottom = header ? header.getBoundingClientRect().bottom : 0;
    window.scrollTo({ top: top - headerBottom - GAP, behavior: 'smooth' });
    history.replaceState(null, '', link.getAttribute('href'));
  });
});

// CASIO NOW 썸네일: 음성 재생 바 (클릭해도 프로젝트 링크·TO BE CONTINUE는 동작하지 않음)
document.querySelectorAll('.thumb--voice').forEach((box) => {
  const ui = box.querySelector('.voice');
  const audio = box.querySelector('audio');
  const track = box.querySelector('.voice-track');
  const fill = box.querySelector('.voice-fill');
  const time = box.querySelector('.voice-time');
  const fmt = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  const paint = () => {
    const r = audio.duration ? audio.currentTime / audio.duration : 0;
    fill.style.width = (r * 100) + '%';
    if (audio.duration) time.textContent = fmt(audio.paused && audio.currentTime === 0 ? audio.duration : audio.currentTime);
  };
  const stop = (e) => { e.preventDefault(); e.stopPropagation(); };

  box.addEventListener('click', stop);              // 링크 이동·안내 문구 막기
  ui.querySelector('.voice-btn').addEventListener('click', (e) => {
    stop(e);
    audio.paused ? audio.play() : audio.pause();
  });
  track.addEventListener('click', (e) => {
    stop(e);
    if (!audio.duration) return;
    const r = (e.clientX - track.getBoundingClientRect().left) / track.offsetWidth;
    audio.currentTime = Math.max(0, Math.min(1, r)) * audio.duration;
    if (audio.paused) audio.play();
  });
  audio.addEventListener('play', () => ui.classList.add('is-playing'));
  audio.addEventListener('pause', () => ui.classList.remove('is-playing'));
  audio.addEventListener('ended', () => { audio.currentTime = 0; paint(); });
  audio.addEventListener('timeupdate', paint);
  audio.addEventListener('loadedmetadata', paint);
});

// 히어로 Scroll Down: 내리는 만큼 아래로 스윽 내려가 사라짐. 다 사라진 뒤 맨 위로 돌아오면 1초 뒤 다시 스윽 올라옴
(() => {
  const cue = document.querySelector('.scroll-cue');
  if (!cue) return;
  let gone = false, timer = null;
  const set = (p) => cue.style.setProperty('--cue-y', (p * 100) + '%');   // 0 = 제자리, 1 = 완전히 아래로
  const update = () => {
    const y = window.scrollY;
    if (gone) {
      if (y <= 0 && !timer) {
        timer = setTimeout(() => {
          cue.style.transition = 'transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)';
          set(0);
          gone = false; timer = null;
          setTimeout(() => { cue.style.transition = ''; }, 900);
        }, 1000);
      } else if (y > 0 && timer) {
        clearTimeout(timer); timer = null;
      }
      return;
    }
    const p = Math.min(1, y / (window.innerHeight * 0.25));
    set(p);
    if (p === 1) gone = true;
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
})();
