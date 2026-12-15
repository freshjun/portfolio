/* study 페이지 히어로 타이포 모션 — 조절값은 아래 CONFIG에서 */
/* ════════════════════════════════════════════
   조절값 — 여기 숫자와 문장만 바꾸면 됩니다
   ════════════════════════════════════════════ */
const CONFIG = {
  // 화면에 등장할 구절 (글 전체를 끊어 둔 것, 모든 구절이 골고루 한 번씩 돌아가며 나옴)
  phrases: [
    "디자인은 인간의 행동과",
    "인식에 관여하는 일이다",
    "그렇기에 표현의 방식뿐 아니라",
    "그것을 받아들이는 인간에 대해서도",
    "지속적으로 탐구할 필요가 있다고 생각한다",
    "나는 인간이 무엇을 욕망하고",
    "어떤 조건에서 어떤 선택을 내리는지에",
    "관심이 있다",
    "영화와 문학을 비롯한",
    "다양한 서사 매체에서",
    "인물의 행동과 대사, 관계를 관찰하고",
    "그 이면에 존재하는 맥락을 살핀다",
    "하나의 인물을 이해하는 과정은",
    "내가 가진 관점과 판단의 기준을",
    "재검토하는 과정이기도 하다",
    "이러한 관찰과 해석을 통해",
    "익숙한 사고의 범위를 벗어나고",
    "대상을 바라보는 시각을",
    "넓혀 나가고자 한다",
    "이곳은 그 과정에서 이루어진",
    "개인적인 인물 연구와 글을",
    "기록하는 공간이다",
    "아래의 인물 사진에 커서를 올리면",
    "해당 작품의 정보를 확인할 수 있으며",
    "클릭하면 인물에 관한 글로 이동한다",
  ],
  verticalRatio: 0.45,     // 세로 구절 비율 (0 = 전부 가로, 1 = 전부 세로)
  echo: [1, 4],            // 한 번에 복제되는 개수 (최소, 최대)
  spawnEvery: 380,         // 새 구절이 등장하는 간격 (ms)
  maxLines: 34,            // 동시에 떠 있는 최대 줄 수
  typeSpeed: 45,           // 글자 하나가 찍히는 속도 (ms)
  hold: [1400, 3200],      // 다 찍힌 뒤 머무는 시간 (ms)
  eraseSpeed: 28,          // 글자 하나가 지워지는 속도 (ms)
  fontSize: { desktop: 15, mobile: 11 },
  mobileBreakpoint: 768,
  fadeOnScroll: true,      // 스크롤하면 히어로가 서서히 흐려짐
};

