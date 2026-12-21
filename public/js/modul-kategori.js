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

    const tbody = document.querySelector('#kategori-tbody');
    const modal = document.querySelector('#kategori-modal');
    const modalMessage = document.querySelector('#kategori-modal-message');
    const searchInput = document.querySelector('#kategori-search');
    const noResults = document.querySelector('#kategori-no-results');
    const toast = document.querySelector('#kategori-toast');

    if (!tbody || !modal) return;

    const cancelButton = modal.querySelector('[data-kategori-cancel]');
    const confirmButton = modal.querySelector('[data-kategori-confirm]');

    let selectedForm = null;
    let previousFocus = null;
    let toastTimer;

    // CUSTOM MODAL BERBASIS CLASSLIST
    function openModal(form) {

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

    // TOMBOL BATAL
    cancelButton.addEventListener('click', closeModal);

    // TOMBOL KONFIRMASI
    confirmButton.addEventListener('click', () => {

        if (!selectedForm) return;

        const form = selectedForm;

        closeModal();

        HTMLFormElement.prototype.submit.call(form);
    });

    // KLIK AREA LUAR MODAL
    modal.addEventListener('click', (event) => {

        if (event.target === modal) {
            closeModal();
        }
    });

    // TOMBOL ESCAPE DAN NAVIGASI KEYBOARD
    document.addEventListener('keydown', (event) => {

        if (!modal.classList.contains('is-open')) return;

        if (event.key === 'Escape') {
            event.preventDefault();
            closeModal();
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

    // LIVE SEARCH
    if (searchInput && noResults) {

        searchInput.addEventListener('input', () => {

            const keyword = searchInput.value
                .trim()
                .toLowerCase();

            const rows = tbody.querySelectorAll(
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