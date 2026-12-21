
// ========================================
// MODUL PELANGGAN - DIANDRA MAHARANI
// ========================================

document.addEventListener('DOMContentLoaded', () => {

  const tableBody = document.getElementById('pelangganTableBody');
  const modal = document.getElementById('modalHapusPelanggan');
  const pesanModal = document.getElementById('pesanModalHapus');

  let formHapus = null;

  // 1. EVENT DELEGATION DAN CUSTOM MODAL
  if (tableBody && modal) {

    const batalHapus = document.getElementById('batalHapus');
    const konfirmasiHapus = document.getElementById('konfirmasiHapus');

    let tombolAwal = null;

    // Membuka modal menggunakan classList
    const bukaModal = (tombol) => {

      tombolAwal = tombol;
      formHapus = tombol.closest('form');

      const nama = tombol.dataset.nama;

      pesanModal.textContent =
        `Apakah kamu yakin ingin menghapus pelanggan "${nama}"?`;

      modal.classList.add('active');
      modal.setAttribute('aria-hidden', 'false');

      document.body.classList.add('pelanggan-modal-open');

      batalHapus.focus();
    };

    // Menutup modal menggunakan classList
    const tutupModal = () => {

      modal.classList.remove('active');

      document.body.classList.remove('pelanggan-modal-open');

      tombolAwal?.focus();
      modal.setAttribute('aria-hidden', 'true');

      formHapus = null;
      tombolAwal = null;
    };

    // Event Delegation
    tableBody.addEventListener('click', (event) => {

      const tombol = event.target.closest('[data-action="hapus"]');

      if (!tombol) return;

      bukaModal(tombol);
    });

    // Menutup modal melalui tombol Batal
    batalHapus.addEventListener('click', tutupModal);

    // Menutup modal dengan klik di luar kotak
    modal.addEventListener('click', (event) => {

      if (event.target === modal) {
        tutupModal();
      }
    });

    // Menutup modal menggunakan Escape
    document.addEventListener('keydown', (event) => {

      if (!modal.classList.contains('active')) return;

      if (event.key === 'Escape') {
        tutupModal();
      }

      // Menjaga fokus keyboard di dalam modal
      if (event.key === 'Tab') {
        event.preventDefault();

        if (document.activeElement === batalHapus) {
          konfirmasiHapus.focus();
        } else {
          batalHapus.focus();
        }
      }
    });

    // Konfirmasi penghapusan data
    konfirmasiHapus.addEventListener('click', () => {

      const form = formHapus;

      tutupModal();

      if (form) {
        form.requestSubmit();
      }
    });
  }
  // 2. LIVE SEARCH
  const searchInput = document.getElementById('searchPelanggan');
  const noResult = document.getElementById('pelangganNoResult');

  if (searchInput && tableBody && noResult) {

    searchInput.addEventListener('input', () => {

      const keyword = searchInput.value.toLowerCase().trim();

      const rows = tableBody.querySelectorAll('[data-pelanggan-row]');

      let jumlahDitemukan = 0;

      rows.forEach((row) => {

        const nama = row.cells[1].textContent.toLowerCase();
        const nomorHP = row.cells[2].textContent.toLowerCase();

        const cocok =
          nama.includes(keyword) ||
          nomorHP.includes(keyword);

        row.hidden = !cocok;

        if (cocok) {
          jumlahDitemukan++;
        }
      });

      noResult.hidden =
        rows.length === 0 || jumlahDitemukan > 0;
    });
  }

  // 3. TOAST NOTIFICATION
  const toast = document.getElementById('pelangganToast');
  const tutupToast = document.getElementById('tutupToast');

  if (toast) {

    setTimeout(() => {
      toast.remove();
    }, 4000);

    if (tutupToast) {
      tutupToast.addEventListener('click', () => {
        toast.remove();
      });
    }
  }

});


// ========================================
// 4. VALIDASI REGEX REAL-TIME DAN ANTI-XSS
// ========================================

document.addEventListener('DOMContentLoaded', () => {

  const form = document.getElementById('formPelanggan');

  if (!form) return;

  const nama = document.getElementById('nama');
  const noHp = document.getElementById('no_hp');

  const feedbackNama = document.getElementById('feedbackNama');
  const feedbackHp = document.getElementById('feedbackHp');

  const tombolSimpan = form.querySelector('[type="submit"]');

  // Pola Regex
  const regexNama = /^[\p{L}\p{M}][\p{L}\p{M} .'-]{1,99}$/u;
  const regexHp = /^08[0-9]{8,13}$/;

  // Fungsi menampilkan indikator validasi
  const tampilkanFeedback = (input, feedback, valid, pesan) => {

    input.classList.toggle('pelanggan-valid', valid);
    input.classList.toggle('pelanggan-invalid', !valid);

    feedback.classList.toggle('feedback-valid', valid);
    feedback.classList.toggle('feedback-invalid', !valid);

    input.setAttribute('aria-invalid', String(!valid));

    // Anti-XSS: pesan ditampilkan sebagai teks
    feedback.textContent = pesan;
  };

  // Validasi nama
  const validasiNama = (tampilkan = true) => {

    const valid = regexNama.test(nama.value.trim());

    if (tampilkan) {
      tampilkanFeedback(
        nama,
        feedbackNama,
        valid,
        valid
          ? 'Nama pelanggan valid.'
          : 'Nama harus terdiri dari 2–100 karakter yang valid.'
      );
    }

    return valid;
  };

  // Validasi nomor HP
  const validasiHp = (tampilkan = true) => {

    const valid = regexHp.test(noHp.value);

    if (tampilkan) {
      tampilkanFeedback(
        noHp,
        feedbackHp,
        valid,
        valid
          ? 'Nomor HP valid.'
          : 'Nomor HP harus diawali 08 dan terdiri dari 10–15 digit.'
      );
    }

    return valid;
  };

  // Mengatur kondisi tombol simpan
  const updateTombol = () => {

    tombolSimpan.disabled =
      !validasiNama(false) || !validasiHp(false);
  };

  // Validasi saat pengguna mengetik
  nama.addEventListener('input', () => {
    validasiNama();
    updateTombol();
  });

  noHp.addEventListener('input', () => {
    validasiHp();
    updateTombol();
  });

  // Pencegahan submit jika input tidak valid
  form.addEventListener('submit', (event) => {

    const namaValid = validasiNama();
    const hpValid = validasiHp();

    if (!namaValid || !hpValid) {
      event.preventDefault();
      updateTombol();
    }
  });

  // Pemeriksaan nilai awal, termasuk pada halaman edit
  if (nama.value) validasiNama();
  if (noHp.value) validasiHp();

  updateTombol();

});
