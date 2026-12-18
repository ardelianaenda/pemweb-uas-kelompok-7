document.addEventListener("DOMContentLoaded", () => {

  // ==========================
  // CUSTOM MODAL
  // ==========================

  const modal = document.getElementById("menuDeleteModal");
  const message = document.getElementById("menuModalMessage");
  const tableBody = document.querySelector(".menu-table tbody");

  let selectedForm = null;

  function openModal() {

    modal.classList.add("menu-modal-open");

    modal.showModal();

  }

  function closeModal() {

    modal.classList.remove("menu-modal-open");

    if (modal.open) {
      modal.close();
    }

    selectedForm = null;

  }

  // EVENT DELEGATION PADA TABEL

  if (tableBody && modal && message) {

    tableBody.addEventListener("click", (event) => {

      const deleteButton =
        event.target.closest(".menu-btn-delete");

      if (!deleteButton) return;

      selectedForm =
        deleteButton.closest(".menu-delete-form");

      if (!selectedForm) return;

      message.textContent =
        `Apakah kamu yakin ingin menghapus menu "${deleteButton.dataset.menuName}"?`;

      openModal();

    });

  }

  if (modal) {

    modal.addEventListener("click", (event) => {

      const cancelButton =
        event.target.closest("#menuCancelDelete");

      const confirmButton =
        event.target.closest("#menuConfirmDelete");

      if (cancelButton) {
        closeModal();
      }

      if (confirmButton) {

        const form = selectedForm;

        closeModal();

        if (form) {
          form.requestSubmit();
        }

      }

      // KLIK AREA LUAR MODAL

      if (event.target === modal) {

        const rect = modal.getBoundingClientRect();

        if (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        ) {
          closeModal();
        }

      }

    });

    // TOMBOL ESCAPE

    modal.addEventListener("cancel", (event) => {

      event.preventDefault();

      closeModal();

    });

  }

  // ==========================
  // TOAST NOTIFICATION
  // ==========================

  const toast = document.getElementById("menuToast");
  const toastMessage = document.getElementById("menuToastMessage");
  const flashMessage = document.getElementById("menuFlashMessage");

  let toastTimer;

  function hideToast() {

    if (!toast) return;

    clearTimeout(toastTimer);

    toast.classList.remove("menu-toast-visible");

    toast.hidden = true;

  }

  function showToast(text) {

    if (!toast || !toastMessage) return;

    clearTimeout(toastTimer);

    toastMessage.textContent = text;

    toast.hidden = false;

    toast.classList.add("menu-toast-visible");

    toastTimer = setTimeout(hideToast, 4000);

  }

  if (flashMessage && toast && toastMessage) {

    showToast(flashMessage.textContent.trim());

    flashMessage.hidden = true;

  }

  if (toast) {

    toast.addEventListener("click", (event) => {

      if (event.target.closest("#menuToastClose")) {
        hideToast();
      }

    });

  }

  // ==========================
  // LIVE SEARCH
  // ==========================

  const searchInput = document.getElementById("menuSearch");
  const searchStatus = document.getElementById("menuSearchStatus");
  const noResult = document.getElementById("menuNoResult");
  const rows = document.querySelectorAll("[data-menu-row]");

  if (searchInput) {

    searchInput.addEventListener("input", () => {

      const keyword =
        searchInput.value.trim().toLowerCase();

      let visibleCount = 0;

      rows.forEach((row) => {

        const name = row.querySelector(".menu-name")
          .textContent.trim().toLowerCase();

        const category = row.querySelector(".menu-category")
          .textContent.trim().toLowerCase();

        const match =
          name.includes(keyword) ||
          category.includes(keyword);

        row.hidden = !match;

        if (match) {
          visibleCount++;
        }

      });

      if (searchStatus) {

        searchStatus.textContent =
          `Menampilkan ${visibleCount} dari ${rows.length} menu`;

      }

      if (noResult) {
        noResult.hidden = visibleCount !== 0;
      }

    });

  }

  // ==========================
  // VALIDASI REGEX
  // ==========================

  const form = document.querySelector("[data-menu-validation]");

  if (!form) return;

  const fields = form.querySelectorAll(
    "input[name], select[name]"
  );

  const formFeedback =
    document.getElementById("menuFormFeedback");

  const rules = {

    nama: value =>
      /^[\p{L}\p{N}][\p{L}\p{N}\s.,'’&()\-]{1,99}$/u.test(value),

    kategori_id: value =>
      /^[1-9]\d*$/.test(value),

    harga: value =>
      /^\d+(\.\d{1,2})?$/.test(value) &&
      Number(value) >= 0 &&
      Number(value) <= 99999999.99,

    stok: value =>
      /^\d+$/.test(value) &&
      Number.isSafeInteger(Number(value)),

    gambar: value =>
      value === "" ||
      /^\/images\/[a-zA-Z0-9][a-zA-Z0-9._-]*\.(jpg|jpeg|png|webp|gif)$/i.test(value)

  };

  const errors = {

    nama: "Nama menu harus 2–100 karakter dan menggunakan karakter yang valid.",

    kategori_id: "Silakan pilih kategori menu.",

    harga: "Harga harus berupa angka antara 0 dan 99999999.99.",

    stok: "Stok harus berupa bilangan bulat minimal 0.",

    gambar: "Gunakan alamat gambar seperti /images/matcha-latte.jpg."

  };

  function validateField(field) {

    const value = field.value.trim();
    const rule = rules[field.name];

    if (!rule) return true;

    const valid =
      rule(value) && !field.validity.badInput;

    const feedback =
      document.getElementById(`${field.name}Feedback`);

    field.classList.toggle("menu-input-valid", valid);

    field.classList.toggle("menu-input-invalid", !valid);

    field.setAttribute("aria-invalid", String(!valid));

    if (feedback) {

      // ANTI-XSS

      feedback.textContent =
        valid ? "Input valid." : errors[field.name];

      feedback.classList.toggle(
        "menu-feedback-valid", valid
      );

      feedback.classList.toggle(
        "menu-feedback-invalid", !valid
      );

    }

    return valid;

  }

  // VALIDASI REAL-TIME

  form.addEventListener("input", (event) => {

    const field = event.target.closest(
      "input[name], select[name]"
    );

    if (field) {
      validateField(field);
    }

  });

  form.addEventListener("change", (event) => {

    const field = event.target.closest(
      "input[name], select[name]"
    );

    if (field) {
      validateField(field);
    }

  });

  // VALIDASI SEBELUM SUBMIT

  form.addEventListener("submit", (event) => {

    let valid = true;
    let firstInvalid = null;

    fields.forEach((field) => {

      if (!validateField(field)) {

        valid = false;

        if (!firstInvalid) {
          firstInvalid = field;
        }

      }

    });

    if (!valid) {

      event.preventDefault();

      if (formFeedback) {

        formFeedback.textContent =
          "Periksa kembali data yang belum valid.";

        formFeedback.classList.add(
          "menu-feedback-invalid"
        );

      }

      if (firstInvalid) {
        firstInvalid.focus();
      }

    } else if (formFeedback) {

      formFeedback.textContent = "";

    }

  });

});