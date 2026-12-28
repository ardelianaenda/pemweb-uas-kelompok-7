// VALIDASI FORM TAMBAH DAN EDIT KATEGORI
document.addEventListener('DOMContentLoaded', () => {

    const tbody = document.querySelector('#kategori-tbody');
    const modal = document.querySelector('#kategori-modal');
    const modalMessage = document.querySelector('#kategori-modal-message');
    const searchInput = document.querySelector('#kategori-search');
    const toast = document.querySelector('#kategori-toast');

    if (!tbody || !modal) return;

    const cancelButton = modal.querySelector('[data-kategori-cancel]');
    const confirmButton = modal.querySelector('[data-kategori-confirm]');

    let selectedForm = null;
    let previousFocus = null;
    let toastTimer;

    // CUSTOM MODAL BERBASIS CLASSLIST
    function openModal(form) {
        if (confirmButton.disabled) return;
        confirmButton.textContent = 'Ya, Hapus';

        selectedForm = form;
        previousFocus = document.activeElement;

        modalMessage.textContent =
            `Yakin ingin menghapus kategori "${form.dataset.nama}"?`;

        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');

        cancelButton.focus();
    }

    function closeModal() {

        modal.classList.remove('is-open');

        selectedForm = null;

        if (previousFocus) {
            previousFocus.focus();
        }

        modal.setAttribute('aria-hidden', 'true');
    }

    // EVENT DELEGATION PADA TBODY
    tbody.addEventListener('click', (event) => {

        const button = event.target.closest(
            '[data-kategori-delete]'
        );

        if (!button || !tbody.contains(button)) return;

        const form = button.closest('.delete-form');

        if (form) {
            openModal(form);
        }
    });

    tbody.addEventListener('submit', (event) => {
    const form = event.target.closest('.delete-form');

    if (!form || !tbody.contains(form)) return;

    event.preventDefault();

    openModal(form);
});

    // TOMBOL BATAL
    cancelButton.addEventListener('click', closeModal);

    // TOMBOL KONFIRMASI
    confirmButton.addEventListener('click', async () => {
    if (!selectedForm || confirmButton.disabled) return;

    const id = selectedForm.dataset.id;
    let berhasil = false;

    confirmButton.disabled = true;
    cancelButton.disabled = true;
    confirmButton.textContent = 'Menghapus...';

    try {
        const res = await fetch(
            `/api/kategori/${encodeURIComponent(id)}`,
            {
                method: 'DELETE'
            }
        );

        const hasil = await res.json().catch(() => ({}));

        if (!res.ok) {
            throw new Error(
                hasil.pesan || `HTTP Error ${res.status}`
            );
        }

        berhasil = true;

        closeModal();

        showToast(hasil.pesan || 'Kategori berhasil dihapus.');

        await muatKategori(searchInput.value.trim());

    } catch (error) {
        console.error(error);

        const pesan = error instanceof TypeError
            ? 'Koneksi gagal. Silakan coba lagi.'
            : error.message;

        modalMessage.textContent = pesan;

        showToast(pesan, 'error');

    } finally {
        confirmButton.disabled = false;
        cancelButton.disabled = false;

        confirmButton.textContent = berhasil
            ? 'Ya, Hapus'
            : 'Coba Lagi';
    }
});

    // KLIK AREA LUAR MODAL
    modal.addEventListener('click', (event) => {
    if (
        event.target === modal &&
        !confirmButton.disabled
    ) {
        closeModal();
    }
});

    // TOMBOL ESCAPE DAN NAVIGASI KEYBOARD
    document.addEventListener('keydown', (event) => {

        if (!modal.classList.contains('is-open')) return;

        if (event.key === 'Escape') {
    event.preventDefault();

    if (!confirmButton.disabled) {
        closeModal();
    }
}

        if (event.key === 'Tab') {

            if (event.shiftKey && document.activeElement === cancelButton) {
                event.preventDefault();
                confirmButton.focus();
            } else if (!event.shiftKey && document.activeElement === confirmButton) {
                event.preventDefault();
                cancelButton.focus();
            }
        }
    });

    // TOAST NOTIFICATION BERBASIS CLASSLIST
    function showToast(message, type = 'success') {

        if (!toast) return;

        clearTimeout(toastTimer);

        toast.textContent = message;

        toast.classList.remove('success', 'error');

        toast.classList.add(
            type === 'error' ? 'error' : 'success'
        );

        toast.classList.add('is-visible');

        toastTimer = setTimeout(() => {
            toast.classList.remove('is-visible');
        }, 5000);
    }

    const feedback = document.querySelector(
        '[data-kategori-feedback]'
    );

    if (feedback) {

        showToast(
            feedback.textContent.trim(),
            feedback.dataset.kategoriFeedback
        );

        feedback.remove();
    }
    // RENDER DATA KATEGORI
    function renderKategori(data) {
        const fragment = document.createDocumentFragment();

        data.forEach((item, index) => {
            const row = document.createElement('tr');

            row.dataset.kategoriRow = '';

            const values = [
                index + 1,
                item.nama,
                item.deskripsi || '-'
            ];

            values.forEach((value) => {
                const cell = document.createElement('td');
                cell.textContent = value;
                row.appendChild(cell);
            });

            const actionCell = document.createElement('td');
            const actions = document.createElement('div');

            actions.className = 'category-action-buttons';

            const editLink = document.createElement('a');
            editLink.className = 'btn-edit';
            editLink.textContent = 'Edit';
            editLink.href = `/kategori/edit/${encodeURIComponent(item.id)}`;
            editLink.dataset.kategoriEdit = '';
            editLink.dataset.id = item.id;

            const form = document.createElement('form');
            form.className = 'delete-form';
            form.method = 'POST';
            form.action = `/kategori/hapus/${encodeURIComponent(item.id)}`;
            form.dataset.nama = item.nama;
            form.dataset.id = item.id;

            const deleteButton = document.createElement('button');
            deleteButton.type = 'button';
            deleteButton.className = 'btn-delete';
            deleteButton.dataset.kategoriDelete = '';
            deleteButton.textContent = 'Hapus';

            form.appendChild(deleteButton);
            actions.append(editLink, form);
            actionCell.appendChild(actions);
            row.appendChild(actionCell);

            fragment.appendChild(row);
        });

        tbody.replaceChildren(fragment);

    }
    // UI STATE
    const stateElement = document.querySelector('#kategori-state');
    const spinner = document.querySelector('#kategori-spinner');
    const retryButton = document.querySelector('#kategori-retry');

    function setState(state, message) {
        stateElement.dataset.state = state;
        stateElement.textContent = message;

        spinner.hidden = state !== 'loading';
        retryButton.hidden = state !== 'error';
    }

    // FETCH API
    let requestId = 0;

    async function muatKategori(q = '') {
        const currentRequest = ++requestId;

        setState('loading', 'Memuat data kategori...');
        tbody.setAttribute('aria-busy', 'true');
        tbody.replaceChildren();

    try {
        const res = await fetch(
            `/api/kategori?q=${encodeURIComponent(q)}`
        );

        const hasil = await res.json().catch(() => ({}));

        if (!res.ok) {
            throw new Error(
                hasil.pesan || `HTTP Error ${res.status}`
            );
        }

        if (currentRequest !== requestId) return;

        if (!Array.isArray(hasil.data)) {
            throw new Error('Format data tidak valid.');
        }

        renderKategori(hasil.data);

        if (hasil.data.length === 0) {
            setState('empty', 'Kategori tidak ditemukan.');
        } else {
            setState(
                'success',
                `${hasil.total} kategori berhasil dimuat.`
            );
        }

    } catch (error) {
        if (currentRequest !== requestId) return;

        console.error(error);

        setState(
            'error',
            'Gagal memuat data kategori. Silakan coba lagi.'
        );

    } finally {
        if (currentRequest === requestId) {
            spinner.hidden = true;
            tbody.setAttribute('aria-busy', 'false');
        }
    }
}

// RETRY
retryButton.addEventListener('click', () => {
    muatKategori(searchInput.value.trim());
});

// LIVE SEARCH DENGAN DEBOUNCE
let searchTimer;

searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);

    searchTimer = setTimeout(() => {
        muatKategori(searchInput.value.trim());
    }, 300);
});

