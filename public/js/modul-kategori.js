document.addEventListener('DOMContentLoaded', () => {
    const modal = document.querySelector('#kategori-modal');
    const modalMessage = document.querySelector('#kategori-modal-message');
    const searchInput = document.querySelector('#kategori-search');
    const table = document.querySelector('#kategori-table');
    const noResults = document.querySelector('#kategori-no-results');
    const toast = document.querySelector('#kategori-toast');

    let selectedForm = null;
    let toastTimer;

    // Toast Notification
    function showToast(message, type = 'success') {
        if (!toast) return;

        clearTimeout(toastTimer);

        toast.textContent = message;
        toast.className = `kategori-toast ${type}`;
        toast.hidden = false;

        toastTimer = setTimeout(() => {
            toast.hidden = true;
        }, 5000);
    }

    // Menampilkan pesan dari server
    const feedback = document.querySelector(
        '[data-kategori-feedback]'
    );

    if (feedback) {
        showToast(
            feedback.textContent.trim(),
            feedback.dataset.kategoriFeedback
        );

        feedback.hidden = true;
    }

    // Membuka custom modal
    function openModal(form) {
        if (!modal) return;

        selectedForm = form;

        modalMessage.textContent =
            `Yakin ingin menghapus kategori "${form.dataset.nama}"?`;

        modal.showModal();
    }

    // Event Delegation
    document.addEventListener('click', (event) => {
        const deleteButton = event.target.closest(
            '[data-kategori-delete]'
        );

        const cancelButton = event.target.closest(
            '[data-kategori-cancel]'
        );

        const confirmButton = event.target.closest(
            '[data-kategori-confirm]'
        );

        if (deleteButton && modal) {
            event.preventDefault();

            const form = deleteButton.closest('.delete-form');

            if (form) {
                openModal(form);
            }
        }

        if (cancelButton && modal) {
            modal.close();
            selectedForm = null;
        }

        if (confirmButton && selectedForm) {
            const form = selectedForm;

            selectedForm = null;
            modal.close();

            HTMLFormElement.prototype.submit.call(form);
        }
    });

    // Menangani penghapusan melalui keyboard
    document.addEventListener('submit', (event) => {
        const form = event.target.closest('.delete-form');

        if (form && modal) {
            event.preventDefault();
            openModal(form);
        }
    });

    if (modal) {
        modal.addEventListener('close', () => {
            selectedForm = null;
        });
    }

    // Live Search
    if (searchInput && table) {
        searchInput.addEventListener('input', () => {
            const keyword = searchInput.value
                .trim()
                .toLowerCase();

            const rows = table.querySelectorAll(
                '[data-kategori-row]'
            );

            let visibleCount = 0;

            rows.forEach((row) => {
                const content = Array.from(row.cells)
                    .slice(0, 3)
                    .map(cell => cell.textContent)
                    .join(' ')
                    .toLowerCase();

                const match = content.includes(keyword);

                row.hidden = !match;

                if (match) {
                    visibleCount++;
                }
            });

            noResults.hidden =
                rows.length === 0 || visibleCount > 0;
        });
    }
});

// VALIDASI FORM TAMBAH DAN EDIT KATEGORI

document.addEventListener('DOMContentLoaded', () => {

    const form = document.querySelector('#kategori-form');

    if (!form) return;

    const nama = form.querySelector('#nama');
    const deskripsi = form.querySelector('#deskripsi');

    const namaFeedback =
        form.querySelector('#nama-feedback');

    const deskripsiFeedback =
        form.querySelector('#deskripsi-feedback');

    if (!nama || !deskripsi || !namaFeedback || !deskripsiFeedback) {
        return;
    }

    // Pola Regular Expression
    const regexNama =
        /^[\p{L}\p{N}][\p{L}\p{N} &'()-]{1,99}$/u;

    const regexDeskripsi = /^[^<>]{0,500}$/u;

    // Mengatur indikator visual dan pesan
    function setFeedback(input, feedback, valid, message) {

        input.classList.toggle('is-valid', valid);
        input.classList.toggle('is-invalid', !valid);

        feedback.classList.toggle('valid', valid);
        feedback.classList.toggle('invalid', !valid);

        input.setAttribute('aria-invalid', String(!valid));

        // Menampilkan pesan secara aman
        feedback.textContent = message;
    }

    // Validasi nama kategori
    function validateNama() {

        const value = nama.value.trim();

        const valid =
            value.length >= 2 &&
            value.length <= 100 &&
            regexNama.test(value);

        setFeedback(
            nama,
            namaFeedback,
            valid,
            valid
                ? 'Nama kategori valid.'
                : 'Nama harus 2-100 karakter dan tidak mengandung simbol terlarang.'
        );

        return valid;
    }

    // Validasi deskripsi kategori
    function validateDeskripsi() {

        const value = deskripsi.value;

        const valid =
            value.length <= 500 &&
            regexDeskripsi.test(value);

        setFeedback(
            deskripsi,
            deskripsiFeedback,
            valid,
            valid
                ? 'Deskripsi valid.'
                : 'Deskripsi maksimal 500 karakter dan tidak boleh mengandung tanda kurung sudut.'
        );

        return valid;
    }

    // Validasi saat pengguna mengetik
    nama.addEventListener('input', validateNama);

    deskripsi.addEventListener(
        'input',
        validateDeskripsi
    );

    // Validasi sebelum form dikirim
    form.addEventListener('submit', (event) => {

        const namaValid = validateNama();
        const deskripsiValid = validateDeskripsi();

        if (!namaValid || !deskripsiValid) {

            event.preventDefault();

            if (!namaValid) {
                nama.focus();
            } else {
                deskripsi.focus();
            }
        }
    });

    // Aktifkan validasi kustom JavaScript
    form.noValidate = true;

});