/* ════════════════════════════════════════════ */
(() => {
  const hero  = document.getElementById("typoHero");
  const stage = document.getElementById("typoStage");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let lines = [], rafId = null, running = false, lastSpawn = 0, fs = 15;
  const rand  = (a, b) => a + Math.random() * (b - a);
  const randi = (a, b) => Math.floor(rand(a, b + 1));
  // 카드 덱 방식: 모든 구절을 섞어 한 번씩 다 꺼낸 뒤 다시 섞음 → 골고루 등장
  let deck = [], lastPhrase = null;
  function nextPhrase() {
    if (deck.length === 0) {
      deck = [...CONFIG.phrases];
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      if (deck.length > 1 && deck[deck.length - 1] === lastPhrase) {
        [deck[0], deck[deck.length - 1]] = [deck[deck.length - 1], deck[0]];
      }
    }
    lastPhrase = deck.pop();
    return lastPhrase;
  }

  function updateFontSize() {
    const mobile = window.innerWidth < CONFIG.mobileBreakpoint;
    fs = mobile ? CONFIG.fontSize.mobile : CONFIG.fontSize.desktop;
    stage.style.setProperty("--typo-fs", fs + "px");
  }

  // 구절 하나를 만들어 화면에 배치
  function makeLine(text, vertical, x, y, delay, now, instant) {
    const el = document.createElement("div");
    el.className = "typo-line " + (vertical ? "typo-line--v" : "typo-line--h");
    const spans = [...text].map(ch => {
      const s = document.createElement("span");
      s.textContent = ch === " " ? " " : ch;
      el.appendChild(s);
      return s;
    });
    el.style.left = x + "px";
    el.style.top  = y + "px";
    stage.appendChild(el);
    const n = spans.length;
    const line = {
      el, spans, n,
      t0: now + delay,
      typeDur: n * CONFIG.typeSpeed,
      hold: rand(...CONFIG.hold),
      eraseDur: n * CONFIG.eraseSpeed,
      shownFrom: 0, shownTo: 0,
    };
    if (instant) { spans.forEach(s => s.classList.add("on")); line.static = true; }
    return line;
  }

  // 구절 + 복제본 묶음을 생성
  function spawn(now, instant = false) {
    const W = stage.clientWidth, H = stage.clientHeight;
    const text = nextPhrase();
    const vertical = Math.random() < CONFIG.verticalRatio;
    const n = [...text].length;
    const len = n * fs * (vertical ? 1.2 : 1.55);   // 구절의 대략적인 길이
    const step = fs * 1.8;                           // 줄 간격 기준

    const snap = v => Math.round(v / step) * step;
    let bx, by;
    if (vertical) {
      bx = snap(rand(fs * 2, W - fs * 3));
      by = snap(rand(-len * 0.2, H - len * 0.7));
    } else {
      bx = snap(rand(-len * 0.15, W - len * 0.8));
      by = snap(rand(fs * 2, H - fs * 4));
    }

    const copies = randi(...CONFIG.echo);
    for (let i = 0; i < copies && lines.length < CONFIG.maxLines; i++) {
      const off = i === 0 ? 0 : randi(2, 6) * step * (Math.random() < 0.5 ? -1 : 1);
      const drift = i === 0 ? 0 : randi(-4, 4) * step;
      const x = vertical ? bx + off : bx + drift;
      const y = vertical ? by + drift : by + off;
      lines.push(makeLine(text, vertical, x, y, i * 160, now, instant));
    }
  }

  // 매 프레임: 각 줄의 글자를 켜고 끔
  function tick(now) {
    if (!running) return;
    if (now - lastSpawn > CONFIG.spawnEvery && lines.length < CONFIG.maxLines) {
      spawn(now);
      lastSpawn = now;
    }
    lines = lines.filter(L => {
      const t = now - L.t0;
      if (t < 0) return true;
      let from = 0, to;
      if (t < L.typeDur) {
        to = Math.floor(t / CONFIG.typeSpeed);
      } else if (t < L.typeDur + L.hold) {
        to = L.n;
      } else {
        to = L.n;
        from = Math.floor((t - L.typeDur - L.hold) / CONFIG.eraseSpeed);
        if (from >= L.n) { L.el.remove(); return false; }
      }
      if (from !== L.shownFrom || to !== L.shownTo) {
        L.spans.forEach((s, i) => s.classList.toggle("on", i >= from && i < to));
        L.shownFrom = from; L.shownTo = to;
      }
      return true;
    });
    rafId = requestAnimationFrame(tick);
  }

  function start() {
    if (running || reduceMotion) return;
    running = true;
    const now = performance.now();
    for (let i = 0; i < 4; i++) spawn(now + i * 200);   // 첫 화면이 비지 않게
    lastSpawn = now;
    rafId = requestAnimationFrame(tick);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(rafId);
    lines.forEach(L => L.el.remove());
    lines = [];
  }

  // 움직임 줄이기 설정 사용자: 정지된 구성만 보여줌
  function renderStatic() {
    for (let i = 0; i < 12; i++) spawn(0, true);
  }

  updateFontSize();
  if (reduceMotion) renderStatic();

  // 히어로가 화면에서 벗어나면 정지, 다시 보이면 재생
  new IntersectionObserver(entries => {
    entries.forEach(e => (e.isIntersecting ? start() : stop()));
  }, { threshold: 0.05 }).observe(hero);

  // 스크롤하면 서서히 흐려짐
  if (CONFIG.fadeOnScroll) {
    window.addEventListener("scroll", () => {
      const p = Math.min(window.scrollY / (hero.offsetHeight * 0.8), 1);
      stage.style.opacity = 1 - p;
    }, { passive: true });
  }

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      updateFontSize();
      if (running) { stop(); start(); }
    }, 200);
  });
})();

/* 인물 사진 목록 자리(준비 중): 마우스를 올리면 커서 위에 TO BE CONTINUE */
(() => {
  const area = document.querySelector('.study-list');
  if (!area) return;
  const tip = document.createElement('span');
  tip.className = 'soon-tip';
  tip.textContent = 'TO BE CONTINUE';
  document.body.appendChild(tip);
  const move = (e) => { tip.style.left = e.clientX + 'px'; tip.style.top = e.clientY + 'px'; };
  area.addEventListener('mouseenter', (e) => { move(e); tip.classList.add('on'); });
  area.addEventListener('mousemove', move);
  area.addEventListener('mouseleave', () => tip.classList.remove('on'));
})();