// MEMUAT DATA PERTAMA KALI
muatKategori();
// FORM TAMBAH KATEGORI
const formPanel = document.querySelector('#kategori-form-panel');
const addButton = document.querySelector('#kategori-add');
const kategoriForm = document.querySelector('#kategori-form');

const namaInput = document.querySelector('#nama');
const deskripsiInput = document.querySelector('#deskripsi');

const namaFeedback = document.querySelector('#nama-feedback');
const deskripsiFeedback = document.querySelector('#deskripsi-feedback');

const formCancel = document.querySelector('#kategori-form-cancel');
const formSubmit = document.querySelector('#kategori-form-submit');
const formStatus = document.querySelector('#kategori-form-status');
const formTitle = document.querySelector('#kategori-form-title');
const detailRetry = document.querySelector('#kategori-detail-retry');

let editingId = null;
let formBusy = false;
// REGEX VALIDASI
const regexNama = /^\S[\s\S]{0,99}$/;
const regexDeskripsi = /^[\s\S]{0,500}$/;
function tampilkanValidasi(input, feedback, valid, pesan) {
    input.classList.toggle('is-valid', valid);
    input.classList.toggle('is-invalid', !valid);

    feedback.classList.toggle('valid', valid);
    feedback.classList.toggle('invalid', !valid);

    input.setAttribute('aria-invalid', String(!valid));

    feedback.textContent = pesan;
}

