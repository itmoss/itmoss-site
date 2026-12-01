// 소식 슬라이더 — 6초마다 한 장씩 넘긴다. 끝에 닿으면 처음으로.
// 멈춤: 마우스를 올렸을 때 · 포커스가 안에 있을 때 · 탭이 숨었을 때 · 화면 밖일 때 · 동작 줄이기 설정.
// 이전/다음 버튼과 손으로 넘기는 가로 스크롤은 항상 된다.
const INTERVAL = 6000;

for (const root of document.querySelectorAll('[data-news-slider]')) {
  const track = root.querySelector('[data-news-track]');
  const prev = root.querySelector('[data-news-prev]');
  const next = root.querySelector('[data-news-next]');
  if (!track) continue;

  const cards = () => Array.from(track.children);
  const maxScroll = () => track.scrollWidth - track.clientWidth;
  // 카드 시작 위치(트랙 기준) — scrollBy 는 scroll-snap 과 부딪혀 제자리로 돌아오는 일이 있어 카드 위치로 직접 이동
  const positions = () => {
    const base = track.getBoundingClientRect().left - track.scrollLeft;
    return cards().map((c) => Math.min(Math.round(c.getBoundingClientRect().left - base), maxScroll()));
  };
  const current = (pos) => {
    let best = 0;
    pos.forEach((p, i) => { if (Math.abs(p - track.scrollLeft) < Math.abs(pos[best] - track.scrollLeft)) best = i; });
    return best;
  };

  const go = (dir) => {
    const pos = positions();
    const last = pos.findIndex((p) => p >= maxScroll() - 2);
    const end = last < 0 ? pos.length - 1 : last;
    let i = current(pos) + dir;
    if (i > end) i = 0;
    if (i < 0) i = end;
    track.scrollTo({ left: pos[i] });
  };

  const sync = () => {
    const scrollable = maxScroll() > 2;
    root.toggleAttribute('data-static', !scrollable);
    if (prev) prev.hidden = !scrollable;
    if (next) next.hidden = !scrollable;
  };

  prev?.addEventListener('click', () => go(-1));
  next?.addEventListener('click', () => go(1));

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let timer = 0;

  // 멈춤 조건은 넘길 때마다 실제 상태로 확인한다 (플래그는 이벤트를 놓치면 멈춘 채로 남는다)
  const paused = () =>
    !visible || document.hidden || reduce.matches || root.matches(':hover') || root.matches(':focus-within');
  const tick = () => {
    if (!paused() && maxScroll() > 2) go(1);
  };
  const restart = () => {
    clearInterval(timer);
    timer = setInterval(tick, INTERVAL);
  };

  root.addEventListener('pointerleave', restart);
  root.addEventListener('focusout', restart);
  // 손으로 넘기면 바로 다음 장으로 튀지 않게 타이머를 다시 잰다
  track.addEventListener('pointerdown', restart, { passive: true });
  track.addEventListener('wheel', restart, { passive: true });

  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(track);
  new ResizeObserver(sync).observe(track);
  sync();
  restart();
}
