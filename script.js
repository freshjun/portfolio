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
