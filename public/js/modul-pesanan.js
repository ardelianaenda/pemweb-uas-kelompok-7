(() => {
  const API = '/api/pesanan';

  const tabel = document.getElementById('daftarPesanan');
  const inputCari = document.getElementById('cariPesanan');
  const jumlahPesanan = document.getElementById('jumlahPesanan');

  const stateBox = document.getElementById('pesananState');
  const stateText = document.getElementById('pesananStateText');
  const tombolRetry = document.getElementById('pesananRetry');

  const modal = document.getElementById('modalHapusPesanan');
  const tombolBatal = document.getElementById('batalHapusPesanan');
  const tombolKonfirmasi = document.getElementById(
    'konfirmasiHapusPesanan'
  );

  const toast = document.getElementById('pesananToast');
  const toastPesan = document.getElementById('pesananToastPesan');
  const tombolTutupToast = document.getElementById(
    'tutupToastPesanan'
  );

  let idTerpilih = null;
  let tombolTerpilih = null;
  let sedangMenghapus = false;

  let timerCari;
  let timerToast;
  let requestAktif = null;

  // FETCH API DAN PENGECEKAN HTTP STATUS

  async function requestJSON(url, options = {}) {
    const res = await fetch(url, options);

    const hasil = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(
        hasil.pesan || `HTTP Error ${res.status}`
      );
    }

    if (hasil.sukses !== true) {
      throw new Error(
        hasil.pesan || 'Respons API tidak valid.'
      );
    }

    return hasil;
  }

  // TOAST NOTIFICATION

  function tampilkanToast(pesan, tipe = 'success') {
    clearTimeout(timerToast);

    toastPesan.textContent = pesan;

    toast.classList.toggle(
      'is-error',
      tipe === 'error'
    );

    toast.classList.add('active');

    timerToast = setTimeout(() => {
      toast.classList.remove('active');
    }, 4000);
  }

  tombolTutupToast.addEventListener('click', () => {
    clearTimeout(timerToast);
    toast.classList.remove('active');
  });

  // LIMA UI STATE

  function setState(state, pesan) {
    stateBox.dataset.state = state;
    stateText.textContent = pesan;

    tombolRetry.hidden = state !== 'error';
  }

  // RENDER PESAN TABEL

  function renderPesanTabel(pesan) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');

    td.colSpan = 10;
    td.className = 'text-center';
    td.textContent = pesan;

    tr.appendChild(td);

    tabel.replaceChildren(tr);
  }

  // FORMAT RUPIAH

  function rupiah(nilai) {
    return 'Rp' + Number(nilai || 0)
      .toLocaleString('id-ID');
  }

  // RENDER DOM AMAN

  function buatKolom(tr, nilai, className = '') {
    const td = document.createElement('td');

    td.textContent = String(nilai ?? '-');

    if (className) {
      td.className = className;
    }

    tr.appendChild(td);

    return td;
  }

  function renderPesanan(data) {
    const fragment = document.createDocumentFragment();

    data.forEach((p, index) => {
      const tr = document.createElement('tr');

      tr.dataset.pesananRow = '';

      buatKolom(tr, index + 1);
      buatKolom(tr, p.nama_pelanggan);
      buatKolom(tr, p.nama_menu);
      buatKolom(tr, p.nomor_meja);
      buatKolom(tr, rupiah(p.harga));
      buatKolom(tr, p.jumlah);

      buatKolom(
        tr,
        rupiah(p.subtotal),
        'pesanan-total'
      );

      // Status pesanan
      const tdStatus = document.createElement('td');
      const badge = document.createElement('span');

      const statusValid = [
        'baru',
        'diproses',
        'selesai',
        'dibatalkan'
      ];

      badge.classList.add('pesanan-status');

      if (statusValid.includes(p.status)) {
        badge.classList.add(`status-${p.status}`);

        badge.textContent =
          p.status.charAt(0).toUpperCase() +
          p.status.slice(1);
      } else {
        badge.textContent = '-';
      }

      tdStatus.appendChild(badge);
      tr.appendChild(tdStatus);

      buatKolom(
        tr,
        new Date(p.tanggal_pesanan)
          .toLocaleString('id-ID')
      );

      // Tombol aksi
      const tdAksi = document.createElement('td');

      const actions = document.createElement('div');
      actions.className = 'pesanan-actions';

      const id = Number(p.id);

      if (
        Number.isSafeInteger(id) &&
        id > 0
      ) {
        const edit = document.createElement('a');

        edit.href = `/pesanan/edit/${id}`;
        edit.className =
          'btn btn-warning btn-sm btn-edit-pesanan';

        edit.dataset.id = String(id);
        edit.textContent = 'Edit';

        const hapus = document.createElement('button');

        hapus.type = 'button';
        hapus.className =
          'btn btn-danger btn-sm btn-hapus-pesanan';

        hapus.dataset.id = String(id);
        hapus.textContent = 'Hapus';

        actions.append(edit, hapus);
      }

      tdAksi.appendChild(actions);
      tr.appendChild(tdAksi);

      fragment.appendChild(tr);
    });

    tabel.replaceChildren(fragment);

    jumlahPesanan.textContent =
      `${data.length} pesanan`;
  }

  // GET DATA DAN LIVE SEARCH

  async function muatDaftar() {
    if (requestAktif) {
      requestAktif.abort();
    }

    const controller = new AbortController();

    requestAktif = controller;

    const q = inputCari.value.trim();

    setState('loading', 'Memuat data pesanan...');

    tabel.setAttribute('aria-busy', 'true');

    renderPesanTabel('Sedang memuat data...');

    jumlahPesanan.textContent = 'Memuat...';

    try {
      const hasil = await requestJSON(
        `${API}?q=${encodeURIComponent(q)}`,
        { signal: controller.signal }
      );

      if (requestAktif !== controller) return;

      if (!Array.isArray(hasil.data)) {
        throw new Error('Format data tidak valid.');
      }

      if (hasil.data.length === 0) {
        renderPesanTabel('Pesanan tidak ditemukan.');

        jumlahPesanan.textContent = '0 pesanan';

        setState(
          'empty',
          'Tidak ada data pesanan yang ditampilkan.'
        );
      } else {
        renderPesanan(hasil.data);

        setState(
          'success',
          'Data pesanan berhasil dimuat.'
        );
      }

    } catch (error) {
      if (
        error.name === 'AbortError' ||
        requestAktif !== controller
      ) {
        return;
      }

      renderPesanTabel('Gagal memuat data.');

      jumlahPesanan.textContent = '— pesanan';

      setState(
        'error',
        `Gagal memuat pesanan: ${error.message}`
      );

    } finally {
      if (requestAktif === controller) {
        requestAktif = null;

        tabel.setAttribute('aria-busy', 'false');
      }
    }
  }

  // DEBOUNCE LIVE SEARCH

  inputCari.addEventListener('input', () => {
    clearTimeout(timerCari);

    if (requestAktif) {
      requestAktif.abort();
    }

    setState('idle', 'Menunggu pencarian...');

    timerCari = setTimeout(muatDaftar, 300);
  });

  tombolRetry.addEventListener('click', () => {
    clearTimeout(timerCari);
    muatDaftar();
  });

  // EVENT DELEGATION

  tabel.addEventListener('click', (event) => {
    const tombol = event.target.closest(
      '.btn-hapus-pesanan'
    );

    if (!tombol || sedangMenghapus) return;

    idTerpilih = Number(tombol.dataset.id);
    tombolTerpilih = tombol;

    modal.classList.add('active');

    modal.setAttribute('aria-hidden', 'false');

    tombolBatal.focus();
  });

  // CUSTOM MODAL

  function tutupModal(paksa = false) {
    if (sedangMenghapus && !paksa) return;

    modal.classList.remove('active');

    modal.setAttribute('aria-hidden', 'true');

    if (tombolTerpilih?.isConnected) {
      tombolTerpilih.focus();
    }

    idTerpilih = null;
    tombolTerpilih = null;
  }

  tombolBatal.addEventListener('click', () => {
    tutupModal();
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

  // DELETE DENGAN FETCH API

  tombolKonfirmasi.addEventListener('click', async () => {
    if (!idTerpilih || sedangMenghapus) return;

    sedangMenghapus = true;

    clearTimeout(timerCari);

    tombolKonfirmasi.disabled = true;
    tombolBatal.disabled = true;
    inputCari.disabled = true;

    tombolKonfirmasi.textContent = 'Menghapus...';

    setState('loading', 'Menghapus pesanan...');

    try {
      const hasil = await requestJSON(
        `${API}/${idTerpilih}`,
        {
          method: 'DELETE'
        }
      );

      tutupModal(true);

      tampilkanToast(hasil.pesan);

      // Memperbarui tabel tanpa reload
      await muatDaftar();

    } catch (error) {
      tutupModal(true);

      tampilkanToast(error.message, 'error');

      setState('error', error.message);

    } finally {
      sedangMenghapus = false;

      tombolKonfirmasi.disabled = false;
      tombolBatal.disabled = false;
      inputCari.disabled = false;

      tombolKonfirmasi.textContent = 'Ya, Hapus';
    }
  });

  // Fungsi yang akan digunakan form tambah/edit
  window.PesananUI = {
    requestJSON,
    muatDaftar,
    tampilkanToast,
    setState
  };

  // INIT

  setState('idle', 'Siap memuat data pesanan.');

  if (toastPesan.textContent.trim()) {
    tampilkanToast(toastPesan.textContent.trim());
  }

  muatDaftar();
})();