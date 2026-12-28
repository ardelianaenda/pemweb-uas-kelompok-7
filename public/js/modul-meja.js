document.addEventListener('DOMContentLoaded', () => {

  const API = '/api/meja';

  const tableBody = document.getElementById('mejaTableBody');

  // Script hanya berjalan pada halaman utama Meja
  if (!tableBody) return;

  const search = document.getElementById('mejaSearch');
  const total = document.getElementById('mejaTotal');
  const listState = document.getElementById('mejaListState');
  const retry = document.getElementById('mejaRetry');

  const tambah = document.getElementById('mejaTambah');
  const formCard = document.getElementById('mejaFormCard');
  const formTitle = document.getElementById('mejaFormTitle');
  const form = document.getElementById('formMeja');
  const formState = document.getElementById('mejaFormState');
  const formRetry = document.getElementById('mejaFormRetry');
  const formCancel = document.getElementById('mejaFormCancel');
  const submit = document.getElementById('mejaSubmit');

  const nomor = document.getElementById('nomor_meja');
  const kapasitas = document.getElementById('kapasitas');
  const status = document.getElementById('status');

  const modal = document.getElementById('mejaModal');
  const modalMessage = document.getElementById('mejaModalMessage');
  const deleteError = document.getElementById('mejaDeleteError');
  const deleteCancel = document.getElementById('mejaDeleteCancel');
  const deleteConfirm = document.getElementById('mejaDeleteConfirm');

  const toast = document.getElementById('mejaToast');
  const toastMessage = document.getElementById('mejaToastMessage');
  const toastClose = document.getElementById('mejaToastClose');

  let editId = null;
  let deleteId = null;
  let previousFocus = null;

  let formBusy = false;
  let deleteBusy = false;
  let formReady = false;
  let formRetryAction = '';

  let searchTimer;
  let toastTimer;
  let listController = null;

  // =================================================
  // FETCH API DAN PENANGANAN ERROR HTTP
  // =================================================

  async function requestAPI(url, options = {}) {
    const res = await fetch(url, options);

    const hasil = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(
        hasil.pesan || `HTTP Error ${res.status}`
      );
    }

    if (hasil.sukses !== true) {
      throw new Error(
        hasil.pesan || 'Respons server tidak valid.'
      );
    }

    return hasil;
  }

  // =================================================
  // TOAST NOTIFICATION
  // =================================================

  function showToast(message) {
    clearTimeout(toastTimer);

    toastMessage.textContent = message;
    toast.hidden = false;

    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 4000);
  }

  toastClose.addEventListener('click', () => {
    toast.hidden = true;
  });

  // =================================================
  // 5 UI STATE
  // =================================================

  function setListState(state, message) {
    listState.dataset.state = state;
    listState.textContent = message;

    retry.hidden = state !== 'error';
  }

  function setFormState(state, message) {
    formState.dataset.state = state;
    formState.textContent = message;

    formRetry.hidden = state !== 'error';
  }

  // =================================================
  // RENDER DATA AMAN: DOCUMENT FRAGMENT + TEXTCONTENT
  // =================================================

  function renderMeja(data) {
    const fragment = document.createDocumentFragment();

    data.forEach((item) => {
      const tr = document.createElement('tr');

      const idCell = document.createElement('td');
      idCell.textContent = item.id;

      const nomorCell = document.createElement('td');
      const strong = document.createElement('strong');
      strong.textContent = item.nomor_meja;

      nomorCell.appendChild(strong);

      const kapasitasCell = document.createElement('td');
      kapasitasCell.textContent = `${item.kapasitas} orang`;

      const statusCell = document.createElement('td');
      const statusBadge = document.createElement('span');

      const allowedStatus = [
        'tersedia',
        'terisi',
        'reservasi'
      ];

      statusBadge.className = 'meja-status';

      if (allowedStatus.includes(item.status)) {
        statusBadge.classList.add(item.status);
      }

      statusBadge.textContent = item.status;

      statusCell.appendChild(statusBadge);

      const aksiCell = document.createElement('td');
      const actions = document.createElement('div');

      actions.className = 'meja-actions';

      const editButton = document.createElement('button');

      editButton.type = 'button';
      editButton.className = 'meja-btn meja-btn-edit';
      editButton.dataset.mejaAction = 'edit';
      editButton.dataset.id = item.id;
      editButton.textContent = 'Edit';

      const deleteButton = document.createElement('button');

      deleteButton.type = 'button';
      deleteButton.className = 'meja-btn meja-btn-delete';
      deleteButton.dataset.mejaAction = 'hapus';
      deleteButton.dataset.id = item.id;
      deleteButton.dataset.nomor = item.nomor_meja;
      deleteButton.textContent = 'Hapus';

      actions.append(editButton, deleteButton);

      aksiCell.appendChild(actions);

      tr.append(
        idCell,
        nomorCell,
        kapasitasCell,
        statusCell,
        aksiCell
      );

      fragment.appendChild(tr);
    });

    tableBody.replaceChildren(fragment);

    total.textContent = `Total: ${data.length} meja`;
  }

  // =================================================
  // GET DATA DAN LIVE SEARCH
  // =================================================

  async function loadMeja() {

    if (listController) {
      listController.abort();
    }

    const controller = new AbortController();
    listController = controller;

    const keyword = search.value.trim();

    setListState('loading', 'Memuat data meja...');

    try {
      const hasil = await requestAPI(
        `${API}?q=${encodeURIComponent(keyword)}`,
        { signal: controller.signal }
      );

      if (listController !== controller) return;

      if (!Array.isArray(hasil.data)) {
        throw new Error('Format data meja tidak valid.');
      }

      renderMeja(hasil.data);

      if (hasil.data.length === 0) {
        setListState(
          'empty',
          keyword
            ? 'Data meja tidak ditemukan.'
            : 'Belum ada data meja.'
        );
      } else {
        setListState(
          'success',
          `${hasil.data.length} data meja berhasil dimuat.`
        );
      }

    } catch (error) {

      if (
        error.name === 'AbortError' ||
        listController !== controller
      ) {
        return;
      }

      renderMeja([]);

      setListState(
        'error',
        `Gagal memuat data: ${error.message}`
      );

    } finally {

      if (listController === controller) {
        listController = null;
      }
    }
  }

  // DEBOUNCE PENCARIAN
  search.addEventListener('input', () => {
    clearTimeout(searchTimer);

    searchTimer = setTimeout(() => {
      loadMeja();
    }, 300);
  });

  // RETRY GET
  retry.addEventListener('click', loadMeja);

  // =================================================
  // VALIDASI REGEX REAL-TIME
  // =================================================

  function showValidation(input, valid, message) {
    const feedback = document.getElementById(
      `${input.id}-feedback`
    );

    input.classList.toggle('meja-valid', valid);
    input.classList.toggle('meja-invalid', !valid);

    input.setAttribute('aria-invalid', String(!valid));

    feedback.classList.toggle('meja-text-valid', valid);
    feedback.classList.toggle('meja-text-invalid', !valid);

    // Anti-XSS
    feedback.textContent = message;

    return valid;
  }

  function validateNomor() {
    const value = nomor.value.trim();

    const regex =
      /^[A-Za-z0-9]+(?:[- ][A-Za-z0-9]+)*$/;

    const valid =
      regex.test(value) && value.length <= 10;

    return showValidation(
      nomor,
      valid,
      valid
        ? 'Nomor meja valid.'
        : 'Gunakan huruf atau angka, maksimal 10 karakter.'
    );
  }

  function validateKapasitas() {
    const value = kapasitas.value.trim();

    const valid =
      /^[1-9]\d*$/.test(value) &&
      Number.isSafeInteger(Number(value)) &&
      Number(value) <= 2147483647;

    return showValidation(
      kapasitas,
      valid,
      valid
        ? 'Kapasitas valid.'
        : 'Kapasitas harus berupa bilangan bulat positif yang valid.'
    );
  }

  function validateStatus() {
    const valid =
      /^(tersedia|terisi|reservasi)$/.test(status.value);

    return showValidation(
      status,
      valid,
      valid
        ? 'Status meja valid.'
        : 'Status meja tidak valid.'
    );
  }

  nomor.addEventListener('input', validateNomor);
  kapasitas.addEventListener('input', validateKapasitas);
  status.addEventListener('change', validateStatus);

  function resetValidation() {
    [nomor, kapasitas, status].forEach((input) => {
      const feedback = document.getElementById(
        `${input.id}-feedback`
      );

      input.classList.remove(
        'meja-valid',
        'meja-invalid'
      );

      input.removeAttribute('aria-invalid');

      feedback.textContent = '';

      feedback.classList.remove(
        'meja-text-valid',
        'meja-text-invalid'
      );
    });
  }

  // =================================================
  // FORM TAMBAH DAN EDIT
  // =================================================

  function setFormBusy(busy) {
    formBusy = busy;

    submit.disabled = busy || !formReady;
    formCancel.disabled = busy;
    formRetry.disabled = busy;
    tambah.disabled = busy;

    [nomor, kapasitas, status].forEach((input) => {
      input.disabled = busy || !formReady;
    });
  }

  function prepareForm(id = null) {
    editId = id;
    formReady = id === null;

    form.reset();
    resetValidation();

    formCard.hidden = false;

    formTitle.textContent = id === null
      ? 'Tambah Meja'
      : 'Edit Meja';

    submit.textContent = id === null
      ? 'Simpan Meja'
      : 'Simpan Perubahan';

    setFormState('idle', 'Silakan isi data meja.');

    setFormBusy(false);
  }

  function closeForm() {
    formCard.hidden = true;
    editId = null;
    formReady = false;

    form.reset();
    resetValidation();

    tambah.focus();
  }

  tambah.addEventListener('click', () => {
    if (formBusy) return;

    prepareForm();
    nomor.focus();
  });

  formCancel.addEventListener('click', () => {
    if (!formBusy) closeForm();
  });

  // GET DETAIL UNTUK FORM EDIT
  async function loadDetail() {
    if (!editId || formBusy) return;

    formReady = false;

    setFormBusy(true);
    setFormState('loading', 'Memuat detail meja...');

    formRetryAction = 'detail';

    try {
      const hasil = await requestAPI(
        `${API}/${encodeURIComponent(editId)}`
      );

      const data = hasil.data;

      if (!data) {
        throw new Error('Detail meja tidak tersedia.');
      }

      nomor.value = data.nomor_meja;
      kapasitas.value = data.kapasitas;
      status.value = data.status;

      formReady = true;

      setFormState(
        'success',
        'Detail meja berhasil dimuat.'
      );

    } catch (error) {

      setFormState(
        'error',
        error.message
      );

    } finally {
      setFormBusy(false);

      if (formReady) {
        nomor.focus();
      }
    }
  }

  // =================================================
  // POST DAN PUT TANPA RELOAD
  // =================================================

  form.addEventListener('submit', async (event) => {

    event.preventDefault();

    if (formBusy || !formReady) return;

    const nomorValid = validateNomor();
    const kapasitasValid = validateKapasitas();
    const statusValid = validateStatus();

    if (!nomorValid || !kapasitasValid || !statusValid) {
      formRetryAction = 'submit';

      setFormState(
        'error',
        'Periksa kembali data yang kamu masukkan.'
      );

      return;
    }

    const payload = {
      nomor_meja: nomor.value.trim(),
      kapasitas: Number(kapasitas.value),
      status: status.value
    };

    const method = editId === null ? 'POST' : 'PUT';

    const url = editId === null
      ? API
      : `${API}/${encodeURIComponent(editId)}`;

    setFormBusy(true);

    formRetryAction = 'submit';

    setFormState('loading', 'Menyimpan data...');

    try {
      const hasil = await requestAPI(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      setFormState('success', hasil.pesan);

      showToast(hasil.pesan);

      closeForm();

      // Perbarui daftar tanpa reload halaman
      await loadMeja();

    } catch (error) {

      setFormState(
        'error',
        error.message
      );

    } finally {

      setFormBusy(false);
    }
  });

  // RETRY FORM
  formRetry.addEventListener('click', () => {

    if (formBusy) return;

    if (formRetryAction === 'detail') {
      loadDetail();
    } else {
      form.requestSubmit();
    }
  });

  // =================================================
  // CUSTOM MODAL BERBASIS CLASSLIST
  // =================================================

  function openModal(id, nama, button) {
    if (deleteBusy) return;

    deleteId = id;
    previousFocus = button;

    modalMessage.textContent =
      `Apakah kamu yakin ingin menghapus meja ${nama}?`;

    deleteError.hidden = true;
    deleteError.textContent = '';

    deleteConfirm.textContent = 'Ya, Hapus';

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');

    deleteCancel.focus();
  }

  function closeModal(force = false) {
    if (deleteBusy && !force) return;

    modal.classList.remove('is-open');

    if (previousFocus?.isConnected) {
      previousFocus.focus();
    }

    modal.setAttribute('aria-hidden', 'true');

    deleteId = null;
  }

  // EVENT DELEGATION PADA INDUK TABEL
  tableBody.addEventListener('click', (event) => {
    const button = event.target.closest('[data-meja-action]');

    if (!button || !tableBody.contains(button)) return;

    const action = button.dataset.mejaAction;

    if (action === 'edit' && !formBusy) {

      prepareForm(button.dataset.id);

      loadDetail();
    }

    if (action === 'hapus') {

      openModal(
        button.dataset.id,
        button.dataset.nomor,
        button
      );
    }
  });

  // MODAL BATAL DAN KLIK LUAR
  modal.addEventListener('click', (event) => {

    if (event.target === modal) {
      closeModal();
      return;
    }

    const button = event.target.closest('[data-meja-action]');

    if (!button) return;

    if (button.dataset.mejaAction === 'batal') {
      closeModal();
    }

    if (button.dataset.mejaAction === 'konfirmasi') {
      hapusMeja();
    }
  });

  // ESCAPE
  document.addEventListener('keydown', (event) => {
    if (
      event.key === 'Escape' &&
      modal.classList.contains('is-open')
    ) {
      closeModal();
    }
  });

  // =================================================
  // DELETE TANPA RELOAD
  // =================================================

  async function hapusMeja() {

    if (!deleteId || deleteBusy) return;

    deleteBusy = true;

    deleteConfirm.disabled = true;
    deleteCancel.disabled = true;

    deleteConfirm.textContent = 'Menghapus...';

    deleteError.hidden = true;

    try {
      const hasil = await requestAPI(
        `${API}/${encodeURIComponent(deleteId)}`,
        { method: 'DELETE' }
      );

      showToast(hasil.pesan);

      closeModal(true);

      await loadMeja();

    } catch (error) {

      deleteError.textContent = error.message;
      deleteError.hidden = false;

      deleteConfirm.textContent = 'Coba Lagi';

    } finally {

      deleteBusy = false;
      deleteConfirm.disabled = false;
      deleteCancel.disabled = false;

      if (!modal.classList.contains('is-open')) {
        deleteConfirm.textContent = 'Ya, Hapus';
      }
    }
  }

  // INITIAL LOAD
  loadMeja();
});