function validasiNama() {
    const nama = namaInput.value.trim();

    const valid = regexNama.test(nama);

    tampilkanValidasi(
        namaInput,
        namaFeedback,
        valid,
        valid
            ? 'Nama kategori valid.'
            : 'Nama wajib diisi, maksimal 100 karakter.'
    );

    return valid;
}

function validasiDeskripsi() {
    const deskripsi = deskripsiInput.value.trim();

    const valid = regexDeskripsi.test(deskripsi);

    tampilkanValidasi(
        deskripsiInput,
        deskripsiFeedback,
        valid,
        valid
            ? 'Deskripsi valid.'
            : 'Deskripsi maksimal 500 karakter.'
    );

    return valid;
}

namaInput.addEventListener('input', validasiNama);

deskripsiInput.addEventListener('input', validasiDeskripsi);
function resetValidasi() {
    [namaInput, deskripsiInput].forEach((input) => {
        input.classList.remove('is-valid', 'is-invalid');
        input.removeAttribute('aria-invalid');
    });

    [namaFeedback, deskripsiFeedback].forEach((feedback) => {
        feedback.textContent = '';
        feedback.classList.remove('valid', 'invalid');
    });

    formStatus.textContent = '';
    formStatus.removeAttribute('data-state');
}

function bukaFormTambah() {
    if (formBusy) return;

    editingId = null;

    kategoriForm.reset();
    resetValidasi();

    formTitle.textContent = 'Tambah Kategori';
    formSubmit.textContent = 'Simpan Kategori';

    namaInput.disabled = false;
    deskripsiInput.disabled = false;
    formSubmit.disabled = false;

    detailRetry.hidden = true;
    formPanel.hidden = false;

    addButton.setAttribute('aria-expanded', 'true');

    namaInput.focus();
}

function tutupFormKategori() {
    formPanel.hidden = true;

    addButton.setAttribute('aria-expanded', 'false');
}

addButton.addEventListener('click', bukaFormTambah);

