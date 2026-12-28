document.addEventListener('DOMContentLoaded', () => {

  const $ = id => document.getElementById(id);

  const tableBody = $('menuTableBody');
  const form = $('menuApiForm');
  const formModal = $('menuFormModal');
  const deleteModal = $('menuDeleteModal');

  let editId = null;
  let deleteId = null;
  let submitting = false;
  let deleting = false;
  let formReady = false;
  let searchTimer;
  let toastTimer;
  let requestId = 0;
  let formRequestId = 0;

  // ============================
  // FETCH API
  // ============================

  async function request(url, options = {}) {

    const res = await fetch(url, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options.headers || {})
      }
    });

    let result;

    try {
      result = await res.json();
    } catch {
      throw new Error('Respons server tidak valid.');
    }

    if (!res.ok || result.sukses !== true) {
      throw new Error(result.pesan || 'Permintaan gagal.');
    }

    return result;
  }

  // ============================
  // LIMA UI STATE
  // ============================

  function setState(state, message) {

    $('menuState').dataset.state = state;
    $('menuStateMessage').textContent = message;

    $('menuSpinner').hidden = state !== 'loading';
    $('menuLoad').hidden = state !== 'idle';
    $('menuRetry').hidden = state !== 'error';

    $('menuTableContainer').hidden = state !== 'success';

    if (state !== 'success') {
      $('menuTotal').textContent = '0 Menu';
    }
  }

  // ============================
  // TOAST
  // ============================

  function hideToast() {
    clearTimeout(toastTimer);
    $('menuToast').classList.remove('menu-toast-visible');
    $('menuToast').hidden = true;
  }

  function showToast(message) {

    clearTimeout(toastTimer);

    $('menuToastMessage').textContent = message;
    $('menuToast').hidden = false;
    $('menuToast').classList.add('menu-toast-visible');

    toastTimer = setTimeout(hideToast, 4000);
  }

  $('menuToastClose').addEventListener('click', hideToast);

  // ============================
  // CUSTOM MODAL
  // ============================

  function openModal(modal) {
    modal.classList.add('menu-modal-open');

    if (!modal.open) {
      modal.showModal();
    }
  }

  function closeModal(modal) {
    modal.classList.remove('menu-modal-open');

    if (modal.open) {
      modal.close();
    }
  }

  [formModal, deleteModal].forEach(modal => {

    function safeClose() {

      if (modal === formModal && !submitting) {
        formRequestId++;
        closeModal(modal);
      }

      if (modal === deleteModal && !deleting) {
        closeModal(modal);
      }
    }

    modal.addEventListener('cancel', event => {
      event.preventDefault();
      safeClose();
    });

    modal.addEventListener('click', event => {

      if (event.target !== modal) return;

      const rect = modal.getBoundingClientRect();

      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      ) {
        safeClose();
      }
    });

  });

  // ============================
  // SAFE DOM RENDERING
  // ============================

  function renderMenus(menus) {

    const fragment = document.createDocumentFragment();

    menus.forEach((menu, index) => {

      const row = document.createElement('tr');

      function addCell(label, value, className) {

        const td = document.createElement('td');
        td.dataset.label = label;

        const span = document.createElement('span');
        span.textContent = String(value ?? '');

        if (className) span.className = className;

        td.appendChild(span);
        row.appendChild(td);

        return td;
      }

      addCell('No', index + 1);

      const photoCell = addCell('Foto', '');
      const photoBox = document.createElement('div');
      photoBox.className = 'menu-image-box';

      const fallback = document.createElement('span');
      fallback.className = 'menu-no-image';
      fallback.textContent = '☕';

      if (
        typeof menu.gambar === 'string' &&
        /^\/images\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i
          .test(menu.gambar)
      ) {

        const img = document.createElement('img');

        img.src = menu.gambar;
        img.alt = String(menu.nama);
        img.loading = 'lazy';
        fallback.hidden = true;

        img.addEventListener('error', () => {
          img.hidden = true;
          fallback.hidden = false;
        });

        photoBox.appendChild(img);
      }

      photoBox.appendChild(fallback);
      photoCell.replaceChildren(photoBox);

      addCell('Nama Menu', menu.nama, 'menu-name');

      addCell(
        'Kategori',
        menu.nama_kategori || 'Tanpa Kategori',
        'menu-category'
      );

      addCell(
        'Harga',
        'Rp ' + Number(menu.harga).toLocaleString('id-ID'),
        'menu-price'
      );

      addCell('Stok', menu.stok, 'menu-stock');

      const actionCell = addCell('Aksi', '');
      const actions = document.createElement('div');

      actions.className = 'menu-actions';

      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'menu-btn-edit';
      edit.dataset.action = 'edit';
      edit.dataset.id = String(menu.id);
      edit.textContent = 'Edit';

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'menu-btn-delete';
      remove.dataset.action = 'delete';
      remove.dataset.id = String(menu.id);
      remove.dataset.name = menu.nama;
      remove.textContent = 'Hapus';

      actions.append(edit, remove);
      actionCell.replaceChildren(actions);

      fragment.appendChild(row);
    });

    tableBody.replaceChildren(fragment);
  }

  // ============================
  // GET DAN LIVE SEARCH
  // ============================

  async function loadMenus() {

    const currentRequest = ++requestId;

    const q = $('menuSearch').value.trim();

    setState('loading', 'Sedang memuat data menu...');

    try {

      const result = await request(
        '/api/menu?q=' + encodeURIComponent(q)
      );

      if (currentRequest !== requestId) return;

      renderMenus(result.data);

      if (result.data.length === 0) {

        setState('empty', 'Menu tidak ditemukan.');

      } else {

        setState(
          'success',
          `Menampilkan ${result.total} menu.`
        );
      }

      $('menuTotal').textContent = `${result.total} Menu`;

    } catch (error) {

      if (currentRequest !== requestId) return;

      tableBody.replaceChildren();

      setState('error', error.message);

    } finally {

      if (currentRequest === requestId) {
        $('menuSpinner').hidden = true;
      }
    }
  }

  $('menuLoad').addEventListener('click', loadMenus);
  $('menuRetry').addEventListener('click', loadMenus);

  $('menuSearch').addEventListener('input', () => {
    clearTimeout(searchTimer);
    requestId++;
    searchTimer = setTimeout(loadMenus, 350);
  });

  // ============================
  // VALIDASI REGEX
  // ============================

  const rules = {

    nama: value =>
      /^[\p{L}\p{N}][\p{L}\p{N}\s.,'’&()\-]{1,99}$/u
        .test(value),

    kategori_id: value =>
      /^[1-9]\d*$/.test(value),

    harga: value =>
      /^(0|[1-9]\d{0,7})(\.\d{1,2})?$/.test(value),

    stok: value =>
      /^(0|[1-9]\d*)$/.test(value) &&
      Number(value) <= 2147483647,

    gambar: value =>
      value === '' ||
      /^\/images\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i
        .test(value)
  };

  const errors = {
    nama: 'Nama menu harus 2–100 karakter dan berformat valid.',
    kategori_id: 'Kategori wajib dipilih.',
    harga: 'Harga tidak valid.',
    stok: 'Stok harus bilangan bulat minimal 0.',
    gambar: 'Alamat gambar tidak valid.'
  };

  function validateField(field) {

    const rule = rules[field.name];

    if (!rule) return true;

    const valid =
      rule(field.value.trim()) && !field.validity.badInput;

    field.classList.toggle('menu-input-valid', valid);
    field.classList.toggle('menu-input-invalid', !valid);

    field.setAttribute('aria-invalid', String(!valid));

    const feedback = $(`${field.name}Feedback`);

    if (feedback) {

      feedback.textContent =
        valid ? 'Input valid.' : errors[field.name];

      feedback.classList.toggle('menu-feedback-valid', valid);

      feedback.classList.toggle(
        'menu-feedback-invalid', !valid
      );
    }

    return valid;
  }

  ['input', 'change'].forEach(type => {

    form.addEventListener(type, event => {

      const field = event.target.closest('input, select');

      if (field) validateField(field);
    });

  });

  function clearValidation() {

    form.querySelectorAll('input, select').forEach(field => {

      field.classList.remove(
        'menu-input-valid',
        'menu-input-invalid'
      );

      field.removeAttribute('aria-invalid');

      const feedback = $(`${field.name}Feedback`);

      if (feedback) feedback.textContent = '';
    });
  }

  // ============================
  // FORM TAMBAH DAN EDIT
  // ============================

  async function openForm(id = null) {

    const currentRequest = ++formRequestId;

    editId = id;
    formReady = false;

    form.reset();
    clearValidation();

    $('menuFormRetry').hidden = true;
    $('menuFormTitle').textContent =
      id ? 'Edit Menu' : 'Tambah Menu';

    $('menuFormStatus').textContent = 'Memuat formulir...';
    $('menuSubmit').disabled = true;

    form.hidden = true;

    openModal(formModal);

    try {

      const [categories, detail] = await Promise.all([

        request('/api/kategori'),

        id
          ? request(`/api/menu/${id}`)
          : Promise.resolve(null)

      ]);

      if (currentRequest !== formRequestId) return;

      const fragment = document.createDocumentFragment();

      const placeholder = document.createElement('option');

      placeholder.value = '';
      placeholder.textContent = '-- Pilih Kategori --';

      fragment.appendChild(placeholder);

      categories.data.forEach(category => {

        const option = document.createElement('option');

        option.value = String(category.id);
        option.textContent = category.nama;

        fragment.appendChild(option);
      });

      $('kategori_id').replaceChildren(fragment);

      if (detail) {

        $('nama').value = detail.data.nama;
        $('kategori_id').value = detail.data.kategori_id;
        $('harga').value = detail.data.harga;
        $('stok').value = detail.data.stok;
        $('gambar').value = detail.data.gambar || '';
      }

      form.hidden = false;

      formReady = categories.data.length > 0;

      $('menuFormStatus').textContent = formReady
        ? ''
        : 'Belum ada kategori. Tambahkan kategori terlebih dahulu.';

    } catch (error) {

      if (currentRequest !== formRequestId) return;

      $('menuFormStatus').textContent = error.message;
      $('menuFormRetry').hidden = false;

    } finally {

      if (currentRequest === formRequestId) {
        $('menuSubmit').disabled = !formReady;
      }
    }
  }

  $('menuTambah').addEventListener('click', () => openForm());

  $('menuFormRetry').addEventListener('click', () => {
    openForm(editId);
  });

  $('menuFormCancel').addEventListener('click', () => {
    if (!submitting) {
      formRequestId++;
      closeModal(formModal);
    }
  });

  // ============================
  // POST DAN PUT ZERO RELOAD
  // ============================

  form.addEventListener('submit', async event => {

    event.preventDefault();

    if (submitting || !formReady) return;

    const fields = [...form.querySelectorAll('input, select')];

    const valid = fields.map(validateField).every(Boolean);

    if (!valid) {
      $('menuFormStatus').textContent =
        'Periksa kembali input yang belum valid.';
      return;
    }

    const data = {
      nama: $('nama').value.trim(),
      kategori_id: Number($('kategori_id').value),
      harga: $('harga').value.trim(),
      stok: Number($('stok').value),
      gambar: $('gambar').value.trim()
    };

    submitting = true;
    $('menuSubmit').disabled = true;
    $('menuFormCancel').disabled = true;

    $('menuSubmit').textContent = 'Menyimpan...';

    try {

      const result = await request(
        editId ? `/api/menu/${editId}` : '/api/menu',
        {
          method: editId ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(data)
        }
      );

      closeModal(formModal);
      showToast(result.pesan);

      await loadMenus();

    } catch (error) {

      $('menuFormStatus').textContent = error.message;

    } finally {

      submitting = false;

      $('menuSubmit').disabled = !formReady;
      $('menuFormCancel').disabled = false;
      $('menuSubmit').textContent = 'Simpan';
    }
  });

  // ============================
  // EVENT DELEGATION
  // ============================

  tableBody.addEventListener('click', event => {

    const button = event.target.closest('button[data-action]');

    if (!button || !tableBody.contains(button)) return;

    const id = Number(button.dataset.id);

    if (!Number.isSafeInteger(id) || id <= 0) return;

    if (button.dataset.action === 'edit') {

      openForm(id);

    } else if (button.dataset.action === 'delete') {

      deleteId = id;

      $('menuDeleteStatus').textContent = '';

      $('menuModalMessage').textContent =
        `Yakin ingin menghapus menu "${button.dataset.name}"?`;

      openModal(deleteModal);
    }
  });

  // ============================
  // DELETE ZERO RELOAD
  // ============================

  $('menuCancelDelete').addEventListener('click', () => {

    if (!deleting) {
      closeModal(deleteModal);
    }
  });

  $('menuConfirmDelete').addEventListener('click', async () => {

    if (!deleteId || deleting) return;

    deleting = true;

    $('menuConfirmDelete').disabled = true;
    $('menuCancelDelete').disabled = true;

    $('menuConfirmDelete').textContent = 'Menghapus...';

    try {

      const result = await request(`/api/menu/${deleteId}`, {
        method: 'DELETE'
      });

      deleteId = null;

      closeModal(deleteModal);

      showToast(result.pesan);

      await loadMenus();

    } catch (error) {

      $('menuDeleteStatus').textContent = error.message;

    } finally {

      deleting = false;

      $('menuConfirmDelete').disabled = false;
      $('menuCancelDelete').disabled = false;

      $('menuConfirmDelete').textContent = 'Ya, Hapus';
    }
  });

  // INITIAL IDLE STATE
  setState('idle', 'Klik Muat Menu untuk menampilkan data.');

});