
// ========================================
// MILESTONE 2 - MODUL PELANGGAN
// Diandra Maharani - 42530031
// ========================================

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const API_URL = '/api/pelanggan';
  const $ = (id) => document.getElementById(id);

  const tableBody = $('pelangganTableBody');
  const tableWrap = $('pelangganTableWrap');
  const searchInput = $('searchPelanggan');
  const form = $('formPelanggan');

  const modalForm = $('modalFormPelanggan');
  const modalHapus = $('modalHapusPelanggan');

  const nama = $('nama');
  const noHp = $('no_hp');
  const tombolSimpan = $('simpanPelanggan');
  const tombolHapus = $('konfirmasiHapus');

  let idHapus = null;
  let isSaving = false;
  let isDeleting = false;
  let isEditing = false;
  let searchTimer;
  let toastTimer;
  let requestController;
  let requestVersion = 0;
  let fokusAwal = null;

  // ========================================
  // 1. FETCH API HELPER
  // ========================================

  const requestAPI = async (url = API_URL, options = {}) => {
    const response = await fetch(url, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options.body
          ? { 'Content-Type': 'application/json' }
          : {}),
        ...options.headers
      }
    });

    const hasil = await response.json();

    if (!response.ok || hasil.sukses === false) {
      throw new Error(
        hasil.pesan || `Request gagal (${response.status}).`
      );
    }

    return hasil;
  };

  // ========================================
  // 2. LIMA UI STATES
  // ========================================

  const states = {
    idle: $('pelangganIdle'),
    loading: $('pelangganLoading'),
    success: $('pelangganSuccess'),
    empty: $('pelangganEmpty'),
    error: $('pelangganError')
  };

  const setState = (state, pesan = '') => {
    Object.values(states).forEach((element) => {
      element.hidden = true;
    });

    states[state].hidden = false;
    tableWrap.hidden = state !== 'success';

    if (state === 'error') {
      $('pesanError').textContent = pesan;
    }

    if (state === 'empty') {
      $('pesanEmpty').textContent = pesan;
    }
  };

  // ========================================
  // 3. TOAST NOTIFICATION
  // ========================================

  const toast = $('pelangganToast');

  const tampilkanToast = (pesan, tipe = 'success') => {
    clearTimeout(toastTimer);

    toast.classList.remove('toast-success', 'toast-error');
    toast.classList.add(`toast-${tipe}`);

    $('pesanToast').textContent = pesan;
    toast.hidden = false;

    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 4000);
  };

  $('tutupToast').addEventListener('click', () => {
    clearTimeout(toastTimer);
    toast.hidden = true;
  });

  // ========================================
  // 4. RENDERING DOM DINAMIS DAN ANTI-XSS
  // ========================================

  const renderPelanggan = (data) => {
    const fragment = document.createDocumentFragment();

    data.forEach((pelanggan) => {
      const row = document.createElement('tr');

      row.dataset.pelangganRow = '';

      [
        pelanggan.id,
        pelanggan.nama,
        pelanggan.no_hp
      ].forEach((nilai) => {
        const td = document.createElement('td');
        td.textContent = nilai;
        row.appendChild(td);
      });

      const tdAksi = document.createElement('td');
      const aksi = document.createElement('div');

      aksi.className = 'pelanggan-aksi';

      const edit = document.createElement('button');

      edit.type = 'button';
      edit.className = 'pelanggan-btn pelanggan-btn-edit';
      edit.textContent = 'Edit';
      edit.dataset.action = 'edit';
      edit.dataset.id = pelanggan.id;

      const hapus = document.createElement('button');

      hapus.type = 'button';
      hapus.className = 'pelanggan-btn pelanggan-btn-danger';
      hapus.textContent = 'Hapus';
      hapus.dataset.action = 'hapus';
      hapus.dataset.id = pelanggan.id;
      hapus.dataset.nama = pelanggan.nama;

      aksi.append(edit, hapus);
      tdAksi.appendChild(aksi);
      row.appendChild(tdAksi);

      fragment.appendChild(row);
    });

    tableBody.replaceChildren(fragment);
  };

  // ========================================
  // 5. READ - GET DATA DAN PENCARIAN
  // ========================================

  const muatPelanggan = async () => {
    requestController?.abort();

    const controller = new AbortController();
    requestController = controller;

    const versi = ++requestVersion;
    const keyword = searchInput.value.trim();

    setState('loading');

    try {
      const params = new URLSearchParams();

      if (keyword) {
        params.set('q', keyword);
      }

      const query = params.toString();
      const url = query
        ? `${API_URL}?${query}`
        : API_URL;

      const hasil = await requestAPI(url, {
        signal: controller.signal
      });

      if (versi !== requestVersion) return;

      const data = hasil.data;

      renderPelanggan(data);

      if (data.length === 0) {
        setState(
          'empty',
          keyword
            ? 'Pelanggan tidak ditemukan.'
            : 'Belum ada data pelanggan.'
        );
      } else {
        $('jumlahPelanggan').textContent =
          `${hasil.total ?? data.length} pelanggan ditemukan.`;

        setState('success');
      }

    } catch (error) {
      if (
        error.name === 'AbortError' ||
        versi !== requestVersion
      ) return;

      tableBody.replaceChildren();

      setState(
        'error',
        `Gagal memuat data. ${error.message}`
      );

    } finally {
      if (requestController === controller) {
        requestController = null;
      }
    }
  };

  // Live search menggunakan debounce
  searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);

    requestController?.abort();
    requestVersion++;

    setState('loading');

    searchTimer = setTimeout(muatPelanggan, 300);
  });

  // Retry ketika request gagal
  $('retryPelanggan').addEventListener('click', () => {
    clearTimeout(searchTimer);
    muatPelanggan();
  });

  // ========================================
  // 6. CUSTOM MODAL BERBASIS CLASSLIST
  // ========================================

  const bukaModal = (modal) => {
    fokusAwal = document.activeElement;

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');

    document.body.classList.add('pelanggan-modal-open');

    if (modal === modalForm) {
      nama.focus();
    } else {
      $('batalHapus').focus();
    }
  };

  const tutupModal = (modal) => {
    if (isSaving || isDeleting) return;

    modal.classList.remove('active');

    document.body.classList.remove('pelanggan-modal-open');

    if (fokusAwal?.isConnected) {
      fokusAwal.focus();
    } else {
      $('tambahPelanggan').focus();
    }

    modal.setAttribute('aria-hidden', 'true');

    fokusAwal = null;
  };

  $('batalForm').addEventListener('click', () => {
    tutupModal(modalForm);
  });

  $('batalHapus').addEventListener('click', () => {
    tutupModal(modalHapus);
  });

  [modalForm, modalHapus].forEach((modal) => {
    modal.addEventListener('click', (event) => {
      if (event.target === modal) {
        tutupModal(modal);
      }
    });
  });

  document.addEventListener('keydown', (event) => {
    const modal = document.querySelector(
      '.pelanggan-modal-overlay.active'
    );

    if (!modal) return;

    if (event.key === 'Escape') {
      tutupModal(modal);
    }

    // Menjaga fokus keyboard di dalam modal
    if (event.key === 'Tab') {
      const elements = Array.from(
        modal.querySelectorAll(
          'button:not(:disabled), input:not(:disabled):not([type="hidden"])'
        )
      );

      if (!elements.length) {
        event.preventDefault();
        return;
      }

      const first = elements[0];
      const last = elements[elements.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === last
      ) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  // ========================================
  // 7. VALIDASI REGEX REAL-TIME
  // ========================================

  const regexNama = /^[\p{L}\p{M}][\p{L}\p{M} .'-]{1,99}$/u;
  const regexHp = /^08[0-9]{8,13}$/;

  const tampilkanFeedback = (input, feedback, valid, pesan) => {
    input.classList.toggle('pelanggan-valid', valid);
    input.classList.toggle('pelanggan-invalid', !valid);

    feedback.classList.toggle('feedback-valid', valid);
    feedback.classList.toggle('feedback-invalid', !valid);

    input.setAttribute('aria-invalid', String(!valid));

    feedback.textContent = pesan;
  };

  const validasiNama = (tampilkan = true) => {
    const valid = regexNama.test(nama.value.trim());

    if (tampilkan) {
      tampilkanFeedback(
        nama,
        $('feedbackNama'),
        valid,
        valid
          ? 'Nama pelanggan valid.'
          : 'Nama harus 2–100 karakter yang valid.'
      );
    }

    return valid;
  };

  const validasiHp = (tampilkan = true) => {
    const valid = regexHp.test(noHp.value.trim());

    if (tampilkan) {
      tampilkanFeedback(
        noHp,
        $('feedbackHp'),
        valid,
        valid
          ? 'Nomor HP valid.'
          : 'Nomor HP harus diawali 08 dan terdiri dari 10–15 digit.'
      );
    }

    return valid;
  };

  const updateTombol = () => {
    tombolSimpan.disabled =
      isSaving ||
      !validasiNama(false) ||
      !validasiHp(false);
  };

  nama.addEventListener('input', () => {
    validasiNama();
    updateTombol();
  });

  noHp.addEventListener('input', () => {
    validasiHp();
    updateTombol();
  });

  const resetForm = () => {
    form.reset();

    $('pelangganId').value = '';
    $('formError').hidden = true;
    $('formError').textContent = '';

    [nama, noHp].forEach((input) => {
      input.classList.remove(
        'pelanggan-valid',
        'pelanggan-invalid'
      );

      input.removeAttribute('aria-invalid');
    });

    [$('feedbackNama'), $('feedbackHp')].forEach((feedback) => {
      feedback.textContent = '';

      feedback.classList.remove(
        'feedback-valid',
        'feedback-invalid'
      );
    });

    updateTombol();
  };

  // ========================================
  // 8. CREATE - BUKA FORM TAMBAH
  // ========================================

  $('tambahPelanggan').addEventListener('click', () => {
    if (isEditing || isSaving || isDeleting) return;

    resetForm();

    $('judulModalForm').textContent = 'Tambah Pelanggan';
    tombolSimpan.textContent = 'Simpan';

    bukaModal(modalForm);
  });

  // ========================================
  // 9. READ DETAIL - GET BY ID UNTUK EDIT
  // ========================================

  const editPelanggan = async (id, tombol) => {
    if (isEditing || isSaving || isDeleting) return;

    isEditing = true;
    tombol.disabled = true;
    tombol.textContent = 'Memuat...';

    try {
      const hasil = await requestAPI(
        `${API_URL}/${encodeURIComponent(id)}`
      );

      const pelanggan = hasil.data;

      resetForm();

      $('pelangganId').value = pelanggan.id;
      nama.value = pelanggan.nama;
      noHp.value = pelanggan.no_hp;

      $('judulModalForm').textContent = 'Edit Pelanggan';
      tombolSimpan.textContent = 'Perbarui';

      validasiNama();
      validasiHp();
      updateTombol();

      bukaModal(modalForm);
      fokusAwal = tombol;

    } catch (error) {
      tampilkanToast(error.message, 'error');

    } finally {
      isEditing = false;
      tombol.disabled = false;
      tombol.textContent = 'Edit';
    }
  };

  // ========================================
  // 10. CREATE DAN UPDATE - POST / PUT
  // ========================================

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (isSaving) return;

    const namaValid = validasiNama();
    const hpValid = validasiHp();

    if (!namaValid || !hpValid) {
      updateTombol();
      return;
    }

    const id = $('pelangganId').value;

    const payload = {
      nama: nama.value.trim(),
      no_hp: noHp.value.trim()
    };

    const url = id
      ? `${API_URL}/${encodeURIComponent(id)}`
      : API_URL;

    const method = id ? 'PUT' : 'POST';

    let berhasil = false;

    isSaving = true;

    tombolSimpan.disabled = true;
    tombolSimpan.textContent = 'Menyimpan...';

    $('batalForm').disabled = true;
    $('formError').hidden = true;

    nama.disabled = true;
    noHp.disabled = true;

    try {
      const hasil = await requestAPI(url, {
        method,
        body: JSON.stringify(payload)
      });

      berhasil = true;

      tampilkanToast(
        hasil.pesan || 'Data berhasil disimpan.'
      );

    } catch (error) {
      $('formError').textContent = error.message;
      $('formError').hidden = false;

      tampilkanToast(error.message, 'error');

    } finally {
      isSaving = false;

      nama.disabled = false;
      noHp.disabled = false;
      $('batalForm').disabled = false;

      tombolSimpan.textContent = id
        ? 'Perbarui'
        : 'Simpan';

      updateTombol();
    }

    if (berhasil) {
      tutupModal(modalForm);
      resetForm();

      await muatPelanggan();
    }
  });

  // ========================================
  // 11. EVENT DELEGATION
  // ========================================

  tableBody.addEventListener('click', (event) => {
    const tombol = event.target.closest('[data-action]');

    if (
      !tombol ||
      !tableBody.contains(tombol) ||
      isEditing ||
      isSaving ||
      isDeleting
    ) return;

    const id = tombol.dataset.id;

    if (tombol.dataset.action === 'edit') {
      editPelanggan(id, tombol);
    }

    if (tombol.dataset.action === 'hapus') {
      idHapus = id;

      $('hapusError').hidden = true;

      $('pesanModalHapus').textContent =
        `Apakah kamu yakin ingin menghapus pelanggan "${tombol.dataset.nama}"?`;

      bukaModal(modalHapus);
    }
  });

  // ========================================
  // 12. DELETE - HAPUS TANPA RELOAD
  // ========================================

  tombolHapus.addEventListener('click', async () => {
    if (isDeleting || !idHapus) return;

    let berhasil = false;

    isDeleting = true;

    tombolHapus.disabled = true;
    tombolHapus.textContent = 'Menghapus...';

    $('batalHapus').disabled = true;
    $('hapusError').hidden = true;

    try {
      const hasil = await requestAPI(
        `${API_URL}/${encodeURIComponent(idHapus)}`,
        { method: 'DELETE' }
      );

      berhasil = true;

      tampilkanToast(
        hasil.pesan || 'Pelanggan berhasil dihapus.'
      );

    } catch (error) {
      $('hapusError').textContent = error.message;
      $('hapusError').hidden = false;

      tampilkanToast(error.message, 'error');

    } finally {
      isDeleting = false;

      tombolHapus.disabled = false;
      tombolHapus.textContent = 'Ya, Hapus';

      $('batalHapus').disabled = false;
    }

    if (berhasil) {
      tutupModal(modalHapus);
      idHapus = null;

      await muatPelanggan();
    }
  });

  // ========================================
  // 13. INITIALIZATION
  // ========================================

  setState('idle');
  updateTombol();

  muatPelanggan();
});