formCancel.addEventListener('click', tutupFormKategori);
// POST FETCH API
// POST DAN PUT FETCH API
kategoriForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (formBusy || formSubmit.disabled) return;

    const namaValid = validasiNama();
    const deskripsiValid = validasiDeskripsi();

    if (!namaValid || !deskripsiValid) {
        formStatus.dataset.state = 'error';
        formStatus.textContent = 'Periksa kembali input kategori.';
        return;
    }

    const payload = {
        nama: namaInput.value.trim(),
        deskripsi: deskripsiInput.value.trim()
    };

    const isEdit = editingId !== null;

    const endpoint = isEdit
        ? `/api/kategori/${encodeURIComponent(editingId)}`
        : '/api/kategori';

    const method = isEdit ? 'PUT' : 'POST';

    formBusy = true;

    formSubmit.disabled = true;
    formCancel.disabled = true;
    addButton.disabled = true;

    namaInput.disabled = true;
    deskripsiInput.disabled = true;

    formSubmit.textContent = 'Menyimpan...';

    formStatus.dataset.state = 'loading';
    formStatus.textContent = 'Sedang menyimpan kategori...';

    try {
        const res = await fetch(endpoint, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const hasil = await res.json().catch(() => ({}));

        if (!res.ok) {
            throw new Error(
                hasil.pesan || `HTTP Error ${res.status}`
            );
        }

        tutupFormKategori();

        showToast(hasil.pesan || 'Data berhasil disimpan.');

        clearTimeout(searchTimer);
        searchInput.value = '';

        await muatKategori();

    } catch (error) {
        console.error(error);

        const pesan = error instanceof TypeError
            ? 'Koneksi gagal. Silakan periksa data sebelum mencoba lagi.'
            : error.message;

        formStatus.dataset.state = 'error';
        formStatus.textContent = pesan;

        showToast(pesan, 'error');

    } finally {
        formBusy = false;

        formSubmit.disabled = false;
        formCancel.disabled = false;
        addButton.disabled = false;

        namaInput.disabled = false;
        deskripsiInput.disabled = false;

        formSubmit.textContent = isEdit
            ? 'Simpan Perubahan'
            : 'Simpan Kategori';
    }
});
// GET DETAIL UNTUK EDIT
async function bukaFormEdit(id) {
    if (formBusy) return;

    formBusy = true;
    editingId = id;

    let berhasil = false;

    kategoriForm.reset();
    resetValidasi();

    formTitle.textContent = 'Edit Kategori';
    formPanel.hidden = false;

    detailRetry.hidden = true;

    formSubmit.disabled = true;
    formCancel.disabled = true;
    addButton.disabled = true;

    namaInput.disabled = true;
    deskripsiInput.disabled = true;

    formSubmit.textContent = 'Memuat...';

    formStatus.dataset.state = 'loading';
    formStatus.textContent = 'Memuat detail kategori...';

    try {
        const res = await fetch(
            `/api/kategori/${encodeURIComponent(id)}`
        );

        const hasil = await res.json().catch(() => ({}));

        if (!res.ok) {
            throw new Error(
                hasil.pesan || `HTTP Error ${res.status}`
            );
        }

        if (!hasil.data) {
            throw new Error('Data kategori tidak tersedia.');
        }

        namaInput.value = hasil.data.nama;
        deskripsiInput.value = hasil.data.deskripsi || '';

        berhasil = true;

        formStatus.textContent = '';
        formStatus.removeAttribute('data-state');

    } catch (error) {
        console.error(error);

        formStatus.dataset.state = 'error';

        formStatus.textContent = error instanceof TypeError
            ? 'Gagal memuat detail. Silakan coba lagi.'
            : error.message;

        detailRetry.hidden = false;

    } finally {
        formBusy = false;

        formSubmit.disabled = !berhasil;
        formCancel.disabled = false;
        addButton.disabled = false;

        namaInput.disabled = !berhasil;
        deskripsiInput.disabled = !berhasil;

        formSubmit.textContent = 'Simpan Perubahan';
    }
}
// EVENT DELEGATION EDIT
tbody.addEventListener('click', (event) => {
    const button = event.target.closest(
        '[data-kategori-edit]'
    );

    if (!button || !tbody.contains(button)) return;

    event.preventDefault();

    bukaFormEdit(button.dataset.id);
});

// RETRY GET DETAIL
detailRetry.addEventListener('click', () => {
    if (editingId !== null) {
        bukaFormEdit(editingId);
    }
});
});