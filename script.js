document.documentElement.classList.add('js');

const items = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });
  items.forEach((item) => observer.observe(item));
} else {
  items.forEach((item) => item.classList.add('is-visible'));
}

// Hero "local time" readout, in Bekasi's time zone.
const clock = document.querySelector('[data-clock]');
const clockFormat = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' });
function tickClock() {
  clock.textContent = clockFormat.format(new Date());
}
tickClock();
setInterval(tickClock, 30000);

// Confetti burst from a certificate download link. Bursts from the link itself, so keyboard clicks work too.
const confettiColors = ['var(--blue)', 'var(--blue-deep)', 'var(--navy)', 'var(--sky)'];
document.querySelectorAll('.text-link[download]').forEach((link) => {
  link.addEventListener('click', () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = link.getBoundingClientRect();
    for (let i = 0; i < 40; i++) {
      const bit = document.createElement('i');
      const angle = -Math.PI * Math.random();
      const distance = 60 + Math.random() * 140;
      bit.className = 'confetti';
      bit.style.left = `${box.left + box.width / 2}px`;
      bit.style.top = `${box.top + box.height / 2}px`;
      bit.style.background = confettiColors[i % confettiColors.length];
      bit.style.setProperty('--x', `${Math.cos(angle) * distance}px`);
      bit.style.setProperty('--y', `${Math.sin(angle) * distance}px`);
      bit.style.setProperty('--r', `${Math.random() * 720 - 360}deg`);
      bit.addEventListener('animationend', () => bit.remove());
      document.body.append(bit);
    }
  });
});
