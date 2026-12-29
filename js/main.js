const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Повзунок колірної температури
function setLight() {
  const k = +$('temp').value;
  const warm = k < 5600;
  const power = warm ? (5600 - k) / 3600 : (k - 5600) / 3400;
  $('gel').style.background = warm ? '#ff7a00' : '#1f6fff';
  $('gel').style.opacity = Math.min(1, power * 1.1);
  $('kelvin').textContent = k + ' K';
  $('mood').textContent =
    k < 2700 ? 'Полум’я свічки. Близькість, спогад або небезпека поруч.' :
    k < 4000 ? 'Лампа розжарювання. Затишний вечір удома; кіносвітло такого типу має близько 3200 K.' :
    k < 5000 ? 'Ранок або надвечір’я. Світло вже м’якне, але ще не золоте.' :
    k < 6200 ? 'Денне світло, близько 5600 K. Нейтральна точка відліку.' :
    k < 7600 ? 'Хмарний день. Кадр холоне, герої здаються самотнішими.' :
               'Глибока тінь або умовна кіноніч. Тривога й відстань.';
}
$('temp').addEventListener('input', setLight);
setLight();

// Лічильник кадрів
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
const frames = $('frames');
if (!calm && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    const end = +frames.dataset.to, start = performance.now();
    (function tick(now) {
      const t = Math.min(1, Math.max(0, now - start) / 1800);
      frames.textContent = fmt(Math.round(end * (1 - (1 - t) ** 3)));
      if (t < 1) requestAnimationFrame(tick);
    })(start);
  }, { threshold: 0.4 });
  io.observe(frames);
}

// Номер слайда
$('slides').addEventListener('slide.bs.carousel', (e) => {
  $('slideNo').textContent = `${e.to + 1} / 5`;
});

// Відео в модальному вікні: плеєр вантажиться лише після кліку
const player = new bootstrap.Modal($('player'));
document.querySelectorAll('.vid').forEach((btn) => btn.addEventListener('click', () => {
  const { id, title } = btn.dataset;
  $('playerTitle').textContent = title;
  $('ytLink').href = 'https://www.youtube.com/watch?v=' + id;
  const f = document.createElement('iframe');
  f.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
  f.title = title;
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.allowFullscreen = true;
  $('playerBox').replaceChildren(f);
  player.show();
}));
$('player').addEventListener('hidden.bs.modal', () => $('playerBox').replaceChildren());

// На телефоні меню згортається після вибору розділу
document.querySelectorAll('#nav .nav-link').forEach((a) => a.addEventListener('click', () => {
  if ($('nav').classList.contains('show')) bootstrap.Collapse.getOrCreateInstance($('nav')).hide();
}));
