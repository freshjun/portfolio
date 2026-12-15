/* aquí 상세페이지 — 03 카드 캐러셀
   - 자동 재생: 2초마다 한 칸씩 위로 (이동 0.9초), 무한 반복
   - 가운데 카드만 사진 블러 + 어두운 막 + 번호·제목·본문·화살표
   - 마우스를 올리면 멈추고, 화면 밖에 있을 때도 멈춤
   - 이미지: images/aqui/cards 폴더의 card-01.jpg ~ card-12.jpg (파일 번호 = 카드 번호) */

(() => {
  const stage = document.querySelector('.cards-stage');
  if (!stage) return;
  const frame = stage.closest('.cards');

  const IMG = '../images/aqui/cards/';
  /* (1) → (12) 순서. size: 'wide' 넓은 카드 / 'narrow' 좁은 카드 */
  const items = [
    { img: 'card-01.jpg', size: 'wide',   num: 1,  title: '떠난 반려동물을 기억하기 위해, 유골을 일상 속에 남겼습니다.', body: '코콜라를 떠나보낸 나디아는 유골 일부를 담은 촛대로 기억을 이어가고 있습니다.' },
    { img: 'card-02.jpg', size: 'narrow', num: 2,  title: '어떤 선택을 해도 후회가 남지 않을까요?', body: '반려동물의 마지막을 앞둔 보호자들은 치료와 돌봄의 선택 사이에서 큰 부담을 겪었습니다.' },
    { img: 'card-03.jpg', size: 'wide',   num: 3,  title: '반려묘를 떠나보낸 뒤, 추모 주얼리 제작을 시작했습니다.', body: '반려묘 마일로를 잃은 케이티는 남겨진 수염으로 반지를 만들었고, 이후 다른 보호자들의 기억도 작품으로 남기기 시작했습니다.' },
    { img: 'card-04.jpg', size: 'narrow', num: 4,  title: '내 세상이 무너진 것 같았다.', body: '반려견을 갑작스럽게 떠나보낸 뒤 패트리샤는 9개월 동안 펫로스 전문 상담을 받았습니다.' },
    { img: 'card-05.jpg', size: 'narrow', num: 5,  title: '40년이 지나도, 다시 한 번 보고 싶어요.', body: '제럴딘은 오래전 떠난 반려묘 웜블을 수십 년이 지난 지금도 선명하게 기억합니다.' },
    { img: 'card-06.jpg', size: 'wide',   num: 6,  title: '반려견을 떠나보낸 뒤, 일상 곳곳에 빈자리가 남았습니다.', body: '익숙했던 공간과 행동 하나하나가 떠난 반려동물을 다시 떠올리게 했습니다.' },
    { img: 'card-07.jpg', size: 'narrow', num: 7,  title: '“동물인데, 너무 유난 아니야?”', body: '가족 같은 반려동물을 잃었지만 주변의 시선 때문에 슬픔을 털어놓기 어려웠습니다.' },
    { img: 'card-08.jpg', size: 'wide',   num: 8,  title: '중요 프로젝트 발표날인데… 반려견 장례로 ‘결근’', body: '반려견을 떠나보낸 직원은 울면서 중요한 프로젝트 발표가 있음에도 참석이 어렵다고 통보했다.' },
    { img: 'card-09.jpg', size: 'narrow', num: 9,  title: '“마지막은 편안하게 보내주고 싶었어요.”', body: '신장 기능이 악화된 루비를 위해 보호자는 고통 없는 마지막 시간을 선택했습니다.' },
    { img: 'card-10.jpg', size: 'narrow', num: 10, title: '마지막 순간보다 먼저 시작된 보호자의 고민', body: '노화와 질병을 마주한 순간부터 보호자는 돌봄과 치료, 이별을 함께 준비해야 했습니다.' },
    { img: 'card-11.jpg', size: 'wide',   num: 11, title: '방에 들어가면, 반려견이 없다는 사실에 숨이 막혔어요.', body: '반려견 베일리를 잃은 미셸은 한동안 빈 공간을 마주하는 것조차 힘들어했습니다.' },
    { img: 'card-12.jpg', size: 'narrow', num: 12, title: '"집 안에 강아지 모양의 구멍이 생겼어요."', body: '산책 중 갑자기 쓰러진 반려견 치피를 잃은 셸은, 한동안 빈 부엌에서 아이에게 말을 걸곤 했습니다.' },
  ];

  const INTERVAL = 2000;  // 한 칸 이동 주기 (ms)
  const SLOTS = 3;        // 가운데 기준 위아래로 보이는 칸 수
  const PITCH = 180.87 + 50;  // 카드 높이 + 간격 (727×900 기준 px)

  const arrow = '<svg class="arrow" viewBox="0 0 34 34" aria-hidden="true"><path d="M27.9062 6.05688L27.9053 27.6711V27.8645H6.02734V27.4797H27.2471L7.01367 7.31372L7.28613 7.04224L27.5215 27.2083V6.05688H27.9062Z" fill="#fff"/></svg>';
  const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const n = items.length;
  const mod = (k) => ((k % n) + n) % n;

  let head = 0;   // 가운데에서 시작하는 카드: (1) — 피그마 기준 프레임과 같음
  const cards = [];

  function fill(el, idx) {
    const it = items[idx];
    el.className = 'card ' + it.size;
    el.innerHTML = `<img class="photo" src="${IMG + it.img}" alt="" />
      <div class="dim"></div>
      <div class="text"><p class="num">(${it.num})</p><p class="title">${esc(it.title)}</p><p class="body">${esc(it.body)}</p>${arrow}</div>`;
  }
  function place(el, slot, anim) {
    el.classList.toggle('no-anim', !anim);
    el.style.setProperty('--y', slot * PITCH + 'px');
    el.dataset.slot = slot;
    el.classList.toggle('on', slot === 0);
  }

  for (let s = -SLOTS - 1; s <= SLOTS + 1; s++) {
    const el = document.createElement('div');
    fill(el, mod(head + s));
    place(el, s, false);
    stage.appendChild(el);
    cards.push(el);
  }

  function step() {
    head = mod(head + 1);
    for (const el of cards) {
      let slot = +el.dataset.slot - 1;
      if (slot < -SLOTS - 1) {          // 맨 위로 빠진 카드는 맨 아래로 재활용
        slot = SLOTS + 1;
        fill(el, mod(head + slot));
        place(el, slot, false);
        continue;
      }
      place(el, slot, true);
    }
  }

  /* 재생 제어: 마우스 올림·화면 밖·탭 숨김일 때 멈춤 */
  let timer = null, hover = false, visible = false;
  const run = () => {
    clearInterval(timer);
    if (!hover && visible && !document.hidden) timer = setInterval(step, INTERVAL);
  };
  frame.addEventListener('mouseenter', () => { hover = true; run(); });
  frame.addEventListener('mouseleave', () => { hover = false; run(); });
  document.addEventListener('visibilitychange', run);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }, { threshold: 0.2 }).observe(frame);

  /* 칸 크기에 맞춰 727×900 무대를 확대/축소 (735px 칸 = 1배) */
  const fit = () => stage.style.setProperty('--s', frame.clientWidth / 735);
  new ResizeObserver(fit).observe(frame);
  fit();
})();
