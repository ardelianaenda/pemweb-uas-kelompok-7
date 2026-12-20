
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

    tableBody.addEventListener('click', (event) => {

      const tombol = event.target.closest('[data-action="hapus"]');

      if (!tombol) return;

      formHapus = tombol.closest('form');

      const nama = tombol.dataset.nama;

      pesanModal.textContent =
        `Apakah kamu yakin ingin menghapus pelanggan "${nama}"?`;

      modal.showModal();
    });

    document.getElementById('batalHapus')
      .addEventListener('click', () => {
        modal.close();
        formHapus = null;
      });

    document.getElementById('konfirmasiHapus')
      .addEventListener('click', () => {

        const form = formHapus;

        modal.close();
        formHapus = null;

        if (form) {
          form.requestSubmit();
        }
      });

    modal.addEventListener('close', () => {
      formHapus = null;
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
