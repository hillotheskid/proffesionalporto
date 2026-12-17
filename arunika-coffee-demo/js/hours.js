// Highlight today's opening hours and show an open/closed badge, in Jakarta time (WIB).
(() => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Jakarta', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
    }).formatToParts(new Date()).map((p) => [p.type, p.value]),
  );
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
  const now = Number(parts.hour) + Number(parts.minute) / 60;

  const rows = [...document.querySelectorAll('.hours tr[data-days]')];
  const rowFor = (d) => rows.find((r) => r.dataset.days.split(' ').map(Number).includes(d));
  const pad = (h) => String(h).padStart(2, '0') + '.00';

  const today = rowFor(day);
  today.classList.add('is-today');
  const open = Number(today.dataset.open);
  const close = Number(today.dataset.close);
  const isOpen = now >= open && now < close;

  const badge = document.getElementById('open-badge');
  if (isOpen) badge.textContent = `Buka sekarang · tutup ${pad(close)}`;
  else if (now < open) badge.textContent = `Lagi tutup · buka jam ${pad(open)}`;
  else badge.textContent = `Lagi tutup · buka besok ${pad(Number(rowFor((day + 1) % 7).dataset.open))}`;
  badge.classList.add(isOpen ? 'is-open' : 'is-closed');
  badge.hidden = false;
})();
