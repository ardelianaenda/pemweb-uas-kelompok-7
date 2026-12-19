// CUSTOM MODAL DAN EVENT DELEGATION PESANAN

const tabelPesanan = document.querySelector(
  '.pesanan-table tbody'
);

const modal = document.getElementById(
  'modalHapusPesanan'
);

const tombolBatal = document.getElementById(
  'batalHapusPesanan'
);

const tombolKonfirmasi = document.getElementById(
  'konfirmasiHapusPesanan'
);

let formTerpilih = null;
let tombolTerpilih = null;

// Membuka modal menggunakan Event Delegation
tabelPesanan.addEventListener('click', (event) => {
  const tombol = event.target.closest('.btn-hapus-pesanan');

  if (!tombol) return;

  formTerpilih = tombol.closest('form');
  tombolTerpilih = tombol;

  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');

  tombolBatal.focus();
});

// Fungsi menutup modal
const tutupModal = () => {
  modal.classList.remove('active');
  modal.setAttribute('aria-hidden', 'true');

  if (tombolTerpilih) {
    tombolTerpilih.focus();
  }

  formTerpilih = null;
  tombolTerpilih = null;
};

// Menutup modal dengan tombol Batal
tombolBatal.addEventListener('click', tutupModal);

// Menghapus pesanan setelah dikonfirmasi
tombolKonfirmasi.addEventListener('click', () => {
  if (formTerpilih) {
    formTerpilih.requestSubmit();
  }
});

// Menutup modal dengan klik area luar
modal.addEventListener('click', (event) => {
  if (event.target === modal) {
    tutupModal();
  }
});

// Menutup modal menggunakan tombol Escape
document.addEventListener('keydown', (event) => {
  if (
    event.key === 'Escape' &&
    modal.classList.contains('active')
  ) {
    tutupModal();
  }
});