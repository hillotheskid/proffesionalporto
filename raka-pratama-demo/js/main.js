// Detail karya: klik kartu -> buka dialog dengan gambar & cerita singkat.
const dialog = document.getElementById('work-dialog');
const dialogArt = dialog.querySelector('.dialog-art');
const dialogMeta = dialog.querySelector('.dialog-meta');
const dialogTitle = dialog.querySelector('#dialog-title');
const dialogDesc = dialog.querySelector('.dialog-desc');

document.querySelectorAll('.work').forEach((card) => {
  card.querySelector('h3 button').addEventListener('click', () => {
    dialogArt.replaceChildren(card.querySelector('.work-art').cloneNode(true));
    dialogMeta.textContent = card.querySelector('.work-meta').textContent;
    dialogTitle.textContent = card.querySelector('h3').textContent;
    dialogDesc.textContent = card.dataset.desc;
    dialog.showModal();
  });
});

// Klik di luar kotak (backdrop) menutup dialog.
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close();
});

// Tombol "Salin" email.
const toast = document.querySelector('.toast');
let toastTimer;

document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    await navigator.clipboard.writeText(btn.dataset.copy);
    toast.textContent = 'Email disalin!';
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
  });
});
