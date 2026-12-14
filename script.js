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

document.querySelectorAll('.index, .project').forEach((el) => reveal.observe(el));
