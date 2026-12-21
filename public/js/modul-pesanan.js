// CUSTOM MODAL DAN EVENT DELEGATION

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

tabelPesanan.addEventListener('click', (event) => {
  const tombol = event.target.closest('.btn-hapus-pesanan');

  if (!tombol) return;

  formTerpilih = tombol.closest('form');
  tombolTerpilih = tombol;

  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');

  tombolBatal.focus();
});

const tutupModal = () => {
  modal.classList.remove('active');
  modal.setAttribute('aria-hidden', 'true');

  if (tombolTerpilih) {
    tombolTerpilih.focus();
  }

  formTerpilih = null;
  tombolTerpilih = null;
};

tombolBatal.addEventListener('click', tutupModal);

tombolKonfirmasi.addEventListener('click', () => {
  if (formTerpilih) {
    formTerpilih.requestSubmit();
  }
});

modal.addEventListener('click', (event) => {
  if (event.target === modal) {
    tutupModal();
  }
});

document.addEventListener('keydown', (event) => {
  if (
    event.key === 'Escape' &&
    modal.classList.contains('active')
  ) {
    tutupModal();
  }
});


// TOAST NOTIFICATION

const toast = document.getElementById('pesananToast');

const tombolTutupToast = document.getElementById(
  'tutupToastPesanan'
);

if (toast) {
  toast.classList.add('active');

  const tutupToast = () => {
    toast.classList.remove('active');
  };

  const waktuToast = setTimeout(tutupToast, 4000);

  tombolTutupToast.addEventListener('click', () => {
    clearTimeout(waktuToast);
    tutupToast();
  });
}


// LIVE SEARCH

const inputCari = document.getElementById('cariPesanan');

const barisPesanan = document.querySelectorAll(
  '[data-pesanan-row]'
);

const jumlahPesanan = document.getElementById(
  'jumlahPesanan'
);

const tidakDitemukan = document.getElementById(
  'pesananTidakDitemukan'
);

inputCari.addEventListener('input', () => {
  const kataKunci = inputCari.value.trim().toLowerCase();

  let jumlahTampil = 0;

  barisPesanan.forEach((baris) => {
    const isiBaris = Array.from(baris.cells)
      .slice(1, 9)
      .map(kolom => kolom.textContent.trim())
      .join(' ')
      .toLowerCase();

    const cocok = isiBaris.includes(kataKunci);

    baris.hidden = !cocok;

    if (cocok) {
      jumlahTampil++;
    }
  });

  jumlahPesanan.textContent = `${jumlahTampil} pesanan`;

  if (tidakDitemukan) {
    tidakDitemukan.hidden = jumlahTampil !== 0;
  }
});